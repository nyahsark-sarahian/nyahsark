import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CHANNELS = new Set(['IN_APP', 'PHONE', 'EMAIL', 'ASSISTED']);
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

export async function createArtisanHelpRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan coaching is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (!CHANNELS.has(input.channel || 'IN_APP')) invalid('Help channel is invalid');
  const summary = textField(input.summary, 'Help summary', {min: 1, max: 2000});
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== input.participantId) {
    throw new HttpError(403, 'Participant authorization required');
  }
  let assignmentId = null;
  if (input.assignmentId != null && input.assignmentId !== '') {
    if (typeof input.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
    const assignment = await database.prepare(
      'SELECT id FROM artisan_assignments WHERE id=? AND participant_id=?'
    ).bind(input.assignmentId, input.participantId).first();
    if (!assignment) throw new HttpError(404, 'Assignment not found');
    assignmentId = input.assignmentId;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-help.v1',
    participant_id: input.participantId,
    assignment_id: assignmentId,
    channel: input.channel || 'IN_APP',
    summary,
    status: 'REQUESTED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-help-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_help_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan help retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-help-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-hcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    help_id: id,
    participant_id: input.participantId,
    assignment_id: assignmentId,
    status: 'REQUESTED',
    channel: input.channel || 'IN_APP',
    summary,
    content_hash: contentHash,
    emergency_guarantee: false
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_help_requests(
        id,participant_id,assignment_id,status,channel,summary,content_hash
      ) VALUES(?,?,?,'REQUESTED',?,?,?)`
    ).bind(id, input.participantId, assignmentId, input.channel || 'IN_APP', summary, contentHash),
    database.prepare(
      `INSERT INTO artisan_help_commands(id,help_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'CREATE',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function acknowledgeArtisanHelpRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan coaching is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.helpId !== 'string' || !ID_PATTERN.test(input.helpId)) invalid('Help request is invalid');
  const help = await database.prepare(
    'SELECT id,status,participant_id FROM artisan_help_requests WHERE id=?'
  ).bind(input.helpId).first();
  if (!help) throw new HttpError(404, 'Help request not found');
  if (help.status !== 'REQUESTED') throw new HttpError(409, 'Help request is not awaiting acknowledgment');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-help-acknowledge.v1',
    request_id: input.requestId,
    help_id: input.helpId,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_help_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan help retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commandId = `artisan-hcmd-${(await sha256Hex(`${input.requestId}\nack`)).slice(0, 32)}`;
  const result = {
    help_id: input.helpId,
    participant_id: help.participant_id,
    status: 'ACKNOWLEDGED',
    emergency_guarantee: false
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_help_requests SET status='ACKNOWLEDGED',updated_at=unixepoch() WHERE id=?`
    ).bind(input.helpId),
    database.prepare(
      `INSERT INTO artisan_help_commands(id,help_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'ACKNOWLEDGE',?)`
    ).bind(commandId, input.helpId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
