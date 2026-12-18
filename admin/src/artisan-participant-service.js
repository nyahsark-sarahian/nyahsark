import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[a-f0-9]{64}$/;
const LANGUAGE_PATTERN = /^[a-z]{2}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
const COMMUNICATION = new Set(['email', 'phone', 'assisted']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function preferences(value) {
  if (value == null) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid('Accessibility preferences are invalid');
  const allowed = new Set(['large_controls', 'simple_view', 'high_contrast', 'reduced_motion']);
  const output = {};
  for (const key of Object.keys(value)) {
    if (!allowed.has(key) || typeof value[key] !== 'boolean') invalid('Accessibility preferences are invalid');
    output[key] = value[key];
  }
  return output;
}

export async function createArtisanParticipantProfile(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan profile is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 120});
  const preferredLanguage = textField(input.preferredLanguage || 'en', 'Preferred language', {min: 2, max: 16}).toLowerCase();
  if (!LANGUAGE_PATTERN.test(preferredLanguage)) invalid('Preferred language is invalid');
  if (!COMMUNICATION.has(input.communicationPreference)) invalid('Communication preference is invalid');
  const accessibility = preferences(input.accessibilityPreferences);
  const accountSubject = input.accountSubject == null || input.accountSubject === ''
    ? null
    : textField(input.accountSubject, 'Account subject', {min: 8, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-participant.v1',
    display_name: displayName,
    preferred_language: preferredLanguage,
    communication_preference: input.communicationPreference,
    accessibility_preferences: accessibility,
    privacy_level: 'PRIVATE',
    account_subject: accountSubject
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-participant-request.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT result_json,request_hash FROM artisan_participant_commands WHERE request_id=? LIMIT 1'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan profile retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-person-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-pcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    participant_id: id,
    display_name: displayName,
    preferred_language: preferredLanguage,
    communication_preference: input.communicationPreference,
    accessibility_preferences: accessibility,
    privacy_level: 'PRIVATE',
    content_version: 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_participants(
        id,account_subject,display_name,preferred_language,communication_preference,
        accessibility_preferences_json,privacy_level,content_version,content_hash
      ) VALUES(?,?,?,?,?,?, 'PRIVATE',1,?)`
    ).bind(id, accountSubject, displayName, preferredLanguage, input.communicationPreference, JSON.stringify(accessibility), contentHash),
    database.prepare(
      `INSERT INTO artisan_participant_commands(
        id,participant_id,request_id,request_hash,expected_content_version,expected_content_hash,result_json
      ) VALUES(?,?,?,?,NULL,NULL,?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  if (!HASH_PATTERN.test(contentHash)) throw new HttpError(503, 'Artisan profile is temporarily unavailable');
  return {...result, idempotent: false};
}

export async function listOwnerArtisanProfiles(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan profile is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,account_subject,display_name,communication_preference,privacy_level
     FROM artisan_participants
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      participant_id: row.id,
      account_subject: row.account_subject,
      display_name: row.display_name,
      communication_preference: row.communication_preference,
      privacy_level: row.privacy_level
    }))
  };
}

export async function listArtisanParticipantProfiles(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan profile is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,account_subject,display_name,preferred_language,communication_preference,privacy_level
     FROM artisan_participants
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    public_profile: false,
    live_contact: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      participant_id: row.id,
      account_subject: row.account_subject,
      display_name: row.display_name,
      preferred_language: row.preferred_language,
      communication_preference: row.communication_preference,
      privacy_level: row.privacy_level,
      public_profile: false,
      live_contact: false
    }))
  };
}
