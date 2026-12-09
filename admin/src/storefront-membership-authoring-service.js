import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[a-f0-9]{64}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCALE_PATTERN = /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/;
const UNSAFE_TEXT = /[\p{Cc}\p{Cs}]|[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;
const STOREFRONT_IDS = Object.freeze({
  CATHOLIC_CHRISTIAN: CATHOLIC_STOREFRONT_ID,
  HEBREW_JEWISH: HEBREW_STOREFRONT_ID
});
const ACTIONS = new Set(['CREATE', 'UPDATE']);
const INPUT_FIELDS = new Set([
  'storefrontKey', 'action', 'membershipId', 'requestId', 'artworkId',
  'expectedContentVersion', 'expectedContentHash', 'storefrontSlug',
  'publicTitle', 'publicDescription', 'taxonomyLabel', 'offeredForSale',
  'locale', 'direction', 'media'
]);
const MEDIA_FIELDS = new Set([
  'mediaAssetId', 'altText', 'locale', 'direction', 'sortOrder', 'isPrimary'
]);
const ACTOR_FIELDS = new Set(['subject', 'ownerSubject']);
const first = async (statement) => statement.first();
const all = async (statement) => (await statement.all())?.results ?? [];

function invalid(message) {
  throw new HttpError(400, message);
}

function record(value, fields, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(`${label} is invalid`);
  let prototype;
  let keys;
  try {
    prototype = Object.getPrototypeOf(value);
    keys = Reflect.ownKeys(value);
  } catch {
    invalid(`${label} is invalid`);
  }
  if (prototype !== Object.prototype && prototype !== null) invalid(`${label} is invalid`);
  for (const key of keys) {
    if (typeof key !== 'string' || !fields.has(key)) invalid(`${label} field is not allowed`);
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) invalid(`${label} is invalid`);
  }
  return value;
}

function required(object, key, label = key) {
  if (!Object.hasOwn(object, key)) invalid(`${label} is required`);
  return object[key];
}

function safeId(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function safeHash(value, label) {
  if (typeof value !== 'string' || !HASH_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function safeText(value, max, label, {allowBlank = false, nullable = false} = {}) {
  if (nullable && value === null) return null;
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  const normalized = value.normalize('NFKC').trim();
  if (normalized.length > max || UNSAFE_TEXT.test(normalized) || (!allowBlank && !normalized)) {
    invalid(`${label} is invalid`);
  }
  return normalized;
}

function safeLocale(value, label) {
  if (typeof value !== 'string' || value.length > 16 || !LOCALE_PATTERN.test(value)) invalid(`${label} is invalid`);
  try {
    const [canonical] = Intl.getCanonicalLocales(value);
    if (!canonical || canonical.length > 16) invalid(`${label} is invalid`);
    return canonical;
  } catch {
    invalid(`${label} is invalid`);
  }
}

function safeDirection(value, label) {
  if (value !== 'ltr' && value !== 'rtl') invalid(`${label} is invalid`);
  return value;
}

function safeSlug(value) {
  if (typeof value !== 'string' || value.length > 80 || !SLUG_PATTERN.test(value)) {
    invalid('Storefront slug is invalid');
  }
  return value;
}

function normalizeMedia(value) {
  let prototype;
  let keys;
  try {
    prototype = Object.getPrototypeOf(value);
    keys = Reflect.ownKeys(value);
  } catch {
    invalid('Membership media is invalid');
  }
  if (!Array.isArray(value) || prototype !== Array.prototype || value.length < 1 || value.length > 4) {
    invalid('Membership media is invalid');
  }
  for (let index = 0; index < value.length; index += 1) {
    if (!Object.hasOwn(value, index)) invalid('Membership media is invalid');
  }
  for (const key of keys) {
    if (key === 'length') continue;
    if (typeof key !== 'string' || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= value.length) {
      invalid('Membership media is invalid');
    }
  }
  const media = value.map((raw, index) => {
    const item = record(raw, MEDIA_FIELDS, `Membership media ${index + 1}`);
    const sortOrder = required(item, 'sortOrder', 'Media sort order');
    if (!Number.isSafeInteger(sortOrder) || sortOrder < 0 || sortOrder > 3) invalid('Media sort order is invalid');
    const isPrimary = required(item, 'isPrimary', 'Media primary flag');
    if (typeof isPrimary !== 'boolean') invalid('Media primary flag is invalid');
    return {
      mediaAssetId: safeId(required(item, 'mediaAssetId', 'Media asset id'), 'Media asset id'),
      altText: safeText(required(item, 'altText', 'Media alt text'), 500, 'Media alt text', {allowBlank: true}),
      locale: safeLocale(required(item, 'locale', 'Media locale'), 'Media locale'),
      direction: safeDirection(required(item, 'direction', 'Media direction'), 'Media direction'),
      sortOrder,
      isPrimary
    };
  }).sort((left, right) => left.sortOrder - right.sortOrder);
  if (new Set(media.map((item) => item.mediaAssetId)).size !== media.length) invalid('Media asset ids must be unique');
  if (media.filter((item) => item.isPrimary).length !== 1) invalid('Membership media must have one primary item');
  for (let index = 0; index < media.length; index += 1) {
    if (media[index].sortOrder !== index) invalid('Media sort order must be contiguous');
  }
  return media;
}

function normalizeInput(input) {
  const source = record(input, INPUT_FIELDS, 'Membership authoring command');
  const storefrontKey = required(source, 'storefrontKey', 'Storefront key');
  if (typeof storefrontKey !== 'string' || !Object.hasOwn(STOREFRONT_IDS, storefrontKey)) {
    throw new HttpError(404, 'Storefront not found');
  }
  const action = required(source, 'action', 'Membership authoring action');
  if (typeof action !== 'string' || !ACTIONS.has(action)) invalid('Membership authoring action is invalid');
  const membershipIdPresent = Object.hasOwn(source, 'membershipId');
  const artworkIdPresent = Object.hasOwn(source, 'artworkId');
  const versionPresent = Object.hasOwn(source, 'expectedContentVersion');
  const hashPresent = Object.hasOwn(source, 'expectedContentHash');
  if (action === 'CREATE' && (membershipIdPresent || versionPresent || hashPresent)) {
    invalid('Create command contains update-only fields');
  }
  if (action === 'UPDATE' && artworkIdPresent) invalid('Artwork id cannot be changed');
  if (action === 'CREATE' && !artworkIdPresent) invalid('Artwork id is required');
  if (action === 'UPDATE' && (!membershipIdPresent || !versionPresent || !hashPresent)) {
    invalid('Update context is required');
  }
  let expectedContentVersion = null;
  let expectedContentHash = null;
  if (action === 'UPDATE') {
    expectedContentVersion = source.expectedContentVersion;
    if (!Number.isSafeInteger(expectedContentVersion) || expectedContentVersion < 1) {
      invalid('Expected content version is invalid');
    }
    expectedContentHash = safeHash(source.expectedContentHash, 'Expected content hash');
  }
  const offeredForSale = required(source, 'offeredForSale', 'Offered-for-sale flag');
  if (typeof offeredForSale !== 'boolean') invalid('Offered-for-sale flag is invalid');
  return {
    storefrontKey,
    storefrontId: STOREFRONT_IDS[storefrontKey],
    action,
    membershipId: action === 'UPDATE' ? safeId(source.membershipId, 'Membership id') : null,
    requestId: safeId(required(source, 'requestId', 'Request id'), 'Request id'),
    artworkId: action === 'CREATE' ? safeId(source.artworkId, 'Artwork id') : null,
    expectedContentVersion,
    expectedContentHash,
    storefrontSlug: safeSlug(required(source, 'storefrontSlug', 'Storefront slug')),
    publicTitle: safeText(required(source, 'publicTitle', 'Public title'), 160, 'Public title'),
    publicDescription: safeText(required(source, 'publicDescription', 'Public description'), 10000, 'Public description', {allowBlank: true}),
    taxonomyLabel: safeText(required(source, 'taxonomyLabel', 'Taxonomy label'), 100, 'Taxonomy label', {nullable: true}),
    offeredForSale,
    locale: safeLocale(required(source, 'locale', 'Membership locale'), 'Membership locale'),
    direction: safeDirection(required(source, 'direction', 'Membership direction'), 'Membership direction'),
    media: normalizeMedia(required(source, 'media', 'Membership media'))
  };
}

function normalizeActor(actorContext) {
  const actor = record(actorContext, ACTOR_FIELDS, 'Actor context');
  const subject = safeText(required(actor, 'subject', 'Actor subject'), 160, 'Actor subject');
  const ownerSubject = safeText(required(actor, 'ownerSubject', 'Owner subject'), 160, 'Owner subject');
  if (subject.length < 8 || ownerSubject.length < 8) invalid('Actor context is invalid');
  if (subject !== ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return {subject};
}

async function sha256Hex(value, label) {
  if (!globalThis.crypto?.subtle) throw new HttpError(500, `${label} hashing is unavailable`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function canonicalMedia(media) {
  return media.map((item) => ({
    media_asset_id: item.mediaAssetId,
    alt_text: item.altText,
    locale: item.locale,
    direction: item.direction,
    sort_order: item.sortOrder,
    is_primary: item.isPrimary
  }));
}

async function authoringRequestHash(command, actor) {
  return sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-membership-authoring-request.v1',
    request_id: command.requestId,
    storefront_id: command.storefrontId,
    storefront_key: command.storefrontKey,
    action: command.action,
    membership_id: command.membershipId,
    artwork_id: command.artworkId,
    expected_content_version: command.expectedContentVersion,
    expected_content_hash: command.expectedContentHash,
    storefront_slug: command.storefrontSlug,
    public_title: command.publicTitle,
    public_description: command.publicDescription,
    taxonomy_label: command.taxonomyLabel,
    offered_for_sale: command.offeredForSale,
    locale: command.locale,
    direction: command.direction,
    media: canonicalMedia(command.media),
    actor_subject: actor.subject
  }), 'Membership authoring request');
}

async function membershipContentHash(command, context) {
  return sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-membership-content.v1',
    storefront: {id: command.storefrontId, key: command.storefrontKey},
    artwork: {
      id: context.artwork_id,
      published_revision_id: context.published_revision_id,
      published_revision_hash: context.revision_hash
    },
    storefront_slug: command.storefrontSlug,
    public_title: command.publicTitle,
    public_description: command.publicDescription,
    taxonomy_label: command.taxonomyLabel,
    offered_for_sale: command.offeredForSale,
    locale: command.locale,
    direction: command.direction,
    media: canonicalMedia(command.media)
  }), 'Membership content');
}

function assertArtworkEligible(context) {
  if (!context) throw new HttpError(404, 'Artwork not found');
  if (context.archived_at != null || !context.published_revision_id || !context.revision_hash) {
    throw new HttpError(422, 'Artwork is not eligible for storefront authoring');
  }
}

async function createContext(database, command) {
  const context = await first(database.prepare(`SELECT
      a.id AS artwork_id,h.archived_at,h.published_revision_id,r.content_hash AS revision_hash
    FROM catalog_artworks a
    LEFT JOIN catalog_artwork_heads h ON h.artwork_id=a.id
    LEFT JOIN catalog_artwork_revisions r
      ON r.id=h.published_revision_id AND r.artwork_id=a.id
    WHERE a.id=?`).bind(command.artworkId));
  assertArtworkEligible(context);
  const duplicate = await first(database.prepare(`SELECT id FROM catalog_memberships
    WHERE storefront_id=? AND artwork_id=?`).bind(command.storefrontId, command.artworkId));
  if (duplicate) throw new HttpError(409, 'A storefront membership already exists for this artwork');
  return context;
}

async function assertSaleOfferEligible(database, command, context) {
  if (!command.offeredForSale) return;
  if (command.storefrontKey === 'HEBREW_JEWISH') {
    throw new HttpError(422, 'Hebrew/Jewish memberships cannot be offered for sale');
  }
  const row = await first(database.prepare(`SELECT
      r.offered_for_sale AS revision_offered,
      r.base_price_cents,
      r.width_eighths,
      r.height_eighths,
      json_type(r.snapshot_json,'$.offered_for_sale') AS snapshot_offered_type
    FROM catalog_artwork_revisions r
    WHERE r.id=? AND r.artwork_id=?`).bind(context.published_revision_id, context.artwork_id));
  const packed = await first(database.prepare(`SELECT 1 AS ok
    FROM catalog_revision_configurations c
    JOIN catalog_packing_profiles p ON p.id=c.packing_profile_id
    WHERE c.revision_id=? AND c.enabled=1 AND p.enabled=1
    LIMIT 1`).bind(context.published_revision_id));
  const saleReady = row
    && Number(row.revision_offered) === 1
    && row.snapshot_offered_type === 'true'
    && Number.isInteger(Number(row.base_price_cents)) && Number(row.base_price_cents) >= 1
    && Number(row.width_eighths) >= 1
    && Number(row.height_eighths) >= 1
    && packed;
  if (!saleReady) {
    throw new HttpError(422, 'Membership cannot be offered for sale until the published revision is sale-ready');
  }
}

async function updateContext(database, command) {
  const context = await first(database.prepare(`SELECT
      m.id AS membership_id,m.artwork_id,m.publication_state,m.content_version,m.content_hash,
      h.archived_at,h.published_revision_id,r.content_hash AS revision_hash,
      EXISTS(SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id) AS is_bound
    FROM catalog_memberships m
    LEFT JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id
    LEFT JOIN catalog_artwork_revisions r
      ON r.id=h.published_revision_id AND r.artwork_id=m.artwork_id
    WHERE m.id=? AND m.storefront_id=?`).bind(command.membershipId, command.storefrontId));
  if (!context) throw new HttpError(404, 'Storefront membership not found');
  if (!['DRAFT', 'CHANGES_REQUIRED'].includes(context.publication_state) || Number(context.is_bound) !== 0) {
    throw new HttpError(409, 'Storefront membership is not editable');
  }
  if (
    Number(context.content_version) !== command.expectedContentVersion ||
    context.content_hash !== command.expectedContentHash
  ) throw new HttpError(409, 'Storefront membership changed');
  assertArtworkEligible(context);
  return context;
}

async function assertMediaEligible(database, command, context) {
  const placeholders = command.media.map(() => '?').join(',');
  const rows = await all(database.prepare(`SELECT
      a.id,a.artwork_id,a.state,rp.revision_id
    FROM catalog_media_assets a
    LEFT JOIN catalog_revision_photos rp
      ON rp.asset_id=a.id AND rp.revision_id=?
    WHERE a.id IN (${placeholders})`).bind(
    context.published_revision_id,
    ...command.media.map((item) => item.mediaAssetId)
  ));
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const item of command.media) {
    const row = byId.get(item.mediaAssetId);
    if (
      !row ||
      row.artwork_id !== context.artwork_id ||
      String(row.state).toLowerCase() !== 'ready' ||
      row.revision_id !== context.published_revision_id
    ) throw new HttpError(422, 'Membership media is not eligible for the published artwork');
  }
}

function resultFromEvent(command, event, idempotent) {
  return {
    membership_id: event.membership_id,
    storefront_key: command.storefrontKey,
    action: event.action,
    artwork_id: event.artwork_id,
    storefront_slug: command.storefrontSlug,
    public_title: command.publicTitle,
    public_description: command.publicDescription,
    taxonomy_label: command.taxonomyLabel,
    offered_for_sale: command.offeredForSale,
    locale: command.locale,
    direction: command.direction,
    content_version: Number(event.target_content_version),
    content_hash: event.target_content_hash,
    media: canonicalMedia(command.media),
    idempotent
  };
}

async function existingResult(database, command, expectedRequestHash) {
  const row = await first(database.prepare(`SELECT
      c.id,c.request_hash,c.storefront_id,c.membership_id,c.artwork_id,c.action,
      c.expected_content_version,c.expected_content_hash,c.target_content_version,
      c.target_content_hash,c.target_storefront_slug,
      e.command_id AS completed_command_id,e.membership_id AS event_membership_id,
      e.artwork_id AS event_artwork_id,e.action AS event_action,
      e.target_content_version AS event_target_content_version,
      e.target_content_hash AS event_target_content_hash
    FROM catalog_membership_authoring_commands c
    LEFT JOIN catalog_membership_authoring_events e ON e.command_id=c.id
    WHERE c.id=?`).bind(command.requestId));
  if (!row) return null;
  const sameIdentity = row.request_hash === expectedRequestHash
    && row.storefront_id === command.storefrontId
    && row.action === command.action
    && row.target_storefront_slug === command.storefrontSlug
    && (command.action === 'CREATE'
      ? row.artwork_id === command.artworkId
      : row.membership_id === command.membershipId);
  if (!sameIdentity) throw new HttpError(409, 'Membership authoring request id is already in use');
  if (!row.completed_command_id) throw new HttpError(409, 'Membership authoring request is incomplete');
  return resultFromEvent(command, {
    membership_id: row.event_membership_id,
    artwork_id: row.event_artwork_id,
    action: row.event_action,
    target_content_version: row.event_target_content_version,
    target_content_hash: row.event_target_content_hash
  }, true);
}

function generatedId(prefix) {
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    throw new HttpError(500, 'Membership identifier generation is unavailable');
  }
  return `${prefix}-${globalThis.crypto.randomUUID()}`;
}

const targetExistsSql = `EXISTS (
  SELECT 1 FROM catalog_memberships m
  WHERE m.id=? AND m.storefront_id=? AND m.artwork_id=?
    AND m.publication_state IN ('DRAFT','CHANGES_REQUIRED')
    AND m.approval_ref IS NULL AND m.content_version=? AND m.content_hash=?
    AND NOT EXISTS (
      SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id
    )
)`;

function commandInsert(database, values) {
  return database.prepare(`INSERT INTO catalog_membership_authoring_commands(
      id,request_hash,storefront_id,membership_id,artwork_id,action,
      expected_content_version,expected_content_hash,target_content_version,target_content_hash,
      target_storefront_slug,actor_subject,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(...values);
}

function eventInsert(database, values) {
  return database.prepare(`INSERT INTO catalog_membership_authoring_events(
      id,command_id,request_hash,storefront_id,membership_id,artwork_id,action,
      expected_content_version,expected_content_hash,target_content_version,target_content_hash,
      target_storefront_slug,actor_subject,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(values[0], ...values);
}

function membershipMutation(database, command, context, membershipId, targetVersion, targetHash, createdAt) {
  if (command.action === 'CREATE') {
    return database.prepare(`INSERT INTO catalog_memberships(
        id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
        publication_state,offered_for_sale,locale,direction,approval_ref,content_version,content_hash,
        published_at,created_at,updated_at
      ) VALUES(?,?,?,?,?,?,?,'DRAFT',?,?,?,NULL,?,?,NULL,?,?)`).bind(
      membershipId,
      context.artwork_id,
      command.storefrontId,
      command.storefrontSlug,
      command.publicTitle,
      command.publicDescription,
      command.taxonomyLabel,
      command.offeredForSale ? 1 : 0,
      command.locale,
      command.direction,
      targetVersion,
      targetHash,
      createdAt,
      createdAt
    );
  }
  return database.prepare(`UPDATE catalog_memberships SET
      storefront_slug=?,public_title=?,public_description=?,taxonomy_label=?,offered_for_sale=?,
      locale=?,direction=?,approval_ref=NULL,content_version=?,content_hash=?,updated_at=?
    WHERE id=? AND storefront_id=? AND artwork_id=?
      AND publication_state IN ('DRAFT','CHANGES_REQUIRED')
      AND content_version=? AND content_hash=?
      AND NOT EXISTS (
        SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=catalog_memberships.id
      )`).bind(
    command.storefrontSlug,
    command.publicTitle,
    command.publicDescription,
    command.taxonomyLabel,
    command.offeredForSale ? 1 : 0,
    command.locale,
    command.direction,
    targetVersion,
    targetHash,
    createdAt,
    membershipId,
    command.storefrontId,
    context.artwork_id,
    command.expectedContentVersion,
    command.expectedContentHash
  );
}

function mediaStatements(database, command, context, membershipId, targetVersion, targetHash, createdAt) {
  const statements = [];
  if (command.action === 'UPDATE') {
    statements.push(database.prepare(`DELETE FROM catalog_membership_media
      WHERE membership_id=? AND ${targetExistsSql}`).bind(
      membershipId,
      membershipId,
      command.storefrontId,
      context.artwork_id,
      targetVersion,
      targetHash
    ));
  }
  for (const item of command.media) {
    statements.push(database.prepare(`INSERT INTO catalog_membership_media(
        id,membership_id,media_asset_id,alt_text,locale,direction,sort_order,is_primary,
        approval_ref,content_version,created_at
      ) SELECT ?,?,?,?,?,?,?,?,NULL,?,?
      WHERE ${targetExistsSql}`).bind(
      generatedId('membership-media'),
      membershipId,
      item.mediaAssetId,
      item.altText,
      item.locale,
      item.direction,
      item.sortOrder,
      item.isPrimary ? 1 : 0,
      targetVersion,
      createdAt,
      membershipId,
      command.storefrontId,
      context.artwork_id,
      targetVersion,
      targetHash
    ));
  }
  return statements;
}

function mapDatabaseError(error) {
  const message = String(error?.message || error || '');
  if (message.includes('MEMBERSHIP_AUTHORING_COMPLETION_INVALID')) {
    return new HttpError(422, 'Membership draft is not eligible for authoring');
  }
  if (message.includes('MEMBERSHIP_MEDIA_OWNER') || message.includes('FOREIGN KEY constraint failed')) {
    return new HttpError(422, 'Membership draft references ineligible content');
  }
  if (
    message.includes('MEMBERSHIP_AUTHORING_REQUEST_CONFLICT') ||
    message.includes('MEMBERSHIP_AUTHORING_CONTEXT') ||
    message.includes('MEMBERSHIP_AUTHORING_IMMUTABLE') ||
    message.includes('MEMBERSHIP_AUTHORING_EVENT_IMMUTABLE') ||
    message.includes('MEMBERSHIP_BOUND_') ||
    message.includes('UNIQUE constraint failed')
  ) return new HttpError(409, 'Membership authoring context changed');
  if (message.includes('CHECK constraint failed') || message.includes('datatype mismatch')) {
    return new HttpError(400, 'Membership draft data is invalid');
  }
  return new HttpError(500, 'Membership authoring command could not be completed');
}

async function boundedDatabaseStep(step) {
  try {
    return await step();
  } catch (error) {
    if (error instanceof HttpError || Number.isInteger(error?.status)) throw error;
    throw mapDatabaseError(error);
  }
}

export async function executeStorefrontMembershipAuthoring(database, input, actorContext) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(500, 'Atomic membership authoring database is unavailable');
  }
  const command = normalizeInput(input);
  const actor = normalizeActor(actorContext);
  const requestHash = await authoringRequestHash(command, actor);
  const prior = await boundedDatabaseStep(() => existingResult(database, command, requestHash));
  if (prior) return prior;

  const context = await boundedDatabaseStep(() => command.action === 'CREATE'
    ? createContext(database, command)
    : updateContext(database, command));
  await boundedDatabaseStep(() => assertSaleOfferEligible(database, command, context));
  await boundedDatabaseStep(() => assertMediaEligible(database, command, context));
  const targetContentHash = await membershipContentHash(command, context);
  const membershipId = command.action === 'CREATE' ? generatedId('membership') : command.membershipId;
  const targetContentVersion = command.action === 'CREATE' ? 1 : command.expectedContentVersion + 1;
  const createdAt = Math.floor(Date.now() / 1000);
  const values = [
    command.requestId,
    requestHash,
    command.storefrontId,
    membershipId,
    context.artwork_id,
    command.action,
    command.expectedContentVersion,
    command.expectedContentHash,
    targetContentVersion,
    targetContentHash,
    command.storefrontSlug,
    actor.subject,
    createdAt
  ];
  const statements = [
    commandInsert(database, values),
    membershipMutation(database, command, context, membershipId, targetContentVersion, targetContentHash, createdAt),
    ...mediaStatements(database, command, context, membershipId, targetContentVersion, targetContentHash, createdAt),
    eventInsert(database, values)
  ];
  try {
    await database.batch(statements);
  } catch (error) {
    try {
      const recovered = await existingResult(database, command, requestHash);
      if (recovered) return recovered;
    } catch (replayError) {
      if (replayError instanceof HttpError || Number.isInteger(replayError?.status)) throw replayError;
    }
    throw mapDatabaseError(error);
  }
  return resultFromEvent(command, {
    membership_id: membershipId,
    artwork_id: context.artwork_id,
    action: command.action,
    target_content_version: targetContentVersion,
    target_content_hash: targetContentHash
  }, false);
}
