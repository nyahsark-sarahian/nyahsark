import {HttpError, assertInteger, assertText} from './http.js';
import {STOREFRONT_KEYS, assertStorefrontGrant} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;
const SINGLE_LINE = /[\t\r\n]/;

export const PUBLICATION_ACTIONS = Object.freeze({
  SUBMIT_REVIEW: Object.freeze({
    expected_states: Object.freeze(['DRAFT', 'CHANGES_REQUIRED']),
    target_state: 'CONTENT_REVIEW',
    permission: 'catalog_editor',
    seo_required: true
  }),
  APPROVE: Object.freeze({
    expected_states: Object.freeze(['CONTENT_REVIEW']),
    target_state: 'APPROVED',
    permission: 'content_reviewer',
    note_required: true,
    approval_required: true,
    seo_required: true
  }),
  CHANGES_REQUIRED: Object.freeze({
    expected_states: Object.freeze(['CONTENT_REVIEW']),
    target_state: 'CHANGES_REQUIRED',
    permission: 'content_reviewer',
    note_required: true
  }),
  REJECT: Object.freeze({
    expected_states: Object.freeze(['CONTENT_REVIEW']),
    target_state: 'REJECTED',
    permission: 'content_reviewer',
    note_required: true
  }),
  CATALOG_APPROVE: Object.freeze({
    expected_states: Object.freeze(['APPROVED']),
    target_state: 'CATALOG_APPROVED',
    permission: 'catalog_editor',
    seo_required: true
  }),
  PUBLISH: Object.freeze({
    expected_states: Object.freeze(['CATALOG_APPROVED']),
    target_state: 'PUBLISHED',
    permission: 'catalog_editor',
    seo_required: true
  }),
  REPUBLISH: Object.freeze({
    expected_states: Object.freeze(['UNPUBLISHED']),
    target_state: 'PUBLISHED',
    permission: 'catalog_editor',
    seo_required: true
  }),
  UNPUBLISH: Object.freeze({
    expected_states: Object.freeze(['PUBLISHED']),
    target_state: 'UNPUBLISHED',
    permission: 'catalog_editor'
  })
});

const INPUT_FIELDS = new Set([
  'storefrontKey',
  'membershipId',
  'action',
  'expectedState',
  'expectedContentVersion',
  'expectedContentHash',
  'expectedSeoVersion',
  'expectedSeoHash',
  'artworkRevisionId',
  'artworkRevisionHash',
  'requestId',
  'note',
  'approvalRef'
]);

const first = async (statement) => statement.first();

function invalid(message) {
  throw new HttpError(400, message);
}

function safeId(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function safeHash(value, length, label) {
  if (typeof value !== 'string' || value.length !== length || !HASH_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function safeRevisionHash(value) {
  if (typeof value !== 'string' || value.length < 16 || value.length > 128 || !HASH_PATTERN.test(value)) {
    invalid('Artwork revision hash is invalid');
  }
  return value;
}

function optionalSeoContext(version, hash) {
  if (version == null && hash == null) return {version: null, hash: null};
  if (version == null || hash == null) invalid('SEO context is invalid');
  return {
    version: assertInteger(version, 1, Number.MAX_SAFE_INTEGER, 'SEO version'),
    hash: safeHash(hash, 64, 'SEO hash')
  };
}

function optionalText(value, max, label, {required = false, singleLine = false, min = 1} = {}) {
  if (value == null) {
    if (required) invalid(`${label} is required`);
    return null;
  }
  const normalized = assertText(value, max, label).trim();
  if (normalized.length < min) invalid(`${label} is invalid`);
  if (singleLine && SINGLE_LINE.test(normalized)) invalid(`${label} is invalid`);
  return normalized;
}

function normalizeActor(actor) {
  if (!actor || typeof actor !== 'object' || Array.isArray(actor)) invalid('Actor context is invalid');
  const subject = optionalText(actor.subject, 160, 'Actor subject', {required: true, singleLine: true});
  const ownerSubject = optionalText(actor.ownerSubject, 160, 'Owner subject', {required: true, singleLine: true});
  if (subject.length < 8 || ownerSubject.length < 8) invalid('Actor context is invalid');
  return {subject, ownerSubject, isOwner: subject === ownerSubject};
}

function normalizeInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid('Publication command is invalid');
  for (const key of Object.keys(input)) if (!INPUT_FIELDS.has(key)) invalid(`Publication command field ${key} is not allowed`);
  if (!STOREFRONT_KEYS.includes(input.storefrontKey)) throw new HttpError(404, 'Storefront membership not found');
  const action = typeof input.action === 'string' && Object.hasOwn(PUBLICATION_ACTIONS, input.action)
    ? PUBLICATION_ACTIONS[input.action]
    : null;
  if (!action) invalid('Publication action is invalid');
  if (!action.expected_states.includes(input.expectedState)) invalid('Expected publication state is invalid');
  const note = optionalText(input.note, 2000, 'Review note', {
    required: Boolean(action.note_required),
    min: 8
  });
  const approvalRef = optionalText(input.approvalRef, 160, 'Approval reference', {
    required: Boolean(action.approval_required),
    singleLine: true,
    min: 8
  });
  if (!action.approval_required && approvalRef != null) invalid('Approval reference is not allowed for this action');
  const seo = optionalSeoContext(input.expectedSeoVersion, input.expectedSeoHash);
  return {
    storefrontKey: input.storefrontKey,
    membershipId: safeId(input.membershipId, 'Membership id'),
    actionName: input.action,
    action,
    expectedState: input.expectedState,
    expectedContentVersion: assertInteger(input.expectedContentVersion, 1, Number.MAX_SAFE_INTEGER, 'Content version'),
    expectedContentHash: safeHash(input.expectedContentHash, 64, 'Content hash'),
    expectedSeoVersion: seo.version,
    expectedSeoHash: seo.hash,
    artworkRevisionId: safeId(input.artworkRevisionId, 'Artwork revision id'),
    artworkRevisionHash: safeRevisionHash(input.artworkRevisionHash),
    requestId: safeId(input.requestId, 'Request id'),
    note,
    approvalRef
  };
}

async function sha256Hex(value) {
  if (!globalThis.crypto?.subtle) throw new HttpError(500, 'Publication command hashing is unavailable');
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function requestHash(command, actor, membership, seoSchema) {
  return sha256Hex(JSON.stringify({
    version: seoSchema ? 2 : 1,
    request_id: command.requestId,
    membership_id: command.membershipId,
    storefront_id: membership.storefront_id,
    storefront_key: command.storefrontKey,
    action: command.actionName,
    expected_state: command.expectedState,
    target_state: command.action.target_state,
    expected_content_version: command.expectedContentVersion,
    expected_content_hash: command.expectedContentHash,
    ...(seoSchema ? {
      expected_seo_version: command.expectedSeoVersion,
      expected_seo_hash: command.expectedSeoHash
    } : {}),
    artwork_revision_id: command.artworkRevisionId,
    artwork_revision_hash: command.artworkRevisionHash,
    actor_subject: actor.subject,
    note: command.note,
    approval_ref: command.approvalRef
  }));
}

async function seoSchemaAvailable(database) {
  try {
    const row = await first(database.prepare(`SELECT count(*) AS object_count FROM sqlite_master
      WHERE type='table' AND name IN (
        'catalog_membership_seo_heads','catalog_membership_seo_versions',
        'catalog_membership_seo_bindings','catalog_membership_transition_seo_contexts'
      )`));
    const count = Number(row?.object_count);
    if (count === 0) return false;
    if (count !== 4) throw new HttpError(500, 'Storefront SEO schema is incomplete');
    const marker = await first(database.prepare(`SELECT count(*) AS object_count FROM sqlite_master
      WHERE type='index' AND name='catalog_membership_seo_schema_v1'`));
    if (Number(marker?.object_count) !== 1) throw new HttpError(500, 'Storefront SEO schema is incomplete');
    return true;
  } catch (error) {
    if (error instanceof HttpError || Number.isInteger(error?.status)) throw error;
    throw new HttpError(500, 'Storefront SEO schema could not be verified');
  }
}

async function republishSchemaAvailable(database) {
  try {
    const row = await first(database.prepare(`SELECT count(*) AS object_count FROM sqlite_master
      WHERE type='table' AND name IN (
        'catalog_membership_republish_commands','catalog_membership_republish_events'
      )`));
    const count = Number(row?.object_count);
    if (count === 0) return false;
    if (count !== 2) throw new HttpError(500, 'Storefront republish schema is incomplete');
    const marker = await first(database.prepare(`SELECT count(*) AS object_count FROM sqlite_master
      WHERE type='index' AND name='catalog_membership_republish_schema_v1'`));
    if (Number(marker?.object_count) !== 1) throw new HttpError(500, 'Storefront republish schema is incomplete');
    return true;
  } catch (error) {
    if (error instanceof HttpError || Number.isInteger(error?.status)) throw error;
    throw new HttpError(500, 'Storefront republish schema could not be verified');
  }
}

async function loadMembership(database, command, seoSchema) {
  const seoColumns = seoSchema
    ? `,sh.membership_content_version AS seo_membership_content_version,
      sh.membership_content_hash AS seo_membership_content_hash,sh.seo_version,sh.seo_hash,
      sv.source_kind AS seo_source_kind,sb.seo_version AS bound_seo_version,
      sb.seo_hash AS bound_seo_hash,sb.binding_kind AS seo_binding_kind,
      sb.provenance AS seo_binding_provenance`
    : '';
  const seoJoin = seoSchema
    ? ` LEFT JOIN catalog_membership_seo_heads sh ON sh.membership_id=m.id AND sh.storefront_id=m.storefront_id
      LEFT JOIN catalog_membership_seo_versions sv ON sv.membership_id=sh.membership_id
        AND sv.storefront_id=sh.storefront_id
        AND sv.membership_content_version=sh.membership_content_version
        AND sv.membership_content_hash=sh.membership_content_hash
        AND sv.seo_version=sh.seo_version AND sv.seo_hash=sh.seo_hash
      LEFT JOIN catalog_membership_seo_bindings sb ON sb.membership_id=m.id
        AND sb.storefront_id=m.storefront_id
        AND sb.membership_content_version=m.content_version
        AND sb.membership_content_hash=m.content_hash`
    : '';
  const row = await first(database.prepare(`SELECT
      m.id,m.storefront_id,m.publication_state,m.content_version,m.content_hash,
      h.archived_at,h.published_revision_id,r.content_hash AS revision_hash${seoColumns}
    FROM catalog_memberships m
    JOIN commerce_storefronts s ON s.id=m.storefront_id AND s.storefront_key=?
    LEFT JOIN catalog_artwork_heads h ON h.artwork_id=m.artwork_id
    LEFT JOIN catalog_artwork_revisions r ON r.id=h.published_revision_id AND r.artwork_id=m.artwork_id
    ${seoJoin}
    WHERE m.id=?`).bind(command.storefrontKey, command.membershipId));
  if (!row) throw new HttpError(404, 'Storefront membership not found');
  return row;
}

async function authorize(database, command, actor) {
  if (actor.isOwner) return;
  try {
    await assertStorefrontGrant(database, actor.subject, command.storefrontKey, command.action.permission);
  } catch (error) {
    if (error?.code === 'STOREFRONT_GRANT_DENIED') {
      throw new HttpError(403, 'Storefront permission denied');
    }
    throw new HttpError(500, 'Storefront authorization could not be verified');
  }
}

function resultFromEvent(command, event, idempotent) {
  const result = {
    command_id: event.command_id,
    membership_id: event.membership_id,
    storefront_key: command.storefrontKey,
    action: event.action,
    from_state: event.from_state,
    to_state: event.to_state,
    content_version: event.expected_content_version,
    artwork_revision_id: event.artwork_revision_id,
    created_at: event.created_at,
    idempotent
  };
  if (command.expectedSeoVersion != null) result.seo_version = command.expectedSeoVersion;
  return result;
}

async function existingResult(database, command, expectedHash, republishSchema) {
  const republish = command.actionName === 'REPUBLISH';
  const commandTable = republish
    ? 'catalog_membership_republish_commands'
    : 'catalog_membership_transition_commands';
  const eventTable = republish
    ? 'catalog_membership_republish_events'
    : 'catalog_membership_transition_events';
  const collisionTable = republish
    ? 'catalog_membership_transition_commands'
    : 'catalog_membership_republish_commands';
  const collision = republish || republishSchema
    ? await first(database.prepare(`SELECT id FROM ${collisionTable} WHERE id=?`).bind(command.requestId))
    : null;
  if (collision) throw new HttpError(409, 'Publication request id is already in use');
  const existing = await first(database.prepare(`SELECT id,request_hash,membership_id,storefront_id
    FROM ${commandTable} WHERE id=?`).bind(command.requestId));
  if (!existing) return null;
  if (existing.request_hash !== expectedHash || existing.membership_id !== command.membershipId) {
    throw new HttpError(409, 'Publication request id is already in use');
  }
  const event = await first(database.prepare(`SELECT command_id,membership_id,expected_content_version,
      from_state,to_state,action,artwork_revision_id,created_at
    FROM ${eventTable} WHERE command_id=?`).bind(command.requestId));
  if (!event) throw new HttpError(409, 'Publication request is incomplete');
  return resultFromEvent(command, event, true);
}

function assertCurrentContext(command, membership, seoSchema) {
  if (
    membership.publication_state !== command.expectedState ||
    Number(membership.content_version) !== command.expectedContentVersion ||
    membership.content_hash !== command.expectedContentHash ||
    membership.archived_at != null ||
    membership.published_revision_id !== command.artworkRevisionId ||
    membership.revision_hash !== command.artworkRevisionHash ||
    (seoSchema && command.action.seo_required && (
      command.expectedSeoVersion == null ||
      command.expectedSeoHash == null ||
      Number(membership.seo_membership_content_version) !== command.expectedContentVersion ||
      membership.seo_membership_content_hash !== command.expectedContentHash ||
      Number(membership.seo_version) !== command.expectedSeoVersion ||
      membership.seo_hash !== command.expectedSeoHash
    ))
  ) throw new HttpError(409, 'Publication context changed');
}

function assertSeoTransitionPolicy(command, membership, seoSchema) {
  if (!seoSchema || !command.action.seo_required) return;
  const publicationAction = command.actionName === 'PUBLISH' || command.actionName === 'REPUBLISH';
  const exactLegacyBinding = publicationAction
    && (command.expectedState === 'CATALOG_APPROVED' || command.expectedState === 'UNPUBLISHED')
    && membership.seo_source_kind === 'LEGACY_BASELINE'
    && membership.seo_binding_kind === 'LEGACY_BASELINE'
    && membership.seo_binding_provenance === 'legacy-seo-baseline-v1'
    && Number(membership.bound_seo_version) === command.expectedSeoVersion
    && membership.bound_seo_hash === command.expectedSeoHash;
  if (membership.seo_source_kind !== 'OWNER_AUTHORED' && !exactLegacyBinding) {
    throw new HttpError(422, 'Owner-authored storefront SEO is required for this publication action');
  }
  if (publicationAction && (
    Number(membership.bound_seo_version) !== command.expectedSeoVersion ||
    membership.bound_seo_hash !== command.expectedSeoHash
  )) throw new HttpError(409, 'Publication context changed');
}

function mapDatabaseError(error) {
  const message = String(error?.message || error || '');
  if (message.includes('CALIBRATION_NO_PUBLISH')) {
    return new HttpError(409, 'Publication is disabled in the isolated calibration environment', {
      code: 'CALIBRATION_NO_PUBLISH'
    });
  }
  if (message.includes('MEMBERSHIP_PUBLICATION_NOT_READY') || message.includes('MEMBERSHIP_REPUBLISH_NOT_READY')) {
    return new HttpError(422, 'Storefront membership is not ready for publication');
  }
  if (message.includes('HEBREW_MEMBERSHIP_UNAPPROVED')) {
    return new HttpError(422, 'Storefront membership approval is required');
  }
  if (
    message.includes('MEMBERSHIP_TRANSITION_REQUEST_CONFLICT') ||
    message.includes('MEMBERSHIP_TRANSITION_SEO_CONTEXT') ||
    message.includes('MEMBERSHIP_SEO_REVIEW_CONTEXT') ||
    message.includes('MEMBERSHIP_TRANSITION_CONTEXT') ||
    message.includes('MEMBERSHIP_REPUBLISH_REQUEST_CONFLICT') ||
    message.includes('MEMBERSHIP_REPUBLISH_CONTEXT') ||
    message.includes('MEMBERSHIP_REPUBLISH_COMPLETION_INVALID') ||
    message.includes('MEMBERSHIP_REPUBLISH_EVENT_CONFLICT') ||
    message.includes('MEMBERSHIP_STATE_TRANSITION_REQUIRED') ||
    message.includes('MEMBERSHIP_BINDING_MISMATCH') ||
    message.includes('UNIQUE constraint failed')
  ) return new HttpError(409, 'Publication context changed');
  return new HttpError(500, 'Publication command could not be completed');
}

export async function executeStorefrontPublicationCommand(database, input, actorContext) {
  if (!database || typeof database.prepare !== 'function') throw new HttpError(500, 'Publication database is unavailable');
  const command = normalizeInput(input);
  const actor = normalizeActor(actorContext);
  const seoSchema = await seoSchemaAvailable(database);
  const republishSchema = await republishSchemaAvailable(database);
  if (command.actionName === 'REPUBLISH' && (!seoSchema || !republishSchema)) {
    throw new HttpError(500, 'Storefront republish schema is unavailable');
  }
  if (seoSchema && command.action.seo_required && (command.expectedSeoVersion == null || command.expectedSeoHash == null)) {
    invalid('SEO context is required');
  }
  const membership = await loadMembership(database, command, seoSchema);
  await authorize(database, command, actor);
  const hash = await requestHash(command, actor, membership, seoSchema);
  const prior = await existingResult(database, command, hash, republishSchema);
  if (prior) return prior;
  assertCurrentContext(command, membership, seoSchema);
  assertSeoTransitionPolicy(command, membership, seoSchema);
  const createdAt = Math.floor(Date.now() / 1000);
  try {
    if (command.actionName === 'REPUBLISH') {
      await database.prepare(`INSERT INTO catalog_membership_republish_commands(
          id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
          expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
          expected_seo_version,expected_seo_hash,actor_subject,note,created_at
        ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
        command.requestId,
        hash,
        command.membershipId,
        membership.storefront_id,
        command.expectedContentVersion,
        command.expectedContentHash,
        command.expectedState,
        command.action.target_state,
        command.actionName,
        command.artworkRevisionId,
        command.artworkRevisionHash,
        command.expectedSeoVersion,
        command.expectedSeoHash,
        actor.subject,
        command.note,
        createdAt
      ).run();
    } else {
    const transition = database.prepare(`INSERT INTO catalog_membership_transition_commands(
        id,request_hash,membership_id,storefront_id,expected_content_version,expected_content_hash,
        expected_state,target_state,action,artwork_revision_id,artwork_revision_hash,
        actor_subject,note,approval_ref,created_at
      ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
      command.requestId,
      hash,
      command.membershipId,
      membership.storefront_id,
      command.expectedContentVersion,
      command.expectedContentHash,
      command.expectedState,
      command.action.target_state,
      command.actionName,
      command.artworkRevisionId,
      command.artworkRevisionHash,
      actor.subject,
      command.note,
      command.approvalRef,
      createdAt
    );
    if (seoSchema && command.action.seo_required) {
      if (typeof database.batch !== 'function') throw new HttpError(500, 'Publication transaction support is unavailable');
      const seoContext = database.prepare(`INSERT INTO catalog_membership_transition_seo_contexts(
          command_id,request_hash,membership_id,storefront_id,action,
          membership_content_version,membership_content_hash,seo_version,seo_hash,created_at
        ) VALUES(?,?,?,?,?,?,?,?,?,?)`).bind(
        command.requestId,
        hash,
        command.membershipId,
        membership.storefront_id,
        command.actionName,
        command.expectedContentVersion,
        command.expectedContentHash,
        command.expectedSeoVersion,
        command.expectedSeoHash,
        createdAt
      );
      await database.batch([seoContext, transition]);
    } else {
      await transition.run();
    }
    }
  } catch (error) {
    const recovered = await existingResult(database, command, hash, republishSchema);
    if (recovered) return recovered;
    throw mapDatabaseError(error);
  }
  const eventTable = command.actionName === 'REPUBLISH'
    ? 'catalog_membership_republish_events'
    : 'catalog_membership_transition_events';
  const event = await first(database.prepare(`SELECT command_id,membership_id,expected_content_version,
      from_state,to_state,action,artwork_revision_id,created_at
    FROM ${eventTable} WHERE command_id=?`).bind(command.requestId));
  if (!event) throw new HttpError(500, 'Publication command did not produce an audit event');
  return resultFromEvent(command, event, false);
}
