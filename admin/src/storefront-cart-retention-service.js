import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const STOREFRONTS = new Set(['CATHOLIC_CHRISTIAN', 'HEBREW_JEWISH']);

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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_cart_retention_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Cart retention retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function listCartRetentionRuns(database, storefrontKey = 'CATHOLIC_CHRISTIAN') {
  if (!database?.prepare) throw new HttpError(503, 'Cart retention is temporarily unavailable');
  if (storefrontKey !== 'CATHOLIC_CHRISTIAN') invalid('Storefront is invalid');
  const storefront = await database.prepare(
    'SELECT id FROM commerce_storefronts WHERE storefront_key=?'
  ).bind(storefrontKey).first();
  if (!storefront) throw new HttpError(404, 'Storefront not found');
  const rows = await database.prepare(
    `SELECT id,as_of,expired_count,other_storefront_touched,rows_deleted,created_at
     FROM commerce_cart_retention_runs
     WHERE storefront_id=?
     ORDER BY created_at DESC, id`
  ).bind(storefront.id).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    items: (rows?.results || []).map((row) => ({
      run_id: row.id,
      as_of: Number(row.as_of),
      expired_count: Number(row.expired_count),
      other_storefront_touched: false,
      rows_deleted: false,
      created_at: Number(row.created_at)
    }))
  };
}

export async function getCartRetentionRun(database, runId) {
  if (!database?.prepare) throw new HttpError(503, 'Cart retention is temporarily unavailable');
  if (typeof runId !== 'string' || !ID_PATTERN.test(runId)) invalid('Retention run is invalid');
  const row = await database.prepare(
    `SELECT run.id,run.as_of,run.expired_count,front.storefront_key
     FROM commerce_cart_retention_runs run
     JOIN commerce_storefronts front ON front.id=run.storefront_id
     WHERE run.id=?`
  ).bind(runId).first();
  if (!row || row.storefront_key !== 'CATHOLIC_CHRISTIAN') throw new HttpError(404, 'Retention run not found');
  return {
    run_id: row.id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    as_of: Number(row.as_of),
    expired_count: Number(row.expired_count),
    other_storefront_touched: false,
    rows_deleted: false,
    payment_executed: false
  };
}

export async function expireAbandonedStorefrontCarts(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cart retention is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!STOREFRONTS.has(input.storefrontKey)) invalid('Storefront is invalid');
  if (!Number.isSafeInteger(input?.asOf) || input.asOf < 0) invalid('As-of time is invalid');
  const storefront = await database.prepare(
    'SELECT id,storefront_key FROM commerce_storefronts WHERE storefront_key=?'
  ).bind(input.storefrontKey).first();
  if (!storefront) throw new HttpError(404, 'Storefront not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.commerce-cart-retention.v1',
    storefront_key: input.storefrontKey,
    as_of: input.asOf,
    other_storefront_touched: false,
    rows_deleted: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.commerce-cart-retention-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;

  const due = await database.prepare(
    `SELECT cart.id
     FROM commerce_storefront_carts cart
     LEFT JOIN commerce_cart_retention_marks mark ON mark.cart_id=cart.id
     WHERE cart.storefront_id=?
       AND cart.status='active'
       AND cart.expires_at IS NOT NULL
       AND cart.expires_at<=?
       AND mark.cart_id IS NULL
     ORDER BY cart.expires_at,cart.id`
  ).bind(storefront.id, input.asOf).all();
  const cartIds = (due?.results ?? due ?? []).map((row) => row.id);
  const runId = `cartrun-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cartretcmd-${(await sha256Hex(`${input.requestId}\nexpire`)).slice(0, 32)}`;
  const result = {
    run_id: runId,
    storefront_key: input.storefrontKey,
    storefront_id: storefront.id,
    as_of: input.asOf,
    expired_count: cartIds.length,
    expired_cart_ids: cartIds,
    other_storefront_touched: false,
    rows_deleted: false,
    notice: 'Abandoned carts marked expired for one storefront only. The other storefront cart is preserved. Base cart rows stay retained and immutable.',
    content_hash: contentHash
  };

  const statements = [
    database.prepare(
      `INSERT INTO commerce_cart_retention_runs(
        id,storefront_id,as_of,expired_count,other_storefront_touched,rows_deleted,content_hash
      ) VALUES(?,?,?,?,0,0,?)`
    ).bind(runId, storefront.id, input.asOf, cartIds.length, contentHash),
    database.prepare(
      `INSERT INTO commerce_cart_retention_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'EXPIRE_ABANDONED',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ];
  for (const cartId of cartIds) {
    const markId = `cartmark-${(await sha256Hex(`${input.requestId}\n${cartId}`)).slice(0, 32)}`;
    statements.push(
      database.prepare(
        `INSERT INTO commerce_cart_retention_marks(
          id,run_id,cart_id,storefront_id,as_of,content_hash
        ) VALUES(?,?,?,?,?,?)`
      ).bind(markId, runId, cartId, storefront.id, input.asOf, contentHash)
    );
  }
  await database.batch(statements);
  return {...result, idempotent: false};
}
