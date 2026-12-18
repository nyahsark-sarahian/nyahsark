import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const ORDER_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const FULFILLMENT = new Set([
  'UNFULFILLED', 'PROCESSING', 'PARTIALLY_FULFILLED', 'SHIPPED', 'DELIVERED',
  'CANCELLED', 'ON_HOLD', 'UNKNOWN'
]);
const STAFF_ROLES = new Set(['OWNER', 'OPERATIONS', 'FINANCE']);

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

function textField(value, label, {min = 0, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function optionalText(value, label, max) {
  if (value == null || value === '') return '';
  return textField(value, label, {min: 0, max});
}

function staffRole(value) {
  const role = typeof value === 'string' ? value.toUpperCase() : 'OWNER';
  if (!STAFF_ROLES.has(role)) invalid('Staff role is invalid');
  return role;
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Hebrew/Jewish staff orders are not available');
  }
}

function refuseLiveSideEffects(input) {
  if (input?.liveEmailSent === true || input?.liveRefundExecuted === true || input?.executeRefund === true) {
    throw new HttpError(400, 'Live refund and email stay off');
  }
}

function refuseNonFinanceRefund(input, role) {
  if ((input?.executeRefund === true || input?.liveRefundExecuted === true) && role === 'OPERATIONS') {
    throw new HttpError(403, 'Non-finance role cannot refund');
  }
}

function refuseStorefrontMove(input) {
  if (input?.targetStorefrontKey && input.targetStorefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(400, 'Storefront origin is immutable');
  }
  if (input?.storefrontMoved === true) {
    throw new HttpError(400, 'Storefront origin is immutable');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_staff_order_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Staff-order retry conflicts with the original request');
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

function staffItem(row) {
  return {
    order_reference: row.order_ref,
    storefront_key: row.storefront_key,
    version: Number(row.version),
    financial_state: row.financial_state,
    fulfillment_state: row.fulfillment_state,
    pending_not_paid: row.financial_state === 'PENDING',
    paid: Number(row.paid) === 1 && row.financial_state === 'PAID',
    currency: row.currency,
    total_cents: row.total_cents == null ? null : Number(row.total_cents),
    seller_display_name: row.seller_display_name,
    recipient: {
      name_masked: row.recipient_name_masked,
      locality: row.recipient_locality,
      region: row.recipient_region,
      country: row.recipient_country
    },
    live_refund_executed: false,
    live_email_sent: false,
    storefront_moved: false
  };
}

export async function listCatholicStaffOrders(database, {storefrontKey, fulfillmentState} = {}, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Staff orders are temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(storefrontKey);
  let fulfillment = null;
  if (fulfillmentState) {
    fulfillment = typeof fulfillmentState === 'string' ? fulfillmentState.toUpperCase() : '';
    if (!FULFILLMENT.has(fulfillment)) invalid('Fulfillment state is invalid');
  }
  const rows = fulfillment
    ? (await database.prepare(
      `SELECT order_ref,storefront_key,version,financial_state,fulfillment_state,paid,currency,total_cents,
              seller_display_name,recipient_name_masked,recipient_locality,recipient_region,recipient_country
       FROM commerce_customer_order_snapshots
       WHERE storefront_key='CATHOLIC_CHRISTIAN' AND fulfillment_state=?
       ORDER BY updated_at DESC LIMIT 50`
    ).bind(fulfillment).all()).results
    : (await database.prepare(
      `SELECT order_ref,storefront_key,version,financial_state,fulfillment_state,paid,currency,total_cents,
              seller_display_name,recipient_name_masked,recipient_locality,recipient_region,recipient_country
       FROM commerce_customer_order_snapshots
       WHERE storefront_key='CATHOLIC_CHRISTIAN'
       ORDER BY updated_at DESC LIMIT 50`
    ).all()).results;
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_orders_invented: false,
    items: (rows || []).map(staffItem),
    live_refund_executed: false,
    live_email_sent: false
  };
}

export async function getCatholicStaffOrder(database, orderRef, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Staff orders are temporarily unavailable');
  requireOwner(actor);
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const row = await database.prepare(
    `SELECT order_ref,storefront_key,version,financial_state,fulfillment_state,paid,currency,total_cents,
            seller_display_name,recipient_name_masked,recipient_locality,recipient_region,recipient_country
     FROM commerce_customer_order_snapshots WHERE order_ref=?`
  ).bind(orderRef).first();
  if (!row || row.storefront_key !== 'CATHOLIC_CHRISTIAN') throw new HttpError(404, 'Order not found');
  return staffItem(row);
}

export async function updateCatholicStaffFulfillment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Staff orders are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  refuseHebrew(input.storefrontKey);
  const role = staffRole(input.staffRole);
  refuseNonFinanceRefund(input, role);
  refuseLiveSideEffects(input);
  refuseStorefrontMove(input);
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  const nextState = typeof input.fulfillmentState === 'string' ? input.fulfillmentState.toUpperCase() : '';
  if (!FULFILLMENT.has(nextState)) invalid('Fulfillment state is invalid');
  const expectedVersion = Number(input.expectedVersion);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) invalid('Version is invalid');
  const note = optionalText(input.note, 'Note', 400);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.staff-order-fulfillment.v1',
    request_id: input.requestId,
    order_ref: input.orderRef,
    expected_version: expectedVersion,
    fulfillment_state: nextState,
    staff_role: role,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const row = await database.prepare(
    `SELECT order_ref,storefront_key,version,fulfillment_state
     FROM commerce_customer_order_snapshots WHERE order_ref=?`
  ).bind(input.orderRef).first();
  if (!row || row.storefront_key !== 'CATHOLIC_CHRISTIAN') throw new HttpError(404, 'Order not found');
  if (Number(row.version) !== expectedVersion) throw new HttpError(409, 'Staff-order version conflict');
  const result = {
    order_reference: row.order_ref,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    version: expectedVersion + 1,
    fulfillment_state: nextState,
    previous_fulfillment_state: row.fulfillment_state,
    storefront_moved: false,
    live_refund_executed: false,
    live_email_sent: false
  };
  const commandId = `staffcmd-${(await sha256Hex(`${input.requestId}\nfulfill`)).slice(0, 32)}`;
  const auditId = `staffaud-${(await sha256Hex(`${input.requestId}\naudit`)).slice(0, 32)}`;
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `UPDATE commerce_customer_order_snapshots
       SET fulfillment_state=?, version=?, updated_at=unixepoch()
       WHERE order_ref=? AND version=? AND storefront_key='CATHOLIC_CHRISTIAN'`
    ).bind(nextState, expectedVersion + 1, row.order_ref, expectedVersion),
    database.prepare(
      `INSERT INTO commerce_staff_order_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPDATE_FULFILLMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result)),
    database.prepare(
      `INSERT INTO commerce_staff_order_audit(
        id,order_ref,storefront_key,action,from_fulfillment,to_fulfillment,note,staff_role,actor_subject
      ) VALUES(?,?,?,'UPDATE_FULFILLMENT',?,?,?,?,?)`
    ).bind(auditId, row.order_ref, 'CATHOLIC_CHRISTIAN', row.fulfillment_state, nextState, note, role, actor.subject)
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function exportCatholicStaffOrders(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Staff orders are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  refuseHebrew(input.storefrontKey);
  const role = staffRole(input.staffRole);
  refuseNonFinanceRefund(input, role);
  refuseLiveSideEffects(input);
  refuseStorefrontMove(input);
  const listed = await listCatholicStaffOrders(database, {
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    fulfillmentState: input.fulfillmentState
  }, actor);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.staff-order-export.v1',
    request_id: input.requestId,
    fulfillment_state: input.fulfillmentState || '',
    staff_role: role,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const result = {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_orders_invented: false,
    item_count: listed.items.length,
    items: listed.items,
    live_refund_executed: false,
    live_email_sent: false
  };
  const stored = {
    storefront_key: result.storefront_key,
    hebrew_orders_invented: false,
    item_count: result.item_count,
    live_refund_executed: false,
    live_email_sent: false
  };
  const commandId = `staffcmd-${(await sha256Hex(`${input.requestId}\nexport`)).slice(0, 32)}`;
  const auditId = `staffaud-${(await sha256Hex(`${input.requestId}\naudit`)).slice(0, 32)}`;
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `INSERT INTO commerce_staff_order_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'EXPORT_STAFF_ORDERS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(stored)),
    database.prepare(
      `INSERT INTO commerce_staff_order_audit(
        id,order_ref,storefront_key,action,from_fulfillment,to_fulfillment,note,staff_role,actor_subject
      ) VALUES(?,?,?,'EXPORT_STAFF_ORDERS','NONE','NONE',?,?,?)`
    ).bind(auditId, null, 'CATHOLIC_CHRISTIAN', 'Staff JSON export. Live email no.', role, actor.subject)
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function listStaffOrderAudits(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Staff orders are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,order_ref,action,from_fulfillment,to_fulfillment,note,staff_role,actor_subject
     FROM commerce_staff_order_audit
     WHERE actor_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_email_sent: false,
    live_refund_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      audit_id: row.id,
      order_ref: row.order_ref,
      status: row.action,
      from_fulfillment: row.from_fulfillment,
      to_fulfillment: row.to_fulfillment,
      note: row.note,
      staff_role: row.staff_role,
      actor_subject: row.actor_subject,
      live_email_sent: false,
      live_refund_executed: false
    }))
  };
}

export async function listCatholicStaffOrderAudit(database, orderRef, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Staff orders are temporarily unavailable');
  requireOwner(actor);
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const rows = (await database.prepare(
    `SELECT id,order_ref,storefront_key,action,from_fulfillment,to_fulfillment,note,staff_role,
            live_refund_executed,live_email_sent,storefront_moved,created_at
     FROM commerce_staff_order_audit WHERE order_ref=? ORDER BY created_at ASC LIMIT 50`
  ).bind(orderRef).all()).results || [];
  return {
    order_reference: orderRef,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    items: rows.map((row) => ({
      audit_id: row.id,
      action: row.action,
      from_fulfillment: row.from_fulfillment,
      to_fulfillment: row.to_fulfillment,
      note: row.note,
      staff_role: row.staff_role,
      storefront_moved: Number(row.storefront_moved) === 1,
      live_refund_executed: false,
      live_email_sent: false,
      created_at: row.created_at
    })),
    live_refund_executed: false,
    live_email_sent: false
  };
}
