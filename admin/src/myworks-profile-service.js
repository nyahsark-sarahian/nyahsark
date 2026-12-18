import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const LANGUAGE_PATTERN = /^[a-z]{2}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
const PRIVACY = new Set(['PRIVATE', 'PARISH_VISIBLE']);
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
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

export async function createMyWorksProfile(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'MyWorks profiles are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const accountSubject = subject(input.accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'MyWorks profile self authorization required');
  }
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 120});
  const preferredLanguage = textField(input.preferredLanguage || 'en', 'Preferred language', {min: 2, max: 16}).toLowerCase();
  if (!LANGUAGE_PATTERN.test(preferredLanguage)) invalid('Preferred language is invalid');
  const privacyLevel = PRIVACY.has(input.privacyLevel) ? input.privacyLevel : 'PRIVATE';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-profile.v1',
    account_subject: accountSubject,
    display_name: displayName,
    preferred_language: preferredLanguage,
    faith_scope: 'CATHOLIC',
    privacy_level: privacyLevel,
    status: 'ACTIVE',
    storefront_inferred: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-profile-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_profile_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'MyWorks profile retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const existing = await database.prepare(
    'SELECT id FROM myworks_profiles WHERE account_subject=?'
  ).bind(accountSubject).first();
  if (existing) throw new HttpError(409, 'MyWorks profile already exists for this subject');
  const id = `myworks-prof-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-pcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    profile_id: id,
    account_subject: accountSubject,
    display_name: displayName,
    preferred_language: preferredLanguage,
    faith_scope: 'CATHOLIC',
    privacy_level: privacyLevel,
    status: 'ACTIVE',
    storefront_inferred: false,
    content_version: 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO myworks_profiles(
        id,account_subject,display_name,preferred_language,faith_scope,privacy_level,status,content_version,content_hash
      ) VALUES(?,?,?,?,'CATHOLIC',?,'ACTIVE',1,?)`
    ).bind(id, accountSubject, displayName, preferredLanguage, privacyLevel, contentHash),
    database.prepare(
      `INSERT INTO myworks_profile_commands(id,profile_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getMyWorksProfile(database, accountSubject) {
  const subjectValue = subject(accountSubject);
  const row = await database.prepare(
    `SELECT id,account_subject,display_name,preferred_language,faith_scope,privacy_level,status,content_version,created_at,updated_at
     FROM myworks_profiles WHERE account_subject=?`
  ).bind(subjectValue).first();
  if (!row) throw new HttpError(404, 'MyWorks profile not found');
  return {
    profile_id: row.id,
    account_subject: row.account_subject,
    display_name: row.display_name,
    preferred_language: row.preferred_language,
    faith_scope: row.faith_scope,
    privacy_level: row.privacy_level,
    status: row.status,
    storefront_inferred: false,
    content_version: Number(row.content_version),
    created_at: Number(row.created_at),
    updated_at: Number(row.updated_at)
  };
}

export async function listMyWorksProfiles(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks profiles are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const accountSubject = subject(actor.subject);
  const rows = await database.prepare(
    `SELECT id,account_subject,display_name,privacy_level,status
     FROM myworks_profiles
     WHERE account_subject=? AND faith_scope='CATHOLIC'
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(accountSubject).all();
  return {
    storefront_inferred: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      profile_id: row.id,
      account_subject: row.account_subject,
      display_name: row.display_name,
      privacy_level: row.privacy_level,
      status: row.status,
      storefront_inferred: false
    }))
  };
}
