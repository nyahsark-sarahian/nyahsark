import {protectSensitiveJson, revealSensitiveJson} from '../../admin/src/sensitive-data.js';
import {canonicalBase64Key, hmacHex} from './bytes.js';
import {HttpError} from './errors.js';

export function testKeyRing() {
  const active = canonicalBase64Key();
  const index = canonicalBase64Key();
  return {
    SENSITIVE_DATA_ACTIVE_KEY_ID: 'local-test',
    SENSITIVE_DATA_KEYS_JSON: JSON.stringify({'local-test': active.encoded}),
    CONTACT_INDEX_KEY_B64: index.encoded,
    indexBytes: index.bytes
  };
}

function indexKey(env) {
  const value = env.CONTACT_INDEX_KEY_B64;
  if (typeof value !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(value)) {
    throw new HttpError(503, 'sensitive_data_unavailable');
  }
  const binary = atob(value);
  if (binary.length !== 32) throw new HttpError(503, 'sensitive_data_unavailable');
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export function scopeFor(env, table) {
  const environment = env.EXECUTION_ENVIRONMENT || 'local';
  if (!/^[a-z0-9_-]{1,32}$/.test(environment)) throw new HttpError(503, 'sensitive_data_unavailable');
  return `${environment}:${table}`;
}

export async function seal(env, table, recordId, field, value) {
  try {
    return await protectSensitiveJson(env, {scope: scopeFor(env, table), recordId, field}, value);
  } catch {
    throw new HttpError(503, 'sensitive_data_unavailable');
  }
}

export async function unseal(env, table, recordId, field, envelope) {
  try {
    return await revealSensitiveJson(env, {scope: scopeFor(env, table), recordId, field}, envelope);
  } catch {
    throw new HttpError(503, 'sensitive_data_unavailable');
  }
}

export async function blindIndex(env, table, value) {
  const normalized = String(value || '').trim().toLowerCase();
  return hmacHex(indexKey(env), `${scopeFor(env, table)}|${normalized}`);
}
