import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const VISIBILITY = new Set(['PRIVATE', 'PARISH_VISIBLE', 'PUBLIC_ANONYMOUS']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

async function assertDirectoryParish(database, parishId) {
  if (typeof parishId !== 'string' || !ID_PATTERN.test(parishId)) invalid('Parish is invalid');
  const parish = await database.prepare(
    `SELECT id,directory_status FROM offertory_parishes
     WHERE id=? AND directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')`
  ).bind(parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  return parish;
}

export async function setOffertoryHomeParish(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory preferences are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const accountSubject = subject(input.accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  await assertDirectoryParish(database, input.parishId);
  const visibility = VISIBILITY.has(input.privacyVisibility) ? input.privacyVisibility : 'PRIVATE';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-home-parish.v1',
    account_subject: accountSubject,
    home_parish_id: input.parishId,
    privacy_visibility: visibility,
    grants_staff_access: false,
    canonical_registration: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-set-home.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_preference_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Home parish retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commandId = `offertory-pref-${(await sha256Hex(`${input.requestId}\nset-home`)).slice(0, 32)}`;
  const result = {
    account_subject: accountSubject,
    home_parish_id: input.parishId,
    privacy_visibility: visibility,
    grants_staff_access: false,
    canonical_registration: false,
    content_hash: contentHash
  };
  const existing = await database.prepare(
    'SELECT account_subject FROM offertory_donor_preferences WHERE account_subject=?'
  ).bind(accountSubject).first();
  const statements = [];
  if (existing) {
    statements.push(database.prepare(
      `UPDATE offertory_donor_preferences
       SET home_parish_id=?,privacy_visibility=?,content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE account_subject=?`
    ).bind(input.parishId, visibility, contentHash, accountSubject));
  } else {
    statements.push(database.prepare(
      `INSERT INTO offertory_donor_preferences(account_subject,home_parish_id,privacy_visibility,content_version,content_hash)
       VALUES(?,?,?,1,?)`
    ).bind(accountSubject, input.parishId, visibility, contentHash));
  }
  statements.push(database.prepare(
    `INSERT INTO offertory_saved_parishes(account_subject,parish_id,is_home)
     VALUES(?,?,1)
     ON CONFLICT(account_subject,parish_id) DO UPDATE SET is_home=1`
  ).bind(accountSubject, input.parishId));
  statements.push(database.prepare(
    `UPDATE offertory_saved_parishes SET is_home=0 WHERE account_subject=? AND parish_id<>?`
  ).bind(accountSubject, input.parishId));
  statements.push(database.prepare(
    `INSERT INTO offertory_preference_commands(id,account_subject,request_id,request_hash,action,result_json)
     VALUES(?,?,?,?, 'SET_HOME',?)`
  ).bind(commandId, accountSubject, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function clearOffertoryHomeParish(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory preferences are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const accountSubject = subject(input.accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-clear-home.v1',
    request_id: input.requestId,
    account_subject: accountSubject,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_preference_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Home parish clear retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const existing = await database.prepare(
    'SELECT account_subject,home_parish_id FROM offertory_donor_preferences WHERE account_subject=?'
  ).bind(accountSubject).first();
  if (!existing) throw new HttpError(404, 'Home parish preference not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-home-parish.v1',
    account_subject: accountSubject,
    home_parish_id: null,
    privacy_visibility: 'PRIVATE',
    grants_staff_access: false,
    canonical_registration: false
  }));
  const commandId = `offertory-pref-${(await sha256Hex(`${input.requestId}\nclear-home`)).slice(0, 32)}`;
  const result = {
    account_subject: accountSubject,
    home_parish_id: null,
    privacy_visibility: 'PRIVATE',
    grants_staff_access: false,
    canonical_registration: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_donor_preferences
       SET home_parish_id=NULL,content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE account_subject=?`
    ).bind(contentHash, accountSubject),
    database.prepare(
      `UPDATE offertory_saved_parishes SET is_home=0 WHERE account_subject=?`
    ).bind(accountSubject),
    database.prepare(
      `INSERT INTO offertory_preference_commands(id,account_subject,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CLEAR_HOME',?)`
    ).bind(commandId, accountSubject, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getOffertoryHomeParish(database, accountSubject) {
  const subjectValue = subject(accountSubject);
  const row = await database.prepare(
    `SELECT p.account_subject,p.home_parish_id,p.privacy_visibility,parish.public_slug,parish.display_name,parish.directory_status
     FROM offertory_donor_preferences p
     LEFT JOIN offertory_parishes parish ON parish.id=p.home_parish_id
     WHERE p.account_subject=?`
  ).bind(subjectValue).first();
  if (!row) return {account_subject: subjectValue, home_parish_id: null, privacy_visibility: 'PRIVATE', grants_staff_access: false, canonical_registration: false};
  return {
    account_subject: row.account_subject,
    home_parish_id: row.home_parish_id,
    privacy_visibility: row.privacy_visibility,
    parish_slug: row.public_slug || null,
    parish_name: row.display_name || null,
    directory_status: row.directory_status || null,
    grants_staff_access: false,
    canonical_registration: false
  };
}

async function ensureDonorPreference(database, accountSubject) {
  const existing = await database.prepare(
    'SELECT account_subject FROM offertory_donor_preferences WHERE account_subject=?'
  ).bind(accountSubject).first();
  if (existing) return;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-home-parish.v1',
    account_subject: accountSubject,
    home_parish_id: null,
    privacy_visibility: 'PRIVATE',
    grants_staff_access: false,
    canonical_registration: false
  }));
  await database.prepare(
    `INSERT INTO offertory_donor_preferences(account_subject,home_parish_id,privacy_visibility,content_version,content_hash)
     VALUES(?,NULL,'PRIVATE',1,?)`
  ).bind(accountSubject, contentHash).run();
}

export async function saveOffertoryParish(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory preferences are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const accountSubject = subject(input.accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  await assertDirectoryParish(database, input.parishId);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-save-parish.v1',
    request_id: input.requestId,
    account_subject: accountSubject,
    parish_id: input.parishId,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_preference_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Saved parish retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  await ensureDonorPreference(database, accountSubject);
  const priorSaved = await database.prepare(
    'SELECT is_home FROM offertory_saved_parishes WHERE account_subject=? AND parish_id=?'
  ).bind(accountSubject, input.parishId).first();
  const commandId = `offertory-pref-${(await sha256Hex(`${input.requestId}\nsave`)).slice(0, 32)}`;
  const result = {
    account_subject: accountSubject,
    parish_id: input.parishId,
    saved: true,
    is_home: Number(priorSaved?.is_home || 0) === 1,
    grants_staff_access: false,
    canonical_registration: false
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_saved_parishes(account_subject,parish_id,is_home)
       VALUES(?,?,0)
       ON CONFLICT(account_subject,parish_id) DO UPDATE SET is_home=offertory_saved_parishes.is_home`
    ).bind(accountSubject, input.parishId),
    database.prepare(
      `INSERT INTO offertory_preference_commands(id,account_subject,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'SAVE_PARISH',?)`
    ).bind(commandId, accountSubject, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function removeOffertorySavedParish(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory preferences are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  const accountSubject = subject(input.accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-remove-parish.v1',
    request_id: input.requestId,
    account_subject: accountSubject,
    parish_id: input.parishId,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_preference_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Saved parish remove retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const existing = await database.prepare(
    'SELECT parish_id,is_home FROM offertory_saved_parishes WHERE account_subject=? AND parish_id=?'
  ).bind(accountSubject, input.parishId).first();
  if (!existing) throw new HttpError(404, 'Saved parish not found');
  const commandId = `offertory-pref-${(await sha256Hex(`${input.requestId}\nremove`)).slice(0, 32)}`;
  const result = {
    account_subject: accountSubject,
    parish_id: input.parishId,
    saved: false,
    cleared_home: Number(existing.is_home) === 1,
    grants_staff_access: false,
    canonical_registration: false
  };
  const statements = [
    database.prepare(
      'DELETE FROM offertory_saved_parishes WHERE account_subject=? AND parish_id=?'
    ).bind(accountSubject, input.parishId)
  ];
  if (Number(existing.is_home) === 1) {
    const contentHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.offertory-home-parish.v1',
      account_subject: accountSubject,
      home_parish_id: null,
      privacy_visibility: 'PRIVATE',
      grants_staff_access: false,
      canonical_registration: false
    }));
    statements.push(database.prepare(
      `UPDATE offertory_donor_preferences
       SET home_parish_id=NULL,content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE account_subject=?`
    ).bind(contentHash, accountSubject));
  }
  statements.push(database.prepare(
    `INSERT INTO offertory_preference_commands(id,account_subject,request_id,request_hash,action,result_json)
     VALUES(?,?,?,?, 'REMOVE_PARISH',?)`
  ).bind(commandId, accountSubject, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function listOffertorySavedParishes(database, accountSubject) {
  const subjectValue = subject(accountSubject);
  const rows = await database.prepare(
    `SELECT s.parish_id,s.is_home,s.created_at,p.public_slug,p.display_name,p.city,p.region,p.country_code,p.directory_status
     FROM offertory_saved_parishes s
     JOIN offertory_parishes p ON p.id=s.parish_id
     WHERE s.account_subject=?
     ORDER BY s.is_home DESC,s.created_at ASC,s.parish_id ASC`
  ).bind(subjectValue).all();
  return {
    account_subject: subjectValue,
    faith_scope: 'CATHOLIC',
    grants_staff_access: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      parish_id: row.parish_id,
      is_home: Number(row.is_home) === 1,
      public_slug: row.public_slug,
      display_name: row.display_name,
      city: row.city,
      region: row.region,
      country_code: row.country_code,
      directory_status: row.directory_status,
      created_at: Number(row.created_at)
    }))
  };
}
