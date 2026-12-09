const text = new TextEncoder();

function fail(code) {
  return Object.assign(new Error(code), {code, status: 400});
}

function bytesToB64(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function b64ToBytes(value, length) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw fail('malformed_envelope');
  let binary;
  try { binary = atob(value); }
  catch { throw fail('malformed_envelope'); }
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  if (length && bytes.length !== length) throw fail('malformed_envelope');
  return bytes;
}

export function keyRing(env) {
  if (!env || typeof env.SENSITIVE_DATA_KEY_ID !== 'string' || typeof env.SENSITIVE_DATA_KEYS_JSON !== 'string') {
    throw fail('key_missing');
  }
  let parsed;
  try { parsed = JSON.parse(env.SENSITIVE_DATA_KEYS_JSON); }
  catch { throw fail('key_missing'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw fail('key_missing');
  const keys = new Map();
  for (const [id, value] of Object.entries(parsed)) {
    if (!/^[A-Za-z0-9._-]{1,40}$/.test(id)) throw fail('key_missing');
    const bytes = b64ToBytes(value, 32);
    keys.set(id, bytes);
  }
  if (!keys.has(env.SENSITIVE_DATA_KEY_ID)) throw fail('key_missing');
  return {current: env.SENSITIVE_DATA_KEY_ID, keys};
}

function aadBytes(scope, recordId, field, keyId) {
  return text.encode(JSON.stringify({v: 1, alg: 'A256GCM', scope, recordId, field, keyId}));
}

async function importKey(bytes, usage) {
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, [usage]);
}

export async function encryptField(env, {scope, recordId, field, plaintext}) {
  if (typeof plaintext !== 'string' || plaintext.length < 1 || plaintext.length > 2000) throw fail('plaintext_rejected');
  const ring = keyRing(env);
  const keyId = ring.current;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await importKey(ring.keys.get(keyId), 'encrypt');
  const cipher = new Uint8Array(await crypto.subtle.encrypt({
    name: 'AES-GCM',
    iv,
    additionalData: aadBytes(scope, recordId, field, keyId),
    tagLength: 128
  }, key, text.encode(plaintext)));
  return {v: 1, alg: 'A256GCM', keyId, iv: bytesToB64(iv), ciphertext: bytesToB64(cipher)};
}

export async function decryptField(env, envelope, {scope, recordId, field}) {
  if (!envelope || envelope.v !== 1 || envelope.alg !== 'A256GCM') throw fail('malformed_envelope');
  const ring = keyRing(env);
  const keyBytes = ring.keys.get(envelope.keyId);
  if (!keyBytes) throw fail('unknown_key');
  const iv = b64ToBytes(envelope.iv, 12);
  const cipher = b64ToBytes(envelope.ciphertext);
  if (cipher.length < 17) throw fail('malformed_envelope');
  try {
    const key = await importKey(keyBytes, 'decrypt');
    const plain = await crypto.subtle.decrypt({
      name: 'AES-GCM',
      iv,
      additionalData: aadBytes(scope, recordId, field, envelope.keyId),
      tagLength: 128
    }, key, cipher);
    return new TextDecoder().decode(plain);
  } catch (error) {
    if (error.code) throw error;
    throw fail('decrypt_failed');
  }
}
