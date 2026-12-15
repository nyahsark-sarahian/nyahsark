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

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_taxonomy_schedule_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish schedule retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function proposeParishTaxonomyAppointment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish scheduling is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.intakeRequestId !== 'string' || !ID_PATTERN.test(input.intakeRequestId)) {
    invalid('Intake request is invalid');
  }
  if (!Number.isSafeInteger(input?.proposedStartAt) || input.proposedStartAt < 0) {
    invalid('Proposed start is invalid');
  }
  const timezone = textField(input.timezone || 'America/New_York', 'Timezone', {min: 1, max: 64});
  const intake = await database.prepare(
    'SELECT id,status FROM parish_taxonomy_intake_requests WHERE id=?'
  ).bind(input.intakeRequestId).first();
  if (!intake) throw new HttpError(404, 'Intake request not found');
  if (intake.status !== 'SUBMITTED' && intake.status !== 'NEEDS_INFO') {
    throw new HttpError(409, 'Intake request is not schedulable');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-appointment.v1',
    intake_request_id: intake.id,
    proposed_start_at: input.proposedStartAt,
    timezone,
    status: 'PROPOSED',
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-appointment-propose.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const conflict = await database.prepare(
    `SELECT id FROM parish_taxonomy_appointments
     WHERE intake_request_id=? AND proposed_start_at=? AND status IN ('PROPOSED','ACCEPTED')`
  ).bind(intake.id, input.proposedStartAt).first();
  if (conflict) throw new HttpError(409, 'Appointment slot conflict');
  const appointmentId = `paxappt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const noticeId = `paxnote-${(await sha256Hex(`${input.requestId}\nnotice`)).slice(0, 32)}`;
  const commandId = `paxscmd-${(await sha256Hex(`${input.requestId}\npropose`)).slice(0, 32)}`;
  const result = {
    appointment_id: appointmentId,
    intake_request_id: intake.id,
    proposed_start_at: input.proposedStartAt,
    timezone,
    status: 'PROPOSED',
    notice_queued: true,
    live_email_sent: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_taxonomy_appointments(
        id,intake_request_id,proposed_start_at,timezone,status,content_hash
      ) VALUES(?,?,?,?,'PROPOSED',?)`
    ).bind(appointmentId, intake.id, input.proposedStartAt, timezone, contentHash),
    database.prepare(
      `INSERT INTO parish_taxonomy_notice_outbox(
        id,appointment_id,channel,status,live_email_sent,body_preview,content_hash
      ) VALUES(?,?,'IN_APP','QUEUED',0,?,?)`
    ).bind(noticeId, appointmentId, 'Appointment proposed (in-app only)', contentHash),
    database.prepare(
      `INSERT INTO parish_taxonomy_schedule_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PROPOSE_APPOINTMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function acceptParishTaxonomyAppointment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish scheduling is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.appointmentId !== 'string' || !ID_PATTERN.test(input.appointmentId)) {
    invalid('Appointment is invalid');
  }
  const appointment = await database.prepare(
    `SELECT a.id,a.status,a.intake_request_id,r.requester_subject
     FROM parish_taxonomy_appointments a
     JOIN parish_taxonomy_intake_requests r ON r.id=a.intake_request_id
     WHERE a.id=?`
  ).bind(input.appointmentId).first();
  if (!appointment) throw new HttpError(404, 'Appointment not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== appointment.requester_subject) {
    throw new HttpError(403, 'Requester authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-appointment-accept.v1',
    appointment_id: appointment.id,
    status: 'ACCEPTED',
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-taxonomy-appointment-accept-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (appointment.status !== 'PROPOSED') throw new HttpError(409, 'Appointment is not proposed');
  const commandId = `paxscmd-${(await sha256Hex(`${input.requestId}\naccept`)).slice(0, 32)}`;
  const noticeId = `paxnote-${(await sha256Hex(`${input.requestId}\naccept-notice`)).slice(0, 32)}`;
  const result = {
    appointment_id: appointment.id,
    intake_request_id: appointment.intake_request_id,
    status: 'ACCEPTED',
    live_email_sent: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE parish_taxonomy_appointments
       SET status='ACCEPTED',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='PROPOSED'`
    ).bind(contentHash, appointment.id),
    database.prepare(
      `INSERT INTO parish_taxonomy_notice_outbox(
        id,appointment_id,channel,status,live_email_sent,body_preview,content_hash
      ) VALUES(?,?,'IN_APP','QUEUED',0,?,?)`
    ).bind(noticeId, appointment.id, 'Appointment accepted (in-app only)', contentHash),
    database.prepare(
      `INSERT INTO parish_taxonomy_schedule_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ACCEPT_APPOINTMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
