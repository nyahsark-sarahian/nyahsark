const ALGORITHM = 'A256GCM';
const ENVELOPE_VERSION = 1;
const IV_BYTES = 12;
const TAG_BITS = 128;
const KEY_BYTES = 32;
const MAX_KEY_RING_BYTES = 4096;
const MAX_KEYS = 8;
const MAX_CONTEXT_BYTES = 512;
const MAX_PLAINTEXT_BYTES = 32 * 1024;

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', {fatal: true});

function unavailable() {
  const error = new Error('Sensitive data protection is unavailable');
  error.status = 503;
  error.details = {code: 'SENSITIVE_DATA_UNAVAILABLE'};
  return error;
}

function base64Bytes(value) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(value)) throw unavailable();
  try {
    const binary = atob(value);
    if (binary.length !== KEY_BYTES || btoa(binary) !== value) throw unavailable();
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    throw unavailable();
  }
}

function base64Url(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function base64UrlBytes(value, expectedLength = null) {
  if (typeof value !== 'string' || !value || !/^[A-Za-z0-9_-]+$/.test(value) || value.length > 64 * 1024) {
    throw unavailable();
  }
  try {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    const binary = atob(value.replaceAll('-', '+').replaceAll('_', '/') + padding);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    if ((expectedLength != null && bytes.length !== expectedLength) || base64Url(bytes) !== value) throw unavailable();
    return bytes;
  } catch {
    throw unavailable();
  }
}

function keyRing(env) {
  const activeKeyId = env?.SENSITIVE_DATA_ACTIVE_KEY_ID;
  const encoded = env?.SENSITIVE_DATA_KEYS_JSON;
  if (
    typeof activeKeyId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(activeKeyId) ||
    typeof encoded !== 'string' || encoded.length < 1 || encoded.length > MAX_KEY_RING_BYTES
  ) throw unavailable();

  let parsed;
  try { parsed = JSON.parse(encoded); }
  catch { throw unavailable(); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw unavailable();
  const entries = Object.entries(parsed);
  if (entries.length < 1 || entries.length > MAX_KEYS || !Object.hasOwn(parsed, activeKeyId)) throw unavailable();
  const keys = new Map();
  for (const [keyId, value] of entries) {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(keyId)) throw unavailable();
    keys.set(keyId, base64Bytes(value));
  }
  return {activeKeyId, keys};
}

function additionalData(context, keyId) {
  const scope = context?.scope;
  const recordId = context?.recordId;
  const field = context?.field;
  if (
    typeof keyId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(keyId) ||
    ![scope, recordId, field].every((value) => typeof value === 'string' && value.length >= 1 && value.length <= 200)
  ) {
    throw unavailable();
  }
  const bytes = encoder.encode(JSON.stringify([
    'nyahsark-sensitive-data', ENVELOPE_VERSION, ALGORITHM, keyId, scope, recordId, field
  ]));
  if (bytes.byteLength > MAX_CONTEXT_BYTES) throw unavailable();
  return bytes;
}

async function cryptoKey(bytes, usage) {
  if (!globalThis.crypto?.subtle || typeof globalThis.crypto.getRandomValues !== 'function') throw unavailable();
  try {
    return await globalThis.crypto.subtle.importKey('raw', bytes, {name: 'AES-GCM'}, false, [usage]);
  } catch {
    throw unavailable();
  }
}

export function isSensitiveEnvelope(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value).sort();
  return keys.length === 5 && keys.join(',') === 'alg,ciphertext,iv,kid,v' &&
    value.v === ENVELOPE_VERSION && value.alg === ALGORITHM &&
    typeof value.kid === 'string' && typeof value.iv === 'string' && typeof value.ciphertext === 'string';
}

export async function protectSensitiveJson(env, context, value) {
  try {
    const plaintext = JSON.stringify(value);
    if (typeof plaintext !== 'string') throw unavailable();
    const plaintextBytes = encoder.encode(plaintext);
    if (plaintextBytes.byteLength < 1 || plaintextBytes.byteLength > MAX_PLAINTEXT_BYTES) throw unavailable();
    const {activeKeyId, keys} = keyRing(env);
    const key = await cryptoKey(keys.get(activeKeyId), 'encrypt');
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
    const ciphertext = await globalThis.crypto.subtle.encrypt({
      name: 'AES-GCM', iv, additionalData: additionalData(context, activeKeyId), tagLength: TAG_BITS
    }, key, plaintextBytes);
    return {
      v: ENVELOPE_VERSION,
      alg: ALGORITHM,
      kid: activeKeyId,
      iv: base64Url(iv),
      ciphertext: base64Url(new Uint8Array(ciphertext))
    };
  } catch {
    throw unavailable();
  }
}

export async function revealSensitiveJson(env, context, envelope) {
  try {
    if (!isSensitiveEnvelope(envelope) || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(envelope.kid)) throw unavailable();
    const {keys} = keyRing(env);
    const rawKey = keys.get(envelope.kid);
    if (!rawKey) throw unavailable();
    const iv = base64UrlBytes(envelope.iv, IV_BYTES);
    const ciphertext = base64UrlBytes(envelope.ciphertext);
    if (ciphertext.byteLength < 17 || ciphertext.byteLength > MAX_PLAINTEXT_BYTES + TAG_BITS / 8) throw unavailable();
    const key = await cryptoKey(rawKey, 'decrypt');
    const plaintext = await globalThis.crypto.subtle.decrypt({
      name: 'AES-GCM', iv, additionalData: additionalData(context, envelope.kid), tagLength: TAG_BITS
    }, key, ciphertext);
    return JSON.parse(decoder.decode(plaintext));
  } catch {
    throw unavailable();
  }
}
