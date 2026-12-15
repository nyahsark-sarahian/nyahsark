import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const ORDER_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/;
const SUBJECT = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

function requireMember(actor) {
  if (!actor?.subject || !SUBJECT.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  return actor.subject;
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Hebrew/Jewish order confirmations are not available');
  }
}

function refuseLiveEmail(input) {
  if (input?.liveEmailSent === true) {
    throw new HttpError(400, 'Live email stays off');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_snapshot_confirmation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Confirmation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function commitCommandBatch(database, statements, requestId, requestHash) {
  try {
    await database.batch(statements);
    return null;
  } catch (error) {
    const replay = await priorCommand(database, requestId, requestHash);
    if (replay) return replay;
    throw error;
  }
}

async function loadPaidSnapshot(database, orderRef) {
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const row = await database.prepare(
    `SELECT order_ref,customer_subject,storefront_key,financial_state,paid,currency,total_cents,
            merchandise_subtotal_cents,shipping_cents,tax_cents,lines_json
     FROM commerce_customer_order_snapshots WHERE order_ref=?`
  ).bind(orderRef).first();
  if (!row || row.storefront_key !== 'CATHOLIC_CHRISTIAN') throw new HttpError(404, 'Order not found');
  if (row.financial_state === 'PENDING' || Number(row.paid) !== 1) {
    throw new HttpError(400, 'Pending orders are not paid and cannot be confirmed');
  }
  if (row.financial_state !== 'PAID' && row.financial_state !== 'PARTIALLY_REFUNDED' && row.financial_state !== 'REFUNDED') {
    throw new HttpError(400, 'Order is not in a confirmed payment state');
  }
  return row;
}

function publicConfirmation(row, snapshot) {
  const lines = snapshot?.lines_json ? JSON.parse(snapshot.lines_json) : [];
  return {
    confirmation_id: row.id,
    order_reference: row.order_ref,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    status: row.status,
    delivery_channel: 'EMAIL_OUTBOX',
    payload_summary: row.payload_summary,
    currency: snapshot?.currency || null,
    total_cents: snapshot?.total_cents == null ? null : Number(snapshot.total_cents),
    merchandise_subtotal_cents: snapshot?.merchandise_subtotal_cents == null ? null : Number(snapshot.merchandise_subtotal_cents),
    shipping_cents: snapshot?.shipping_cents == null ? null : Number(snapshot.shipping_cents),
    tax_cents: snapshot?.tax_cents == null ? null : Number(snapshot.tax_cents),
    lines,
    live_email_sent: false
  };
}

export async function queueCatholicSnapshotConfirmation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Order confirmations are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  refuseHebrew(input.storefrontKey);
  refuseLiveEmail(input);
  const snapshot = await loadPaidSnapshot(database, input.orderRef);
  const summary = `Confirmation for ${snapshot.order_ref}; no payment instrument data included.`;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.snapshot-confirmation.v1',
    order_ref: snapshot.order_ref,
    customer_subject: snapshot.customer_subject,
    delivery_channel: 'EMAIL_OUTBOX',
    status: 'QUEUED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.snapshot-confirmation-queue.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const confirmationId = `sconf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sconfcmd-${(await sha256Hex(`${input.requestId}\nqueue`)).slice(0, 32)}`;
  const result = {
    confirmation_id: confirmationId,
    order_reference: snapshot.order_ref,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    delivery_channel: 'EMAIL_OUTBOX',
    status: 'QUEUED',
    live_email_sent: false
  };
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `INSERT INTO commerce_order_confirmations(
        id,order_ref,storefront_id,delivery_channel,status,payload_summary,content_hash
      ) VALUES(?,?,?,'EMAIL_OUTBOX','QUEUED',?,?)`
    ).bind(confirmationId, snapshot.order_ref, CATHOLIC_STOREFRONT_ID, summary, contentHash),
    database.prepare(
      `INSERT INTO commerce_snapshot_confirmation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'QUEUE_SNAPSHOT_CONFIRMATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function retryCatholicSnapshotConfirmation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Order confirmations are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  refuseHebrew(input.storefrontKey);
  refuseLiveEmail(input);
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.snapshot-confirmation-retry.v1',
    request_id: input.requestId,
    order_ref: input.orderRef,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const existing = await database.prepare(
    'SELECT id,order_ref,status FROM commerce_order_confirmations WHERE order_ref=?'
  ).bind(input.orderRef).first();
  if (!existing) throw new HttpError(404, 'Confirmation not found');
  const result = {
    confirmation_id: existing.id,
    order_reference: existing.order_ref,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    delivery_channel: 'EMAIL_OUTBOX',
    status: 'RETRY_QUEUED',
    duplicated: false,
    live_email_sent: false
  };
  const commandId = `sconfcmd-${(await sha256Hex(`${input.requestId}\nretry`)).slice(0, 32)}`;
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `UPDATE commerce_order_confirmations SET status='RETRY_QUEUED'
       WHERE order_ref=? AND status IN ('QUEUED','RETRY_QUEUED')`
    ).bind(existing.order_ref),
    database.prepare(
      `INSERT INTO commerce_snapshot_confirmation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RETRY_SNAPSHOT_CONFIRMATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function getCatholicMemberOrderConfirmation(database, orderRef, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Order confirmations are temporarily unavailable');
  const subject = requireMember(actor);
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const snapshot = await database.prepare(
    `SELECT order_ref,customer_subject,storefront_key,financial_state,paid,currency,total_cents,
            merchandise_subtotal_cents,shipping_cents,tax_cents,lines_json
     FROM commerce_customer_order_snapshots WHERE order_ref=?`
  ).bind(orderRef).first();
  if (!snapshot || snapshot.storefront_key !== 'CATHOLIC_CHRISTIAN') throw new HttpError(404, 'Order not found');
  if (snapshot.customer_subject !== subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(404, 'Order not found');
  }
  const row = await database.prepare(
    'SELECT id,order_ref,status,payload_summary FROM commerce_order_confirmations WHERE order_ref=?'
  ).bind(orderRef).first();
  if (!row) {
    return {
      status: 'NONE',
      order_reference: snapshot.order_ref,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      live_email_sent: false
    };
  }
  return publicConfirmation(row, snapshot);
}
