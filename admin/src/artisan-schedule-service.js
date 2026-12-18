import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CATEGORIES = new Set(['WORK', 'BREAK', 'COACHING', 'TRAINING', 'OTHER']);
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

export async function createArtisanScheduleEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan schedules are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (!CATEGORIES.has(input.category || 'WORK')) invalid('Schedule category is invalid');
  if (!Number.isSafeInteger(input.startsAt) || input.startsAt < 0) invalid('Start time is invalid');
  if (!Number.isSafeInteger(input.endsAt) || input.endsAt <= input.startsAt) invalid('End time is invalid');
  const timezone = textField(input.timezone || 'America/New_York', 'Timezone', {min: 1, max: 64});
  const note = input.note == null || input.note === '' ? '' : textField(input.note, 'Note', {min: 1, max: 2000});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-schedule.v1',
    participant_id: input.participantId,
    timezone,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    category: input.category || 'WORK',
    note,
    status: 'SCHEDULED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-schedule-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_schedule_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan schedule retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const conflict = await database.prepare(
    `SELECT id FROM artisan_schedule_entries
     WHERE participant_id=? AND status IN ('SCHEDULED','CHANGE_REQUESTED','APPROVED_CHANGE')
       AND starts_at < ? AND ends_at > ?`
  ).bind(input.participantId, input.endsAt, input.startsAt).first();
  if (conflict) throw new HttpError(409, 'Schedule conflicts with an existing entry', {code: 'ARTISAN_SCHEDULE_CONFLICT'});
  const id = `artisan-sched-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-scmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    schedule_id: id,
    participant_id: input.participantId,
    timezone,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    category: input.category || 'WORK',
    status: 'SCHEDULED',
    note,
    content_version: 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_schedule_entries(
        id,participant_id,timezone,starts_at,ends_at,category,status,note,content_version,content_hash
      ) VALUES(?,?,?,?,?,?,'SCHEDULED',?,1,?)`
    ).bind(id, input.participantId, timezone, input.startsAt, input.endsAt, input.category || 'WORK', note, contentHash),
    database.prepare(
      `INSERT INTO artisan_schedule_commands(id,schedule_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function requestArtisanScheduleChange(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan schedules are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.scheduleId !== 'string' || !ID_PATTERN.test(input.scheduleId)) invalid('Schedule is invalid');
  const reason = textField(input.reason, 'Change reason', {min: 1, max: 2000});
  if (input.proposedStartsAt != null && (!Number.isSafeInteger(input.proposedStartsAt) || input.proposedStartsAt < 0)) {
    invalid('Proposed start time is invalid');
  }
  if (input.proposedEndsAt != null && (!Number.isSafeInteger(input.proposedEndsAt) || input.proposedEndsAt < 0)) {
    invalid('Proposed end time is invalid');
  }
  if (
    input.proposedStartsAt != null && input.proposedEndsAt != null &&
    input.proposedEndsAt <= input.proposedStartsAt
  ) invalid('Proposed end time is invalid');
  const schedule = await database.prepare(
    'SELECT id,participant_id,status FROM artisan_schedule_entries WHERE id=?'
  ).bind(input.scheduleId).first();
  if (!schedule) throw new HttpError(404, 'Schedule not found');
  if (schedule.status === 'CANCELLED') throw new HttpError(409, 'Schedule is cancelled');
  if (actor.subject !== actor.ownerSubject && actor.subject !== schedule.participant_id) {
    throw new HttpError(403, 'Participant authorization required');
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-schedule-change.v1',
    request_id: input.requestId,
    schedule_id: input.scheduleId,
    proposed_starts_at: input.proposedStartsAt ?? null,
    proposed_ends_at: input.proposedEndsAt ?? null,
    reason,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_schedule_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan schedule change retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const changeId = `artisan-schg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-scmd-${(await sha256Hex(`${input.requestId}\nchange`)).slice(0, 32)}`;
  const result = {
    change_id: changeId,
    schedule_id: input.scheduleId,
    participant_id: schedule.participant_id,
    status: 'REQUESTED',
    proposed_starts_at: input.proposedStartsAt ?? null,
    proposed_ends_at: input.proposedEndsAt ?? null,
    reason
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_schedule_change_requests(
        id,schedule_id,request_id,request_hash,proposed_starts_at,proposed_ends_at,reason,status
      ) VALUES(?,?,?,?,?,?,?,'REQUESTED')`
    ).bind(
      changeId, input.scheduleId, input.requestId, requestHash,
      input.proposedStartsAt ?? null, input.proposedEndsAt ?? null, reason
    ),
    database.prepare(
      `UPDATE artisan_schedule_entries SET status='CHANGE_REQUESTED' WHERE id=?`
    ).bind(input.scheduleId),
    database.prepare(
      `INSERT INTO artisan_schedule_commands(id,schedule_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'REQUEST_CHANGE',?)`
    ).bind(commandId, input.scheduleId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listArtisanScheduleChanges(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan schedules are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT c.id,c.schedule_id,c.reason,c.status
     FROM artisan_schedule_change_requests c
     JOIN artisan_schedule_entries e ON e.id=c.schedule_id
     JOIN artisan_participants p ON p.id=e.participant_id
     WHERE p.account_subject=?
     ORDER BY c.created_at DESC,c.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      change_id: row.id,
      schedule_id: row.schedule_id,
      reason: row.reason,
      status: row.status
    }))
  };
}

export async function listArtisanSchedules(database, participantId) {
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const rows = await database.prepare(
    `SELECT id,participant_id,timezone,starts_at,ends_at,category,status,note,created_at
     FROM artisan_schedule_entries WHERE participant_id=?
     ORDER BY starts_at ASC,id ASC`
  ).bind(participantId).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      schedule_id: row.id,
      participant_id: row.participant_id,
      timezone: row.timezone,
      starts_at: Number(row.starts_at),
      ends_at: Number(row.ends_at),
      category: row.category,
      status: row.status,
      note: row.note,
      created_at: Number(row.created_at)
    }))
  };
}
