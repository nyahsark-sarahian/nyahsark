import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const MATERIAL_CODE = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const STOCK_POLICIES = new Set(['STOCKED', 'MADE_TO_ORDER', 'QUOTE_REQUIRED']);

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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_mto_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'MTO retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function setMembershipStockPolicy(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Stock policies are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.membershipId !== 'string' || !ID_PATTERN.test(input.membershipId)) invalid('Membership is invalid');
  if (!STOCK_POLICIES.has(input.stockPolicy)) invalid('Stock policy is invalid');
  let leadTime = null;
  if (input.leadTimeDaysEstimate != null) {
    leadTime = Number(input.leadTimeDaysEstimate);
    if (!Number.isInteger(leadTime) || leadTime < 0 || leadTime > 365) invalid('Lead time estimate is invalid');
  }
  if (input.stockPolicy === 'MADE_TO_ORDER' && leadTime == null) invalid('Lead time estimate is required for made-to-order');
  const membership = await database.prepare(
    'SELECT id,storefront_id FROM catalog_memberships WHERE id=?'
  ).bind(input.membershipId).first();
  if (!membership) throw new HttpError(404, 'Membership not found');
  if (membership.storefront_id !== CATHOLIC_STOREFRONT_ID) throw new HttpError(409, 'Stock policies are Catholic-storefront only');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.membership-stock-policy.v1',
    membership_id: membership.id, stock_policy: input.stockPolicy,
    lead_time_days_estimate: leadTime, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.membership-stock-policy-set.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `mtocmd-${(await sha256Hex(`${input.requestId}\npolicy`)).slice(0, 32)}`;
  const result = {
    membership_id: membership.id,
    stock_policy: input.stockPolicy,
    lead_time_days_estimate: leadTime,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_membership_stock_policies(
        membership_id,storefront_id,stock_policy,lead_time_days_estimate,content_hash
      ) VALUES(?,?,?,?,?)
      ON CONFLICT(membership_id) DO UPDATE SET
        stock_policy=excluded.stock_policy,
        lead_time_days_estimate=excluded.lead_time_days_estimate,
        content_hash=excluded.content_hash`
    ).bind(membership.id, CATHOLIC_STOREFRONT_ID, input.stockPolicy, leadTime, contentHash),
    database.prepare(
      `INSERT INTO commerce_mto_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SET_STOCK_POLICY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function upsertMtoMaterialPool(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'MTO materials are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.materialCode !== 'string' || !MATERIAL_CODE.test(input.materialCode)) invalid('Material code is invalid');
  const onHand = Number(input.onHandUnits);
  if (!Number.isInteger(onHand) || onHand < 0 || onHand > 1_000_000) invalid('On-hand units are invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-material-pool.v1',
    material_code: input.materialCode, on_hand_units: onHand, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-material-pool-upsert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const poolId = `mto-mat-${(await sha256Hex(input.materialCode)).slice(0, 28)}`;
  const commandId = `mtocmd-${(await sha256Hex(`${input.requestId}\nmaterial`)).slice(0, 32)}`;
  const existing = await database.prepare(
    'SELECT id,reserved_units,version FROM commerce_mto_material_pools WHERE id=?'
  ).bind(poolId).first();
  if (existing && onHand < existing.reserved_units) {
    throw new HttpError(409, 'On-hand units cannot fall below reserved units');
  }
  const result = {
    material_pool_id: poolId,
    material_code: input.materialCode,
    on_hand_units: onHand,
    reserved_units: existing?.reserved_units || 0,
    available_units: onHand - (existing?.reserved_units || 0),
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_mto_material_pools(
        id,storefront_id,material_code,on_hand_units,reserved_units,version,content_hash
      ) VALUES(?,?,?,?,0,0,?)
      ON CONFLICT(id) DO UPDATE SET
        on_hand_units=excluded.on_hand_units,
        version=version+1,
        content_hash=excluded.content_hash`
    ).bind(poolId, CATHOLIC_STOREFRONT_ID, input.materialCode, onHand, contentHash),
    database.prepare(
      `INSERT INTO commerce_mto_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPSERT_MATERIAL_POOL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function upsertMtoCapacitySlot(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'MTO capacity is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.workDate !== 'string' || !DATE_PATTERN.test(input.workDate)) invalid('Work date is invalid');
  const capacity = Number(input.capacityUnits);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10_000) invalid('Capacity units are invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-capacity-slot.v1',
    work_date: input.workDate, capacity_units: capacity, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-capacity-slot-upsert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const slotId = `mto-cap-${(await sha256Hex(input.workDate)).slice(0, 28)}`;
  const commandId = `mtocmd-${(await sha256Hex(`${input.requestId}\ncapacity`)).slice(0, 32)}`;
  const existing = await database.prepare(
    'SELECT id,reserved_units FROM commerce_mto_capacity_slots WHERE id=?'
  ).bind(slotId).first();
  if (existing && capacity < existing.reserved_units) {
    throw new HttpError(409, 'Capacity units cannot fall below reserved units');
  }
  const result = {
    capacity_slot_id: slotId,
    work_date: input.workDate,
    capacity_units: capacity,
    reserved_units: existing?.reserved_units || 0,
    available_units: capacity - (existing?.reserved_units || 0),
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_mto_capacity_slots(
        id,storefront_id,work_date,capacity_units,reserved_units,version,content_hash
      ) VALUES(?,?,?,?,0,0,?)
      ON CONFLICT(id) DO UPDATE SET
        capacity_units=excluded.capacity_units,
        version=version+1,
        content_hash=excluded.content_hash`
    ).bind(slotId, CATHOLIC_STOREFRONT_ID, input.workDate, capacity, contentHash),
    database.prepare(
      `INSERT INTO commerce_mto_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPSERT_CAPACITY_SLOT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function reserveMtoCapacity(database, input, actor, context = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'MTO reservations are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.membershipId !== 'string' || !ID_PATTERN.test(input.membershipId)) invalid('Membership is invalid');
  if (typeof input?.materialPoolId !== 'string' || !ID_PATTERN.test(input.materialPoolId)) invalid('Material pool is invalid');
  if (typeof input?.capacitySlotId !== 'string' || !ID_PATTERN.test(input.capacitySlotId)) invalid('Capacity slot is invalid');
  const materialUnits = Number(input.materialUnits);
  const capacityUnits = Number(input.capacityUnits);
  if (!Number.isInteger(materialUnits) || materialUnits < 1 || materialUnits > 10_000) invalid('Material units are invalid');
  if (!Number.isInteger(capacityUnits) || capacityUnits < 1 || capacityUnits > 10_000) invalid('Capacity units are invalid');
  const now = Number.isSafeInteger(context.now) && context.now >= 0 ? context.now : Math.floor(Date.now() / 1000);
  const expiresAt = now + (30 * 60);
  const policy = await database.prepare(
    `SELECT membership_id,stock_policy,lead_time_days_estimate
     FROM commerce_membership_stock_policies WHERE membership_id=?`
  ).bind(input.membershipId).first();
  if (!policy) throw new HttpError(404, 'Stock policy not found');
  if (policy.stock_policy !== 'MADE_TO_ORDER') throw new HttpError(409, 'Only made-to-order memberships can reserve MTO capacity');
  const pool = await database.prepare(
    'SELECT id,on_hand_units,reserved_units,version FROM commerce_mto_material_pools WHERE id=?'
  ).bind(input.materialPoolId).first();
  if (!pool) throw new HttpError(404, 'Material pool not found');
  if (pool.on_hand_units - pool.reserved_units < materialUnits) {
    throw new HttpError(409, 'Insufficient material units available');
  }
  const slot = await database.prepare(
    'SELECT id,work_date,capacity_units,reserved_units,version FROM commerce_mto_capacity_slots WHERE id=?'
  ).bind(input.capacitySlotId).first();
  if (!slot) throw new HttpError(404, 'Capacity slot not found');
  if (slot.capacity_units - slot.reserved_units < capacityUnits) {
    throw new HttpError(409, 'Insufficient production capacity available');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-reservation.v1',
    membership_id: input.membershipId, material_pool_id: pool.id, capacity_slot_id: slot.id,
    material_units: materialUnits, capacity_units: capacityUnits,
    promise_date: slot.work_date, status: 'ACTIVE', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-reservation-reserve.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reservationId = `mto-rsv-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `mtocmd-${(await sha256Hex(`${input.requestId}\nreserve`)).slice(0, 32)}`;
  const result = {
    reservation_id: reservationId,
    membership_id: input.membershipId,
    material_pool_id: pool.id,
    capacity_slot_id: slot.id,
    material_units: materialUnits,
    capacity_units: capacityUnits,
    promise_date: slot.work_date,
    lead_time_days_estimate: policy.lead_time_days_estimate,
    estimate_kind: 'MANUFACTURING_ESTIMATE',
    status: 'ACTIVE',
    expires_at: expiresAt,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE commerce_mto_material_pools
       SET reserved_units=reserved_units+?, version=version+1
       WHERE id=? AND on_hand_units-reserved_units>=?`
    ).bind(materialUnits, pool.id, materialUnits),
    database.prepare(
      `UPDATE commerce_mto_capacity_slots
       SET reserved_units=reserved_units+?, version=version+1
       WHERE id=? AND capacity_units-reserved_units>=?`
    ).bind(capacityUnits, slot.id, capacityUnits),
    database.prepare(
      `INSERT INTO commerce_mto_reservations(
        id,storefront_id,membership_id,material_pool_id,capacity_slot_id,
        material_units,capacity_units,promise_date,status,expires_at,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'ACTIVE',?,?)`
    ).bind(
      reservationId, CATHOLIC_STOREFRONT_ID, input.membershipId, pool.id, slot.id,
      materialUnits, capacityUnits, slot.work_date, expiresAt, contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_mto_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RESERVE_MTO',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function releaseMtoReservation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'MTO reservations are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reservationId !== 'string' || !ID_PATTERN.test(input.reservationId)) invalid('Reservation is invalid');
  const reservation = await database.prepare(
    `SELECT id,material_pool_id,capacity_slot_id,material_units,capacity_units,status
     FROM commerce_mto_reservations WHERE id=?`
  ).bind(input.reservationId).first();
  if (!reservation) throw new HttpError(404, 'Reservation not found');
  if (reservation.status !== 'ACTIVE') throw new HttpError(409, 'Only active reservations can be released');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-reservation-release.v1',
    reservation_id: reservation.id, status: 'RELEASED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-reservation-release.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `mtocmd-${(await sha256Hex(`${input.requestId}\nrelease`)).slice(0, 32)}`;
  const result = {
    reservation_id: reservation.id,
    status: 'RELEASED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE commerce_mto_material_pools
       SET reserved_units=reserved_units-?, version=version+1
       WHERE id=? AND reserved_units>=?`
    ).bind(reservation.material_units, reservation.material_pool_id, reservation.material_units),
    database.prepare(
      `UPDATE commerce_mto_capacity_slots
       SET reserved_units=reserved_units-?, version=version+1
       WHERE id=? AND reserved_units>=?`
    ).bind(reservation.capacity_units, reservation.capacity_slot_id, reservation.capacity_units),
    database.prepare(
      `UPDATE commerce_mto_reservations SET status='RELEASED', content_hash=? WHERE id=? AND status='ACTIVE'`
    ).bind(contentHash, reservation.id),
    database.prepare(
      `INSERT INTO commerce_mto_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RELEASE_MTO',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getMembershipLeadTimeEstimate(database, membershipId) {
  if (!database?.prepare) throw new HttpError(503, 'Lead times are temporarily unavailable');
  if (typeof membershipId !== 'string' || !ID_PATTERN.test(membershipId)) invalid('Membership is invalid');
  const policy = await database.prepare(
    `SELECT membership_id,stock_policy,lead_time_days_estimate
     FROM commerce_membership_stock_policies WHERE membership_id=?`
  ).bind(membershipId).first();
  if (!policy) throw new HttpError(404, 'Stock policy not found');
  return {
    membership_id: policy.membership_id,
    stock_policy: policy.stock_policy,
    lead_time_days_estimate: policy.lead_time_days_estimate,
    estimate_kind: policy.stock_policy === 'MADE_TO_ORDER' ? 'MANUFACTURING_ESTIMATE' : 'NOT_APPLICABLE',
    guaranteed: false,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    shipment_created: false
  };
}

export async function listMembershipLeadTimeEstimates(database) {
  if (!database?.prepare) throw new HttpError(503, 'Lead times are temporarily unavailable');
  const listed = await database.prepare(
    `SELECT membership_id,stock_policy,lead_time_days_estimate
     FROM commerce_membership_stock_policies
     WHERE storefront_id=?
     ORDER BY membership_id ASC LIMIT 20`
  ).bind(CATHOLIC_STOREFRONT_ID).all();
  const items = (listed.results || []).map((row) => ({
    membership_id: row.membership_id,
    stock_policy: row.stock_policy,
    lead_time_days_estimate: row.lead_time_days_estimate == null ? null : Number(row.lead_time_days_estimate),
    estimate_kind: row.stock_policy === 'MADE_TO_ORDER' ? 'MANUFACTURING_ESTIMATE' : 'NOT_APPLICABLE',
    guaranteed: false,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    shipment_created: false
  }));
  return {state: items.length ? 'ready' : 'empty', faith_scope: 'CATHOLIC', payment_executed: false, shipment_created: false, items};
}

export async function listMtoMaterialCodes(database) {
  if (!database?.prepare) throw new HttpError(503, 'MTO materials are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,material_code
     FROM commerce_mto_material_pools
     WHERE storefront_id=?
     ORDER BY material_code COLLATE NOCASE`
  ).bind(CATHOLIC_STOREFRONT_ID).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    items: (rows?.results || []).map((row) => ({
      material_pool_id: row.id,
      material_code: row.material_code,
      faith_scope: 'CATHOLIC'
    }))
  };
}

export async function getMtoMaterialCode(database, materialCode) {
  if (!database?.prepare) throw new HttpError(503, 'MTO materials are temporarily unavailable');
  if (typeof materialCode !== 'string' || !MATERIAL_CODE.test(materialCode)) invalid('Material code is invalid');
  const row = await database.prepare(
    `SELECT id,material_code
     FROM commerce_mto_material_pools
     WHERE storefront_id=? AND material_code=?`
  ).bind(CATHOLIC_STOREFRONT_ID, materialCode).first();
  if (!row) throw new HttpError(404, 'Material code not found');
  return {
    material_pool_id: row.id,
    material_code: row.material_code,
    faith_scope: 'CATHOLIC',
    payment_executed: false
  };
}

export async function listMtoWorkDates(database) {
  if (!database?.prepare) throw new HttpError(503, 'MTO capacity is temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,work_date
     FROM commerce_mto_capacity_slots
     WHERE storefront_id=?
     ORDER BY work_date`
  ).bind(CATHOLIC_STOREFRONT_ID).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    items: (rows?.results || []).map((row) => ({
      capacity_slot_id: row.id,
      work_date: row.work_date,
      faith_scope: 'CATHOLIC'
    }))
  };
}

export async function getMtoWorkDate(database, workDate) {
  if (!database?.prepare) throw new HttpError(503, 'MTO capacity is temporarily unavailable');
  if (typeof workDate !== 'string' || !DATE_PATTERN.test(workDate)) invalid('Work date is invalid');
  const row = await database.prepare(
    `SELECT id,work_date
     FROM commerce_mto_capacity_slots
     WHERE storefront_id=? AND work_date=?`
  ).bind(CATHOLIC_STOREFRONT_ID, workDate).first();
  if (!row) throw new HttpError(404, 'Work date not found');
  return {
    capacity_slot_id: row.id,
    work_date: row.work_date,
    faith_scope: 'CATHOLIC',
    payment_executed: false
  };
}

export async function getMtoReservation(database, reservationId) {
  if (!database?.prepare) throw new HttpError(503, 'MTO queue is temporarily unavailable');
  if (typeof reservationId !== 'string' || !ID_PATTERN.test(reservationId)) invalid('Reservation is invalid');
  const row = await database.prepare(
    `SELECT id,membership_id,promise_date,status,storefront_id
     FROM commerce_mto_reservations WHERE id=?`
  ).bind(reservationId).first();
  if (!row || row.storefront_id !== CATHOLIC_STOREFRONT_ID) throw new HttpError(404, 'Reservation not found');
  return {
    reservation_id: row.id,
    membership_id: row.membership_id,
    promise_date: row.promise_date,
    status: row.status,
    faith_scope: 'CATHOLIC',
    payment_executed: false
  };
}

export async function listMtoProductionQueue(database, {workDate = null} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'MTO queue is temporarily unavailable');
  if (workDate != null && (typeof workDate !== 'string' || !DATE_PATTERN.test(workDate))) {
    invalid('Work date is invalid');
  }
  const rows = workDate
    ? await database.prepare(
      `SELECT r.id,r.membership_id,r.material_pool_id,r.capacity_slot_id,r.material_units,r.capacity_units,
              r.promise_date,r.status,r.expires_at,s.work_date,s.capacity_units AS slot_capacity,s.reserved_units AS slot_reserved
       FROM commerce_mto_reservations r
       JOIN commerce_mto_capacity_slots s ON s.id=r.capacity_slot_id
       WHERE r.storefront_id=? AND r.promise_date=?
       ORDER BY r.promise_date,r.created_at,r.id`
    ).bind(CATHOLIC_STOREFRONT_ID, workDate).all()
    : await database.prepare(
      `SELECT r.id,r.membership_id,r.material_pool_id,r.capacity_slot_id,r.material_units,r.capacity_units,
              r.promise_date,r.status,r.expires_at,s.work_date,s.capacity_units AS slot_capacity,s.reserved_units AS slot_reserved
       FROM commerce_mto_reservations r
       JOIN commerce_mto_capacity_slots s ON s.id=r.capacity_slot_id
       WHERE r.storefront_id=?
       ORDER BY r.promise_date,r.created_at,r.id`
    ).bind(CATHOLIC_STOREFRONT_ID).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    work_date: workDate,
    items: (rows?.results || []).map((row) => ({
      reservation_id: row.id,
      membership_id: row.membership_id,
      material_pool_id: row.material_pool_id,
      capacity_slot_id: row.capacity_slot_id,
      material_units: row.material_units,
      capacity_units: row.capacity_units,
      promise_date: row.promise_date,
      status: row.status,
      expires_at: row.expires_at,
      slot_capacity_units: row.slot_capacity,
      slot_reserved_units: row.slot_reserved
    }))
  };
}

export async function expireMtoReservation(database, input, actor, context = {}) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'MTO reservations are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reservationId !== 'string' || !ID_PATTERN.test(input.reservationId)) invalid('Reservation is invalid');
  const now = Number.isSafeInteger(context.now) && context.now >= 0 ? context.now : Math.floor(Date.now() / 1000);
  const reservation = await database.prepare(
    `SELECT id,material_pool_id,capacity_slot_id,material_units,capacity_units,status,expires_at
     FROM commerce_mto_reservations WHERE id=?`
  ).bind(input.reservationId).first();
  if (!reservation) throw new HttpError(404, 'Reservation not found');
  if (reservation.status !== 'ACTIVE') throw new HttpError(409, 'Only active reservations can expire');
  if (!Number.isInteger(reservation.expires_at) || reservation.expires_at >= now) {
    throw new HttpError(409, 'Reservation has not expired yet');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-reservation-expire.v1',
    reservation_id: reservation.id, status: 'EXPIRED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.mto-reservation-expire.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `mtocmd-${(await sha256Hex(`${input.requestId}\nexpire`)).slice(0, 32)}`;
  const result = {
    reservation_id: reservation.id,
    status: 'EXPIRED',
    capacity_restored: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE commerce_mto_material_pools
       SET reserved_units=reserved_units-?, version=version+1
       WHERE id=? AND reserved_units>=?`
    ).bind(reservation.material_units, reservation.material_pool_id, reservation.material_units),
    database.prepare(
      `UPDATE commerce_mto_capacity_slots
       SET reserved_units=reserved_units-?, version=version+1
       WHERE id=? AND reserved_units>=?`
    ).bind(reservation.capacity_units, reservation.capacity_slot_id, reservation.capacity_units),
    database.prepare(
      `UPDATE commerce_mto_reservations SET status='EXPIRED', content_hash=? WHERE id=? AND status='ACTIVE'`
    ).bind(contentHash, reservation.id),
    database.prepare(
      `INSERT INTO commerce_mto_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RELEASE_MTO',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
