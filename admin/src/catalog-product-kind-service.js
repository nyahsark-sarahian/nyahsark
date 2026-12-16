import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const KIND_CODES = new Set([
  'ORIGINAL_PAINTING', 'REPRODUCTION_PRINT', 'STATUE_DEVOTIONAL', 'ROSARY', 'JEWELRY'
]);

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

export async function assignCatalogMembershipProductKind(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Product kinds are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.membershipId !== 'string' || !ID_PATTERN.test(input.membershipId)) invalid('Membership is invalid');
  if (!KIND_CODES.has(input.kindCode)) invalid('Product kind is invalid');
  const membership = await database.prepare(
    'SELECT id,storefront_id,publication_state FROM catalog_memberships WHERE id=?'
  ).bind(input.membershipId).first();
  if (!membership) throw new HttpError(404, 'Membership not found');
  if (membership.storefront_id !== CATHOLIC_STOREFRONT_ID) {
    throw new HttpError(409, 'Product kinds are Catholic-storefront only');
  }
  const kind = await database.prepare(
    'SELECT kind_code,label,supports_unique_stock,supports_variants FROM catalog_product_kinds WHERE kind_code=?'
  ).bind(input.kindCode).first();
  if (!kind) throw new HttpError(404, 'Product kind not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.catalog-membership-product-kind.v1',
    membership_id: membership.id, storefront_id: membership.storefront_id,
    kind_code: kind.kind_code, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.catalog-membership-product-kind-assign.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM catalog_product_kind_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Product-kind retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commandId = `catkind-${(await sha256Hex(`${input.requestId}\nassign`)).slice(0, 32)}`;
  const result = {
    membership_id: membership.id,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kind_code: kind.kind_code,
    kind_label: kind.label,
    supports_unique_stock: kind.supports_unique_stock === 1,
    supports_variants: kind.supports_variants === 1,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO catalog_membership_product_kinds(membership_id,storefront_id,kind_code,content_hash)
       VALUES(?,?,?,?)
       ON CONFLICT(membership_id) DO UPDATE SET kind_code=excluded.kind_code, content_hash=excluded.content_hash`
    ).bind(membership.id, membership.storefront_id, kind.kind_code, contentHash),
    database.prepare(
      `INSERT INTO catalog_product_kind_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSIGN_MEMBERSHIP_KIND',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listCatalogProductKinds(database) {
  if (!database?.prepare) throw new HttpError(503, 'Product kinds are temporarily unavailable');
  const listed = await database.prepare(
    `SELECT kind_code,label,supports_unique_stock,supports_variants
     FROM catalog_product_kinds
     WHERE faith_scope='CATHOLIC'
     ORDER BY kind_code ASC`
  ).all();
  const items = (listed.results || []).map((row) => ({
    kind_code: row.kind_code,
    kind_label: row.label,
    supports_unique_stock: row.supports_unique_stock === 1,
    supports_variants: row.supports_variants === 1,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false
  }));
  return {state: items.length ? 'ready' : 'empty', faith_scope: 'CATHOLIC', payment_executed: false, photo_uploaded: false, items};
}

export async function getCatalogMembershipProductKind(database, membershipId) {
  if (!database?.prepare) throw new HttpError(503, 'Product kinds are temporarily unavailable');
  if (typeof membershipId !== 'string' || !ID_PATTERN.test(membershipId)) invalid('Membership is invalid');
  const row = await database.prepare(
    `SELECT pk.membership_id,k.kind_code,k.label,k.supports_unique_stock,k.supports_variants
     FROM catalog_membership_product_kinds pk
     JOIN catalog_product_kinds k ON k.kind_code=pk.kind_code
     WHERE pk.membership_id=? AND pk.storefront_id=? AND k.faith_scope='CATHOLIC'`
  ).bind(membershipId, CATHOLIC_STOREFRONT_ID).first();
  if (!row) throw new HttpError(404, 'Product kind not found');
  return {
    membership_id: row.membership_id,
    kind_code: row.kind_code,
    kind_label: row.label,
    supports_unique_stock: row.supports_unique_stock === 1,
    supports_variants: row.supports_variants === 1,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false
  };
}

export async function listCatalogMembershipsByProductKind(database, kindCode) {
  if (!database?.prepare) throw new HttpError(503, 'Product kinds are temporarily unavailable');
  if (!KIND_CODES.has(kindCode)) invalid('Product kind is invalid');
  const rows = await database.prepare(
    `SELECT m.id AS membership_id, m.storefront_slug, m.public_title, m.publication_state,
            k.kind_code, k.label AS kind_label
     FROM catalog_membership_product_kinds pk
     JOIN catalog_memberships m ON m.id=pk.membership_id
     JOIN catalog_product_kinds k ON k.kind_code=pk.kind_code
     WHERE pk.kind_code=? AND pk.storefront_id=? AND m.publication_state='PUBLISHED'
     ORDER BY m.public_title COLLATE NOCASE, m.id`
  ).bind(kindCode, CATHOLIC_STOREFRONT_ID).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    kind_code: kindCode,
    items: (rows?.results || []).map((row) => ({
      membership_id: row.membership_id,
      storefront_slug: row.storefront_slug,
      public_title: row.public_title,
      kind_code: row.kind_code,
      kind_label: row.kind_label
    }))
  };
}
