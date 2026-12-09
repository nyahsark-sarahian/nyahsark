import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const STATUSES = new Set(['SUBMITTED', 'ASSIGNED', 'SCHEDULED', 'COMPLETED', 'CANCELLED']);
const TRANSITIONS = {
  SUBMITTED: new Set(['ASSIGNED', 'CANCELLED']),
  ASSIGNED: new Set(['SCHEDULED', 'COMPLETED', 'CANCELLED']),
  SCHEDULED: new Set(['COMPLETED', 'CANCELLED']),
  COMPLETED: new Set(),
  CANCELLED: new Set()
};
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Actor subject is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function currentTrackedStatus(database, requestId) {
  const latest = await database.prepare(
    `SELECT to_status FROM parish_request_status_events WHERE request_id=? ORDER BY rowid DESC LIMIT 1`
  ).bind(requestId).first();
  return latest?.to_status || 'SUBMITTED';
}

export async function recordParishRequestStatus(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish status tracking is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Parish status update requires coordinator authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assistanceRequestId !== 'string' || !ID_PATTERN.test(input.assistanceRequestId)) invalid('Assistance request is invalid');
  if (typeof input?.toStatus !== 'string' || !STATUSES.has(input.toStatus)) invalid('Status is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  const note = textField(input.note, 'Status note', {min: 1, max: 400});
  const assistance = await database.prepare(
    `SELECT id FROM parish_assistance_requests WHERE id=?`
  ).bind(input.assistanceRequestId).first();
  if (!assistance) throw new HttpError(404, 'Parish assistance request not found');
  const fromStatus = await currentTrackedStatus(database, assistance.id);
  if (!TRANSITIONS[fromStatus]?.has(input.toStatus)) {
    throw new HttpError(409, `Cannot move parish request from ${fromStatus} to ${input.toStatus}`);
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-request-status-event.v1',
    request_id: assistance.id,
    from_status: fromStatus,
    to_status: input.toStatus,
    actor_subject: actorSubject,
    note,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-status-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_status_commands WHERE request_cmd_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Parish status retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const eventId = `parish-st-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `parish-stcmd-${(await sha256Hex(`${input.requestId}\nstatus`)).slice(0, 32)}`;
  const result = {
    event_id: eventId,
    request_id: assistance.id,
    from_status: fromStatus,
    to_status: input.toStatus,
    actor_subject: actorSubject,
    note,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_request_status_events(
        id,request_id,from_status,to_status,actor_subject,note,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(eventId, assistance.id, fromStatus, input.toStatus, actorSubject, note, contentHash),
    database.prepare(
      `INSERT INTO parish_status_commands(
        id,request_id,event_id,request_cmd_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'RECORD_STATUS',?)`
    ).bind(commandId, assistance.id, eventId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listParishRequestStatusEvents(database, assistanceRequestId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish status tracking is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof assistanceRequestId !== 'string' || !ID_PATTERN.test(assistanceRequestId)) {
    throw new HttpError(404, 'Parish assistance request not found');
  }
  const assistance = await database.prepare(
    `SELECT id,requester_subject FROM parish_assistance_requests WHERE id=?`
  ).bind(assistanceRequestId).first();
  if (!assistance) throw new HttpError(404, 'Parish assistance request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== assistance.requester_subject) {
    throw new HttpError(403, 'Parish status authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,from_status,to_status,actor_subject,note,created_at
     FROM parish_request_status_events WHERE request_id=?
     ORDER BY rowid ASC LIMIT 100`
  ).bind(assistanceRequestId).all();
  return {
    request_id: assistanceRequestId,
    current_status: await currentTrackedStatus(database, assistanceRequestId),
    items: (rows?.results || []).map((row) => ({
      event_id: row.id,
      from_status: row.from_status,
      to_status: row.to_status,
      actor_subject: row.actor_subject,
      note: row.note,
      created_at: Number(row.created_at)
    }))
  };
}
