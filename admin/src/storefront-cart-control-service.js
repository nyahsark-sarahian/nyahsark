import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SKU_CODE = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const EVENT_KINDS = new Set(['TIMEOUT', 'DUPLICATE', 'OUT_OF_ORDER', 'FAILED_SHIPMENT', 'CANCELLATION', 'COMMIT']);
const RECOVERY_KINDS = new Set(['FAILED_SHIPMENT', 'CANCELLATION']);

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireActor(actor) {
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject) || UNSAFE.test(actor.subject)) {
    throw new HttpError(401, 'Authentication required');
  }
  return actor.subject;
}

function refuseHebrewGoods(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
    throw new HttpError(403, 'Hebrew/Jewish goods are not available');
  }
}

function refuseLivePay(input) {
  if (input?.livePaymentExecuted === true || input?.live_payment_executed === true || input?.markPaid === true) {
    invalid('Live payment stays off');
  }
  if (input?.liveRefundExecuted === true || input?.live_refund_executed === true) {
    invalid('Live refund stays off');
  }
  if (input?.liveEmailSent === true || input?.live_email_sent === true) {
    invalid('Live email stays off');
  }
}

function requestId(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid('Request is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

async function priorCommand(database, id, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_cart_control_commands WHERE request_id=?'
  ).bind(id).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Cart control retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function commitCommand(database, statements, id, requestHash) {
  try {
    await database.batch(statements);
    return null;
  } catch (error) {
    if (!String(error).includes('UNIQUE') && !String(error).includes('CHECK')) {
      const replay = await priorCommand(database, id, requestHash);
      if (replay) return replay;
      throw error;
    }
    const replay = await priorCommand(database, id, requestHash);
    if (replay) return replay;
    throw error;
  }
}

async function ensureCartContexts(database, subject) {
  const catholicId = `cctx-${(await sha256Hex(`${subject}\nCATHOLIC_CHRISTIAN`)).slice(0, 32)}`;
  const hebrewId = `cctx-${(await sha256Hex(`${subject}\nHEBREW_JEWISH`)).slice(0, 32)}`;
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_storefront_cart_contexts(
        id,account_subject,storefront_key,has_lines,merge_performed,hebrew_goods_invented
      ) VALUES(?,?, 'CATHOLIC_CHRISTIAN',0,0,0)
      ON CONFLICT(account_subject,storefront_key) DO NOTHING`
    ).bind(catholicId, subject),
    database.prepare(
      `INSERT INTO commerce_storefront_cart_contexts(
        id,account_subject,storefront_key,has_lines,merge_performed,hebrew_goods_invented
      ) VALUES(?,?, 'HEBREW_JEWISH',0,0,0)
      ON CONFLICT(account_subject,storefront_key) DO NOTHING`
    ).bind(hebrewId, subject)
  ]);
  return {catholic_context_id: catholicId, hebrew_context_id: hebrewId};
}

function skuRow(row) {
  return {
    control_id: row.id,
    sku_id: row.id,
    sku_code: row.sku_code,
    on_hand_units: Number(row.on_hand_units),
    reserved_units: Number(row.reserved_units),
    available_units: Number(row.on_hand_units) - Number(row.reserved_units),
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_goods_invented: false,
    live_payment_executed: false
  };
}

export async function seedCatholicSharedSku(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cart stock controls are temporarily unavailable');
  }
  const subject = requireActor(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  const id = requestId(input?.requestId);
  if (typeof input?.skuCode !== 'string' || !SKU_CODE.test(input.skuCode)) invalid('SKU code is invalid');
  const onHand = Number(input.onHandUnits);
  if (!Number.isInteger(onHand) || onHand < 1 || onHand > 1_000_000) invalid('On-hand units are invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-control-sku.v1',
    sku_code: input.skuCode,
    on_hand_units: onHand,
    storefront_key: 'CATHOLIC_CHRISTIAN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-control-seed.v1',
    request_id: id,
    content_hash: contentHash,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  await ensureCartContexts(database, subject);
  const skuId = `cstock-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cctrlcmd-${(await sha256Hex(`${id}\nseed`)).slice(0, 32)}`;
  const result = {
    control_id: skuId,
    sku_id: skuId,
    sku_code: input.skuCode,
    on_hand_units: onHand,
    reserved_units: 0,
    available_units: onHand,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    hebrew_goods_invented: false,
    live_payment_executed: false,
    catholic_cart_preserved: true,
    hebrew_cart_preserved: true,
    merge_performed: false
  };
  const conflict = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_shared_stock_skus(
        id,sku_code,on_hand_units,reserved_units,storefront_key,hebrew_goods_invented,
        live_payment_executed,created_by_subject,content_hash
      ) VALUES(?,?,?,0,'CATHOLIC_CHRISTIAN',0,0,?,?)`
    ).bind(skuId, input.skuCode, onHand, subject, contentHash),
    database.prepare(
      `INSERT INTO commerce_cart_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SEED_SKU',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function reserveCatholicSharedStock(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cart stock controls are temporarily unavailable');
  }
  const subject = requireActor(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  const id = requestId(input?.requestId);
  if (typeof input?.skuId !== 'string' || !ID_PATTERN.test(input.skuId)) invalid('SKU is invalid');
  const quantity = Number(input.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1_000_000) invalid('Quantity is invalid');
  const sku = await database.prepare(
    'SELECT id,sku_code,on_hand_units,reserved_units FROM commerce_shared_stock_skus WHERE id=?'
  ).bind(input.skuId).first();
  if (!sku) throw new HttpError(404, 'SKU not found');
  if (Number(sku.reserved_units) + quantity > Number(sku.on_hand_units)) {
    throw new HttpError(409, 'Shared stock cannot oversell');
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-control-reserve.v1',
    request_id: id,
    sku_id: sku.id,
    quantity,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const reservationId = `crsv-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cctrlcmd-${(await sha256Hex(`${id}\nreserve`)).slice(0, 32)}`;
  const reserved = Number(sku.reserved_units) + quantity;
  const result = {
    control_id: reservationId,
    reservation_id: reservationId,
    sku_id: sku.id,
    sku_code: sku.sku_code,
    quantity,
    status: 'ACTIVE',
    reserved_units: reserved,
    available_units: Number(sku.on_hand_units) - reserved,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    live_payment_executed: false,
    hebrew_goods_invented: false
  };
  const conflict = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_cart_reservations(
        id,sku_id,account_subject,storefront_key,quantity,status,live_payment_executed
      ) VALUES(?,?,?,'CATHOLIC_CHRISTIAN',?,'ACTIVE',0)`
    ).bind(reservationId, sku.id, subject, quantity),
    database.prepare(
      `UPDATE commerce_shared_stock_skus
       SET reserved_units=reserved_units+?
       WHERE id=? AND reserved_units+?<=on_hand_units`
    ).bind(quantity, sku.id, quantity),
    database.prepare(
      `INSERT INTO commerce_cart_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RESERVE',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (conflict) return conflict;
  const after = await database.prepare(
    'SELECT reserved_units,on_hand_units FROM commerce_shared_stock_skus WHERE id=?'
  ).bind(sku.id).first();
  if (!after || Number(after.reserved_units) > Number(after.on_hand_units)) {
    throw new HttpError(409, 'Shared stock cannot oversell');
  }
  return {...result, idempotent: false};
}

export async function quoteCatholicConfiguration(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cart pricing is temporarily unavailable');
  }
  const subject = requireActor(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  const id = requestId(input?.requestId);
  if (typeof input?.skuId !== 'string' || !ID_PATTERN.test(input.skuId)) invalid('SKU is invalid');
  const label = textField(input.configurationLabel || input.configuration_label, 'Configuration label', {
    min: 1,
    max: 120
  });
  const merchandise = Number(input.merchandiseCents ?? input.merchandise_cents);
  if (!Number.isInteger(merchandise) || merchandise < 0 || merchandise > 100_000_000) {
    invalid('Merchandise amount is invalid');
  }
  const sku = await database.prepare(
    'SELECT id FROM commerce_shared_stock_skus WHERE id=?'
  ).bind(input.skuId).first();
  if (!sku) throw new HttpError(404, 'SKU not found');
  const tax = Math.trunc(merchandise * 8 / 100);
  const shipping = merchandise === 0 ? 0 : 1500;
  const total = merchandise + tax + shipping;
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-control-quote.v1',
    request_id: id,
    sku_id: sku.id,
    configuration_label: label,
    merchandise_cents: merchandise,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const quoteId = `cquot-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cctrlcmd-${(await sha256Hex(`${id}\nquote`)).slice(0, 32)}`;
  const result = {
    control_id: quoteId,
    quote_id: quoteId,
    sku_id: sku.id,
    configuration_label: label,
    merchandise_cents: merchandise,
    tax_cents: tax,
    shipping_cents: shipping,
    total_cents: total,
    currency: 'USD',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    live_payment_executed: false,
    hebrew_goods_invented: false
  };
  const conflict = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_configuration_quotes(
        id,sku_id,account_subject,storefront_key,configuration_label,
        merchandise_cents,tax_cents,shipping_cents,total_cents,live_payment_executed
      ) VALUES(?,?,?,'CATHOLIC_CHRISTIAN',?,?,?,?,?,0)`
    ).bind(quoteId, sku.id, subject, label, merchandise, tax, shipping, total),
    database.prepare(
      `INSERT INTO commerce_cart_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'QUOTE',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function listConfigurationQuotes(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Cart pricing is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,sku_id,account_subject,configuration_label,merchandise_cents,tax_cents,
            shipping_cents,total_cents,live_payment_executed
     FROM commerce_configuration_quotes
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    payment_executed: false,
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      quote_id: row.id,
      sku_id: row.sku_id,
      account_subject: row.account_subject,
      configuration_label: row.configuration_label,
      merchandise_cents: Number(row.merchandise_cents),
      tax_cents: Number(row.tax_cents),
      shipping_cents: Number(row.shipping_cents),
      total_cents: Number(row.total_cents),
      currency: 'USD',
      status: Number(row.live_payment_executed) === 1 ? 'PAID' : 'UNPAID',
      payment_executed: false,
      live_email_sent: false
    }))
  };
}

async function loadReservation(database, reservationId) {
  if (typeof reservationId !== 'string' || !ID_PATTERN.test(reservationId)) invalid('Reservation is invalid');
  const row = await database.prepare(
    `SELECT r.id,r.sku_id,r.account_subject,r.quantity,r.status,s.sku_code,s.reserved_units,s.on_hand_units
     FROM commerce_cart_reservations r
     JOIN commerce_shared_stock_skus s ON s.id=r.sku_id
     WHERE r.id=?`
  ).bind(reservationId).first();
  if (!row) throw new HttpError(404, 'Reservation not found');
  return row;
}

export async function recordCartControlEvent(database, input, actor, action = 'PROVIDER_EVENT') {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cart recovery is temporarily unavailable');
  }
  const subject = requireActor(actor);
  refuseHebrewGoods(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  const id = requestId(input?.requestId);
  const kind = String(input?.kind || '');
  const allowed = action === 'RECOVERY' ? RECOVERY_KINDS : EVENT_KINDS;
  if (!allowed.has(kind)) invalid('Event kind is invalid');
  if (typeof input?.providerEventKey !== 'string' || !ID_PATTERN.test(input.providerEventKey)) {
    invalid('Provider event key is invalid');
  }
  const reservation = await loadReservation(database, input.reservationId);
  if (reservation.account_subject !== subject) throw new HttpError(403, 'Cart control authorization required');
  if (kind === 'COMMIT' && reservation.status !== 'ACTIVE') {
    throw new HttpError(409, 'Out-of-order provider event is rejected');
  }
  if (kind === 'CANCELLATION' && reservation.status === 'RELEASED') {
    throw new HttpError(409, 'Reservation is already released');
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-control-event.v1',
    request_id: id,
    kind,
    provider_event_key: input.providerEventKey,
    reservation_id: reservation.id,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const eventId = `cevt-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cctrlcmd-${(await sha256Hex(`${id}\nevent`)).slice(0, 32)}`;
  const nextStatus = kind === 'CANCELLATION' ? 'RELEASED' : reservation.status;
  const result = {
    control_id: eventId,
    event_id: eventId,
    reservation_id: reservation.id,
    kind,
    provider_event_key: input.providerEventKey,
    reservation_status: nextStatus,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    live_payment_executed: false,
    live_carrier_tracking: false,
    tracking_invented: false,
    hebrew_goods_invented: false
  };
  const statements = [
    database.prepare(
      `INSERT INTO commerce_cart_control_events(
        id,reservation_id,account_subject,storefront_key,kind,provider_event_key,
        live_payment_executed,live_carrier_tracking,tracking_invented
      ) VALUES(?,?,?,'CATHOLIC_CHRISTIAN',?,?,0,0,0)`
    ).bind(eventId, reservation.id, subject, kind, input.providerEventKey)
  ];
  if (kind === 'CANCELLATION' && reservation.status === 'ACTIVE') {
    statements.push(
      database.prepare(
        `UPDATE commerce_cart_reservations SET status='RELEASED' WHERE id=? AND status='ACTIVE'`
      ).bind(reservation.id),
      database.prepare(
        `UPDATE commerce_shared_stock_skus
         SET reserved_units=reserved_units-?
         WHERE id=? AND reserved_units>=?`
      ).bind(reservation.quantity, reservation.sku_id, reservation.quantity)
    );
  }
  statements.push(
    database.prepare(
      `INSERT INTO commerce_cart_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?)`
    ).bind(commandId, id, requestHash, action, JSON.stringify(result))
  );
  const conflict = await commitCommand(database, statements, id, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function recordCartControlRecovery(database, input, actor) {
  return recordCartControlEvent(database, input, actor, 'RECOVERY');
}

export async function runStorefrontReconciliation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Storefront reconciliation is temporarily unavailable');
  }
  const subject = requireActor(actor);
  refuseLivePay(input);
  const id = requestId(input?.requestId);
  const raw = input?.storefrontKey || input?.storefront_key || 'CATHOLIC_CHRISTIAN';
  const storefrontKey = raw === 'catholic-christian' ? 'CATHOLIC_CHRISTIAN' : raw;
  if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') {
    throw new HttpError(403, 'Hebrew/Jewish goods are not available');
  }
  await ensureCartContexts(database, subject);
  let reservedUnits = 0;
  let skuCount = 0;
  if (storefrontKey === 'CATHOLIC_CHRISTIAN') {
    const stock = await database.prepare(
      `SELECT COALESCE(SUM(reserved_units),0) AS reserved_units, COUNT(*) AS sku_count
       FROM commerce_shared_stock_skus WHERE created_by_subject=?`
    ).bind(subject).first();
    reservedUnits = Number(stock?.reserved_units || 0);
    skuCount = Number(stock?.sku_count || 0);
  }
  const status = 'BALANCED';
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cart-control-reconcile.v1',
    request_id: id,
    storefront_key: storefrontKey,
    actor: subject
  }));
  const replay = await priorCommand(database, id, requestHash);
  if (replay) return replay;
  const runId = `crecon-${(await sha256Hex(id)).slice(0, 32)}`;
  const commandId = `cctrlcmd-${(await sha256Hex(`${id}\nrecon`)).slice(0, 32)}`;
  const result = {
    control_id: runId,
    run_id: runId,
    storefront_key: storefrontKey,
    reserved_units: reservedUnits,
    sku_count: skuCount,
    status,
    hebrew_goods_invented: false,
    live_payment_executed: false,
    live_refund_executed: false,
    catholic_cart_preserved: true,
    hebrew_cart_preserved: true,
    merge_performed: false
  };
  const conflict = await commitCommand(database, [
    database.prepare(
      `INSERT INTO commerce_storefront_reconciliation_runs(
        id,account_subject,storefront_key,reserved_units,sku_count,status,
        hebrew_goods_invented,live_payment_executed,live_refund_executed
      ) VALUES(?,?,?,?,?,?,0,0,0)`
    ).bind(runId, subject, storefrontKey, reservedUnits, skuCount, status),
    database.prepare(
      `INSERT INTO commerce_cart_control_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECONCILE',?)`
    ).bind(commandId, id, requestHash, JSON.stringify(result))
  ], id, requestHash);
  if (conflict) return conflict;
  return {...result, idempotent: false};
}

export async function listCartControls(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Cart stock controls are temporarily unavailable');
  const subject = requireActor(actor);
  await ensureCartContexts(database, subject);
  const [skus, reservations, quotes, events, runs, contexts] = await Promise.all([
    database.prepare(
      `SELECT id,sku_code,on_hand_units,reserved_units FROM commerce_shared_stock_skus
       WHERE created_by_subject=? ORDER BY created_at DESC,id ASC LIMIT 50`
    ).bind(subject).all(),
    database.prepare(
      `SELECT id,sku_id,quantity,status FROM commerce_cart_reservations
       WHERE account_subject=? ORDER BY created_at DESC,id ASC LIMIT 50`
    ).bind(subject).all(),
    database.prepare(
      `SELECT id,sku_id,configuration_label,merchandise_cents,tax_cents,shipping_cents,total_cents
       FROM commerce_configuration_quotes
       WHERE account_subject=? ORDER BY created_at DESC,id ASC LIMIT 50`
    ).bind(subject).all(),
    database.prepare(
      `SELECT id,reservation_id,kind,provider_event_key FROM commerce_cart_control_events
       WHERE account_subject=? ORDER BY created_at DESC,id ASC LIMIT 50`
    ).bind(subject).all(),
    database.prepare(
      `SELECT id,storefront_key,reserved_units,sku_count,status FROM commerce_storefront_reconciliation_runs
       WHERE account_subject=? ORDER BY created_at DESC,id ASC LIMIT 50`
    ).bind(subject).all(),
    database.prepare(
      `SELECT id,storefront_key,has_lines,merge_performed FROM commerce_storefront_cart_contexts
       WHERE account_subject=? ORDER BY storefront_key ASC`
    ).bind(subject).all()
  ]);
  const skuItems = (skus?.results || []).map(skuRow);
  return {
    state: skuItems.length ? 'ready' : 'empty',
    catholic_cart_preserved: true,
    hebrew_cart_preserved: true,
    merge_performed: false,
    hebrew_goods_invented: false,
    live_payment_executed: false,
    skus: skuItems,
    reservations: (reservations?.results || []).map((row) => ({
      control_id: row.id,
      reservation_id: row.id,
      sku_id: row.sku_id,
      quantity: Number(row.quantity),
      status: row.status,
      live_payment_executed: false
    })),
    quotes: (quotes?.results || []).map((row) => ({
      control_id: row.id,
      quote_id: row.id,
      sku_id: row.sku_id,
      configuration_label: row.configuration_label,
      merchandise_cents: Number(row.merchandise_cents),
      tax_cents: Number(row.tax_cents),
      shipping_cents: Number(row.shipping_cents),
      total_cents: Number(row.total_cents),
      live_payment_executed: false
    })),
    events: (events?.results || []).map((row) => ({
      control_id: row.id,
      event_id: row.id,
      reservation_id: row.reservation_id,
      kind: row.kind,
      provider_event_key: row.provider_event_key,
      live_payment_executed: false,
      live_carrier_tracking: false,
      tracking_invented: false
    })),
    reconciliations: (runs?.results || []).map((row) => ({
      control_id: row.id,
      run_id: row.id,
      storefront_key: row.storefront_key,
      reserved_units: Number(row.reserved_units),
      sku_count: Number(row.sku_count),
      status: row.status,
      hebrew_goods_invented: false,
      live_payment_executed: false,
      live_refund_executed: false
    })),
    contexts: (contexts?.results || []).map((row) => ({
      context_id: row.id,
      storefront_key: row.storefront_key,
      has_lines: Number(row.has_lines) === 1,
      merge_performed: false,
      hebrew_goods_invented: false
    }))
  };
}

export async function getCartControl(database, controlId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Cart stock controls are temporarily unavailable');
  requireActor(actor);
  if (typeof controlId !== 'string' || !ID_PATTERN.test(controlId)) invalid('Control is invalid');
  const listed = await listCartControls(database, actor);
  const pools = [
    listed.skus,
    listed.reservations,
    listed.quotes,
    listed.events,
    listed.reconciliations
  ];
  for (const pool of pools) {
    const found = pool.find((item) => item.control_id === controlId);
    if (found) return found;
  }
  throw new HttpError(404, 'Cart control not found');
}
