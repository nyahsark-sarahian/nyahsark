import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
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
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Requester subject is invalid');
  return value;
}

export async function createParishAssistanceRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.categoryId !== 'string' || !ID_PATTERN.test(input.categoryId)) invalid('Category is invalid');
  const requesterSubject = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requesterSubject) {
    throw new HttpError(403, 'Parish assistance request self authorization required');
  }
  const category = await database.prepare(
    `SELECT id,status FROM parish_service_categories WHERE id=?`
  ).bind(input.categoryId).first();
  if (!category || category.status !== 'ACTIVE') throw new HttpError(404, 'Parish service category not found');
  const forSelf = input.forSelf !== false;
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  let authorityNote = null;
  if (!forSelf) {
    authorityNote = textField(input.authorityNote, 'Authority note', {min: 1, max: 400});
  } else if (input.authorityNote != null && input.authorityNote !== '') {
    invalid('Authority note is only allowed when requesting for another person');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-request.v1',
    category_id: input.categoryId,
    requester_subject: requesterSubject,
    for_self: forSelf,
    authority_note: authorityNote,
    summary,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assistance-request-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_assistance_request_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Parish assistance request retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `parish-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `parish-rcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    request_id: id,
    category_id: input.categoryId,
    requester_subject: requesterSubject,
    for_self: forSelf,
    authority_note: authorityNote,
    summary,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_assistance_requests(
        id,category_id,requester_subject,for_self,authority_note,summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(id, input.categoryId, requesterSubject, forSelf ? 1 : 0, authorityNote, summary, contentHash),
    database.prepare(
      `INSERT INTO parish_assistance_request_commands(
        id,request_record_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getParishAssistanceRequest(database, requestRecordId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance requests are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof requestRecordId !== 'string' || !ID_PATTERN.test(requestRecordId)) {
    throw new HttpError(404, 'Parish assistance request not found');
  }
  const row = await database.prepare(
    `SELECT id,category_id,requester_subject,for_self,authority_note,summary,status,faith_scope,created_at,updated_at
     FROM parish_assistance_requests WHERE id=?`
  ).bind(requestRecordId).first();
  if (!row) throw new HttpError(404, 'Parish assistance request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== row.requester_subject) {
    throw new HttpError(403, 'Parish assistance request self authorization required');
  }
  return {
    request_id: row.id,
    category_id: row.category_id,
    requester_subject: row.requester_subject,
    for_self: row.for_self === 1,
    authority_note: row.authority_note || null,
    summary: row.summary,
    status: row.status,
    faith_scope: 'CATHOLIC',
    created_at: Number(row.created_at),
    updated_at: Number(row.updated_at)
  };
}
