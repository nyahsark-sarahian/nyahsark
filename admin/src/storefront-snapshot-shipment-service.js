import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const ORDER_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/;
const SUBJECT = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CARRIER = /^[A-Z][A-Z0-9_-]{1,39}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const INVENTED = new Set(['UNKNOWN', 'TBD', 'N/A', 'NA', 'PENDING', 'PLACEHOLDER', 'TEST', '0000', 'NONE']);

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

function textField(value, label, {min, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Hebrew/Jewish shipments are not available');
  }
}

function refuseLiveCarrier(input) {
  if (input?.liveCarrierTracking === true || input?.carrierApiCalled === true) {
    throw new HttpError(400, 'Live carrier tracking stays off');
  }
}

function recordedTracking(value) {
  const tracking = textField(value, 'Tracking reference', {min: 4, max: 80});
  if (INVENTED.has(tracking.toUpperCase()) || /^0+$/.test(tracking)) {
    invalid('Tracking reference must be recorded, not invented');
  }
  return tracking;
}

function maskTracking(tracking) {
  const chars = Array.from(tracking);
  if (chars.length <= 4) return '••••';
  return `••••${chars.slice(-4).join('')}`;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_snapshot_shipment_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Shipment retry conflicts with the original request');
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

async function loadSnapshot(database, orderRef) {
  if (typeof orderRef !== 'string' || !ORDER_REF.test(orderRef)) invalid('Order reference is invalid');
  const row = await database.prepare(
    `SELECT order_ref,customer_subject,storefront_key,fulfillment_state
     FROM commerce_customer_order_snapshots WHERE order_ref=?`
  ).bind(orderRef).first();
  if (!row || row.storefront_key !== 'CATHOLIC_CHRISTIAN') throw new HttpError(404, 'Order not found');
  return row;
}

export async function createCatholicSnapshotShipment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Shipments are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  refuseHebrew(input.storefrontKey);
  refuseLiveCarrier(input);
  const snapshot = await loadSnapshot(database, input.orderRef);
  if (typeof input?.carrierCode !== 'string' || !CARRIER.test(input.carrierCode)) invalid('Carrier code is invalid');
  const tracking = recordedTracking(input.trackingReference);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.snapshot-shipment.v1',
    request_id: input.requestId,
    order_ref: snapshot.order_ref,
    carrier_code: input.carrierCode,
    tracking_reference: tracking,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const shipmentId = `sship-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sshipcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    shipment_id: shipmentId,
    order_reference: snapshot.order_ref,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    carrier_code: input.carrierCode,
    tracking_reference_masked: maskTracking(tracking),
    status: 'CREATED',
    carrier_api_called: false,
    live_carrier_tracking: false
  };
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.snapshot-shipment-row.v1',
    order_ref: snapshot.order_ref,
    carrier_code: input.carrierCode,
    tracking_reference: tracking
  }));
  const conflict = await commitCommandBatch(database, [
    database.prepare(
      `INSERT INTO commerce_order_shipments(
        id,order_ref,storefront_id,carrier_code,tracking_reference,status,content_hash
      ) VALUES(?,?,?,?,?,'CREATED',?)`
    ).bind(shipmentId, snapshot.order_ref, CATHOLIC_STOREFRONT_ID, input.carrierCode, tracking, contentHash),
    database.prepare(
      `INSERT INTO commerce_snapshot_shipment_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_SNAPSHOT_SHIPMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ], input.requestId, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function getCatholicMemberOrderShipment(database, orderRef, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Shipments are temporarily unavailable');
  const subject = requireMember(actor);
  const snapshot = await loadSnapshot(database, orderRef);
  if (snapshot.customer_subject !== subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(404, 'Order not found');
  }
  const row = await database.prepare(
    `SELECT id,order_ref,carrier_code,tracking_reference,status,created_at
     FROM commerce_order_shipments WHERE order_ref=? AND storefront_id=?
     ORDER BY created_at DESC LIMIT 1`
  ).bind(snapshot.order_ref, CATHOLIC_STOREFRONT_ID).first();
  if (!row) {
    return {
      status: 'NONE',
      order_reference: snapshot.order_ref,
      storefront_key: 'CATHOLIC_CHRISTIAN',
      tracking_reference_masked: '',
      carrier_code: '',
      carrier_api_called: false,
      live_carrier_tracking: false
    };
  }
  return {
    shipment_id: row.id,
    order_reference: row.order_ref,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    status: row.status,
    carrier_code: row.carrier_code,
    tracking_reference_masked: maskTracking(row.tracking_reference),
    recorded_at: Number(row.created_at),
    carrier_api_called: false,
    live_carrier_tracking: false
  };
}
