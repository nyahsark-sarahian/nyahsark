import {HttpError, assertInteger, assertText} from './http.js';
import {STOREFRONT_KEYS} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;
const SINGLE_LINE = /[\t\r\n]/;
const PUBLICATION_STATES = Object.freeze([
  'DRAFT', 'CONTENT_REVIEW', 'APPROVED', 'CHANGES_REQUIRED', 'REJECTED',
  'CATALOG_APPROVED', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED'
]);
const ACTIONS = Object.freeze({
  ARCHIVE: Object.freeze({expected: PUBLICATION_STATES.filter((state) => state !== 'ARCHIVED')}),
  RESTORE: Object.freeze({expected: Object.freeze(['ARCHIVED'])})
});
const INPUT_FIELDS = new Set([
  'storefrontKey',
  'membershipId',
  'action',
  'expectedState',
  'expectedContentVersion',
  'expectedContentHash',
  'requestId',
  'note'
]);

const first = async (statement) => statement.first();

function invalid(message) {
  throw new HttpError(400, message);
}

function ownValue(value, key) {
  if (!value || (typeof value !== 'object' && typeof value !== 'function')) return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
}

function safeId(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function safeHash(value) {
  if (typeof value !== 'string' || value.length !== 64 || !HASH_PATTERN.test(value)) {
    invalid('Content hash is invalid');
  }
  return value;
}

function normalizedText(value, maximum, label, {
  minimum = 1,
  singleLine = false,
  unicodeCodePoints = false
} = {}) {
  const normalized = assertText(value, unicodeCodePoints ? maximum * 2 : maximum, label).trim();
  const length = unicodeCodePoints ? Array.from(normalized).length : normalized.length;
  if (length < minimum || length > maximum || (singleLine && SINGLE_LINE.test(normalized))) {
    invalid(`${label} is invalid`);
  }
  return normalized;
}

function normalizeActor(actor) {
  if (!actor || typeof actor !== 'object' || Array.isArray(actor)) invalid('Actor context is invalid');
  const subject = normalizedText(ownValue(actor, 'subject'), 160, 'Actor subject', {minimum: 8, singleLine: true});
  const ownerSubject = normalizedText(ownValue(actor, 'ownerSubject'), 160, 'Owner subject', {minimum: 8, singleLine: true});
  if (subject !== ownerSubject) throw new HttpError(403, 'Owner access required');
  return {subject};
}

function normalizeInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid('Lifecycle command is invalid');
  for (const key of Object.keys(input)) {
    if (!INPUT_FIELDS.has(key)) invalid(`Lifecycle command field ${key} is not allowed`);
  }
  const storefrontKey = ownValue(input, 'storefrontKey');
  if (!STOREFRONT_KEYS.includes(storefrontKey)) throw new HttpError(404, 'Storefront membership not found');
  const actionName = ownValue(input, 'action');
  const action = typeof actionName === 'string' && Object.hasOwn(ACTIONS, actionName) ? ACTIONS[actionName] : null;
  if (!action) invalid('Lifecycle action is invalid');
  const expectedState = ownValue(input, 'expectedState');
  if (!action.expected.includes(expectedState)) invalid('Expected publication state is invalid');
  return {
    storefrontKey,
    membershipId: safeId(ownValue(input, 'membershipId'), 'Membership id'),
    actionName,
    expectedState,
    expectedContentVersion: assertInteger(
      ownValue(input, 'expectedContentVersion'),
      1,
      Number.MAX_SAFE_INTEGER,
      'Content version'
    ),
    expectedContentHash: safeHash(ownValue(input, 'expectedContentHash')),
    requestId: safeId(ownValue(input, 'requestId'), 'Request id'),
    note: normalizedText(ownValue(input, 'note'), 2000, 'Lifecycle note', {
      minimum: 8,
      unicodeCodePoints: true
    })
  };
}

async function sha256Hex(value) {
  if (!globalThis.crypto?.subtle) throw new HttpError(500, 'Lifecycle command hashing is unavailable');
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function loadMembership(database, command) {
  const row = await first(database.prepare(`SELECT m.id,m.storefront_id,m.publication_state,
      m.content_version,m.content_hash,
      EXISTS(SELECT 1 FROM catalog_membership_revision_bindings b WHERE b.membership_id=m.id) AS is_bound
    FROM catalog_memberships m
    JOIN commerce_storefronts s ON s.id=m.storefront_id AND s.storefront_key=?
    WHERE m.id=?`).bind(command.storefrontKey, command.membershipId));
  if (!row) throw new HttpError(404, 'Storefront membership not found');
  return row;
}

function targetState(command, membership) {
  if (command.actionName === 'ARCHIVE') return 'ARCHIVED';
  return Number(membership.is_bound) === 1 ? 'UNPUBLISHED' : 'DRAFT';
}

async function requestHash(command, actor, membership, target) {
  return sha256Hex(JSON.stringify({
    format: 'catalog-membership-lifecycle-command-v1',
    request_id: command.requestId,
    membership_id: command.membershipId,
    storefront_id: membership.storefront_id,
    storefront_key: command.storefrontKey,
    action: command.actionName,
    expected_state: command.expectedState,
    target_state: target,
    expected_content_version: command.expectedContentVersion,
    expected_content_hash: command.expectedContentHash,
    actor_subject: actor.subject,
    note: command.note
  }));
}

function resultFromEvent(command, event, idempotent) {
  return {
    command_id: event.command_id,
    membership_id: event.membership_id,
    storefront_key: command.storefrontKey,
    action: event.action,
    from_state: event.from_state,
    to_state: event.to_state,
    content_version: event.expected_content_version,
    created_at: event.created_at,
    idempotent
  };
}

async function existingResult(database, command, actor, membership) {
  const existing = await first(database.prepare(`SELECT id,request_hash,membership_id,storefront_id,target_state
    FROM catalog_membership_lifecycle_commands WHERE id=?`).bind(command.requestId));
  if (!existing) return null;
  if (
    existing.membership_id !== command.membershipId ||
    existing.storefront_id !== membership.storefront_id
  ) throw new HttpError(409, 'Lifecycle request id is already in use');
  const expectedHash = await requestHash(command, actor, membership, existing.target_state);
  if (existing.request_hash !== expectedHash) throw new HttpError(409, 'Lifecycle request id is already in use');
  const event = await first(database.prepare(`SELECT command_id,membership_id,expected_content_version,
      from_state,to_state,action,created_at
    FROM catalog_membership_lifecycle_events WHERE command_id=?`).bind(command.requestId));
  if (!event) throw new HttpError(409, 'Lifecycle request is incomplete');
  return resultFromEvent(command, event, true);
}

function assertCurrentContext(command, membership) {
  if (
    membership.publication_state !== command.expectedState ||
    Number(membership.content_version) !== command.expectedContentVersion ||
    membership.content_hash !== command.expectedContentHash
  ) throw new HttpError(409, 'Lifecycle context changed');
}

function mapDatabaseError(error) {
  const message = String(error?.message || error || '');
  if (
    message.includes('MEMBERSHIP_LIFECYCLE_REQUEST_CONFLICT') ||
    message.includes('MEMBERSHIP_LIFECYCLE_CONTEXT') ||
    message.includes('MEMBERSHIP_STATE_TRANSITION_REQUIRED') ||
    message.includes('MEMBERSHIP_LIFECYCLE_COMPLETION_INVALID') ||
    message.includes('UNIQUE constraint failed')
  ) return new HttpError(409, 'Lifecycle context changed');
  return new HttpError(500, 'Lifecycle command could not be completed');
}

export async function executeStorefrontMembershipLifecycle(database, input, actorContext) {
  if (!database || typeof database.prepare !== 'function') throw new HttpError(500, 'Lifecycle database is unavailable');
  const command = normalizeInput(input);
  const actor = normalizeActor(actorContext);
  const membership = await loadMembership(database, command);
  const prior = await existingResult(database, command, actor, membership);
  if (prior) return prior;
  const target = targetState(command, membership);
  const hash = await requestHash(command, actor, membership, target);
  assertCurrentContext(command, membership);
  const createdAt = Math.floor(Date.now() / 1000);
  try {
    await database.prepare(`INSERT INTO catalog_membership_lifecycle_commands(
        id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
        expected_state,target_state,action,actor_subject,note,created_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      command.requestId,
      hash,
      command.membershipId,
      membership.storefront_id,
      command.expectedContentVersion,
      command.expectedContentHash,
      command.expectedState,
      target,
      command.actionName,
      actor.subject,
      command.note,
      createdAt
    ).run();
  } catch (error) {
    const recovered = await existingResult(database, command, actor, membership);
    if (recovered) return recovered;
    throw mapDatabaseError(error);
  }
  const event = await first(database.prepare(`SELECT command_id,membership_id,expected_content_version,
      from_state,to_state,action,created_at
    FROM catalog_membership_lifecycle_events WHERE command_id=?`).bind(command.requestId));
  if (!event) throw new HttpError(500, 'Lifecycle command did not produce an audit event');
  return resultFromEvent(command, event, false);
}
