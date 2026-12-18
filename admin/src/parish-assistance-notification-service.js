import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CHANNELS = new Set(['IN_APP', 'EMAIL_QUEUED']);
const TEMPLATES = new Set([
  'REQUEST_CONFIRMATION',
  'ASSIGNMENT_NOTICE',
  'SCHEDULE_NOTICE',
  'STATUS_UPDATE'
]);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Recipient subject is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

export async function recordParishNotificationDelivery(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish notifications are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Parish notification recording requires coordinator authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assistanceRequestId !== 'string' || !ID_PATTERN.test(input.assistanceRequestId)) invalid('Assistance request is invalid');
  if (typeof input?.channel !== 'string' || !CHANNELS.has(input.channel)) invalid('Channel is invalid');
  if (typeof input?.templateCode !== 'string' || !TEMPLATES.has(input.templateCode)) invalid('Template is invalid');
  const recipient = subject(input.recipientSubject);
  const safeCopy = textField(input.safeCopy, 'Safe copy', {min: 1, max: 400});
  const assistance = await database.prepare(
    `SELECT id,status FROM parish_assistance_requests WHERE id=?`
  ).bind(input.assistanceRequestId).first();
  if (!assistance) throw new HttpError(404, 'Parish assistance request not found');
  let assignmentId = null;
  if (input.assignmentId != null && input.assignmentId !== '') {
    if (typeof input.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
    const assignment = await database.prepare(
      `SELECT id,request_id FROM parish_request_assignments WHERE id=?`
    ).bind(input.assignmentId).first();
    if (!assignment || assignment.request_id !== assistance.id) throw new HttpError(404, 'Parish assignment not found');
    assignmentId = input.assignmentId;
  }
  let appointmentId = null;
  if (input.appointmentId != null && input.appointmentId !== '') {
    if (typeof input.appointmentId !== 'string' || !ID_PATTERN.test(input.appointmentId)) invalid('Appointment is invalid');
    const appointment = await database.prepare(
      `SELECT id,request_id FROM parish_appointments WHERE id=?`
    ).bind(input.appointmentId).first();
    if (!appointment || appointment.request_id !== assistance.id) throw new HttpError(404, 'Parish appointment not found');
    appointmentId = input.appointmentId;
  }
  const deliveryState = input.channel === 'EMAIL_QUEUED' ? 'QUEUED' : 'RECORDED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-notification-delivery.v1',
    request_id: assistance.id,
    assignment_id: assignmentId,
    appointment_id: appointmentId,
    recipient_subject: recipient,
    channel: input.channel,
    template_code: input.templateCode,
    safe_copy: safeCopy,
    delivery_state: deliveryState,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-notification-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_notification_commands WHERE request_cmd_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Parish notification retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const deliveryId = `parish-ntf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `parish-ntfcmd-${(await sha256Hex(`${input.requestId}\nrecord`)).slice(0, 32)}`;
  const result = {
    delivery_id: deliveryId,
    request_id: assistance.id,
    assignment_id: assignmentId,
    appointment_id: appointmentId,
    recipient_subject: recipient,
    channel: input.channel,
    template_code: input.templateCode,
    safe_copy: safeCopy,
    delivery_state: deliveryState,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_notification_deliveries(
        id,request_id,assignment_id,appointment_id,recipient_subject,channel,template_code,safe_copy,delivery_state,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(
      deliveryId,
      assistance.id,
      assignmentId,
      appointmentId,
      recipient,
      input.channel,
      input.templateCode,
      safeCopy,
      deliveryState,
      contentHash
    ),
    database.prepare(
      `INSERT INTO parish_notification_commands(
        id,request_id,delivery_id,request_cmd_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'RECORD_DELIVERY',?)`
    ).bind(commandId, assistance.id, deliveryId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listParishNotificationDeliveries(database, assistanceRequestId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish notifications are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof assistanceRequestId !== 'string' || !ID_PATTERN.test(assistanceRequestId)) {
    throw new HttpError(404, 'Parish assistance request not found');
  }
  const assistance = await database.prepare(
    `SELECT id,requester_subject FROM parish_assistance_requests WHERE id=?`
  ).bind(assistanceRequestId).first();
  if (!assistance) throw new HttpError(404, 'Parish assistance request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== assistance.requester_subject) {
    throw new HttpError(403, 'Parish notification authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,template_code,channel,delivery_state,safe_copy,created_at
     FROM parish_notification_deliveries WHERE request_id=?
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).bind(assistanceRequestId).all();
  return {
    request_id: assistanceRequestId,
    items: (rows?.results || []).map((row) => ({
      delivery_id: row.id,
      template_code: row.template_code,
      channel: row.channel,
      delivery_state: row.delivery_state,
      safe_copy: row.safe_copy,
      created_at: Number(row.created_at)
    }))
  };
}

export async function listParishNotificationDeliveriesForOwner(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish notifications are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,request_id,recipient_subject,channel,template_code,safe_copy,delivery_state
     FROM parish_notification_deliveries
     WHERE recipient_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      delivery_id: row.id,
      request_id: row.request_id,
      recipient_subject: row.recipient_subject,
      channel: row.channel,
      template_code: row.template_code,
      safe_copy: row.safe_copy,
      delivery_state: row.delivery_state,
      live_email_sent: false
    }))
  };
}
