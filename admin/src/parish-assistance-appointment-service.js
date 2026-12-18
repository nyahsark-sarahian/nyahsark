import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CONTACT_MODES = new Set(['IN_PERSON', 'PHONE', 'VIDEO']);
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

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function priorCommand(database, requestCmdId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_appointment_commands WHERE request_cmd_id=?'
  ).bind(requestCmdId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Parish appointment retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function listOwnerParishAppointments(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish appointments are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT a.id,a.state,a.contact_mode,a.timezone,a.starts_at,a.ends_at
     FROM parish_appointments a
     JOIN parish_assistance_requests r ON r.id=a.request_id
     JOIN parish_request_assignments g ON g.id=a.assignment_id
     WHERE r.requester_subject=? OR g.responder_subject=?
     ORDER BY a.created_at DESC,a.id ASC
     LIMIT 50`
  ).bind(actor.subject, actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      appointment_id: row.id,
      status: row.state,
      contact_mode: row.contact_mode,
      timezone: row.timezone,
      starts_at: Number(row.starts_at),
      ends_at: Number(row.ends_at)
    }))
  };
}

export async function proposeParishAppointment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish appointments are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assistanceRequestId !== 'string' || !ID_PATTERN.test(input.assistanceRequestId)) invalid('Assistance request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  if (!Number.isSafeInteger(input.startsAt) || input.startsAt <= 0) invalid('Start time is invalid');
  if (!Number.isSafeInteger(input.endsAt) || input.endsAt <= input.startsAt) invalid('End time is invalid');
  if (typeof input?.contactMode !== 'string' || !CONTACT_MODES.has(input.contactMode)) invalid('Contact mode is invalid');
  const timezone = textField(input.timezone || 'America/New_York', 'Timezone', {min: 1, max: 64});
  const actorSubject = subject(input.actorSubject || actor.subject);
  const assistance = await database.prepare(
    `SELECT id,requester_subject,status FROM parish_assistance_requests WHERE id=?`
  ).bind(input.assistanceRequestId).first();
  if (!assistance || assistance.status !== 'SUBMITTED') throw new HttpError(404, 'Parish assistance request not found');
  const assignment = await database.prepare(
    `SELECT id,request_id,responder_subject,state FROM parish_request_assignments WHERE id=?`
  ).bind(input.assignmentId).first();
  if (!assignment || assignment.request_id !== assistance.id || assignment.state !== 'ACCEPTED') {
    throw new HttpError(404, 'Accepted parish assignment not found');
  }
  if (
    actor.subject !== actor.ownerSubject
    && actorSubject !== assistance.requester_subject
    && actorSubject !== assignment.responder_subject
  ) {
    throw new HttpError(403, 'Parish appointment authorization required');
  }
  const conflict = await database.prepare(
    `SELECT id FROM parish_appointments
     WHERE assignment_id=? AND state IN ('PROPOSED','CONFIRMED')
       AND starts_at < ? AND ends_at > ?
     LIMIT 1`
  ).bind(input.assignmentId, input.endsAt, input.startsAt).first();
  if (conflict) throw new HttpError(409, 'Appointment conflicts with an existing slot');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-appointment.v1',
    request_id: assistance.id,
    assignment_id: assignment.id,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    timezone,
    contact_mode: input.contactMode,
    state: 'PROPOSED',
    version: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-appointment-propose.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const appointmentId = `parish-apt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `parish-aptcmd-${(await sha256Hex(`${input.requestId}\npropose`)).slice(0, 32)}`;
  const result = {
    appointment_id: appointmentId,
    request_id: assistance.id,
    assignment_id: assignment.id,
    starts_at: input.startsAt,
    ends_at: input.endsAt,
    timezone,
    contact_mode: input.contactMode,
    state: 'PROPOSED',
    version: 1,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_appointments(
        id,request_id,assignment_id,starts_at,ends_at,timezone,contact_mode,state,version,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'PROPOSED',1,'CATHOLIC',?)`
    ).bind(
      appointmentId,
      assistance.id,
      assignment.id,
      input.startsAt,
      input.endsAt,
      timezone,
      input.contactMode,
      contentHash
    ),
    database.prepare(
      `INSERT INTO parish_appointment_commands(
        id,request_id,appointment_id,request_cmd_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'PROPOSE',?)`
    ).bind(commandId, assistance.id, appointmentId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function confirmParishAppointment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish appointments are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.appointmentId !== 'string' || !ID_PATTERN.test(input.appointmentId)) invalid('Appointment is invalid');
  const appointment = await database.prepare(
    `SELECT a.id,a.request_id,a.assignment_id,a.state,a.version,r.requester_subject,s.responder_subject
     FROM parish_appointments a
     JOIN parish_assistance_requests r ON r.id=a.request_id
     JOIN parish_request_assignments s ON s.id=a.assignment_id
     WHERE a.id=?`
  ).bind(input.appointmentId).first();
  if (!appointment || appointment.state !== 'PROPOSED') throw new HttpError(404, 'Parish appointment not found');
  if (
    actor.subject !== actor.ownerSubject
    && actor.subject !== appointment.requester_subject
    && actor.subject !== appointment.responder_subject
  ) {
    throw new HttpError(403, 'Parish appointment authorization required');
  }
  const nextVersion = Number(appointment.version) + 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-appointment-confirm.v1',
    appointment_id: appointment.id,
    state: 'CONFIRMED',
    version: nextVersion,
    actor: actor.subject
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-appointment-confirm-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `parish-aptcmd-${(await sha256Hex(`${input.requestId}\nconfirm`)).slice(0, 32)}`;
  const result = {
    appointment_id: appointment.id,
    request_id: appointment.request_id,
    assignment_id: appointment.assignment_id,
    state: 'CONFIRMED',
    version: nextVersion,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE parish_appointments SET state='CONFIRMED',version=?,content_hash=? WHERE id=? AND state='PROPOSED'`
    ).bind(nextVersion, contentHash, appointment.id),
    database.prepare(
      `INSERT INTO parish_appointment_commands(
        id,request_id,appointment_id,request_cmd_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'CONFIRM',?)`
    ).bind(commandId, appointment.request_id, appointment.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getParishAppointment(database, appointmentId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish appointments are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof appointmentId !== 'string' || !ID_PATTERN.test(appointmentId)) throw new HttpError(404, 'Parish appointment not found');
  const appointment = await database.prepare(
    `SELECT a.id,a.request_id,a.assignment_id,a.starts_at,a.ends_at,a.timezone,a.contact_mode,a.state,a.version,
            r.requester_subject,s.responder_subject
     FROM parish_appointments a
     JOIN parish_assistance_requests r ON r.id=a.request_id
     JOIN parish_request_assignments s ON s.id=a.assignment_id
     WHERE a.id=?`
  ).bind(appointmentId).first();
  if (!appointment) throw new HttpError(404, 'Parish appointment not found');
  if (
    actor.subject !== actor.ownerSubject
    && actor.subject !== appointment.requester_subject
    && actor.subject !== appointment.responder_subject
  ) {
    throw new HttpError(403, 'Parish appointment authorization required');
  }
  return {
    appointment_id: appointment.id,
    request_id: appointment.request_id,
    assignment_id: appointment.assignment_id,
    starts_at: Number(appointment.starts_at),
    ends_at: Number(appointment.ends_at),
    timezone: appointment.timezone,
    contact_mode: appointment.contact_mode,
    state: appointment.state,
    version: Number(appointment.version)
  };
}
