import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CATEGORIES = new Set([
  'PRIEST_ASSISTANCE',
  'URGENT_DISPATCH',
  'ANOINTING',
  'HOMEBOUND_COMMUNION',
  'HOSPITAL_VISIT',
  'NONEMERGENCY_APPOINTMENT'
]);
const URGENT_CATEGORIES = new Set(['URGENT_DISPATCH', 'ANOINTING']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

const EMERGENCY_GUIDANCE =
  'If this is a medical or safety emergency, call 911 or your local emergency number. MyWorks never promises immediate priest availability.';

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

function publicResult(row) {
  return {
    request_id: row.id,
    requester_subject: row.requester_subject,
    category: row.category,
    for_self: row.for_self === 1 || row.for_self === true,
    authority_note: row.authority_note || null,
    summary: row.summary,
    urgency: row.urgency,
    status: row.status,
    emergency_guidance_shown: row.emergency_guidance_shown === 1 || row.emergency_guidance_shown === true,
    immediate_availability_promised: false,
    faith_scope: 'CATHOLIC',
    content_version: Number(row.content_version || 1),
    content_hash: row.content_hash,
    emergency_guidance: (row.emergency_guidance_shown === 1 || row.emergency_guidance_shown === true)
      ? EMERGENCY_GUIDANCE
      : null,
    created_at: row.created_at == null ? undefined : Number(row.created_at),
    updated_at: row.updated_at == null ? undefined : Number(row.updated_at)
  };
}

export async function createMyWorksPastoralRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks pastoral requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!CATEGORIES.has(input.category)) invalid('Category is invalid');
  const requesterSubject = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requesterSubject) {
    throw new HttpError(403, 'MyWorks request self authorization required');
  }
  const forSelf = input.forSelf !== false;
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  let authorityNote = null;
  if (!forSelf) {
    authorityNote = textField(input.authorityNote, 'Authority note', {min: 1, max: 400});
  } else if (input.authorityNote != null && input.authorityNote !== '') {
    invalid('Authority note is only allowed when requesting for another person');
  }
  const urgency = URGENT_CATEGORIES.has(input.category) ? 'URGENT' : 'ROUTINE';
  const emergencyGuidanceShown = urgency === 'URGENT' ? 1 : 0;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-pastoral-request.v1',
    requester_subject: requesterSubject,
    category: input.category,
    for_self: forSelf,
    authority_note: authorityNote,
    summary,
    urgency,
    status: 'SUBMITTED',
    emergency_guidance_shown: emergencyGuidanceShown === 1,
    immediate_availability_promised: false,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-pastoral-request-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_pastoral_request_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'MyWorks pastoral request retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `myworks-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-rcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    request_id: id,
    requester_subject: requesterSubject,
    category: input.category,
    for_self: forSelf,
    authority_note: authorityNote,
    summary,
    urgency,
    status: 'SUBMITTED',
    emergency_guidance_shown: emergencyGuidanceShown === 1,
    immediate_availability_promised: false,
    faith_scope: 'CATHOLIC',
    content_version: 1,
    content_hash: contentHash,
    emergency_guidance: emergencyGuidanceShown === 1 ? EMERGENCY_GUIDANCE : null
  };
  await database.batch([
    database.prepare(
      `INSERT INTO myworks_pastoral_requests(
        id,requester_subject,category,for_self,authority_note,summary,urgency,status,
        emergency_guidance_shown,immediate_availability_promised,faith_scope,content_version,content_hash
      ) VALUES(?,?,?,?,?,?,?,'SUBMITTED',?,0,'CATHOLIC',1,?)`
    ).bind(
      id,
      requesterSubject,
      input.category,
      forSelf ? 1 : 0,
      authorityNote,
      summary,
      urgency,
      emergencyGuidanceShown,
      contentHash
    ),
    database.prepare(
      `INSERT INTO myworks_pastoral_request_commands(
        id,request_record_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getMyWorksPastoralRequest(database, requestRecordId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks pastoral requests are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof requestRecordId !== 'string' || !ID_PATTERN.test(requestRecordId)) {
    throw new HttpError(404, 'Pastoral request not found');
  }
  const row = await database.prepare(
    `SELECT id,requester_subject,category,for_self,authority_note,summary,urgency,status,
            emergency_guidance_shown,immediate_availability_promised,faith_scope,content_version,content_hash,
            created_at,updated_at
     FROM myworks_pastoral_requests WHERE id=?`
  ).bind(requestRecordId).first();
  if (!row) throw new HttpError(404, 'Pastoral request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== row.requester_subject) {
    throw new HttpError(403, 'MyWorks request self authorization required');
  }
  return publicResult(row);
}

export async function listMyWorksPastoralRequests(database, requesterSubject, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks pastoral requests are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const subjectValue = subject(requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== subjectValue) {
    throw new HttpError(403, 'MyWorks request self authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,requester_subject,category,for_self,authority_note,summary,urgency,status,
            emergency_guidance_shown,immediate_availability_promised,faith_scope,content_version,content_hash,
            created_at,updated_at
     FROM myworks_pastoral_requests
     WHERE requester_subject=?
     ORDER BY created_at DESC
     LIMIT 50`
  ).bind(subjectValue).all();
  return {
    items: (rows.results || []).map(publicResult),
    has_more: false,
    faith_scope: 'CATHOLIC'
  };
}
