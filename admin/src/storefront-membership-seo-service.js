import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[a-f0-9]{64}$/;
const STOREFRONT_IDS = Object.freeze({
  CATHOLIC_CHRISTIAN: CATHOLIC_STOREFRONT_ID,
  HEBREW_JEWISH: HEBREW_STOREFRONT_ID
});
const INPUT_FIELDS = new Set([
  'storefrontKey', 'membershipId', 'requestId',
  'expectedMembershipContentVersion', 'expectedMembershipContentHash',
  'expectedSeoVersion', 'expectedSeoHash', 'seoTitle', 'metaDescription', 'note'
]);
const ACTOR_FIELDS = new Set(['subject', 'ownerSubject']);
const first = async (statement) => statement.first();
const utf8Length = (value) => new TextEncoder().encode(value).byteLength;

function invalid(message) {
  throw new HttpError(400, message);
}

function exactRecord(value, fields, label) {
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

function textInvalid(label, field) {
  if (field) {
    throw new HttpError(400, `${label} is invalid`, {
      fields: {[field]: `Use valid visible ${label.toLowerCase()} within the supported length.`}
    });
  }
  invalid(`${label} is invalid`);
}

function normalizedText(value, {label, field, minCodePoints = 0, maxCodePoints, maxBytes, nullable = false}) {
  if (nullable && value === null) return null;
  if (typeof value !== 'string') textInvalid(label, field);
  let normalized;
  try {
    normalized = value.normalize('NFKC').trim();
  } catch {
    textInvalid(label, field);
  }
  const count = Array.from(normalized).length;
  if (
    count < minCodePoints || count > maxCodePoints || utf8Length(normalized) > maxBytes ||
    Array.from(normalized, (point) => point.codePointAt(0)).some((codepoint) => (
      codepoint <= 31 || (codepoint >= 127 && codepoint <= 159) || codepoint === 173 ||
      codepoint === 847 || (codepoint >= 1536 && codepoint <= 1541) ||
      [1564, 1757, 1807, 2192, 2193, 2274, 6158].includes(codepoint) ||
      (codepoint >= 8203 && codepoint <= 8207) || (codepoint >= 8234 && codepoint <= 8238) ||
      (codepoint >= 8288 && codepoint <= 8292) || (codepoint >= 8294 && codepoint <= 8303) ||
      (codepoint >= 55296 && codepoint <= 57343) ||
      (codepoint >= 65024 && codepoint <= 65039) || codepoint === 65279 ||
      codepoint === 65533 || (codepoint >= 65529 && codepoint <= 65531) || [69821, 69837].includes(codepoint) ||
      (codepoint >= 78896 && codepoint <= 78911) ||
      (codepoint >= 113824 && codepoint <= 113827) ||
      (codepoint >= 119155 && codepoint <= 119162) || codepoint === 917505 ||
      (codepoint >= 917536 && codepoint <= 917631) ||
      (codepoint >= 917760 && codepoint <= 917999)
    ))
  ) textInvalid(label, field);
  return normalized;
}

export function normalizeStorefrontSeoFields({seoTitle, metaDescription}) {
  return Object.freeze({
    seoTitle: normalizedText(seoTitle, {
      label: 'SEO title', field: 'seo_title', minCodePoints: 1, maxCodePoints: 160, maxBytes: 512
    }),
    metaDescription: normalizedText(metaDescription, {
      label: 'Meta description', field: 'meta_description', minCodePoints: 0, maxCodePoints: 320, maxBytes: 2048
    })
  });
}

function normalizeInput(input) {
  const source = exactRecord(input, INPUT_FIELDS, 'SEO authoring command');
  const storefrontKey = required(source, 'storefrontKey', 'Storefront key');
  if (typeof storefrontKey !== 'string' || !Object.hasOwn(STOREFRONT_IDS, storefrontKey)) {
    throw new HttpError(404, 'Storefront not found');
  }
  const expectedMembershipContentVersion = required(
    source, 'expectedMembershipContentVersion', 'Expected membership content version'
  );
  if (!Number.isSafeInteger(expectedMembershipContentVersion) || expectedMembershipContentVersion < 1) {
    invalid('Expected membership content version is invalid');
  }
  const expectedSeoVersionValue = required(source, 'expectedSeoVersion', 'Expected SEO version');
  const expectedSeoHashValue = required(source, 'expectedSeoHash', 'Expected SEO hash');
  if ((expectedSeoVersionValue === null) !== (expectedSeoHashValue === null)) {
    invalid('Expected SEO context is invalid');
  }
  let expectedSeoVersion = null;
  let expectedSeoHash = null;
  if (expectedSeoVersionValue !== null) {
    if (!Number.isSafeInteger(expectedSeoVersionValue) || expectedSeoVersionValue < 1) {
      invalid('Expected SEO version is invalid');
    }
    expectedSeoVersion = expectedSeoVersionValue;
    expectedSeoHash = safeHash(expectedSeoHashValue, 'Expected SEO hash');
  }
  const fields = normalizeStorefrontSeoFields({
    seoTitle: required(source, 'seoTitle', 'SEO title'),
    metaDescription: required(source, 'metaDescription', 'Meta description')
  });
  const noteValue = Object.hasOwn(source, 'note') && source.note !== undefined ? source.note : null;
  const note = normalizedText(noteValue, {
    label: 'SEO audit note', field: 'note', minCodePoints: 0, maxCodePoints: 2000, maxBytes: 8192, nullable: true
  });
  return Object.freeze({
    storefrontKey,
    storefrontId: STOREFRONT_IDS[storefrontKey],
    membershipId: safeId(required(source, 'membershipId', 'Membership id'), 'Membership id'),
    requestId: safeId(required(source, 'requestId', 'Request id'), 'Request id'),
    expectedMembershipContentVersion,
    expectedMembershipContentHash: safeHash(
      required(source, 'expectedMembershipContentHash', 'Expected membership content hash'),
      'Expected membership content hash'
    ),
    expectedSeoVersion,
    expectedSeoHash,
    action: expectedSeoVersion === null ? 'CREATE' : 'UPDATE',
    ...fields,
    note
  });
}

function normalizeActor(actorContext) {
  const actor = exactRecord(actorContext, ACTOR_FIELDS, 'Actor context');
  const subject = normalizedText(required(actor, 'subject', 'Actor subject'), {
    label: 'Actor subject', minCodePoints: 8, maxCodePoints: 160, maxBytes: 640
  });
  const ownerSubject = normalizedText(required(actor, 'ownerSubject', 'Owner subject'), {
    label: 'Owner subject', minCodePoints: 8, maxCodePoints: 160, maxBytes: 640
  });
  return Object.freeze({subject, ownerSubject});
}

async function sha256Hex(value, label) {
  if (!globalThis.crypto?.subtle) throw new HttpError(500, `${label} hashing is unavailable`);
  const bytes = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function storefrontSeoHash(snapshot) {
  return sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-membership-seo.v1',
    storefront_id: snapshot.storefrontId,
    membership_id: snapshot.membershipId,
    membership_content_version: snapshot.membershipContentVersion,
    membership_content_hash: snapshot.membershipContentHash,
    seo_title: snapshot.seoTitle,
    meta_description: snapshot.metaDescription,
    locale: snapshot.locale,
    direction: snapshot.direction,
    normalization_form: 'NFKC'
  }), 'Storefront SEO');
}

async function requestHash(command, actor) {
  return sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-membership-seo-request.v1',
    request_id: command.requestId,
    storefront_id: command.storefrontId,
    storefront_key: command.storefrontKey,
    membership_id: command.membershipId,
    expected_membership_content_version: command.expectedMembershipContentVersion,
    expected_membership_content_hash: command.expectedMembershipContentHash,
    expected_seo_version: command.expectedSeoVersion,
    expected_seo_hash: command.expectedSeoHash,
    seo_title: command.seoTitle,
    meta_description: command.metaDescription,
    note: command.note,
    actor_subject: actor.subject
  }), 'SEO authoring request');
}

async function authorize(database, command, actor) {
  if (actor.subject === actor.ownerSubject) return;
  const grant = await first(database.prepare(`SELECT g.id FROM commerce_storefront_grants g
    WHERE g.account_subject=? AND g.storefront_id=? AND g.permission='catalog_editor'`).bind(
    actor.subject, command.storefrontId
  ));
  if (!grant) throw new HttpError(403, 'Storefront catalog editor authorization required');
}

function resultFromRow(command, row, idempotent) {
  return {
    membership_id: row.membership_id,
    storefront_key: command.storefrontKey,
    membership_content_version: Number(row.membership_content_version),
    membership_content_hash: row.membership_content_hash,
    seo_version: Number(row.to_seo_version),
    seo_hash: row.to_seo_hash,
    created_at: Number(row.created_at),
    idempotent
  };
}

async function existingResult(database, command, expectedRequestHash) {
  const row = await first(database.prepare(`SELECT
      c.id,c.request_hash,c.membership_id,c.storefront_id,c.action,
      c.expected_membership_content_version,c.expected_membership_content_hash,
      c.expected_seo_version,c.expected_seo_hash,c.target_seo_version,c.target_seo_hash,
      e.command_id AS completed_command_id,e.membership_content_version,e.membership_content_hash,
      e.to_seo_version,e.to_seo_hash,e.created_at
    FROM catalog_membership_seo_commands c
    LEFT JOIN catalog_membership_seo_events e ON e.command_id=c.id
    WHERE c.id=?`).bind(command.requestId));
  if (!row) return null;
  if (
    row.request_hash !== expectedRequestHash || row.membership_id !== command.membershipId ||
    row.storefront_id !== command.storefrontId || row.action !== command.action ||
    Number(row.expected_membership_content_version) !== command.expectedMembershipContentVersion ||
    row.expected_membership_content_hash !== command.expectedMembershipContentHash ||
    (row.expected_seo_version == null ? null : Number(row.expected_seo_version)) !== command.expectedSeoVersion ||
    row.expected_seo_hash !== command.expectedSeoHash
  ) throw new HttpError(409, 'SEO authoring request id is already in use');
  if (!row.completed_command_id) throw new HttpError(409, 'SEO authoring request is incomplete');
  return resultFromRow(command, row, true);
}

async function loadEditableContext(database, command) {
  const context = await first(database.prepare(`SELECT
      m.id,m.storefront_id,m.content_version,m.content_hash,m.publication_state,m.locale,m.direction,
      h.seo_version,h.seo_hash,h.membership_content_version AS head_content_version,
      h.membership_content_hash AS head_content_hash,
      (SELECT max(v.seo_version) FROM catalog_membership_seo_versions v WHERE v.membership_id=m.id) AS max_seo_version,
      EXISTS(SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id) AS is_bound
    FROM catalog_memberships m
    LEFT JOIN catalog_membership_seo_heads h ON h.membership_id=m.id
    WHERE m.id=? AND m.storefront_id=?`).bind(command.membershipId, command.storefrontId));
  if (!context) throw new HttpError(404, 'Storefront membership not found');
  if (!['DRAFT', 'CHANGES_REQUIRED'].includes(context.publication_state) || Number(context.is_bound) !== 0) {
    throw new HttpError(422, 'Storefront membership SEO is not editable');
  }
  if (
    Number(context.content_version) !== command.expectedMembershipContentVersion ||
    context.content_hash !== command.expectedMembershipContentHash
  ) throw new HttpError(409, 'Storefront membership changed');
  const headVersion = context.seo_version == null ? null : Number(context.seo_version);
  const headIsCurrent = headVersion !== null
    && Number(context.head_content_version) === command.expectedMembershipContentVersion
    && context.head_content_hash === command.expectedMembershipContentHash;
  if (command.expectedSeoVersion === null) {
    if (headIsCurrent) throw new HttpError(409, 'Storefront membership SEO changed');
  } else if (
    !headIsCurrent || headVersion !== command.expectedSeoVersion || context.seo_hash !== command.expectedSeoHash
  ) throw new HttpError(409, 'Storefront membership SEO changed');
  const maxSeoVersion = context.max_seo_version == null ? 0 : Number(context.max_seo_version);
  if (!Number.isSafeInteger(maxSeoVersion) || maxSeoVersion < 0 || (headVersion === null && maxSeoVersion !== 0)) {
    throw new HttpError(409, 'Storefront membership SEO history is inconsistent');
  }
  if (headVersion !== null && maxSeoVersion !== headVersion) {
    throw new HttpError(409, 'Storefront membership SEO history is inconsistent');
  }
  return {
    ...context,
    headVersion,
    priorHeadContentVersion: headVersion === null ? null : Number(context.head_content_version),
    priorHeadContentHash: headVersion === null ? null : context.head_content_hash,
    priorHeadSeoHash: headVersion === null ? null : context.seo_hash,
    targetSeoVersion: maxSeoVersion + 1
  };
}

function generatedEventId() {
  if (typeof globalThis.crypto?.randomUUID !== 'function') {
    throw new HttpError(500, 'SEO event identifier generation is unavailable');
  }
  return `seo-event-${globalThis.crypto.randomUUID()}`;
}

function mapDatabaseError(error) {
  const message = String(error?.message || error || '');
  if (message.includes('MEMBERSHIP_SEO_COMPLETION_INVALID')) {
    return new HttpError(422, 'Storefront membership SEO is no longer eligible');
  }
  if (
    message.includes('MEMBERSHIP_SEO_') || message.includes('MEMBERSHIP_BOUND_') ||
    message.includes('UNIQUE constraint failed') || message.includes('FOREIGN KEY constraint failed')
  ) return new HttpError(409, 'Storefront membership SEO context changed');
  if (message.includes('CHECK constraint failed') || message.includes('datatype mismatch')) {
    return new HttpError(400, 'Storefront membership SEO data is invalid');
  }
  return new HttpError(500, 'Storefront membership SEO command could not be completed');
}

export async function executeStorefrontMembershipSeo(database, input, actorContext) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(500, 'Atomic storefront SEO database is unavailable');
  }
  const normalizedCommand = normalizeInput(input);
  const actor = normalizeActor(actorContext);
  const hashedRequest = await requestHash(normalizedCommand, actor);
  await authorize(database, normalizedCommand, actor);
  const prior = await existingResult(database, normalizedCommand, hashedRequest);
  if (prior) return prior;
  const context = await loadEditableContext(database, normalizedCommand);
  const command = Object.freeze({...normalizedCommand, targetSeoVersion: context.targetSeoVersion});
  const targetSeoHash = await storefrontSeoHash({
    storefrontId: command.storefrontId,
    membershipId: command.membershipId,
    membershipContentVersion: command.expectedMembershipContentVersion,
    membershipContentHash: command.expectedMembershipContentHash,
    seoTitle: command.seoTitle,
    metaDescription: command.metaDescription,
    locale: context.locale,
    direction: context.direction
  });
  const createdAt = Math.floor(Date.now() / 1000);
  const commandValues = [
    command.requestId, hashedRequest, command.membershipId, command.storefrontId, command.action,
    command.expectedMembershipContentVersion, command.expectedMembershipContentHash,
    command.expectedSeoVersion, command.expectedSeoHash,
    context.priorHeadContentVersion, context.priorHeadContentHash,
    context.headVersion, context.priorHeadSeoHash,
    command.targetSeoVersion, targetSeoHash,
    command.seoTitle, command.metaDescription, context.locale, context.direction,
    actor.subject, command.note, createdAt
  ];
  const statements = [database.prepare(`INSERT INTO catalog_membership_seo_commands(
      id,request_hash,membership_id,storefront_id,action,
      expected_membership_content_version,expected_membership_content_hash,
      expected_seo_version,expected_seo_hash,
      prior_head_membership_content_version,prior_head_membership_content_hash,
      prior_head_seo_version,prior_head_seo_hash,target_seo_version,target_seo_hash,
      seo_title,meta_description,locale,direction,actor_subject,note,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(...commandValues),
  database.prepare(`INSERT INTO catalog_membership_seo_versions(
      membership_id,storefront_id,membership_content_version,membership_content_hash,
      seo_version,seo_hash,seo_title,meta_description,locale,direction,
      normalization_form,source_kind,actor_subject,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,'NFKC','OWNER_AUTHORED',?,?)`).bind(
    command.membershipId, command.storefrontId, command.expectedMembershipContentVersion,
    command.expectedMembershipContentHash, command.targetSeoVersion, targetSeoHash,
    command.seoTitle, command.metaDescription, context.locale, context.direction, actor.subject, createdAt
  )];
  if (command.action === 'CREATE' && context.headVersion === null) {
    statements.push(database.prepare(`INSERT INTO catalog_membership_seo_heads(
        membership_id,storefront_id,membership_content_version,membership_content_hash,
        seo_version,seo_hash,updated_at
      ) VALUES(?,?,?,?,?,?,?)`).bind(
      command.membershipId, command.storefrontId, command.expectedMembershipContentVersion,
      command.expectedMembershipContentHash, command.targetSeoVersion, targetSeoHash, createdAt
    ));
  } else {
    statements.push(database.prepare(`UPDATE catalog_membership_seo_heads
      SET membership_content_version=?,membership_content_hash=?,seo_version=?,seo_hash=?,updated_at=?
      WHERE membership_id=? AND storefront_id=?
       AND membership_content_version=? AND membership_content_hash=?
       AND seo_version=? AND seo_hash=?`).bind(
      command.expectedMembershipContentVersion, command.expectedMembershipContentHash,
      command.targetSeoVersion, targetSeoHash, createdAt, command.membershipId, command.storefrontId,
      context.priorHeadContentVersion, context.priorHeadContentHash,
      context.headVersion, context.priorHeadSeoHash
    ));
  }
  statements.push(database.prepare(`INSERT INTO catalog_membership_seo_events(
      id,command_id,request_hash,membership_id,storefront_id,action,
      membership_content_version,membership_content_hash,
      from_membership_content_version,from_membership_content_hash,from_seo_version,from_seo_hash,
      to_seo_version,to_seo_hash,actor_subject,created_at
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
    generatedEventId(), command.requestId, hashedRequest, command.membershipId, command.storefrontId,
    command.action, command.expectedMembershipContentVersion, command.expectedMembershipContentHash,
    context.priorHeadContentVersion, context.priorHeadContentHash, context.headVersion, context.priorHeadSeoHash,
    command.targetSeoVersion, targetSeoHash,
    actor.subject, createdAt
  ));
  try {
    await database.batch(statements);
  } catch (error) {
    try {
      const recovered = await existingResult(database, command, hashedRequest);
      if (recovered) return recovered;
    } catch (replayError) {
      if (replayError instanceof HttpError || Number.isInteger(replayError?.status)) throw replayError;
    }
    throw mapDatabaseError(error);
  }
  return resultFromRow(command, {
    membership_id: command.membershipId,
    membership_content_version: command.expectedMembershipContentVersion,
    membership_content_hash: command.expectedMembershipContentHash,
    to_seo_version: command.targetSeoVersion,
    to_seo_hash: targetSeoHash,
    created_at: createdAt
  }, false);
}
