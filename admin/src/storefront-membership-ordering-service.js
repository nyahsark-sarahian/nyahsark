import {HttpError, assertInteger, assertText} from './http.js';
import {STOREFRONT_KEYS} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const INPUT_FIELDS = new Set(['storefrontKey','requestId','expectedVersion','orderedMembershipIds','note']);
const MANIFEST_FIELDS = new Set(['storefrontKey','page','pageSize','orderVersion']);
const MAX_MEMBERSHIPS = 5000;
const one = async (statement) => statement.first();
const all = async (statement) => (await statement.all())?.results ?? [];

function invalid(message) {
  throw new HttpError(400, message);
}

function ownValue(value, key) {
  if (!value || (typeof value !== 'object' && typeof value !== 'function')) return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
}

function exactObject(value, fields, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(`${label} is invalid`);
  for (const key of Object.keys(value)) if (!fields.has(key)) invalid(`${label} field ${key} is not allowed`);
  return value;
}

function storefrontKey(value) {
  if (!STOREFRONT_KEYS.includes(value)) throw new HttpError(404, 'Storefront order not found');
  return value;
}

function normalizedNote(value) {
  const normalized = assertText(value, 4000, 'Order note').trim();
  const length = Array.from(normalized).length;
  if (length < 8 || length > 2000) invalid('Order note is invalid');
  return normalized;
}

function actorContext(value) {
  exactObject(value, new Set(['subject','ownerSubject']), 'Actor context');
  const subject = assertText(ownValue(value, 'subject'), 320, 'Actor subject').trim();
  const ownerSubject = assertText(ownValue(value, 'ownerSubject'), 320, 'Owner subject').trim();
  const subjectLength = Array.from(subject).length;
  const ownerLength = Array.from(ownerSubject).length;
  if (subjectLength < 8 || subjectLength > 160 || ownerLength < 8 || ownerLength > 160) invalid('Actor context is invalid');
  if (subject !== ownerSubject) throw new HttpError(403, 'Owner access required');
  return {subject};
}

async function loadStorefront(database, key) {
  const row = await one(database.prepare(`SELECT id,storefront_key,canonical_base
    FROM commerce_storefronts WHERE storefront_key=?`).bind(key));
  if (!row) throw new HttpError(404, 'Storefront order not found');
  return row;
}

async function integrity(database, storefrontId) {
  const row = await one(database.prepare(`SELECT
      (SELECT version FROM catalog_storefront_membership_order_state WHERE storefront_id=?) AS order_version,
      (SELECT count(*) FROM catalog_memberships WHERE storefront_id=?) AS membership_count,
      (SELECT count(*) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS order_count,
      (SELECT count(DISTINCT position) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS distinct_positions,
      (SELECT min(position) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS minimum_position,
      (SELECT max(position) FROM catalog_storefront_membership_order WHERE storefront_id=?) AS maximum_position,
      (SELECT count(*) FROM catalog_storefront_membership_order ranked
       LEFT JOIN catalog_memberships membership
        ON membership.id=ranked.membership_id AND membership.storefront_id=ranked.storefront_id
       WHERE ranked.storefront_id=? AND membership.id IS NULL) AS invalid_rows`).bind(
    storefrontId,storefrontId,storefrontId,storefrontId,storefrontId,storefrontId,storefrontId
  ));
  const count = Number(row?.membership_count);
  const version = Number(row?.order_version);
  const valid = Number.isSafeInteger(version) && version >= 0 && Number.isSafeInteger(count) && count >= 0 &&
    Number(row?.order_count) === count && Number(row?.distinct_positions) === count && Number(row?.invalid_rows) === 0 &&
    (count === 0 || (Number(row?.minimum_position) === 0 && Number(row?.maximum_position) === count - 1));
  if (!valid) throw new HttpError(503, 'Storefront order is temporarily unavailable');
  return {version,count};
}

function manifestInput(value) {
  exactObject(value, MANIFEST_FIELDS, 'Order manifest');
  const orderVersion = ownValue(value, 'orderVersion');
  return {
    storefrontKey: storefrontKey(ownValue(value, 'storefrontKey')),
    page: assertInteger(ownValue(value, 'page') ?? 1, 1, 1_000_000, 'Page'),
    pageSize: assertInteger(ownValue(value, 'pageSize') ?? 100, 1, 500, 'Page size'),
    orderVersion: orderVersion == null ? undefined : assertInteger(orderVersion, 0, Number.MAX_SAFE_INTEGER, 'Order version')
  };
}

function commandInput(value) {
  exactObject(value, INPUT_FIELDS, 'Order command');
  const ids = ownValue(value, 'orderedMembershipIds');
  if (!Array.isArray(ids) || ids.length > MAX_MEMBERSHIPS) invalid('Ordered membership ids are invalid');
  const orderedMembershipIds = [];
  for (let index = 0; index < ids.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(ids, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, 'value')) invalid('Ordered membership ids are invalid');
    const id = descriptor.value;
    if (typeof id !== 'string' || !ID_PATTERN.test(id)) invalid('Ordered membership ids are invalid');
    orderedMembershipIds.push(id);
  }
  if (new Set(orderedMembershipIds).size !== orderedMembershipIds.length) invalid('Ordered membership ids are invalid');
  const requestId = ownValue(value, 'requestId');
  if (typeof requestId !== 'string' || !ID_PATTERN.test(requestId)) invalid('Request id is invalid');
  return {
    storefrontKey: storefrontKey(ownValue(value, 'storefrontKey')),
    requestId,
    expectedVersion: assertInteger(ownValue(value, 'expectedVersion'), 0, Number.MAX_SAFE_INTEGER, 'Expected version'),
    orderedMembershipIds,
    note: normalizedNote(ownValue(value, 'note'))
  };
}

async function sha256Hex(value) {
  if (!globalThis.crypto?.subtle) throw new HttpError(500, 'Order command hashing is unavailable');
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function commandHash(command, actor, storefront) {
  return sha256Hex(JSON.stringify({
    format: 'catalog-storefront-membership-order-command-v1',
    request_id: command.requestId,
    storefront_id: storefront.id,
    storefront_key: command.storefrontKey,
    expected_version: command.expectedVersion,
    ordered_membership_ids: command.orderedMembershipIds,
    actor_subject: actor.subject,
    note: command.note
  }));
}

function eventResult(command, event, idempotent) {
  let ordered;
  try { ordered = JSON.parse(event.ordered_membership_ids_json); } catch { throw new HttpError(500, 'Order audit event is invalid'); }
  if (!Array.isArray(ordered)) throw new HttpError(500, 'Order audit event is invalid');
  return {
    saved: true,
    command_id: event.command_id,
    storefront_key: command.storefrontKey,
    from_version: Number(event.from_version),
    order_version: Number(event.to_version),
    ordered_membership_ids: ordered,
    created_at: Number(event.created_at),
    idempotent
  };
}

async function existingResult(database, command, actor, storefront) {
  const existing = await one(database.prepare(`SELECT id,request_hash,storefront_id
    FROM catalog_storefront_membership_order_commands WHERE id=?`).bind(command.requestId));
  if (!existing) return null;
  const expectedHash = await commandHash(command, actor, storefront);
  if (existing.storefront_id !== storefront.id || existing.request_hash !== expectedHash) {
    throw new HttpError(409, 'Order request id is already in use');
  }
  const event = await one(database.prepare(`SELECT command_id,from_version,to_version,
      ordered_membership_ids_json,created_at
    FROM catalog_storefront_membership_order_events WHERE command_id=?`).bind(command.requestId));
  if (!event) throw new HttpError(409, 'Order request is incomplete');
  return eventResult(command, event, true);
}

function databaseError(error) {
  const message = String(error?.message || error || '');
  if (/STOREFRONT_MEMBERSHIP_ORDER_(CONFLICT|SET_MISMATCH|DUPLICATE|INTEGRITY|REQUEST_CONFLICT)|UNIQUE constraint/.test(message)) {
    return new HttpError(409, 'Storefront order changed');
  }
  return new HttpError(500, 'Storefront order could not be saved');
}

export async function getStorefrontMembershipOrder(database, input, actorValue) {
  if (!database || typeof database.prepare !== 'function') throw new HttpError(500, 'Order database is unavailable');
  const options = manifestInput(input);
  actorContext(actorValue);
  const storefront = await loadStorefront(database, options.storefrontKey);
  const state = await integrity(database, storefront.id);
  if (options.orderVersion != null && options.orderVersion !== state.version) throw new HttpError(409, 'Storefront order changed');
  const pages = Math.max(1, Math.ceil(state.count / options.pageSize));
  if (options.page > pages) throw new HttpError(400, 'Page is invalid');
  const items = await all(database.prepare(`SELECT membership.id AS membership_id,ranked.position,
      membership.storefront_slug,membership.public_title,membership.publication_state,
      membership.locale,membership.direction
    FROM catalog_storefront_membership_order ranked
    JOIN catalog_memberships membership
      ON membership.id=ranked.membership_id AND membership.storefront_id=ranked.storefront_id
    WHERE ranked.storefront_id=?
    ORDER BY ranked.position,ranked.membership_id LIMIT ? OFFSET ?`).bind(
    storefront.id,options.pageSize,(options.page-1)*options.pageSize
  ));
  let confirmed;
  try {
    confirmed = await integrity(database, storefront.id);
  } catch {
    throw new HttpError(409, 'Storefront order changed');
  }
  if (confirmed.version !== state.version || confirmed.count !== state.count) {
    throw new HttpError(409, 'Storefront order changed');
  }
  return {
    storefront_slug: options.storefrontKey === 'CATHOLIC_CHRISTIAN' ? 'catholic-christian' : 'hebrew-jewish',
    storefront_key: options.storefrontKey,
    order_version: state.version,
    page: options.page,
    page_size: options.pageSize,
    total: state.count,
    pages,
    items: items.map((row) => ({
      membership_id: row.membership_id,
      store_position: Number(row.position)+1,
      storefront_slug: row.storefront_slug,
      public_title: row.public_title,
      publication_state: row.publication_state,
      locale: row.locale,
      direction: row.direction
    }))
  };
}

export async function executeStorefrontMembershipOrder(database, input, actorValue) {
  if (!database || typeof database.prepare !== 'function') throw new HttpError(500, 'Order database is unavailable');
  const command = commandInput(input);
  const actor = actorContext(actorValue);
  const storefront = await loadStorefront(database, command.storefrontKey);
  const prior = await existingResult(database, command, actor, storefront);
  if (prior) return prior;
  const state = await integrity(database, storefront.id);
  if (state.version !== command.expectedVersion || state.count !== command.orderedMembershipIds.length) {
    throw new HttpError(409, 'Storefront order changed');
  }
  const requestHash = await commandHash(command, actor, storefront);
  const createdAt = Math.floor(Date.now()/1000);
  try {
    await database.prepare(`INSERT INTO catalog_storefront_membership_order_commands(
      id,request_hash,storefront_id,expected_version,ordered_membership_ids_json,actor_subject,note,created_at
    ) VALUES(?,?,?,?,?,?,?,?)`).bind(
      command.requestId,requestHash,storefront.id,command.expectedVersion,
      JSON.stringify(command.orderedMembershipIds),actor.subject,command.note,createdAt
    ).run();
  } catch (error) {
    const recovered = await existingResult(database, command, actor, storefront);
    if (recovered) return recovered;
    throw databaseError(error);
  }
  const event = await one(database.prepare(`SELECT command_id,from_version,to_version,
      ordered_membership_ids_json,created_at
    FROM catalog_storefront_membership_order_events WHERE command_id=?`).bind(command.requestId));
  if (!event) throw new HttpError(500, 'Order command did not produce an audit event');
  return eventResult(command,event,false);
}
