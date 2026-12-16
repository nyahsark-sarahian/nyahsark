import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{1,63}$/;
const CHARSETS = new Set(['LATIN_BASIC', 'LATIN_EXTENDED', 'DIGITS_SPACE_PUNCT']);
const CHARSET_PATTERNS = {
  LATIN_BASIC: /^[A-Za-z0-9 .,'\-!?]+$/,
  LATIN_EXTENDED: /^[\p{L}\p{N} .,'\-!?]+$/u,
  DIGITS_SPACE_PUNCT: /^[0-9 .,'\-!?]+$/
};

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
}

export async function upsertEngravingConstraintProfile(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Engraving constraints are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.profileCode !== 'string' || !CODE_PATTERN.test(input.profileCode)) invalid('Profile code is invalid');
  if (typeof input?.label !== 'string' || input.label.length < 1 || input.label.length > 120) invalid('Label is invalid');
  const maxChars = Number(input.maxChars);
  if (!Number.isInteger(maxChars) || maxChars < 1 || maxChars > 200) invalid('Max chars are invalid');
  if (!CHARSETS.has(input.allowedCharset)) invalid('Allowed charset is invalid');
  const enabled = input.enabled === false ? 0 : 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.engraving-constraint-profile.v1',
    profile_code: input.profileCode,
    label: input.label,
    max_chars: maxChars,
    allowed_charset: input.allowedCharset,
    enabled,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.engraving-constraint-upsert.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_engraving_constraint_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Engraving constraint retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const profileId = `engprf-${(await sha256Hex(input.profileCode)).slice(0, 32)}`;
  const commandId = `engcmd-${(await sha256Hex(`${input.requestId}\nupsert`)).slice(0, 32)}`;
  const result = {
    profile_id: profileId,
    profile_code: input.profileCode,
    label: input.label,
    max_chars: maxChars,
    allowed_charset: input.allowedCharset,
    enabled: enabled === 1,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_engraving_constraint_profiles(
        id,profile_code,label,max_chars,allowed_charset,enabled,content_hash,faith_scope
      ) VALUES(?,?,?,?,?,?,?,'CATHOLIC')
      ON CONFLICT(profile_code) DO UPDATE SET
        label=excluded.label,
        max_chars=excluded.max_chars,
        allowed_charset=excluded.allowed_charset,
        enabled=excluded.enabled,
        content_hash=excluded.content_hash`
    ).bind(
      profileId, input.profileCode, input.label, maxChars, input.allowedCharset, enabled, contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_engraving_constraint_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPSERT_ENGRAVING_PROFILE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function validateEngravingText(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Engraving constraints are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.profileCode !== 'string' || !CODE_PATTERN.test(input.profileCode)) invalid('Profile code is invalid');
  if (typeof input?.text !== 'string') invalid('Engraving text is invalid');
  const profile = await database.prepare(
    `SELECT id,profile_code,max_chars,allowed_charset,enabled
     FROM commerce_engraving_constraint_profiles
     WHERE profile_code=? AND faith_scope='CATHOLIC'`
  ).bind(input.profileCode).first();
  if (!profile || profile.enabled !== 1) throw new HttpError(404, 'Engraving constraint profile not found');
  const text = input.text;
  if (text.length < 1) invalid('Engraving text is required');
  if ([...text].length > profile.max_chars) {
    throw new HttpError(409, 'Engraving text exceeds the allowed character limit');
  }
  const pattern = CHARSET_PATTERNS[profile.allowed_charset];
  if (!pattern?.test(text)) {
    throw new HttpError(409, 'Engraving text contains characters outside the allowed charset');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.engraving-text-validation.v1',
    profile_code: profile.profile_code,
    text,
    status: 'ACCEPTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.engraving-text-validate.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_engraving_constraint_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Engraving validation retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commandId = `engcmd-${(await sha256Hex(`${input.requestId}\nvalidate`)).slice(0, 32)}`;
  const result = {
    profile_id: profile.id,
    profile_code: profile.profile_code,
    status: 'ACCEPTED',
    max_chars: profile.max_chars,
    allowed_charset: profile.allowed_charset,
    character_count: [...text].length,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_engraving_constraint_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'VALIDATE_ENGRAVING_TEXT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

function requireActor(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  return actor.subject;
}

function isOwner(actor) {
  return Boolean(actor?.subject && actor.subject === actor.ownerSubject);
}

function profileRow(row) {
  return {
    profile_id: row.id,
    profile_code: row.profile_code,
    label: row.label,
    max_chars: Number(row.max_chars),
    allowed_charset: row.allowed_charset,
    enabled: row.enabled === 1,
    faith_scope: 'CATHOLIC',
    payment_executed: false
  };
}

export async function listEngravingConstraintProfiles(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Engraving constraints are temporarily unavailable');
  requireActor(actor);
  const listed = await database.prepare(
    `SELECT id,profile_code,label,max_chars,allowed_charset,enabled
     FROM commerce_engraving_constraint_profiles
     WHERE faith_scope='CATHOLIC' AND enabled=1
     ORDER BY profile_code ASC LIMIT 20`
  ).all();
  const items = (listed.results || []).map(profileRow);
  return {state: items.length ? 'ready' : 'empty', faith_scope: 'CATHOLIC', payment_executed: false, items};
}

export async function getEngravingConstraintProfile(database, profileCode, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Engraving constraints are temporarily unavailable');
  requireActor(actor);
  if (typeof profileCode !== 'string' || !CODE_PATTERN.test(profileCode)) invalid('Profile code is invalid');
  const row = await database.prepare(
    `SELECT id,profile_code,label,max_chars,allowed_charset,enabled
     FROM commerce_engraving_constraint_profiles
     WHERE profile_code=? AND faith_scope='CATHOLIC'`
  ).bind(profileCode).first();
  if (!row || (row.enabled !== 1 && !isOwner(actor))) throw new HttpError(404, 'Engraving constraint profile not found');
  return profileRow(row);
}

export async function previewEngravingText(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Engraving constraints are temporarily unavailable');
  }
  requireActor(actor);
  return validateEngravingText(database, input, {...actor, ownerSubject: actor.subject});
}
