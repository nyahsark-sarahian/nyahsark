import {HttpError} from './http.js';

const STOREFRONT_KEYS = new Set(['CATHOLIC_CHRISTIAN','HEBREW_JEWISH']);
const CAPABILITY_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[0-9a-f]{64}$/;
const REVISION_HASH_PATTERN = /^[A-Za-z0-9._:-]{16,128}$/;
const IDEMPOTENCY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/;
const POLICY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/;
const OPEN_CONTEXT_FIELDS = new Set(['now','activeTtlSeconds','expirationPolicyVersion','idempotencyKey']);
const READ_CONTEXT_FIELDS = new Set(['now']);
const ADD_FIELDS = new Set([
  'idempotencyKey','expectedVersion','lineId','artworkId','membershipId','membershipContentVersion',
  'membershipContentHash','artworkRevisionId','artworkRevisionHash','configurationId','quantity'
]);
const SET_FIELDS = new Set(['idempotencyKey','expectedVersion','lineId','quantity']);
const REMOVE_FIELDS = new Set(['idempotencyKey','expectedVersion','lineId']);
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

function exactStorefront(value) {
  if (typeof value !== 'string' || !STOREFRONT_KEYS.has(value)) throw new HttpError(404, 'Cart not found');
  return value;
}

function identifier(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function exactInteger(value, minimum, maximum, label) {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) invalid(`${label} is invalid`);
  return value;
}

function hashValue(value, label) {
  if (typeof value !== 'string' || !HASH_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function revisionHash(value) {
  if (typeof value !== 'string' || !REVISION_HASH_PATTERN.test(value)) invalid('Artwork revision hash is invalid');
  return value;
}

function idempotencyKey(value) {
  if (typeof value !== 'string' || !IDEMPOTENCY_PATTERN.test(value)) invalid('Idempotency key is invalid');
  return value;
}

function readContext(value) {
  exactObject(value, READ_CONTEXT_FIELDS, 'Cart context');
  return {now: exactInteger(ownValue(value, 'now'), 0, Number.MAX_SAFE_INTEGER, 'Trusted time')};
}

function openContext(value) {
  exactObject(value, OPEN_CONTEXT_FIELDS, 'Cart policy context');
  const now = exactInteger(ownValue(value, 'now'), 0, Number.MAX_SAFE_INTEGER, 'Trusted time');
  const activeTtlSeconds = exactInteger(ownValue(value, 'activeTtlSeconds'), 1, 31_536_000, 'Active cart TTL');
  const expirationPolicyVersion = ownValue(value, 'expirationPolicyVersion');
  if (typeof expirationPolicyVersion !== 'string' || !POLICY_PATTERN.test(expirationPolicyVersion)) {
    invalid('Expiration policy version is invalid');
  }
  if (!Number.isSafeInteger(now + activeTtlSeconds)) invalid('Cart expiry is invalid');
  return {
    now,
    activeTtlSeconds,
    expirationPolicyVersion,
    idempotencyKey: idempotencyKey(ownValue(value, 'idempotencyKey'))
  };
}

function decodeCapability(value) {
  if (typeof value !== 'string' || !CAPABILITY_PATTERN.test(value)) throw new HttpError(404, 'Cart not found');
  let binary;
  try { binary = atob(value.replace(/-/g, '+').replace(/_/g, '/') + '='); } catch { throw new HttpError(404, 'Cart not found'); }
  if (binary.length !== 32) throw new HttpError(404, 'Cart not found');
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const canonical = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  if (canonical !== value) throw new HttpError(404, 'Cart not found');
  return bytes;
}

async function sha256Bytes(bytes) {
  if (!globalThis.crypto?.subtle) throw new HttpError(500, 'Cart hashing is unavailable');
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function sha256Text(value) {
  return sha256Bytes(new TextEncoder().encode(value));
}

async function ownerHash(storefrontKey, capabilityBytes) {
  const prefix = new TextEncoder().encode(`nyahsark:guest-cart-owner:v1\0${storefrontKey}\0`);
  const bytes = new Uint8Array(prefix.length + capabilityBytes.length);
  bytes.set(prefix);
  bytes.set(capabilityBytes, prefix.length);
  return sha256Bytes(bytes);
}

async function operationKeyHash(storefrontKey, operation, owner, rawKey) {
  return sha256Text(`nyahsark:cart-operation-key:v1\0${storefrontKey}\0${operation}\0${owner}\0${rawKey}`);
}

async function derivedId(prefix, value) {
  return `${prefix}-${(await sha256Text(value)).slice(0, 64)}`;
}

function databaseReady(database) {
  if (!database || typeof database.prepare !== 'function') throw new HttpError(500, 'Cart database is unavailable');
}

async function loadStorefront(database, storefrontKey) {
  const storefront = await one(database.prepare(`SELECT id,storefront_key
    FROM commerce_storefronts WHERE storefront_key=?`).bind(storefrontKey));
  if (!storefront || storefront.storefront_key !== storefrontKey) throw new HttpError(404, 'Cart not found');
  return storefront;
}

async function cartRowByOwner(database, storefrontId, owner) {
  return one(database.prepare(`SELECT cart.id AS cart_id,cart.storefront_id,cart.owner_key,cart.status,
      cart.created_at,cart.expires_at,head.owner_hash,head.version,head.expiration_policy_version,
      head.created_at AS head_created_at,
      head.created_command_id,head.last_command_id,head.updated_at
    FROM commerce_storefront_carts cart
    LEFT JOIN commerce_server_cart_heads head ON head.cart_id=cart.id AND head.storefront_id=cart.storefront_id
    WHERE cart.storefront_id=? AND cart.owner_key=? AND cart.status='active'`).bind(storefrontId, `g1:${owner}`));
}

async function cartRowById(database, storefrontId, owner, cartId) {
  return one(database.prepare(`SELECT cart.id AS cart_id,cart.storefront_id,cart.owner_key,cart.status,
      cart.created_at,cart.expires_at,head.owner_hash,head.version,head.expiration_policy_version,
      head.created_at AS head_created_at,
      head.created_command_id,head.last_command_id,head.updated_at
    FROM commerce_storefront_carts cart
    JOIN commerce_server_cart_heads head ON head.cart_id=cart.id AND head.storefront_id=cart.storefront_id
    WHERE cart.id=? AND cart.storefront_id=? AND cart.owner_key=? AND head.owner_hash=?`).bind(
    cartId,storefrontId,`g1:${owner}`,owner
  ));
}

async function assertCartIntegrity(database, row) {
  if (!row || !row.owner_hash || row.owner_key !== `g1:${row.owner_hash}` || row.status !== 'active') {
    throw new HttpError(503, 'Cart is temporarily unavailable');
  }
  const state = await one(database.prepare(`SELECT
      (SELECT count(*) FROM commerce_storefront_cart_lines legacy WHERE legacy.cart_id=?) AS legacy_count,
      (SELECT count(*) FROM commerce_server_cart_commands command WHERE command.cart_id=?) AS command_count,
      (SELECT count(*) FROM commerce_server_cart_events event WHERE event.cart_id=?) AS event_count,
      (SELECT min(event.to_version) FROM commerce_server_cart_events event WHERE event.cart_id=?) AS minimum_version,
      (SELECT max(event.to_version) FROM commerce_server_cart_events event WHERE event.cart_id=?) AS maximum_version,
      (SELECT event.command_id FROM commerce_server_cart_events event
       WHERE event.cart_id=? ORDER BY event.to_version DESC LIMIT 1) AS latest_event_command,
      (SELECT event.created_at FROM commerce_server_cart_events event
       WHERE event.cart_id=? ORDER BY event.to_version DESC LIMIT 1) AS latest_event_time,
      (SELECT event.command_id FROM commerce_server_cart_events event
       WHERE event.cart_id=? AND event.to_version=1 AND event.operation='OPEN_CART') AS opening_event_command,
      (SELECT event.created_at FROM commerce_server_cart_events event
       WHERE event.cart_id=? AND event.to_version=1 AND event.operation='OPEN_CART') AS opening_event_time,
      (SELECT count(*) FROM commerce_server_cart_commands opening_command
       WHERE opening_command.id=? AND opening_command.operation='OPEN_CART'
        AND opening_command.cart_id=? AND opening_command.storefront_id=?
        AND opening_command.owner_hash=? AND opening_command.idempotency_scope_hash=?
        AND opening_command.expected_version=0 AND opening_command.target_version=1
        AND opening_command.expiration_policy_version=? AND opening_command.expires_at=?
        AND opening_command.occurred_at=?) AS opening_command_matches,
      (SELECT count(*) FROM commerce_server_cart_commands command
       WHERE command.cart_id=? AND (
        command.storefront_id<>? OR command.owner_hash<>? OR command.idempotency_scope_hash<>?
       )) AS invalid_commands,
      (SELECT count(*) FROM commerce_server_cart_events event
       LEFT JOIN commerce_server_cart_commands command ON command.id=event.command_id
       WHERE event.cart_id=? AND (
        command.id IS NULL OR event.storefront_id<>? OR event.result_expires_at<>?
        OR command.cart_id<>event.cart_id OR command.storefront_id<>event.storefront_id
        OR command.operation<>event.operation OR command.request_hash<>event.request_hash
        OR command.expected_version<>event.from_version OR command.target_version<>event.to_version
        OR command.occurred_at<>event.created_at
        OR (command.operation='OPEN_CART' AND (
         event.result_line_id IS NOT NULL OR event.result_quantity IS NOT NULL OR event.result_active IS NOT NULL
        ))
        OR (command.operation IN ('ADD_LINE','SET_QUANTITY') AND (
         event.result_line_id IS NOT command.line_id OR event.result_quantity IS NOT command.quantity OR event.result_active IS NOT 1
        ))
        OR (command.operation='REMOVE_LINE' AND (
         event.result_line_id IS NOT command.line_id OR event.result_quantity IS NULL OR event.result_active IS NOT 0
        ))
       )) AS invalid_events,
      (SELECT count(*) FROM commerce_server_cart_items item
       LEFT JOIN commerce_server_cart_commands created_command ON created_command.id=item.created_command_id
       LEFT JOIN commerce_server_cart_commands last_command ON last_command.id=item.last_command_id
       LEFT JOIN commerce_server_cart_events event ON event.command_id=item.last_command_id
       WHERE item.cart_id=? AND (
        item.storefront_id<>? OR item.updated_version>? OR event.command_id IS NULL
        OR created_command.id IS NULL OR created_command.operation<>'ADD_LINE'
        OR created_command.cart_id<>item.cart_id OR created_command.storefront_id<>item.storefront_id
        OR created_command.line_id IS NOT item.id OR created_command.artwork_id IS NOT item.artwork_id
        OR created_command.stable_id IS NOT item.stable_id OR created_command.membership_id IS NOT item.membership_id
        OR created_command.membership_content_version IS NOT item.membership_content_version
        OR created_command.membership_content_hash IS NOT item.membership_content_hash
        OR created_command.artwork_revision_id IS NOT item.artwork_revision_id
        OR created_command.artwork_revision_hash IS NOT item.artwork_revision_hash
        OR created_command.configuration_id IS NOT item.configuration_id
        OR created_command.target_version<>item.created_version OR created_command.occurred_at<>item.created_at
        OR last_command.id IS NULL OR last_command.cart_id<>item.cart_id OR last_command.storefront_id<>item.storefront_id
        OR last_command.line_id IS NOT item.id OR last_command.target_version<>item.updated_version
        OR last_command.occurred_at<>item.updated_at
        OR last_command.operation NOT IN ('ADD_LINE','SET_QUANTITY','REMOVE_LINE')
        OR item.updated_version<>coalesce((
         SELECT max(latest_command.target_version) FROM commerce_server_cart_commands latest_command
         WHERE latest_command.cart_id=item.cart_id AND latest_command.storefront_id=item.storefront_id
          AND latest_command.line_id=item.id
          AND latest_command.operation IN ('ADD_LINE','SET_QUANTITY','REMOVE_LINE')
        ),-1)
        OR item.last_command_id IS NOT (
         SELECT latest_command.id FROM commerce_server_cart_commands latest_command
         WHERE latest_command.cart_id=item.cart_id AND latest_command.storefront_id=item.storefront_id
          AND latest_command.line_id=item.id
          AND latest_command.operation IN ('ADD_LINE','SET_QUANTITY','REMOVE_LINE')
         ORDER BY latest_command.target_version DESC,latest_command.id DESC LIMIT 1
        )
        OR (last_command.operation='ADD_LINE' AND (
         last_command.id<>created_command.id OR item.active<>1 OR item.quantity IS NOT last_command.quantity
        ))
        OR (last_command.operation='SET_QUANTITY' AND (item.active<>1 OR item.quantity IS NOT last_command.quantity))
        OR (last_command.operation='REMOVE_LINE' AND item.active<>0)
        OR event.cart_id<>item.cart_id OR event.storefront_id<>item.storefront_id
        OR event.operation<>last_command.operation OR event.to_version<>item.updated_version
        OR event.result_line_id IS NOT item.id OR event.result_quantity IS NOT item.quantity
        OR event.result_active IS NOT item.active
       )) AS invalid_items,
      (SELECT count(*) FROM commerce_server_cart_commands add_command
       LEFT JOIN commerce_server_cart_items item ON item.created_command_id=add_command.id
       WHERE add_command.cart_id=? AND add_command.operation='ADD_LINE' AND (
        item.id IS NULL OR item.id IS NOT add_command.line_id
        OR item.cart_id<>add_command.cart_id OR item.storefront_id<>add_command.storefront_id
        OR item.artwork_id IS NOT add_command.artwork_id OR item.stable_id IS NOT add_command.stable_id
        OR item.membership_id IS NOT add_command.membership_id
        OR item.membership_content_version IS NOT add_command.membership_content_version
        OR item.membership_content_hash IS NOT add_command.membership_content_hash
        OR item.artwork_revision_id IS NOT add_command.artwork_revision_id
        OR item.artwork_revision_hash IS NOT add_command.artwork_revision_hash
        OR item.configuration_id IS NOT add_command.configuration_id
        OR item.created_version<>add_command.target_version OR item.created_at<>add_command.occurred_at
       )) AS missing_add_items`).bind(
    row.cart_id,row.cart_id,row.cart_id,row.cart_id,row.cart_id,
    row.cart_id,row.cart_id,row.cart_id,row.cart_id,
    row.created_command_id,row.cart_id,row.storefront_id,row.owner_hash,row.owner_hash,
    row.expiration_policy_version,Number(row.expires_at),Number(row.created_at),
    row.cart_id,row.storefront_id,row.owner_hash,row.owner_hash,
    row.cart_id,row.storefront_id,Number(row.expires_at),
    row.cart_id,row.storefront_id,Number(row.version),
    row.cart_id
  ));
  const version = Number(row.version);
  if (!Number.isSafeInteger(version) || version < 1
    || Number(row.head_created_at) !== Number(row.created_at) || Number(state?.legacy_count) !== 0
    || Number(state?.command_count) !== version || Number(state?.event_count) !== version
    || Number(state?.minimum_version) !== 1 || Number(state?.maximum_version) !== version
    || state?.latest_event_command !== row.last_command_id || Number(state?.latest_event_time) !== Number(row.updated_at)
    || state?.opening_event_command !== row.created_command_id || Number(state?.opening_event_time) !== Number(row.created_at)
    || Number(state?.opening_command_matches) !== 1
    || Number(state?.invalid_commands) !== 0 || Number(state?.invalid_events) !== 0
    || Number(state?.invalid_items) !== 0 || Number(state?.missing_add_items) !== 0) {
    throw new HttpError(503, 'Cart is temporarily unavailable');
  }
}

function assertNotExpired(row, now) {
  const expiresAt = Number(row?.expires_at);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) {
    throw new HttpError(410, 'Cart expired and cannot be renewed', {code: 'SERVER_CART_EXPIRED_NO_RENEWAL'});
  }
}

async function activeItems(database, cartId) {
  return all(database.prepare(`SELECT id AS line_id,artwork_id,stable_id,membership_id,
      membership_content_version,membership_content_hash,artwork_revision_id,artwork_revision_hash,
      configuration_id,quantity,created_version,updated_version,created_command_id,last_command_id
    FROM commerce_server_cart_items WHERE cart_id=? AND active=1 ORDER BY id`).bind(cartId));
}

async function confirmCartRead(database, row) {
  const confirmed = await cartRowById(database,row.storefront_id,row.owner_hash,row.cart_id);
  if (!confirmed || confirmed.owner_key !== row.owner_key || confirmed.status !== row.status
    || Number(confirmed.version) !== Number(row.version) || confirmed.last_command_id !== row.last_command_id
    || Number(confirmed.updated_at) !== Number(row.updated_at) || Number(confirmed.expires_at) !== Number(row.expires_at)
    || Number(confirmed.head_created_at) !== Number(row.head_created_at)) {
    throw new HttpError(409, 'Cart changed');
  }
}

function publicLine(row) {
  return {
    line_id: row.line_id,
    artwork_id: row.artwork_id,
    stable_id: row.stable_id,
    membership_id: row.membership_id,
    membership_content_version: Number(row.membership_content_version),
    membership_content_hash: row.membership_content_hash,
    artwork_revision_id: row.artwork_revision_id,
    artwork_revision_hash: row.artwork_revision_hash,
    configuration_id: row.configuration_id,
    quantity: Number(row.quantity)
  };
}

function quoteSourceLine(row) {
  return {
    ...publicLine(row),
    created_version: Number(row.created_version),
    updated_version: Number(row.updated_version),
    created_command_id: row.created_command_id,
    last_command_id: row.last_command_id
  };
}

async function cartResult(database, storefrontKey, row, idempotent = false) {
  await assertCartIntegrity(database,row);
  const lines = (await activeItems(database,row.cart_id)).map(publicLine);
  await confirmCartRead(database,row);
  return {
    cart_id: row.cart_id,
    storefront_key: storefrontKey,
    version: Number(row.version),
    expires_at: Number(row.expires_at),
    expiration_policy_version: row.expiration_policy_version,
    lines,
    idempotent
  };
}

function eventResult(storefrontKey, event, idempotent) {
  return {
    cart_id: event.cart_id,
    storefront_key: storefrontKey,
    operation: event.operation,
    from_version: Number(event.from_version),
    version: Number(event.to_version),
    line_id: event.result_line_id ?? null,
    quantity: event.result_quantity == null ? null : Number(event.result_quantity),
    active: event.result_active == null ? null : Boolean(event.result_active),
    expires_at: Number(event.result_expires_at),
    created_at: Number(event.created_at),
    idempotent
  };
}

async function existingEvent(database, storefrontId, operation, owner, keyHash, requestHash, cartId) {
  const row = await one(database.prepare(`SELECT command.id,command.request_hash,command.cart_id,
      event.command_id,event.storefront_id,event.cart_id AS event_cart_id,event.operation,event.request_hash AS event_request_hash,
      event.from_version,event.to_version,event.result_line_id,event.result_quantity,event.result_active,
      event.result_expires_at,event.created_at
    FROM commerce_server_cart_commands command
    LEFT JOIN commerce_server_cart_events event ON event.command_id=command.id
    WHERE command.storefront_id=? AND command.operation=? AND command.idempotency_scope_hash=?
     AND command.idempotency_key_hash=?`).bind(storefrontId,operation,owner,keyHash));
  if (!row) return null;
  if (row.request_hash !== requestHash || row.cart_id !== cartId) throw new HttpError(409, 'Cart idempotency key is already in use');
  if (!row.command_id || row.event_cart_id !== cartId || row.event_request_hash !== requestHash) {
    throw new HttpError(503, 'Cart command is incomplete');
  }
  return {
    cart_id: row.event_cart_id,
    operation: row.operation,
    from_version: row.from_version,
    to_version: row.to_version,
    result_line_id: row.result_line_id,
    result_quantity: row.result_quantity,
    result_active: row.result_active,
    result_expires_at: row.result_expires_at,
    created_at: row.created_at
  };
}

async function sealedStableId(database, storefrontId, operation, owner, keyHash, artworkId) {
  if (operation !== 'ADD_LINE') return null;
  const existing = await one(database.prepare(`SELECT stable_id FROM commerce_server_cart_commands
    WHERE storefront_id=? AND operation=? AND idempotency_scope_hash=? AND idempotency_key_hash=?`).bind(
    storefrontId,operation,owner,keyHash
  ));
  if (existing) return existing.stable_id;
  const artwork = await one(database.prepare('SELECT stable_id FROM catalog_artworks WHERE id=?').bind(artworkId));
  return artwork?.stable_id ?? null;
}

function mutationDatabaseError(error) {
  const message = String(error?.message || error || '');
  if (/SERVER_CART_(COMMAND_COLLISION|NOT_FOUND_OR_CHANGED|LINE_LIMIT|LINE_CONFLICT|LINE_NOT_FOUND|OFFER_CHANGED)|UNIQUE constraint/.test(message)) {
    return new HttpError(409, 'Cart changed');
  }
  return new HttpError(500, 'Cart could not be saved');
}

function addInput(value) {
  exactObject(value, ADD_FIELDS, 'Add-line command');
  return {
    idempotencyKey: idempotencyKey(ownValue(value,'idempotencyKey')),
    expectedVersion: exactInteger(ownValue(value,'expectedVersion'),1,Number.MAX_SAFE_INTEGER,'Expected version'),
    lineId: identifier(ownValue(value,'lineId'),'Line id'),
    artworkId: identifier(ownValue(value,'artworkId'),'Artwork id'),
    membershipId: identifier(ownValue(value,'membershipId'),'Membership id'),
    membershipContentVersion: exactInteger(ownValue(value,'membershipContentVersion'),1,Number.MAX_SAFE_INTEGER,'Membership content version'),
    membershipContentHash: hashValue(ownValue(value,'membershipContentHash'),'Membership content hash'),
    artworkRevisionId: identifier(ownValue(value,'artworkRevisionId'),'Artwork revision id'),
    artworkRevisionHash: revisionHash(ownValue(value,'artworkRevisionHash')),
    configurationId: identifier(ownValue(value,'configurationId'),'Configuration id'),
    quantity: exactInteger(ownValue(value,'quantity'),1,99,'Quantity')
  };
}

function setInput(value) {
  exactObject(value, SET_FIELDS, 'Set-quantity command');
  return {
    idempotencyKey: idempotencyKey(ownValue(value,'idempotencyKey')),
    expectedVersion: exactInteger(ownValue(value,'expectedVersion'),1,Number.MAX_SAFE_INTEGER,'Expected version'),
    lineId: identifier(ownValue(value,'lineId'),'Line id'),
    quantity: exactInteger(ownValue(value,'quantity'),1,99,'Quantity')
  };
}

function removeInput(value) {
  exactObject(value, REMOVE_FIELDS, 'Remove-line command');
  return {
    idempotencyKey: idempotencyKey(ownValue(value,'idempotencyKey')),
    expectedVersion: exactInteger(ownValue(value,'expectedVersion'),1,Number.MAX_SAFE_INTEGER,'Expected version'),
    lineId: identifier(ownValue(value,'lineId'),'Line id')
  };
}

async function mutation(database, storefrontKeyValue, guestCapability, cartIdValue, rawInput, contextValue, operation, normalize) {
  const storefrontKey = exactStorefront(storefrontKeyValue);
  const capabilityBytes = decodeCapability(guestCapability);
  const cartId = identifier(cartIdValue,'Cart id');
  const input = normalize(rawInput);
  const context = readContext(contextValue);
  const owner = await ownerHash(storefrontKey,capabilityBytes);
  databaseReady(database);
  const storefront = await loadStorefront(database,storefrontKey);
  const cart = await cartRowById(database,storefront.id,owner,cartId);
  if (!cart) throw new HttpError(404, 'Cart not found');
  await assertCartIntegrity(database,cart);
  const keyHash = await operationKeyHash(storefrontKey,operation,owner,input.idempotencyKey);
  const stableId = await sealedStableId(database,storefront.id,operation,owner,keyHash,input.artworkId);
  const request = {
    format: 'nyahsark-server-cart-command-v1',operation,storefront_id: storefront.id,
    cart_id: cartId,owner_hash: owner,expected_version: input.expectedVersion,
    line_id: input.lineId,artwork_id: input.artworkId ?? null,stable_id: stableId,membership_id: input.membershipId ?? null,
    membership_content_version: input.membershipContentVersion ?? null,
    membership_content_hash: input.membershipContentHash ?? null,
    artwork_revision_id: input.artworkRevisionId ?? null,artwork_revision_hash: input.artworkRevisionHash ?? null,
    configuration_id: input.configurationId ?? null,quantity: input.quantity ?? null
  };
  const requestHash = await sha256Text(JSON.stringify(request));
  const prior = await existingEvent(database,storefront.id,operation,owner,keyHash,requestHash,cartId);
  if (prior) return eventResult(storefrontKey,prior,true);
  assertNotExpired(cart,context.now);
  if (Number(cart.version) !== input.expectedVersion) throw new HttpError(409, 'Cart changed');
  const commandId = await derivedId('scmd',`${storefront.id}\0${operation}\0${owner}\0${keyHash}`);
  try {
    await database.prepare(`INSERT INTO commerce_server_cart_commands(
      id,storefront_id,cart_id,operation,idempotency_scope_hash,idempotency_key_hash,request_hash,owner_hash,
      expected_version,target_version,line_id,artwork_id,stable_id,membership_id,membership_content_version,
      membership_content_hash,artwork_revision_id,artwork_revision_hash,configuration_id,quantity,
      expiration_policy_version,expires_at,occurred_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      commandId,storefront.id,cartId,operation,owner,keyHash,requestHash,owner,
      input.expectedVersion,input.expectedVersion+1,input.lineId,input.artworkId ?? null,stableId,input.membershipId ?? null,
      input.membershipContentVersion ?? null,input.membershipContentHash ?? null,input.artworkRevisionId ?? null,
      input.artworkRevisionHash ?? null,input.configurationId ?? null,input.quantity ?? null,null,null,context.now
    ).run();
  } catch (error) {
    const recovered = await existingEvent(database,storefront.id,operation,owner,keyHash,requestHash,cartId);
    if (recovered) return eventResult(storefrontKey,recovered,true);
    throw mutationDatabaseError(error);
  }
  const event = await existingEvent(database,storefront.id,operation,owner,keyHash,requestHash,cartId);
  if (!event) throw new HttpError(503, 'Cart command is incomplete');
  return eventResult(storefrontKey,event,false);
}

export async function getOrCreateStorefrontGuestCart(database, storefrontKeyValue, guestCapability, contextValue) {
  const storefrontKey = exactStorefront(storefrontKeyValue);
  const capabilityBytes = decodeCapability(guestCapability);
  const context = openContext(contextValue);
  const owner = await ownerHash(storefrontKey,capabilityBytes);
  databaseReady(database);
  const storefront = await loadStorefront(database,storefrontKey);
  const keyHash = await operationKeyHash(storefrontKey,'OPEN_CART',owner,context.idempotencyKey);
  const cartId = await derivedId('scart',`${storefront.id}\0${owner}\0${keyHash}`);
  const commandId = await derivedId('scmd',`${storefront.id}\0OPEN_CART\0${owner}\0${keyHash}`);
  const requestHash = await sha256Text(JSON.stringify({
    format: 'nyahsark-server-cart-command-v1',operation: 'OPEN_CART',storefront_id: storefront.id,
    cart_id: cartId,owner_hash: owner,expiration_policy_version: context.expirationPolicyVersion,
    active_ttl_seconds: context.activeTtlSeconds
  }));
  const expiresAt = context.now + context.activeTtlSeconds;
  const prior = await existingEvent(database,storefront.id,'OPEN_CART',owner,keyHash,requestHash,cartId);
  if (prior) {
    const row = await cartRowById(database,storefront.id,owner,cartId);
    if (!row) throw new HttpError(503, 'Cart command is incomplete');
    assertNotExpired(row,context.now);
    return cartResult(database,storefrontKey,row,true);
  }
  const existing = await cartRowByOwner(database,storefront.id,owner);
  if (existing) {
    if (!existing.owner_hash) throw new HttpError(503, 'Cart is temporarily unavailable');
    await assertCartIntegrity(database,existing);
    assertNotExpired(existing,context.now);
    return cartResult(database,storefrontKey,existing,true);
  }
  try {
    await database.prepare(`INSERT INTO commerce_server_cart_commands(
      id,storefront_id,cart_id,operation,idempotency_scope_hash,idempotency_key_hash,request_hash,owner_hash,
      expected_version,target_version,line_id,artwork_id,stable_id,membership_id,membership_content_version,
      membership_content_hash,artwork_revision_id,artwork_revision_hash,configuration_id,quantity,
      expiration_policy_version,expires_at,occurred_at
    ) VALUES(?,?,?,?,?,?,?,?,0,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,?,?,?)`).bind(
      commandId,storefront.id,cartId,'OPEN_CART',owner,keyHash,requestHash,owner,
      context.expirationPolicyVersion,expiresAt,context.now
    ).run();
  } catch (error) {
    const replay = await existingEvent(database,storefront.id,'OPEN_CART',owner,keyHash,requestHash,cartId);
    if (replay) {
      const row = await cartRowById(database,storefront.id,owner,cartId);
      if (!row) throw new HttpError(503, 'Cart command is incomplete');
      assertNotExpired(row,context.now);
      return cartResult(database,storefrontKey,row,true);
    }
    const recovered = await cartRowByOwner(database,storefront.id,owner);
    if (recovered?.owner_hash) {
      await assertCartIntegrity(database,recovered);
      assertNotExpired(recovered,context.now);
      return cartResult(database,storefrontKey,recovered,true);
    }
    throw mutationDatabaseError(error);
  }
  const row = await cartRowById(database,storefront.id,owner,cartId);
  if (!row) throw new HttpError(503, 'Cart command is incomplete');
  return cartResult(database,storefrontKey,row,false);
}

export async function getStorefrontGuestCart(database, storefrontKeyValue, guestCapability, cartIdValue, contextValue) {
  const storefrontKey = exactStorefront(storefrontKeyValue);
  const capabilityBytes = decodeCapability(guestCapability);
  const cartId = identifier(cartIdValue,'Cart id');
  const context = readContext(contextValue);
  const owner = await ownerHash(storefrontKey,capabilityBytes);
  databaseReady(database);
  const storefront = await loadStorefront(database,storefrontKey);
  const row = await cartRowById(database,storefront.id,owner,cartId);
  if (!row) throw new HttpError(404, 'Cart not found');
  await assertCartIntegrity(database,row);
  assertNotExpired(row,context.now);
  return cartResult(database,storefrontKey,row,false);
}

export function addStorefrontCartLine(database, storefrontKey, guestCapability, cartId, input, context) {
  return mutation(database,storefrontKey,guestCapability,cartId,input,context,'ADD_LINE',addInput);
}

export function setStorefrontCartLineQuantity(database, storefrontKey, guestCapability, cartId, input, context) {
  return mutation(database,storefrontKey,guestCapability,cartId,input,context,'SET_QUANTITY',setInput);
}

export function removeStorefrontCartLine(database, storefrontKey, guestCapability, cartId, input, context) {
  return mutation(database,storefrontKey,guestCapability,cartId,input,context,'REMOVE_LINE',removeInput);
}

export async function deriveStorefrontGuestCartOperationIdentity(
  storefrontKeyValue, guestCapability, operationValue, rawIdempotencyKey
) {
  const storefrontKey = exactStorefront(storefrontKeyValue);
  const capabilityBytes = decodeCapability(guestCapability);
  const operation = identifier(operationValue,'Cart commerce operation');
  const rawKey = idempotencyKey(rawIdempotencyKey);
  const owner = await ownerHash(storefrontKey,capabilityBytes);
  return {
    storefront_key: storefrontKey,
    owner_hash: owner,
    operation_key_hash: await operationKeyHash(storefrontKey,operation,owner,rawKey)
  };
}

export async function readCatholicGuestCartLineCommand(database, guestCapability, idempotencyKeyValue, operation) {
  if (operation !== 'ADD_LINE' && operation !== 'SET_QUANTITY' && operation !== 'REMOVE_LINE') {
    throw new HttpError(404, 'Cart command not found');
  }
  const storefrontKey = 'CATHOLIC_CHRISTIAN';
  const capabilityBytes = decodeCapability(guestCapability);
  const key = idempotencyKey(idempotencyKeyValue);
  const owner = await ownerHash(storefrontKey, capabilityBytes);
  databaseReady(database);
  const storefront = await loadStorefront(database, storefrontKey);
  const keyHash = await operationKeyHash(storefrontKey, operation, owner, key);
  const row = await one(database.prepare(
    `SELECT operation, expected_version, target_version, quantity
     FROM commerce_server_cart_commands
     WHERE storefront_id=? AND operation=? AND owner_hash=? AND idempotency_key_hash=?`
  ).bind(storefront.id, operation, owner, keyHash));
  const expected = Number(row?.expected_version);
  const target = Number(row?.target_version);
  const quantity = row?.quantity == null ? null : Number(row.quantity);
  if (
    !row
    || row.operation !== operation
    || !Number.isSafeInteger(expected)
    || expected < 1
    || target !== expected + 1
    || (operation === 'REMOVE_LINE'
      ? quantity !== null
      : !Number.isInteger(quantity) || quantity < 1 || quantity > 99)
  ) {
    throw new HttpError(404, 'Cart line command not found');
  }
  return {
    found: true,
    operation,
    expected_version: expected,
    target_version: target,
    quantity,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    payment_executed: false,
    live_email_sent: false,
    faith_inferred: false,
    emergency_dispatch: false,
    catalog_published: false,
    mark_paid: false,
    identity_verified: false,
    theology_decided: false
  };
}

export async function readCatholicGuestCartOpenCommand(database, guestCapability, idempotencyKeyValue) {
  const storefrontKey = 'CATHOLIC_CHRISTIAN';
  const capabilityBytes = decodeCapability(guestCapability);
  const key = idempotencyKey(idempotencyKeyValue);
  const owner = await ownerHash(storefrontKey, capabilityBytes);
  databaseReady(database);
  const storefront = await loadStorefront(database, storefrontKey);
  const keyHash = await operationKeyHash(storefrontKey, 'OPEN_CART', owner, key);
  const row = await one(database.prepare(
    `SELECT operation, expected_version, target_version, expiration_policy_version
     FROM commerce_server_cart_commands
     WHERE storefront_id=? AND operation='OPEN_CART' AND owner_hash=? AND idempotency_key_hash=?`
  ).bind(storefront.id, owner, keyHash));
  if (
    !row
    || row.operation !== 'OPEN_CART'
    || Number(row.expected_version) !== 0
    || Number(row.target_version) !== 1
    || row.expiration_policy_version !== 'guest-cart-fixed-v1'
  ) {
    throw new HttpError(404, 'Cart open command not found');
  }
  return {
    found: true,
    operation: 'OPEN_CART',
    expected_version: 0,
    target_version: 1,
    expiration_policy_version: 'guest-cart-fixed-v1',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    payment_executed: false,
    live_email_sent: false,
    faith_inferred: false,
    emergency_dispatch: false,
    catalog_published: false,
    mark_paid: false,
    identity_verified: false,
    theology_decided: false
  };
}

export async function readStorefrontCartQuoteSnapshot(
  database, storefrontKeyValue, guestCapability, cartIdValue, expectedVersionValue, contextValue
) {
  const storefrontKey = exactStorefront(storefrontKeyValue);
  const capabilityBytes = decodeCapability(guestCapability);
  const cartId = identifier(cartIdValue,'Cart id');
  const expectedVersion = exactInteger(expectedVersionValue,1,Number.MAX_SAFE_INTEGER,'Expected version');
  const context = readContext(contextValue);
  const owner = await ownerHash(storefrontKey,capabilityBytes);
  databaseReady(database);
  const storefront = await loadStorefront(database,storefrontKey);
  const row = await cartRowById(database,storefront.id,owner,cartId);
  if (!row) throw new HttpError(404, 'Cart not found');
  await assertCartIntegrity(database,row);
  assertNotExpired(row,context.now);
  if (Number(row.version) !== expectedVersion) throw new HttpError(409, 'Cart changed');
  const lines = (await activeItems(database,cartId)).map(quoteSourceLine);
  await confirmCartRead(database,row);
  const snapshotHash = await sha256Text(JSON.stringify({
    format: 'nyahsark-server-cart-quote-snapshot-v1',storefront_key: storefrontKey,
    cart_id: cartId,version: expectedVersion,last_command_id: row.last_command_id,lines
  }));
  return {
    cart_id: cartId,
    storefront_key: storefrontKey,
    version: expectedVersion,
    last_command_id: row.last_command_id,
    expires_at: Number(row.expires_at),
    lines,
    snapshot_hash: snapshotHash
  };
}
