import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const ORDER_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/;
const OPERATION_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const SUBJECT = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CURRENCY = /^[A-Z]{3}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const FINANCIAL = new Set([
  'PENDING', 'AUTHORIZED', 'PAID', 'PAYMENT_FAILED', 'REFUND_PENDING',
  'PARTIALLY_REFUNDED', 'REFUNDED', 'DISPUTED', 'UNKNOWN'
]);
const FULFILLMENT = new Set([
  'UNFULFILLED', 'PROCESSING', 'PARTIALLY_FULFILLED', 'SHIPPED', 'DELIVERED',
  'CANCELLED', 'ON_HOLD', 'UNKNOWN'
]);
const RESOLUTIONS = new Set(['QUESTION', 'CORRECTION', 'RETURN_REVIEW']);
const DECISIONS = new Set(['UNDER_REVIEW', 'NEEDS_INFORMATION', 'APPROVED', 'DECLINED', 'CANCELLED']);
const POLICY = 'Human review is required. No refund, correction, or email is executed from this review.';

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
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

function money(value, label) {
  if (value == null) return null;
  const amount = Number(value);
  if (!Number.isInteger(amount) || amount < 0 || amount > 100_000_000) invalid(`${label} is invalid`);
  return amount;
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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_customer_order_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Customer-order retry conflicts with the original request');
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

function normalizeLines(lines) {
  if (!Array.isArray(lines) || !lines.length || lines.length > 20) invalid('Order lines are invalid');
  return lines.map((line, index) => {
    if (!line || typeof line !== 'object' || Array.isArray(line)) invalid(`Line ${index + 1} is invalid`);
    const title = textField(line.title, 'Line title', {min: 1, max: 160});
    const quantity = Number(line.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) invalid('Line quantity is invalid');
    return {
      title,
      configuration_label: optionalText(line.configuration_label || line.option_summary, 'Configuration', 200),
      seller_display_name: optionalText(line.seller_display_name, 'Seller', 120),
      quantity,
      line_total_cents: money(line.line_total_cents, 'Line total')
    };
  });
}

function publicOrder(row, review) {
  const paid = Number(row.paid) === 1 && row.financial_state === 'PAID';
  return {
    order_reference: row.order_ref,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    version: Number(row.version),
    created_at: row.created_at,
    financial_state: row.financial_state,
    fulfillment_state: row.fulfillment_state,
    paid,
    pending_not_paid: row.financial_state === 'PENDING',
    currency: row.currency,
    merchandise_subtotal_cents: row.merchandise_subtotal_cents == null ? null : Number(row.merchandise_subtotal_cents),
    shipping_cents: row.shipping_cents == null ? null : Number(row.shipping_cents),
    tax_cents: row.tax_cents == null ? null : Number(row.tax_cents),
    total_cents: row.total_cents == null ? null : Number(row.total_cents),
    lines: JSON.parse(row.lines_json),
    recipient: {
      name_masked: row.recipient_name_masked,
      email_masked: row.recipient_email_masked,
      locality: row.recipient_locality,
      region: row.recipient_region,
      country: row.recipient_country
    },
    shipment: {
      state: row.shipment_state,
      source_verified: Number(row.shipment_source_verified) === 1,
      carrier_display_name: '',
      tracking_reference_masked: '',
      tracking_url: ''
    },
    return_eligible: Number(row.return_eligible) === 1,
    return_review: review
      ? {
          state: review.state,
          reference: review.operation_reference,
          summary: review.details,
          live_refund_executed: false,
          live_email_sent: false
        }
      : {state: 'NONE', reference: '', summary: '', live_refund_executed: false, live_email_sent: false},
    support: {
      seller_display_name: row.seller_display_name,
      policy_summary: POLICY
    },
    live_refund_executed: false,
    live_email_sent: false
  };
}

async function loadOrder(database, orderRef) {
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const row = await database.prepare(
    `SELECT order_ref,customer_subject,storefront_key,version,financial_state,fulfillment_state,
            currency,merchandise_subtotal_cents,shipping_cents,tax_cents,total_cents,lines_json,
            recipient_name_masked,recipient_email_masked,recipient_locality,recipient_region,
            recipient_country,shipment_state,shipment_source_verified,seller_display_name,
            return_eligible,paid,created_at
     FROM commerce_customer_order_snapshots WHERE order_ref=?`
  ).bind(orderRef).first();
  if (!row) throw new HttpError(404, 'Order not found');
  return row;
}

async function loadReview(database, orderRef) {
  return database.prepare(
    `SELECT id,state,operation_reference,details,resolution,live_refund_executed,live_email_sent
     FROM commerce_customer_return_reviews
     WHERE order_ref=? ORDER BY updated_at DESC LIMIT 1`
  ).bind(orderRef).first();
}

export async function seedCatholicCustomerOrder(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Customer orders are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.storefrontKey && input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Hebrew/Jewish customer orders are not available');
  }
  if (input.liveRefundExecuted === true || input.liveEmailSent === true) {
    throw new HttpError(400, 'Live refund and email stay off');
  }
  if (typeof input?.orderRef !== 'string' || !ORDER_REF.test(input.orderRef)) invalid('Order reference is invalid');
  if (typeof input?.customerSubject !== 'string' || !SUBJECT.test(input.customerSubject)) {
    invalid('Customer subject is invalid');
  }
  const version = Number(input.version ?? 1);
  if (!Number.isInteger(version) || version < 1) invalid('Version is invalid');
  const financial = typeof input.financialState === 'string' ? input.financialState.toUpperCase() : 'PENDING';
  if (!FINANCIAL.has(financial)) invalid('Financial state is invalid');
  const fulfillment = typeof input.fulfillmentState === 'string' ? input.fulfillmentState.toUpperCase() : 'PROCESSING';
  if (!FULFILLMENT.has(fulfillment)) invalid('Fulfillment state is invalid');
  if (typeof input.currency !== 'string' || !CURRENCY.test(input.currency)) invalid('Currency is invalid');
  const lines = normalizeLines(input.lines);
  const paid = financial === 'PAID' || financial === 'PARTIALLY_REFUNDED' || financial === 'REFUNDED' ? 1 : 0;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.customer-order.v1',
    order_ref: input.orderRef,
    customer_subject: input.customerSubject,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    version,
    financial_state: financial,
    paid
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.customer-order-seed.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `cordcmd-${(await sha256Hex(`${input.requestId}\nseed`)).slice(0, 32)}`;
  const result = {
    order_reference: input.orderRef,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    version,
    financial_state: financial,
    paid: paid === 1,
    pending_not_paid: financial === 'PENDING',
    live_refund_executed: false,
    live_email_sent: false,
    content_hash: contentHash
  };
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `INSERT INTO commerce_customer_order_snapshots(
        order_ref,customer_subject,storefront_id,storefront_key,version,financial_state,fulfillment_state,
        currency,merchandise_subtotal_cents,shipping_cents,tax_cents,total_cents,lines_json,
        recipient_name_masked,recipient_email_masked,recipient_locality,recipient_region,recipient_country,
        shipment_state,shipment_source_verified,seller_display_name,return_eligible,paid,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).bind(
      input.orderRef,
      input.customerSubject,
      CATHOLIC_STOREFRONT_ID,
      'CATHOLIC_CHRISTIAN',
      version,
      financial,
      fulfillment,
      input.currency,
      money(input.merchandiseSubtotalCents, 'Merchandise subtotal'),
      money(input.shippingCents, 'Shipping'),
      money(input.taxCents, 'Tax'),
      money(input.totalCents, 'Total'),
      JSON.stringify(lines),
      optionalText(input.recipientNameMasked, 'Masked name', 160),
      optionalText(input.recipientEmailMasked, 'Masked email', 160),
      optionalText(input.recipientLocality, 'Locality', 80),
      optionalText(input.recipientRegion, 'Region', 80),
      optionalText(input.recipientCountry, 'Country', 80),
      optionalText(input.shipmentState, 'Shipment state', 40) || 'UNKNOWN',
      0,
      optionalText(input.sellerDisplayName, 'Seller', 120),
      input.returnEligible === false ? 0 : 1,
      paid,
      contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_customer_order_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SEED_ORDER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function listCustomerOrderSnapshots(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Customer orders are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT order_ref,customer_subject,financial_state,fulfillment_state,currency,
            merchandise_subtotal_cents,shipping_cents,tax_cents,total_cents,lines_json,paid
     FROM commerce_customer_order_snapshots
     WHERE customer_subject=?
     ORDER BY created_at DESC,order_ref ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    payment_executed: false,
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      order_ref: row.order_ref,
      customer_subject: row.customer_subject,
      status: row.financial_state,
      fulfillment_state: row.fulfillment_state,
      currency: row.currency,
      merchandise_subtotal_cents: row.merchandise_subtotal_cents == null ? null : Number(row.merchandise_subtotal_cents),
      shipping_cents: row.shipping_cents == null ? null : Number(row.shipping_cents),
      tax_cents: row.tax_cents == null ? null : Number(row.tax_cents),
      total_cents: row.total_cents == null ? null : Number(row.total_cents),
      lines_json: row.lines_json,
      paid: Number(row.paid) === 1,
      payment_executed: false,
      live_email_sent: false
    }))
  };
}

export async function getCatholicCustomerOrder(database, orderRef, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Customer orders are temporarily unavailable');
  const subject = requireMember(actor);
  const row = await loadOrder(database, orderRef);
  if (row.customer_subject !== subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(404, 'Order not found');
  }
  const review = await loadReview(database, row.order_ref);
  return publicOrder(row, review);
}

export async function requestCatholicReturnReview(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Return reviews are temporarily unavailable');
  }
  const subject = requireMember(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.resolution === 'REFUND' || input.liveRefundExecuted === true) {
    throw new HttpError(400, 'Refund actions are not requested from this review');
  }
  if (input.aiDetermination === true) throw new HttpError(400, 'AI determination is not allowed');
  const resolution = typeof input.resolution === 'string' ? input.resolution.toUpperCase() : '';
  if (!RESOLUTIONS.has(resolution)) invalid('Resolution is invalid');
  const details = textField(input.details, 'Details', {min: 12, max: 1000});
  const row = await loadOrder(database, input.orderRef);
  if (row.customer_subject !== subject) throw new HttpError(404, 'Order not found');
  if (Number(row.return_eligible) !== 1) throw new HttpError(409, 'This order is not eligible for return review');
  const expectedVersion = Number(input.expectedVersion);
  if (!Number.isInteger(expectedVersion) || expectedVersion < 1) invalid('Expected version is invalid');
  if (expectedVersion !== Number(row.version)) throw new HttpError(409, 'Order version is stale');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.customer-return-review.v1',
    order_ref: row.order_ref,
    customer_subject: subject,
    expected_version: expectedVersion,
    resolution,
    details
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.customer-return-review-request.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const existing = await loadReview(database, row.order_ref);
  if (existing && !['DECLINED', 'CANCELLED'].includes(existing.state)) {
    throw new HttpError(409, 'A return review is already open');
  }
  const reviewId = `crev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const operationReference = `RETURN-OP-${(await sha256Hex(`${input.requestId}\nop`)).slice(0, 20).toUpperCase()}`;
  const commandId = `cordcmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    status: 'received',
    operation_reference: operationReference,
    review_id: reviewId,
    order_reference: row.order_ref,
    state: 'REQUESTED',
    live_refund_executed: false,
    live_email_sent: false
  };
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `INSERT INTO commerce_customer_return_reviews(
        id,order_ref,customer_subject,expected_version,resolution,details,state,operation_reference,content_hash
      ) VALUES(?,?,?,?,?,?,'REQUESTED',?,?)`
    ).bind(reviewId, row.order_ref, subject, expectedVersion, resolution, details, operationReference, contentHash),
    database.prepare(
      `INSERT INTO commerce_customer_order_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REQUEST_RETURN_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function getCatholicCustomerOperation(database, operationReference, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Customer operations are temporarily unavailable');
  const subject = requireMember(actor);
  if (typeof operationReference !== 'string' || !OPERATION_REF.test(operationReference)) {
    invalid('Operation reference is invalid');
  }
  const review = await database.prepare(
    `SELECT operation_reference,customer_subject,state FROM commerce_customer_return_reviews
     WHERE operation_reference=?`
  ).bind(operationReference).first();
  if (!review || (review.customer_subject !== subject && actor.subject !== actor.ownerSubject)) {
    throw new HttpError(404, 'Operation not found');
  }
  return {
    status: review.state === 'REQUESTED' || review.state === 'UNDER_REVIEW' ? 'processing' : 'received',
    operation_reference: review.operation_reference,
    state: review.state,
    live_refund_executed: false,
    live_email_sent: false
  };
}

export async function listCatholicReturnReviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Return reviews are temporarily unavailable');
  requireOwner(actor);
  const rows = await database.prepare(
    `SELECT review.id,review.order_ref,review.resolution,review.details,review.state,
            review.operation_reference,review.live_refund_executed,review.decision_note,
            snapshot.financial_state,snapshot.fulfillment_state,snapshot.paid
     FROM commerce_customer_return_reviews review
     JOIN commerce_customer_order_snapshots snapshot ON snapshot.order_ref=review.order_ref
     ORDER BY review.updated_at DESC LIMIT 50`
  ).all();
  const items = (rows?.results || []).map((row) => ({
    review_id: row.id,
    order_reference: row.order_ref,
    resolution: row.resolution,
    details: row.details,
    state: row.state,
    operation_reference: row.operation_reference,
    financial_state: row.financial_state,
    fulfillment_state: row.fulfillment_state,
    pending_not_paid: row.financial_state === 'PENDING' || Number(row.paid) !== 1,
    live_refund_executed: false,
    live_email_sent: false,
    decision_note: row.decision_note
  }));
  return {items, live_refund_executed: false, live_email_sent: false};
}

export async function decideCatholicReturnReview(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Return reviews are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reviewId !== 'string' || !ID_PATTERN.test(input.reviewId)) invalid('Review is invalid');
  if (input.liveRefundExecuted === true || input.executeRefund === true) {
    throw new HttpError(400, 'Live refund stays off');
  }
  const decision = typeof input.decision === 'string' ? input.decision.toUpperCase() : '';
  if (!DECISIONS.has(decision)) invalid('Decision is invalid');
  const note = optionalText(input.decisionNote, 'Decision note', 400);
  const review = await database.prepare(
    `SELECT id,order_ref,state FROM commerce_customer_return_reviews WHERE id=?`
  ).bind(input.reviewId).first();
  if (!review) throw new HttpError(404, 'Return review not found');
  if (['APPROVED', 'DECLINED', 'CANCELLED'].includes(review.state)) {
    throw new HttpError(409, 'Closed reviews cannot be decided again');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.customer-return-review-decide.v1',
    review_id: review.id,
    decision,
    decision_note: note,
    live_refund_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.customer-return-review-decide.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `cordcmd-${(await sha256Hex(`${input.requestId}\ndecide`)).slice(0, 32)}`;
  const result = {
    review_id: review.id,
    order_reference: review.order_ref,
    state: decision,
    live_refund_executed: false,
    live_email_sent: false
  };
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `UPDATE commerce_customer_return_reviews
       SET state=?, decision_note=?, content_hash=?, updated_at=unixepoch()
       WHERE id=? AND state NOT IN ('APPROVED','DECLINED','CANCELLED')`
    ).bind(decision, note, contentHash, review.id),
    database.prepare(
      `INSERT INTO commerce_customer_order_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'DECIDE_RETURN_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}
