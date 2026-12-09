import {hmacHex, opaqueId, timingSafeEqualHex} from './bytes.js';
import {SYNTHETIC_LABEL, SWITCHES} from './constants.js';
import {HttpError} from './errors.js';

function secretBytes(env) {
  const value = env.IDENTITY_WEBHOOK_SECRET_B64;
  if (typeof value !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(value)) throw new HttpError(503, 'provider_unavailable');
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export function createIdentitySession(db, application, now) {
  if (SWITCHES.ALLOW_REAL_IDENTITY_OR_BIOMETRIC_CHECKS) throw new HttpError(409, 'provider_disabled');
  const id = opaqueId('idv');
  const nonce = opaqueId('nonce');
  const created = now();
  const expires = new Date(Date.parse(created) + 10 * 60 * 1000).toISOString();
  db.run(`INSERT INTO identity_verifications(
    id, application_id, provider, policy_version, state, document_category, issuing_region,
    assurance_label, consent_version, created_at, expires_at, binding_nonce
  ) VALUES (?, ?, 'mock_only', 'local-mock-0', 'manual_review_available', NULL, NULL, ?, '2026-11-26-draft', ?, ?, ?)`, [
    id, application.id, SYNTHETIC_LABEL, created, expires, nonce
  ]);
  return {
    id,
    state: 'manual_review_available',
    synthetic: true,
    label: SYNTHETIC_LABEL,
    manualAlternative: true,
      rawImagesStored: false,
      expiresAt: expires
    };
}

export async function acceptIdentityWebhook(db, env, rawBody, headers, now) {
  const secret = secretBytes(env);
  const timestamp = headers.timestamp;
  const signature = headers.signature;
  const age = Date.parse(now()) - Number(timestamp) * 1000;
  if (!Number.isFinite(age) || age < 0 || age > 5 * 60 * 1000) throw new HttpError(401, 'stale_webhook');
  const expected = await hmacHex(secret, `${timestamp}.${rawBody}`);
  if (!timingSafeEqualHex(expected, signature || '')) throw new HttpError(401, 'invalid_webhook');
  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    throw new HttpError(400, 'invalid_request');
  }
  if (payload.environment !== (env.EXECUTION_ENVIRONMENT || 'local')) throw new HttpError(401, 'wrong_environment');
  const verification = db.get('SELECT * FROM identity_verifications WHERE binding_nonce = ?', [payload.bindingNonce]);
  if (!verification || verification.application_id !== payload.applicationId) throw new HttpError(401, 'wrong_binding');
  const duplicate = db.get('SELECT id FROM provider_webhook_events WHERE provider = ? AND provider_event_id = ?', ['identity', payload.eventId]);
  if (duplicate) throw new HttpError(409, 'replayed_webhook');
  const outcome = payload.providerFailed ? 'provider_unavailable' : 'recorded_not_a_decision';
  db.run('INSERT INTO provider_webhook_events(id, provider, provider_event_id, environment, binding_nonce, outcome, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
    opaqueId('wh'), 'identity', payload.eventId, payload.environment, payload.bindingNonce, outcome, now()
  ]);
  if (payload.providerFailed) {
    db.run('UPDATE identity_verifications SET state = ? WHERE id = ?', ['provider_unavailable', verification.id]);
  }
  db.run('INSERT INTO identity_verification_events(id, verification_id, event_type, outcome, reason_code, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    opaqueId('ide'), verification.id, 'webhook', outcome, payload.providerFailed ? 'provider_unavailable' : 'synthetic_event', now()
  ]);
  return {accepted: true, applicantRejected: false, label: SYNTHETIC_LABEL};
}
