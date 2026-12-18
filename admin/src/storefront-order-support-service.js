import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const ORDER_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CARRIER = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;
const SUBJECT = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SHIPMENT_STATUSES = new Set(['CREATED', 'IN_TRANSIT', 'DELIVERED', 'EXCEPTION']);
const OPEN_CASE_STATUSES = new Set(['OPEN', 'ASSIGNED', 'AWAITING_CUSTOMER']);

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

function requireMember(actor) {
  if (!actor?.subject || !SUBJECT.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  return actor.subject;
}

function refuseLiveSideEffects(input) {
  if (input?.liveEmailSent === true || input?.liveRefundExecuted === true || input?.executeRefund === true) {
    throw new HttpError(400, 'Live refund and email stay off');
  }
}

function refuseHebrewStorefront(input) {
  if (input?.storefrontKey && input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
  }
}

async function requireMemberOrderSnapshot(database, orderRef, subject) {
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const snapshot = await database.prepare(
    `SELECT order_ref,customer_subject
     FROM commerce_customer_order_snapshots
     WHERE order_ref=? AND customer_subject=? AND storefront_key='CATHOLIC_CHRISTIAN'`
  ).bind(orderRef, subject).first();
  if (!snapshot) throw new HttpError(404, 'Order not found');
  return snapshot;
}

function mapSupportMessages(rows) {
  return (rows?.results ?? rows ?? []).map((row) => ({
    message_id: row.id,
    author_role: row.author_role,
    body_summary: row.body_summary,
    created_at: Number(row.created_at)
  }));
}

function textField(value, label, {min, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_order_support_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Order-support retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function queueOrderConfirmation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Order confirmations are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  const summary = textField(
    `Confirmation for ${input.orderRef}; no payment instrument data included.`,
    'Payload summary', {min: 8, max: 400}
  );
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.order-confirmation.v1',
    order_ref: input.orderRef, delivery_channel: 'EMAIL_OUTBOX', status: 'QUEUED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.order-confirmation-queue.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const confirmationId = `cconf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\nconfirm`)).slice(0, 32)}`;
  const result = {
    confirmation_id: confirmationId,
    order_ref: input.orderRef,
    delivery_channel: 'EMAIL_OUTBOX',
    status: 'QUEUED',
    live_email_sent: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_order_confirmations(
        id,order_ref,storefront_id,delivery_channel,status,payload_summary,content_hash
      ) VALUES(?,?,?,'EMAIL_OUTBOX','QUEUED',?,?)`
    ).bind(confirmationId, input.orderRef, CATHOLIC_STOREFRONT_ID, summary, contentHash),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'QUEUE_CONFIRMATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOrderConfirmations(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Order confirmations are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,order_ref,delivery_channel,status,payload_summary
     FROM commerce_order_confirmations
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      confirmation_id: row.id,
      order_ref: row.order_ref,
      delivery_channel: row.delivery_channel,
      status: row.status,
      payload_summary: row.payload_summary,
      live_email_sent: false
    }))
  };
}

export async function openSupportCase(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Support cases are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  const subject = textField(input.subjectSummary, 'Subject summary', {min: 4, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.support-case.v1',
    order_ref: input.orderRef, status: 'OPEN', subject_summary: subject, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.support-case-open.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const caseId = `csup-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\ncase`)).slice(0, 32)}`;
  const result = {
    case_id: caseId,
    order_ref: input.orderRef,
    status: 'OPEN',
    subject_summary: subject,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_support_cases(
        id,order_ref,storefront_id,status,subject_summary,content_hash
      ) VALUES(?,?,?,'OPEN',?,?)`
    ).bind(caseId, input.orderRef, CATHOLIC_STOREFRONT_ID, subject, contentHash),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_SUPPORT_CASE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listSupportCases(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Support cases are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,order_ref,status,subject_summary
     FROM commerce_support_cases
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      case_id: row.id,
      order_ref: row.order_ref,
      status: row.status,
      subject_summary: row.subject_summary,
      live_email_sent: false
    }))
  };
}

export async function addSupportCaseMessage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Support cases are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  if (input.authorRole !== 'CUSTOMER' && input.authorRole !== 'STAFF') invalid('Author role is invalid');
  const body = textField(input.bodySummary, 'Body summary', {min: 1, max: 400});
  const supportCase = await database.prepare(
    'SELECT id,status FROM commerce_support_cases WHERE id=?'
  ).bind(input.caseId).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  if (supportCase.status === 'CLOSED') throw new HttpError(409, 'Closed cases cannot accept messages');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.support-case-message.v1',
    case_id: supportCase.id, author_role: input.authorRole, body_summary: body
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.support-case-message-add.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const messageId = `csupmsg-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\nmsg`)).slice(0, 32)}`;
  const result = {
    message_id: messageId,
    case_id: supportCase.id,
    author_role: input.authorRole,
    body_summary: body,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_support_case_messages(id,case_id,author_role,body_summary)
       VALUES(?,?,?,?)`
    ).bind(messageId, supportCase.id, input.authorRole, body),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_SUPPORT_MESSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listSupportCaseMessages(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Support cases are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,case_id,author_role,body_summary
     FROM commerce_support_case_messages
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      message_id: row.id,
      case_id: row.case_id,
      status: row.author_role,
      body_summary: row.body_summary,
      live_email_sent: false
    }))
  };
}

export async function requestOrderRefund(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Refunds are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  const capturedTotalCents = Number(input.capturedTotalCents);
  const requestedCents = Number(input.requestedCents);
  if (!Number.isInteger(capturedTotalCents) || capturedTotalCents < 0 || capturedTotalCents > 100_000_000) {
    invalid('Captured total cents are invalid');
  }
  if (!Number.isInteger(requestedCents) || requestedCents < 1 || requestedCents > 100_000_000) invalid('Requested cents are invalid');
  if (requestedCents > capturedTotalCents) throw new HttpError(409, 'Refund cannot exceed captured total');
  const reason = textField(input.reasonSummary, 'Reason summary', {min: 4, max: 240});
  const priorRefunds = await database.prepare(
    `SELECT coalesce(sum(coalesce(approved_cents,requested_cents)),0) AS total
     FROM commerce_refund_requests
     WHERE order_ref=? AND status IN ('REQUESTED','APPROVED','PROVIDER_PENDING','CONFIRMED')`
  ).bind(input.orderRef).first();
  if ((priorRefunds?.total || 0) + requestedCents > capturedTotalCents) {
    throw new HttpError(409, 'Refund would exceed remaining refundable total');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.refund-request.v1',
    order_ref: input.orderRef, captured_total_cents: capturedTotalCents,
    requested_cents: requestedCents, status: 'REQUESTED', reason_summary: reason, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.refund-request-create.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const refundId = `crefund-${(await sha256Hex(input.requestId)).slice(0, 30)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\nrefund`)).slice(0, 32)}`;
  const result = {
    refund_id: refundId,
    order_ref: input.orderRef,
    captured_total_cents: capturedTotalCents,
    requested_cents: requestedCents,
    status: 'REQUESTED',
    provider_action: 'NONE',
    live_refund_executed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_refund_requests(
        id,order_ref,storefront_id,captured_total_cents,requested_cents,approved_cents,status,reason_summary,provider_action,content_hash
      ) VALUES(?,?,?,?,?,NULL,'REQUESTED',?,'NONE',?)`
    ).bind(refundId, input.orderRef, CATHOLIC_STOREFRONT_ID, capturedTotalCents, requestedCents, reason, contentHash),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REQUEST_REFUND',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOrderRefundRequests(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Refunds are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,order_ref,captured_total_cents,requested_cents,approved_cents,status,reason_summary,provider_action
     FROM commerce_refund_requests
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    live_refund_executed: false,
    payment_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      refund_id: row.id,
      order_ref: row.order_ref,
      captured_total_cents: Number(row.captured_total_cents),
      requested_cents: Number(row.requested_cents),
      approved_cents: row.approved_cents == null ? null : Number(row.approved_cents),
      status: row.status,
      reason_summary: row.reason_summary,
      provider_action: row.provider_action,
      live_refund_executed: false,
      payment_executed: false
    }))
  };
}

export async function approveOrderRefund(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Refunds are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.refundId !== 'string' || !ID_PATTERN.test(input.refundId)) invalid('Refund is invalid');
  const approvedCents = Number(input.approvedCents);
  if (!Number.isInteger(approvedCents) || approvedCents < 1 || approvedCents > 100_000_000) invalid('Approved cents are invalid');
  const refund = await database.prepare(
    'SELECT id,order_ref,requested_cents,status FROM commerce_refund_requests WHERE id=?'
  ).bind(input.refundId).first();
  if (!refund) throw new HttpError(404, 'Refund request not found');
  if (refund.status !== 'REQUESTED') throw new HttpError(409, 'Only requested refunds can be approved');
  if (approvedCents > refund.requested_cents) throw new HttpError(409, 'Approved amount cannot exceed requested amount');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.refund-approve.v1',
    refund_id: refund.id, approved_cents: approvedCents, status: 'APPROVED',
    provider_action: 'BLOCKED_LIVE', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.refund-approve.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const result = {
    refund_id: refund.id,
    order_ref: refund.order_ref,
    approved_cents: approvedCents,
    status: 'APPROVED',
    provider_action: 'BLOCKED_LIVE',
    live_refund_executed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE commerce_refund_requests
       SET approved_cents=?, status='APPROVED', provider_action='BLOCKED_LIVE', content_hash=?
       WHERE id=? AND status='REQUESTED'`
    ).bind(approvedCents, contentHash, refund.id),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE_REFUND',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createOrderShipment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Shipments are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  if (typeof input?.carrierCode !== 'string' || !CARRIER.test(input.carrierCode)) invalid('Carrier code is invalid');
  const tracking = textField(input.trackingReference, 'Tracking reference', {min: 4, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.order-shipment.v1',
    order_ref: input.orderRef, carrier_code: input.carrierCode, tracking_reference: tracking,
    status: 'CREATED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.order-shipment-create.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const shipmentId = `cship-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\nship`)).slice(0, 32)}`;
  const result = {
    shipment_id: shipmentId,
    order_ref: input.orderRef,
    carrier_code: input.carrierCode,
    tracking_reference: tracking,
    status: 'CREATED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_order_shipments(
        id,order_ref,storefront_id,carrier_code,tracking_reference,status,content_hash
      ) VALUES(?,?,?,?,?,'CREATED',?)`
    ).bind(shipmentId, input.orderRef, CATHOLIC_STOREFRONT_ID, input.carrierCode, tracking, contentHash),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_SHIPMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

// Customer tracking lookup: both order_ref and tracking_reference are required (no open enumeration).
// This returns Nyah's Ark shipment status only. No carrier API is called.
export async function getCatholicOrderShipmentStatus(database, {orderRef, trackingReference} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Shipments are temporarily unavailable');
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const tracking = textField(trackingReference, 'Tracking reference', {min: 4, max: 80});
  const row = await database.prepare(
    `SELECT id,order_ref,storefront_id,carrier_code,tracking_reference,status,created_at
     FROM commerce_order_shipments
     WHERE order_ref=? AND tracking_reference=? AND storefront_id=?`
  ).bind(orderRef, tracking, CATHOLIC_STOREFRONT_ID).first();
  if (!row) throw new HttpError(404, 'Shipment not found');
  return {
    shipment_id: row.id,
    order_ref: row.order_ref,
    carrier_code: row.carrier_code,
    tracking_reference: row.tracking_reference,
    status: row.status,
    created_at: Number(row.created_at),
    faith_scope: 'CATHOLIC',
    carrier_api_called: false,
    live_carrier_tracking: false,
    notice: 'This is the Catholic storefront shipment record only. Live carrier tracking is not called from this page.'
  };
}

export function publicShipmentStatusContract(result) {
  const unavailable = () => { throw new HttpError(502, 'Shipment status is unavailable'); };
  if (!result || typeof result !== 'object' || Array.isArray(result)) unavailable();
  if (typeof result.order_ref !== 'string' || !ORDER_REF.test(result.order_ref)) unavailable();
  if (typeof result.carrier_code !== 'string' || !CARRIER.test(result.carrier_code)) unavailable();
  if (typeof result.status !== 'string' || !SHIPMENT_STATUSES.has(result.status)) unavailable();
  if (result.faith_scope !== 'CATHOLIC' || result.carrier_api_called !== false || result.live_carrier_tracking !== false) unavailable();
  if (!Number.isSafeInteger(result.created_at) || result.created_at < 0 || result.created_at > 10_000_000_000) unavailable();
  let tracking;
  try { tracking = textField(result.tracking_reference, 'Tracking reference', {min: 4, max: 80}); }
  catch { unavailable(); }
  if (tracking !== result.tracking_reference) unavailable();
  return {
    order_reference: result.order_ref,
    status: result.status,
    carrier_code: result.carrier_code,
    tracking_reference_masked: `••••${Array.from(tracking).slice(-4).join('')}`,
    recorded_at: result.created_at,
    carrier_api_called: false
  };
}

export function publicSupportIntakeContract(result, expectedOperationId) {
  const unavailable = () => { throw new HttpError(502, 'Support case receipt is unavailable'); };
  if (!result || typeof result !== 'object' || Array.isArray(result)) unavailable();
  if (typeof result.case_id !== 'string' || !ID_PATTERN.test(result.case_id)) unavailable();
  if (typeof result.operation_id !== 'string' || !ID_PATTERN.test(result.operation_id)) unavailable();
  if (result.operation_id !== expectedOperationId || result.status !== 'OPEN') unavailable();
  if (result.initial_message_received !== true || result.live_email_sent !== false) unavailable();
  return {
    status: 'OPEN',
    case_id: result.case_id,
    operation_id: result.operation_id,
    initial_message_received: true,
    live_email_sent: false
  };
}

export async function listCatholicOrderShipments(database, orderRef, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Shipments are temporarily unavailable');
  requireOwner(actor);
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const rows = await database.prepare(
    `SELECT id,order_ref,carrier_code,tracking_reference,status,created_at
     FROM commerce_order_shipments
     WHERE order_ref=? AND storefront_id=?
     ORDER BY created_at DESC,id ASC`
  ).bind(orderRef, CATHOLIC_STOREFRONT_ID).all();
  return {
    order_ref: orderRef,
    faith_scope: 'CATHOLIC',
    carrier_api_called: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      shipment_id: row.id,
      carrier_code: row.carrier_code,
      tracking_reference: row.tracking_reference,
      status: row.status,
      created_at: Number(row.created_at)
    }))
  };
}

function canonicalShipmentProof({orderRef, trackingReference}) {
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const tracking = textField(trackingReference, 'Tracking reference', {min: 4, max: 80});
  return {orderRef, trackingReference: tracking};
}

async function requireShipmentProof(database, input) {
  const {orderRef, trackingReference} = canonicalShipmentProof(input);
  const shipment = await database.prepare(
    `SELECT id,order_ref,tracking_reference
     FROM commerce_order_shipments
     WHERE order_ref=? AND tracking_reference=? AND storefront_id=?`
  ).bind(orderRef, trackingReference, CATHOLIC_STOREFRONT_ID).first();
  if (!shipment) throw new HttpError(404, 'Shipment not found');
  return {orderRef: shipment.order_ref, trackingReference: shipment.tracking_reference};
}

// Public customer service: open a case only when order_ref + tracking_reference both match.
export async function openPublicSupportCase(database, input = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support cases are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const proof = await requireShipmentProof(database, input);
  const subject = textField(input.subjectSummary, 'Subject summary', {min: 4, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.public-support-case.v1',
    order_ref: proof.orderRef,
    tracking_reference: proof.trackingReference,
    status: 'OPEN',
    subject_summary: subject,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.public-support-case-open.v1',
    request_id: input.requestId,
    content_hash: contentHash
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const caseId = `csup-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\npublic-case`)).slice(0, 32)}`;
  const result = {
    case_id: caseId,
    order_ref: proof.orderRef,
    status: 'OPEN',
    subject_summary: subject,
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    notice: 'Catholic storefront customer service case opened. Staff follow-up stays in-app until live email is authorized.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_support_cases(
        id,order_ref,storefront_id,status,subject_summary,content_hash
      ) VALUES(?,?,?,'OPEN',?,?)`
    ).bind(caseId, proof.orderRef, CATHOLIC_STOREFRONT_ID, subject, contentHash),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_PUBLIC_SUPPORT_CASE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

// Public case intake is one atomic operation: a case without its initial
// customer message is never committed, and an exact retry returns one receipt.
export async function openPublicSupportCaseIntake(database, input = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support cases are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const requestedProof = canonicalShipmentProof(input);
  const subject = textField(input.subjectSummary, 'Subject summary', {min: 4, max: 160});
  const body = textField(input.bodySummary, 'Body summary', {min: 1, max: 400});
  const caseContentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.public-support-case.v2',
    order_ref: requestedProof.orderRef,
    tracking_reference: requestedProof.trackingReference,
    status: 'OPEN',
    subject_summary: subject,
    faith_scope: 'CATHOLIC'
  }));
  const messageContentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.public-support-case-message.v2',
    author_role: 'CUSTOMER',
    body_summary: body,
    order_ref: requestedProof.orderRef
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.public-support-case-intake.v1',
    request_id: input.requestId,
    case_content_hash: caseContentHash,
    message_content_hash: messageContentHash
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const proof = await requireShipmentProof(database, requestedProof);
  const caseId = `csup-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const messageId = `csupmsg-${(await sha256Hex(`${input.requestId}\ninitial-message`)).slice(0, 28)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\npublic-intake`)).slice(0, 32)}`;
  const result = {
    status: 'OPEN',
    case_id: caseId,
    operation_id: input.requestId,
    initial_message_received: true,
    live_email_sent: false
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO commerce_support_cases(
          id,order_ref,storefront_id,status,subject_summary,content_hash
        ) VALUES(?,?,?,'OPEN',?,?)`
      ).bind(caseId, proof.orderRef, CATHOLIC_STOREFRONT_ID, subject, caseContentHash),
      database.prepare(
        `INSERT INTO commerce_support_case_messages(id,case_id,author_role,body_summary)
         VALUES(?,?,'CUSTOMER',?)`
      ).bind(messageId, caseId, body),
      database.prepare(
        `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'OPEN_PUBLIC_SUPPORT_CASE',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    let winner;
    try {
      winner = await priorCommand(database, input.requestId, requestHash);
    } catch (replayError) {
      if (replayError instanceof HttpError && replayError.status === 409) throw replayError;
      throw error;
    }
    if (winner) return winner;
    throw error;
  }
  return {...result, idempotent: false};
}

export async function getPublicSupportCase(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Support cases are temporarily unavailable');
  const proof = await requireShipmentProof(database, input);
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  const supportCase = await database.prepare(
    `SELECT id,order_ref,status,subject_summary,created_at
     FROM commerce_support_cases
     WHERE id=? AND order_ref=? AND storefront_id=?`
  ).bind(input.caseId, proof.orderRef, CATHOLIC_STOREFRONT_ID).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  const messages = await database.prepare(
    `SELECT id,author_role,body_summary,created_at
     FROM commerce_support_case_messages
     WHERE case_id=?
     ORDER BY created_at ASC,id ASC`
  ).bind(supportCase.id).all();
  return {
    case_id: supportCase.id,
    order_ref: supportCase.order_ref,
    status: supportCase.status,
    subject_summary: supportCase.subject_summary,
    created_at: Number(supportCase.created_at),
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    messages: (messages?.results ?? messages ?? []).map((row) => ({
      message_id: row.id,
      author_role: row.author_role,
      body_summary: row.body_summary,
      created_at: Number(row.created_at)
    }))
  };
}

export async function addPublicSupportCaseMessage(database, input = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support cases are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const proof = await requireShipmentProof(database, input);
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  const body = textField(input.bodySummary, 'Body summary', {min: 1, max: 400});
  const supportCase = await database.prepare(
    `SELECT id,status FROM commerce_support_cases
     WHERE id=? AND order_ref=? AND storefront_id=?`
  ).bind(input.caseId, proof.orderRef, CATHOLIC_STOREFRONT_ID).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  if (supportCase.status === 'CLOSED') throw new HttpError(409, 'Closed cases cannot accept messages');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.public-support-case-message.v1',
    case_id: supportCase.id,
    author_role: 'CUSTOMER',
    body_summary: body,
    order_ref: proof.orderRef
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.public-support-case-message-add.v1',
    request_id: input.requestId,
    content_hash: contentHash
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const messageId = `csupmsg-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\npublic-msg`)).slice(0, 32)}`;
  const result = {
    message_id: messageId,
    case_id: supportCase.id,
    author_role: 'CUSTOMER',
    body_summary: body,
    live_email_sent: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_support_case_messages(id,case_id,author_role,body_summary)
       VALUES(?,?,?,?)`
    ).bind(messageId, supportCase.id, 'CUSTOMER', body),
    database.prepare(
      `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_PUBLIC_SUPPORT_MESSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getCatholicMemberSupportCase(database, orderRef, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Support cases are temporarily unavailable');
  const subject = requireMember(actor);
  refuseHebrewStorefront({storefrontKey: actor?.storefrontKey});
  const snapshot = await requireMemberOrderSnapshot(database, orderRef, subject);
  const supportCase = await database.prepare(
    `SELECT id,order_ref,status,subject_summary,created_at
     FROM commerce_support_cases
     WHERE order_ref=? AND storefront_id=?
     ORDER BY created_at DESC,id DESC`
  ).bind(snapshot.order_ref, CATHOLIC_STOREFRONT_ID).first();
  if (!supportCase) {
    return {
      status: 'NONE',
      order_ref: snapshot.order_ref,
      faith_scope: 'CATHOLIC',
      live_email_sent: false,
      live_refund_executed: false,
      messages: []
    };
  }
  const messages = await database.prepare(
    `SELECT id,author_role,body_summary,created_at
     FROM commerce_support_case_messages
     WHERE case_id=?
     ORDER BY created_at ASC,id ASC`
  ).bind(supportCase.id).all();
  return {
    case_id: supportCase.id,
    order_ref: supportCase.order_ref,
    status: supportCase.status,
    subject_summary: supportCase.subject_summary,
    created_at: Number(supportCase.created_at),
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    live_refund_executed: false,
    messages: mapSupportMessages(messages)
  };
}

export async function openCatholicMemberSupportCase(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support cases are temporarily unavailable');
  }
  const subject = requireMember(actor);
  refuseLiveSideEffects(input);
  refuseHebrewStorefront(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  const summary = textField(input.subjectSummary, 'Subject summary', {min: 4, max: 160});
  const body = textField(input.bodySummary, 'Body summary', {min: 1, max: 400});
  const caseContentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-support-case.v1',
    order_ref: input.orderRef,
    customer_subject: subject,
    status: 'OPEN',
    subject_summary: summary,
    faith_scope: 'CATHOLIC'
  }));
  const messageContentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-support-case-message.v1',
    author_role: 'CUSTOMER',
    body_summary: body,
    order_ref: input.orderRef
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-support-case-open.v1',
    request_id: input.requestId,
    case_content_hash: caseContentHash,
    message_content_hash: messageContentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const snapshot = await requireMemberOrderSnapshot(database, input.orderRef, subject);
  const openCase = await database.prepare(
    `SELECT id,status FROM commerce_support_cases
     WHERE order_ref=? AND storefront_id=? AND status IN ('OPEN','ASSIGNED','AWAITING_CUSTOMER')
     ORDER BY created_at DESC,id DESC`
  ).bind(snapshot.order_ref, CATHOLIC_STOREFRONT_ID).first();
  if (openCase) throw new HttpError(409, 'An open support case already exists for this order');
  const caseId = `csup-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const messageId = `csupmsg-${(await sha256Hex(`${input.requestId}\nmember-open`)).slice(0, 28)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\nmember-case`)).slice(0, 32)}`;
  const result = {
    status: 'OPEN',
    case_id: caseId,
    order_ref: snapshot.order_ref,
    subject_summary: summary,
    initial_message_received: true,
    live_email_sent: false,
    live_refund_executed: false,
    faith_scope: 'CATHOLIC'
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO commerce_support_cases(
          id,order_ref,storefront_id,status,subject_summary,content_hash
        ) VALUES(?,?,?,'OPEN',?,?)`
      ).bind(caseId, snapshot.order_ref, CATHOLIC_STOREFRONT_ID, summary, caseContentHash),
      database.prepare(
        `INSERT INTO commerce_support_case_messages(id,case_id,author_role,body_summary)
         VALUES(?,?,'CUSTOMER',?)`
      ).bind(messageId, caseId, body),
      database.prepare(
        `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'OPEN_MEMBER_SUPPORT_CASE',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    let winner;
    try {
      winner = await priorCommand(database, input.requestId, requestHash);
    } catch (replayError) {
      if (replayError instanceof HttpError && replayError.status === 409) throw replayError;
      throw error;
    }
    if (winner) return winner;
    throw error;
  }
  return {...result, idempotent: false};
}

export async function addCatholicMemberSupportMessage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support cases are temporarily unavailable');
  }
  const subject = requireMember(actor);
  refuseLiveSideEffects(input);
  refuseHebrewStorefront(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  const body = textField(input.bodySummary, 'Body summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-support-case-message.v1',
    order_ref: input.orderRef,
    author_role: 'CUSTOMER',
    body_summary: body,
    actor: subject
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.member-support-case-message-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const snapshot = await requireMemberOrderSnapshot(database, input.orderRef, subject);
  const supportCase = await database.prepare(
    `SELECT id,status FROM commerce_support_cases
     WHERE order_ref=? AND storefront_id=?
     ORDER BY created_at DESC,id DESC`
  ).bind(snapshot.order_ref, CATHOLIC_STOREFRONT_ID).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  if (!OPEN_CASE_STATUSES.has(supportCase.status)) {
    throw new HttpError(409, 'Closed cases cannot accept messages');
  }
  const messageId = `csupmsg-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\nmember-msg`)).slice(0, 32)}`;
  const result = {
    message_id: messageId,
    case_id: supportCase.id,
    order_ref: snapshot.order_ref,
    author_role: 'CUSTOMER',
    body_summary: body,
    live_email_sent: false,
    live_refund_executed: false,
    faith_scope: 'CATHOLIC'
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO commerce_support_case_messages(id,case_id,author_role,body_summary)
         VALUES(?,?,?,?)`
      ).bind(messageId, supportCase.id, 'CUSTOMER', body),
      database.prepare(
        `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'ADD_MEMBER_SUPPORT_MESSAGE',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    let winner;
    try {
      winner = await priorCommand(database, input.requestId, requestHash);
    } catch (replayError) {
      if (replayError instanceof HttpError && replayError.status === 409) throw replayError;
      throw error;
    }
    if (winner) return winner;
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listCatholicSupportCases(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Support cases are temporarily unavailable');
  requireOwner(actor);
  const rows = await database.prepare(
    `SELECT c.id,c.order_ref,c.status,c.subject_summary,c.created_at,
            s.financial_state,s.fulfillment_state,s.customer_subject
     FROM commerce_support_cases c
     LEFT JOIN commerce_customer_order_snapshots s
       ON s.order_ref=c.order_ref AND s.storefront_key='CATHOLIC_CHRISTIAN'
     WHERE c.storefront_id=?
     ORDER BY c.created_at DESC,c.id DESC
     LIMIT 50`
  ).bind(CATHOLIC_STOREFRONT_ID).all();
  return {
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    live_refund_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      case_id: row.id,
      order_ref: row.order_ref,
      status: row.status,
      subject_summary: row.subject_summary,
      created_at: Number(row.created_at),
      financial_state: row.financial_state || 'UNKNOWN',
      fulfillment_state: row.fulfillment_state || 'UNKNOWN',
      pending_not_paid: row.financial_state === 'PENDING',
      buyer_bound: Boolean(row.customer_subject)
    }))
  };
}

export async function getCatholicAdminSupportCase(database, caseId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Support cases are temporarily unavailable');
  requireOwner(actor);
  if (typeof caseId !== 'string' || !ID_PATTERN.test(caseId)) invalid('Case is invalid');
  const supportCase = await database.prepare(
    `SELECT id,order_ref,status,subject_summary,created_at
     FROM commerce_support_cases
     WHERE id=? AND storefront_id=?`
  ).bind(caseId, CATHOLIC_STOREFRONT_ID).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  const messages = await database.prepare(
    `SELECT id,author_role,body_summary,created_at
     FROM commerce_support_case_messages
     WHERE case_id=?
     ORDER BY created_at ASC,id ASC`
  ).bind(supportCase.id).all();
  return {
    case_id: supportCase.id,
    order_ref: supportCase.order_ref,
    status: supportCase.status,
    subject_summary: supportCase.subject_summary,
    created_at: Number(supportCase.created_at),
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    live_refund_executed: false,
    messages: mapSupportMessages(messages)
  };
}

export async function resolveCatholicSupportCase(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support cases are temporarily unavailable');
  }
  requireOwner(actor);
  refuseLiveSideEffects(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  const note = textField(input.resolutionNote || 'Resolved in-app. No refund or email was executed.', 'Resolution note', {
    min: 4, max: 240
  });
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.support-case-resolve.v1',
    case_id: input.caseId,
    status: 'RESOLVED',
    resolution_note: note,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.support-case-resolve.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const supportCase = await database.prepare(
    `SELECT id,order_ref,status FROM commerce_support_cases WHERE id=? AND storefront_id=?`
  ).bind(input.caseId, CATHOLIC_STOREFRONT_ID).first();
  if (!supportCase) throw new HttpError(404, 'Support case not found');
  if (supportCase.status === 'RESOLVED' || supportCase.status === 'CLOSED') {
    throw new HttpError(409, 'Support case is already resolved');
  }
  const commandId = `osupcmd-${(await sha256Hex(`${input.requestId}\nresolve`)).slice(0, 32)}`;
  const result = {
    case_id: supportCase.id,
    order_ref: supportCase.order_ref,
    status: 'RESOLVED',
    resolution_note: note,
    live_email_sent: false,
    live_refund_executed: false,
    faith_scope: 'CATHOLIC'
  };
  try {
    await database.batch([
      database.prepare(
        `UPDATE commerce_support_cases SET status='RESOLVED', content_hash=? WHERE id=? AND status IN ('OPEN','ASSIGNED','AWAITING_CUSTOMER')`
      ).bind(contentHash, supportCase.id),
      database.prepare(
        `INSERT INTO commerce_order_support_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'RESOLVE_SUPPORT_CASE',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    let winner;
    try {
      winner = await priorCommand(database, input.requestId, requestHash);
    } catch (replayError) {
      if (replayError instanceof HttpError && replayError.status === 409) throw replayError;
      throw error;
    }
    if (winner) return winner;
    throw error;
  }
  return {...result, idempotent: false};
}
