import test from 'node:test';
import assert from 'node:assert/strict';
import {isSensitiveEnvelope, protectSensitiveJson, revealSensitiveJson} from '../src/sensitive-data.js';

function randomKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = '';
  for (const value of bytes) binary += String.fromCharCode(value);
  return btoa(binary);
}

function environment(keys = {primary: randomKey()}, activeKeyId = 'primary') {
  return {
    SENSITIVE_DATA_ACTIVE_KEY_ID: activeKeyId,
    SENSITIVE_DATA_KEYS_JSON: JSON.stringify(keys)
  };
}

const context = (overrides = {}) => ({
  scope: 'catalog_quotes', recordId: 'quote-0001', field: 'address_json', ...overrides
});

const address = () => ({
  recipient: 'Buyer', line1: '2 Buyer Street', city: 'New York', region: 'NY',
  postal_code: '10002', country_code: 'US'
});

function changed(value) {
  return `${value[0] === 'A' ? 'B' : 'A'}${value.slice(1)}`;
}

test('AES-256-GCM round-trips JSON and uses a fresh 96-bit IV for every encryption', async () => {
  const env = environment();
  const first = await protectSensitiveJson(env, context(), address());
  const second = await protectSensitiveJson(env, context(), address());

  assert.equal(isSensitiveEnvelope(first), true);
  assert.equal(first.alg, 'A256GCM');
  assert.equal(first.v, 1);
  assert.equal(first.kid, 'primary');
  assert.match(first.iv, /^[A-Za-z0-9_-]{16}$/);
  assert.notEqual(first.iv, second.iv);
  assert.notEqual(first.ciphertext, second.ciphertext);
  assert.doesNotMatch(JSON.stringify(first), /Buyer|Buyer Street|10002/);
  assert.deepEqual(await revealSensitiveJson(env, context(), first), address());
  assert.deepEqual(await revealSensitiveJson(env, context(), second), address());
});

test('missing, malformed, or wrong-length secret configuration fails closed without exposing material', async () => {
  const plaintext = address();
  const invalid = [
    {},
    {SENSITIVE_DATA_ACTIVE_KEY_ID: 'primary', SENSITIVE_DATA_KEYS_JSON: '{'},
    {SENSITIVE_DATA_ACTIVE_KEY_ID: 'primary', SENSITIVE_DATA_KEYS_JSON: JSON.stringify({primary: 'not-base64'})},
    {SENSITIVE_DATA_ACTIVE_KEY_ID: 'missing', SENSITIVE_DATA_KEYS_JSON: JSON.stringify({primary: randomKey()})},
    {SENSITIVE_DATA_ACTIVE_KEY_ID: '../bad', SENSITIVE_DATA_KEYS_JSON: JSON.stringify({'../bad': randomKey()})}
  ];
  for (const env of invalid) {
    await assert.rejects(() => protectSensitiveJson(env, context(), plaintext), (error) => {
      assert.equal(error.status, 503);
      assert.equal(error.details?.code, 'SENSITIVE_DATA_UNAVAILABLE');
      assert.equal(error.message, 'Sensitive data protection is unavailable');
      assert.doesNotMatch(JSON.stringify(error), /Buyer Street|10002|not-base64/);
      return true;
    });
  }
});

test('wrong key, AAD changes, and envelope tampering fail AES-GCM authentication', async () => {
  const env = environment();
  const envelope = await protectSensitiveJson(env, context(), address());
  const attempts = [
    [environment({primary: randomKey()}), context(), envelope],
    [env, context({scope: 'catalog_orders'}), envelope],
    [env, context({recordId: 'quote-0002'}), envelope],
    [env, context({field: 'other_field'}), envelope],
    [env, context(), {...envelope, iv: changed(envelope.iv)}],
    [env, context(), {...envelope, ciphertext: changed(envelope.ciphertext)}],
    [env, context(), {...envelope, alg: 'AES-GCM'}],
    [env, context(), {...envelope, extra: true}]
  ];
  for (const [candidateEnv, candidateContext, candidateEnvelope] of attempts) {
    await assert.rejects(() => revealSensitiveJson(candidateEnv, candidateContext, candidateEnvelope), (error) =>
      error.status === 503 && error.details?.code === 'SENSITIVE_DATA_UNAVAILABLE' &&
      error.message === 'Sensitive data protection is unavailable');
  }
});

test('the authenticated envelope binds the key ID even when two IDs contain identical key material', async () => {
  const shared = randomKey();
  const env = environment({primary: shared, alias: shared}, 'primary');
  const envelope = await protectSensitiveJson(env, context(), address());
  await assert.rejects(
    () => revealSensitiveJson(env, context(), {...envelope, kid: 'alias'}),
    (error) => error.status === 503 && error.details?.code === 'SENSITIVE_DATA_UNAVAILABLE'
  );
});

test('key IDs permit rotation while retained old keys continue to decrypt old records', async () => {
  const keys = {v1: randomKey(), v2: randomKey()};
  const oldEnvelope = await protectSensitiveJson(environment(keys, 'v1'), context(), address());
  const rotated = environment(keys, 'v2');
  const newEnvelope = await protectSensitiveJson(rotated, context({recordId: 'quote-0002'}), address());

  assert.equal(oldEnvelope.kid, 'v1');
  assert.equal(newEnvelope.kid, 'v2');
  assert.deepEqual(await revealSensitiveJson(rotated, context(), oldEnvelope), address());
  await assert.rejects(
    () => revealSensitiveJson(environment({v2: keys.v2}, 'v2'), context(), oldEnvelope),
    (error) => error.status === 503 && error.details?.code === 'SENSITIVE_DATA_UNAVAILABLE'
  );
});
