import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {wrapDatabase} from '../src/db.js';
import {base64Url, canonicalBase64Key, randomBytes} from '../src/bytes.js';
import {testKeyRing} from '../src/seal.js';
import {createContributorApp} from '../src/server.js';

const migration = [
  readFileSync(new URL('../migrations/0001_contributor_qualification.sql', import.meta.url), 'utf8'),
  readFileSync(new URL('../migrations/0002_session_authority.sql', import.meta.url), 'utf8')
].join('\n');

export function provingPasswordPort() {
  return {
    async change({profileId, subject, nextPassword, operation}) {
      if (operation !== 'password_change' || typeof nextPassword !== 'string' || nextPassword.length < 12) {
        return {accepted: false, storedPassword: false, remoteAccountChanged: false, localOnly: true};
      }
      return {
        accepted: true,
        storedPassword: false,
        remoteAccountChanged: false,
        localOnly: true,
        operation: 'password_change',
        provider: 'local_test_double',
        subject,
        profileId,
        transactionId: 'txn-local-test'
      };
    }
  };
}

export function context(overrides = {}) {
  const sqlite = new DatabaseSync(':memory:');
  const db = wrapDatabase(sqlite);
  db.exec(migration);
  const keys = testKeyRing();
  const hook = canonicalBase64Key();
  const env = {
    ...keys,
    EXECUTION_ENVIRONMENT: 'local',
    CONTRIBUTOR_ORIGIN: 'http://127.0.0.1:8787',
    LOCAL_SYNTHETIC_DEMO: 'no',
    LOCAL_RATE_LIMIT: '1000',
    LOCAL_SYSTEM_PROOF: base64Url(randomBytes(24)),
    IDENTITY_WEBHOOK_SECRET_B64: hook.encoded,
    ...overrides.env
  };
  const ports = {
    now: overrides.now || (() => '2026-11-26T12:00:00.000Z'),
    mfa: overrides.mfa || {async verify() { return {verified: false, seedStored: false}; }},
    recovery: overrides.recovery || {async confirm() { return {confirmed: true, codesStored: false}; }}
  };
  if (!overrides.useDefaultPassword) ports.password = overrides.password || provingPasswordPort();
  const app = createContributorApp({db, env, ports});
  return {db, env, app, keys};
}

export function request(method, path, {token, body, headers = {}, raw} = {}) {
  const originHeaders = {
    origin: 'http://127.0.0.1:8787',
    'x-requested-by': 'nyahsark-contribute',
    'idempotency-key': headers['idempotency-key'] || `idem${Math.random().toString(16).slice(2, 12)}`,
    ...headers
  };
  if (token) originHeaders.authorization = `Bearer ${token}`;
  let payload;
  if (raw !== undefined) payload = raw;
  else if (body !== undefined) {
    originHeaders['content-type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  return new Request(`http://127.0.0.1:8787${path}`, {method, headers: originHeaders, body: payload});
}

export async function call(app, method, path, options) {
  const response = await app.fetch(request(method, path, options));
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch { json = text; }
  return {status: response.status, json, headers: response.headers};
}
