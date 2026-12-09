import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const PRIVACY = new Set(['PRIVATE', 'PARISH_MODERATED']);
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

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Owner subject is invalid');
  return value;
}

export async function createMyWorksPrayerIntention(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks prayer intentions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'MyWorks intention self authorization required');
  }
  if (input.consentRecorded !== true) invalid('Consent must be recorded');
  if (!PRIVACY.has(input.privacyScope || 'PRIVATE')) invalid('Privacy scope is invalid');
  const privacyScope = input.privacyScope || 'PRIVATE';
  const intentionText = textField(input.intentionText, 'Intention text', {min: 1, max: 800});
  const moderationState = privacyScope === 'PRIVATE' ? 'PRIVATE_ONLY' : 'PENDING_REVIEW';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-prayer-intention.v1',
    owner_subject: ownerSubject,
    intention_text: intentionText,
    privacy_scope: privacyScope,
    moderation_state: moderationState,
    consent_recorded: true,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-prayer-intention-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_prayer_intention_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'MyWorks prayer intention retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `myworks-int-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-icmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    intention_id: id,
    owner_subject: ownerSubject,
    intention_text: intentionText,
    privacy_scope: privacyScope,
    moderation_state: moderationState,
    consent_recorded: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO myworks_prayer_intentions(
        id,owner_subject,intention_text,privacy_scope,moderation_state,consent_recorded,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,1,'CATHOLIC',?)`
    ).bind(id, ownerSubject, intentionText, privacyScope, moderationState, contentHash),
    database.prepare(
      `INSERT INTO myworks_prayer_intention_commands(id,intention_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listMyWorksPrayerIntentions(database, ownerSubject, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks prayer intentions are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const subjectValue = subject(ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== subjectValue) {
    throw new HttpError(403, 'MyWorks intention self authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,owner_subject,intention_text,privacy_scope,moderation_state,consent_recorded,faith_scope,created_at
     FROM myworks_prayer_intentions
     WHERE owner_subject=?
     ORDER BY created_at DESC
     LIMIT 50`
  ).bind(subjectValue).all();
  return {
    items: (rows.results || []).map((row) => ({
      intention_id: row.id,
      owner_subject: row.owner_subject,
      intention_text: row.intention_text,
      privacy_scope: row.privacy_scope,
      moderation_state: row.moderation_state,
      consent_recorded: row.consent_recorded === 1,
      faith_scope: 'CATHOLIC',
      created_at: Number(row.created_at)
    })),
    has_more: false,
    faith_scope: 'CATHOLIC'
  };
}
