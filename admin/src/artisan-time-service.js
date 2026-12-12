import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function optionalNote(value) {
  if (value == null || value === '') return '';
  if (typeof value !== 'string') invalid('Time note is invalid');
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid('Time note is invalid'); }
  if (Array.from(text).length > 2000 || UNSAFE.test(text)) invalid('Time note is invalid');
  return text;
}

export async function createArtisanTimeEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan time is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (!Number.isSafeInteger(input.startedAt) || input.startedAt < 0) invalid('Start time is invalid');
  if (input.endedAt != null && (!Number.isSafeInteger(input.endedAt) || input.endedAt < input.startedAt)) invalid('End time is invalid');
  if (!Number.isSafeInteger(input.breakSeconds ?? 0) || (input.breakSeconds ?? 0) < 0 || (input.breakSeconds ?? 0) > 86_400) {
    invalid('Break duration is invalid');
  }
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  let assignmentId = null;
  if (input.assignmentId != null && input.assignmentId !== '') {
    if (typeof input.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
    const assignment = await database.prepare(
      'SELECT id FROM artisan_assignments WHERE id=? AND participant_id=?'
    ).bind(input.assignmentId, input.participantId).first();
    if (!assignment) throw new HttpError(404, 'Assignment not found');
    assignmentId = input.assignmentId;
  }
  const note = optionalNote(input.note);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-time.v1',
    participant_id: input.participantId,
    assignment_id: assignmentId,
    started_at: input.startedAt,
    ended_at: input.endedAt ?? null,
    break_seconds: input.breakSeconds ?? 0,
    status: 'DRAFT',
    note
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-time-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_time_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan time retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const overlap = await database.prepare(
    `SELECT id FROM artisan_time_entries
     WHERE participant_id=? AND status IN ('DRAFT','SUBMITTED','APPROVED','CORRECTED')
       AND started_at < ?
       AND coalesce(ended_at, 9223372036854775807) > ?`
  ).bind(input.participantId, input.endedAt ?? Number.MAX_SAFE_INTEGER, input.startedAt).first();
  if (overlap) throw new HttpError(409, 'Time entry overlaps an existing entry', {code: 'ARTISAN_TIME_OVERLAP'});
  const id = `artisan-time-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-tcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    time_entry_id: id,
    participant_id: input.participantId,
    assignment_id: assignmentId,
    started_at: input.startedAt,
    ended_at: input.endedAt ?? null,
    break_seconds: input.breakSeconds ?? 0,
    status: 'DRAFT',
    note,
    content_version: 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_time_entries(
        id,participant_id,assignment_id,started_at,ended_at,break_seconds,status,note,content_version,content_hash
      ) VALUES(?,?,?,?,?,?, 'DRAFT',?,1,?)`
    ).bind(id, input.participantId, assignmentId, input.startedAt, input.endedAt ?? null, input.breakSeconds ?? 0, note, contentHash),
    database.prepare(
      `INSERT INTO artisan_time_commands(id,time_entry_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
