import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const REASONS = new Set(['MATERIAL_DELAY', 'CAPACITY_SHIFT', 'QUALITY_HOLD', 'CARRIER_DELAY']);
const CATHOLIC_STOREFRONT_ID = '00000000-0000-5100-8000-000000000001';

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
}

/**
 * Records that an active Catholic MTO reservation's promise date moved later.
 * Creates one immutable notice and one OPEN staff task. It never edits the
 * reservation, never moves money, never sends customer email, and never
 * shortens a promise.
 */
export async function recordMtoPromiseDelay(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MTO delay notices are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reservationId !== 'string' || !ID_PATTERN.test(input.reservationId)) invalid('Reservation is invalid');
  if (typeof input?.newPromiseDate !== 'string' || !DATE_PATTERN.test(input.newPromiseDate)) invalid('New promise date is invalid');
  if (!REASONS.has(input.reasonCode)) invalid('Delay reason is invalid');
  const reservation = await database.prepare(
    'SELECT id,storefront_id,promise_date,status FROM commerce_mto_reservations WHERE id=?'
  ).bind(input.reservationId).first();
  if (!reservation) throw new HttpError(404, 'Reservation not found');
  if (reservation.storefront_id !== CATHOLIC_STOREFRONT_ID) {
    throw new HttpError(409, 'MTO delay notices are Catholic-storefront only');
  }
  if (reservation.status !== 'ACTIVE') throw new HttpError(409, 'Only active reservations can record a promise delay');
  if (input.newPromiseDate <= reservation.promise_date) {
    throw new HttpError(409, 'A delay notice must move the promise date later');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-promise-delay.v1',
    reservation_id: reservation.id,
    previous_promise_date: reservation.promise_date,
    new_promise_date: input.newPromiseDate,
    reason_code: input.reasonCode,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-promise-delay-request.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_mto_delay_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'MTO delay retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const noticeId = `mtodelay-${(await sha256Hex(`${input.requestId}\nnotice`)).slice(0, 32)}`;
  const commandId = `mtodelaycmd-${(await sha256Hex(`${input.requestId}\nrecord`)).slice(0, 32)}`;
  const result = {
    notice_id: noticeId,
    reservation_id: reservation.id,
    previous_promise_date: reservation.promise_date,
    new_promise_date: input.newPromiseDate,
    reason_code: input.reasonCode,
    staff_task_status: 'OPEN',
    customer_notified: false,
    money_moved: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_mto_delay_notices(
        id,reservation_id,storefront_id,previous_promise_date,new_promise_date,reason_code,staff_task_status,content_hash
      ) VALUES(?,?,?,?,?,?,'OPEN',?)`
    ).bind(
      noticeId, reservation.id, CATHOLIC_STOREFRONT_ID, reservation.promise_date,
      input.newPromiseDate, input.reasonCode, contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_mto_delay_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_PROMISE_DELAY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

/**
 * Owner/staff acknowledgement of an open delay notice. Records an immutable
 * acknowledgement; it does not contact the customer or move money.
 */
export async function acknowledgeMtoDelayNotice(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MTO delay notices are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.noticeId !== 'string' || !ID_PATTERN.test(input.noticeId)) invalid('Notice is invalid');
  const notice = await database.prepare(
    'SELECT id,reservation_id,storefront_id,new_promise_date FROM commerce_mto_delay_notices WHERE id=?'
  ).bind(input.noticeId).first();
  if (!notice || notice.storefront_id !== CATHOLIC_STOREFRONT_ID) throw new HttpError(404, 'Delay notice not found');
  const actorHash = await sha256Hex(`staff-ack\n${actor.subject}`);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-promise-delay-ack.v1',
    notice_id: notice.id,
    reservation_id: notice.reservation_id,
    new_promise_date: notice.new_promise_date,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-promise-delay-ack-request.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_mto_delay_ack_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Delay acknowledgement retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const existing = await database.prepare(
    'SELECT notice_id FROM commerce_mto_delay_acknowledgements WHERE notice_id=?'
  ).bind(notice.id).first();
  if (existing) throw new HttpError(409, 'Delay notice is already acknowledged');
  const commandId = `mtoackcmd-${(await sha256Hex(`${input.requestId}\nack`)).slice(0, 32)}`;
  const result = {
    notice_id: notice.id,
    reservation_id: notice.reservation_id,
    staff_task_status: 'ACKNOWLEDGED',
    customer_notified: false,
    money_moved: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_mto_delay_acknowledgements(notice_id,storefront_id,actor_hash,content_hash)
       VALUES(?,?,?,?)`
    ).bind(notice.id, CATHOLIC_STOREFRONT_ID, actorHash, contentHash),
    database.prepare(
      `INSERT INTO commerce_mto_delay_ack_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ACKNOWLEDGE_PROMISE_DELAY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getMtoDelayNotice(database, noticeId) {
  if (!database?.prepare) throw new HttpError(503, 'MTO delay notices are temporarily unavailable');
  if (typeof noticeId !== 'string' || !ID_PATTERN.test(noticeId)) invalid('Notice is invalid');
  const row = await database.prepare(
    `SELECT id,reservation_id,previous_promise_date,new_promise_date,reason_code,staff_task_status,storefront_id
     FROM commerce_mto_delay_notices WHERE id=?`
  ).bind(noticeId).first();
  if (!row || row.storefront_id !== CATHOLIC_STOREFRONT_ID) throw new HttpError(404, 'Delay notice not found');
  const acknowledged = await database.prepare(
    'SELECT notice_id FROM commerce_mto_delay_acknowledgements WHERE notice_id=?'
  ).bind(row.id).first();
  return {
    notice_id: row.id,
    reservation_id: row.reservation_id,
    previous_promise_date: row.previous_promise_date,
    new_promise_date: row.new_promise_date,
    reason_code: row.reason_code,
    staff_task_status: acknowledged ? 'ACKNOWLEDGED' : row.staff_task_status,
    customer_notified: false,
    money_moved: false,
    faith_scope: 'CATHOLIC'
  };
}

/** Staff-only read of delay notices that still need acknowledgement. */
export async function listOpenMtoDelayTasks(database) {
  if (!database?.prepare) throw new HttpError(503, 'MTO delay notices are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT n.id,n.reservation_id,n.previous_promise_date,n.new_promise_date,n.reason_code,n.staff_task_status,n.created_at
     FROM commerce_mto_delay_notices n
     WHERE n.storefront_id=? AND n.staff_task_status='OPEN'
       AND NOT EXISTS (SELECT 1 FROM commerce_mto_delay_acknowledgements a WHERE a.notice_id=n.id)
     ORDER BY n.created_at,n.id`
  ).bind(CATHOLIC_STOREFRONT_ID).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    items: (rows?.results || []).map((row) => ({
      notice_id: row.id,
      reservation_id: row.reservation_id,
      previous_promise_date: row.previous_promise_date,
      new_promise_date: row.new_promise_date,
      reason_code: row.reason_code,
      staff_task_status: row.staff_task_status,
      created_at: Number(row.created_at)
    }))
  };
}
