import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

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
    'SELECT request_hash,result_json FROM commerce_module_boundary_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Module-boundary retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

const BOUNDARY_CODES = new Set(['ARTISAN_CATALOG_BRIDGE', 'CATHOLIC_MARKETPLACE_NO7', 'OFFERTORY_NO1']);

export async function getModuleBoundary(database, boundaryCode) {
  if (!database?.prepare) throw new HttpError(503, 'Module boundaries are temporarily unavailable');
  if (!BOUNDARY_CODES.has(boundaryCode)) invalid('Boundary is invalid');
  const row = await database.prepare(
    `SELECT boundary_code,status,target_storefront_policy,donor_data_allowed,private_idd_allowed
     FROM commerce_module_boundaries WHERE boundary_code=?`
  ).bind(boundaryCode).first();
  if (!row) throw new HttpError(404, 'Boundary not found');
  return {
    boundary_code: row.boundary_code,
    status: row.status,
    target_storefront_policy: row.target_storefront_policy,
    donor_data_allowed: row.donor_data_allowed === 1,
    private_idd_allowed: row.private_idd_allowed === 1,
    listing_published: false
  };
}

export async function listModuleBoundaries(database) {
  if (!database?.prepare) throw new HttpError(503, 'Module boundaries are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT boundary_code,status,target_storefront_policy,donor_data_allowed,private_idd_allowed
     FROM commerce_module_boundaries ORDER BY boundary_code`
  ).all();
  return {
    items: (rows?.results || []).map((row) => ({
      boundary_code: row.boundary_code,
      status: row.status,
      target_storefront_policy: row.target_storefront_policy,
      donor_data_allowed: row.donor_data_allowed === 1,
      private_idd_allowed: row.private_idd_allowed === 1
    }))
  };
}

export async function assertArtisanPublicationTarget(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Module boundaries are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.artifactId !== 'string' || !ID_PATTERN.test(input.artifactId)) invalid('Artifact is invalid');
  const catholicTarget = input.catholicTarget === true || input.catholicTarget === 1;
  const hebrewTarget = input.hebrewTarget === true || input.hebrewTarget === 1;
  if (!catholicTarget && !hebrewTarget) invalid('At least one explicit catalog target is required');
  if (input.inferFaithFromArtisan === true) throw new HttpError(409, 'Artisan faith must not be inferred for catalog targeting');
  const catholicApproval = catholicTarget ? 'PENDING' : 'NONE';
  const hebrewApproval = hebrewTarget ? 'PENDING' : 'NONE';
  const boundary = await database.prepare(
    `SELECT status,target_storefront_policy,private_idd_allowed
     FROM commerce_module_boundaries WHERE boundary_code='ARTISAN_CATALOG_BRIDGE'`
  ).first();
  if (!boundary || boundary.status !== 'AVAILABLE') throw new HttpError(409, 'Artisan catalog bridge is unavailable');
  if (boundary.private_idd_allowed === 1) throw new HttpError(409, 'Private IDD data must not enter the commerce bridge');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-publication-target.v1',
    artifact_id: input.artifactId, catholic_target: catholicTarget, hebrew_target: hebrewTarget,
    catholic_approval_state: catholicApproval, hebrew_approval_state: hebrewApproval
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-publication-target-assert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const targetId = `bnd-tgt-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `bndcmd-${(await sha256Hex(`${input.requestId}\nartisan`)).slice(0, 32)}`;
  const result = {
    target_id: targetId,
    artifact_id: input.artifactId,
    catholic_target: catholicTarget,
    hebrew_target: hebrewTarget,
    catholic_approval_state: catholicApproval,
    hebrew_approval_state: hebrewApproval,
    separate_approvals_required: true,
    faith_inferred: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_artisan_publication_targets(
        id,artifact_id,catholic_target,hebrew_target,catholic_approval_state,hebrew_approval_state,content_hash
      ) VALUES(?,?,?,?,?,?,?)`
    ).bind(
      targetId, input.artifactId, catholicTarget ? 1 : 0, hebrewTarget ? 1 : 0,
      catholicApproval, hebrewApproval, contentHash
    ),
    database.prepare(
      `INSERT INTO commerce_module_boundary_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSERT_ARTISAN_TARGET',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listArtisanPublicationTargets(database) {
  if (!database?.prepare) throw new HttpError(503, 'Module boundaries are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,artifact_id,catholic_approval_state
     FROM commerce_artisan_publication_targets
     WHERE catholic_target=1 AND hebrew_target=0
     ORDER BY created_at DESC, id`
  ).all();
  return {
    items: (rows?.results || []).map((row) => ({
      target_id: row.id,
      artifact_id: row.artifact_id,
      catholic_target: true,
      hebrew_target: false,
      catholic_approval_state: row.catholic_approval_state,
      hebrew_approval_state: 'NONE',
      faith_inferred: false
    }))
  };
}

export async function getArtisanPublicationTarget(database, artifactId) {
  if (!database?.prepare) throw new HttpError(503, 'Module boundaries are temporarily unavailable');
  if (typeof artifactId !== 'string' || !ID_PATTERN.test(artifactId)) invalid('Artifact is invalid');
  const row = await database.prepare(
    `SELECT id,artifact_id,catholic_approval_state
     FROM commerce_artisan_publication_targets
     WHERE artifact_id=? AND catholic_target=1 AND hebrew_target=0
     ORDER BY created_at DESC, id
     LIMIT 1`
  ).bind(artifactId).first();
  if (!row) throw new HttpError(404, 'Publication target not found');
  return {
    target_id: row.id,
    artifact_id: row.artifact_id,
    catholic_target: true,
    hebrew_target: false,
    catholic_approval_state: row.catholic_approval_state,
    hebrew_approval_state: 'NONE',
    faith_inferred: false
  };
}

export async function assertCatholicMarketplaceGate(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Module boundaries are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const boundary = await database.prepare(
    `SELECT status,target_storefront_policy FROM commerce_module_boundaries WHERE boundary_code='CATHOLIC_MARKETPLACE_NO7'`
  ).first();
  if (!boundary) throw new HttpError(404, 'Marketplace boundary not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.marketplace-gate.v1',
    boundary_code: 'CATHOLIC_MARKETPLACE_NO7', status: boundary.status
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.marketplace-gate-assert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const result = {
    boundary_code: 'CATHOLIC_MARKETPLACE_NO7',
    status: boundary.status,
    executable: false,
    seller_registration_allowed: false,
    dependency_gated: boundary.status === 'DEPENDENCY_GATED',
    content_hash: contentHash
  };
  const commandId = `bndcmd-${(await sha256Hex(`${input.requestId}\nmarket`)).slice(0, 32)}`;
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_module_boundary_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSERT_MARKETPLACE_GATE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assertOffertoryBoundary(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Module boundaries are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.includeDonorData === true) throw new HttpError(409, 'Offertory donor data must not enter commerce boundaries');
  if (input.storefrontKey && input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(409, 'Offertory remains Catholic-only');
  }
  const boundary = await database.prepare(
    `SELECT status,target_storefront_policy,donor_data_allowed
     FROM commerce_module_boundaries WHERE boundary_code='OFFERTORY_NO1'`
  ).first();
  if (!boundary) throw new HttpError(404, 'Offertory boundary not found');
  if (boundary.status !== 'CATHOLIC_ONLY' || boundary.donor_data_allowed === 1) {
    throw new HttpError(409, 'Offertory boundary is misconfigured');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-boundary.v1',
    boundary_code: 'OFFERTORY_NO1', status: boundary.status, donor_data_allowed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-boundary-assert.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `bndcmd-${(await sha256Hex(`${input.requestId}\noffertory`)).slice(0, 32)}`;
  const result = {
    boundary_code: 'OFFERTORY_NO1',
    status: 'CATHOLIC_ONLY',
    navigation_allowed: true,
    donor_data_exposed: false,
    hebrew_storefront_allowed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_module_boundary_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSERT_OFFERTORY_BOUNDARY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
