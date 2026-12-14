import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const ORDER_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CARRIER = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;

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

async function requireShipmentProof(database, {orderRef, trackingReference}) {
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const tracking = textField(trackingReference, 'Tracking reference', {min: 4, max: 80});
  const shipment = await database.prepare(
    `SELECT id,order_ref,tracking_reference
     FROM commerce_order_shipments
     WHERE order_ref=? AND tracking_reference=? AND storefront_id=?`
  ).bind(orderRef, tracking, CATHOLIC_STOREFRONT_ID).first();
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
