import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const STOREFRONTS = new Set(['CATHOLIC_CHRISTIAN', 'HEBREW_JEWISH']);
const CLASSIFICATIONS = new Set(['NEUTRAL', 'CATHOLIC_RELIGIOUS', 'JEWISH_RELIGIOUS_CULTURAL']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

export async function createArtisanArtifact(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.submissionId !== 'string' || !ID_PATTERN.test(input.submissionId)) invalid('Submission is invalid');
  const title = textField(input.title, 'Artifact title', {min: 1, max: 200});
  const submission = await database.prepare(
    `SELECT id,participant_id,status FROM artisan_submissions WHERE id=?`
  ).bind(input.submissionId).first();
  if (!submission) throw new HttpError(404, 'Submission not found');
  if (submission.status !== 'APPROVED') throw new HttpError(409, 'Only QC-approved submissions can become artifacts');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-artifact.v1',
    submission_id: input.submissionId,
    participant_id: submission.participant_id,
    title,
    rights_status: 'PENDING',
    consent_status: 'NONE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-artifact-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan artifact retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-artf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-cbcmd-${(await sha256Hex(`${input.requestId}\nartifact`)).slice(0, 32)}`;
  const result = {
    artifact_id: id,
    submission_id: input.submissionId,
    participant_id: submission.participant_id,
    title,
    rights_status: 'PENDING',
    consent_status: 'NONE',
    catalog_unassigned: true,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_artifacts(
          id,submission_id,participant_id,title,rights_status,consent_status,content_hash
        ) VALUES(?,?,?,?,'PENDING','NONE',?)`
      ).bind(id, input.submissionId, submission.participant_id, title, contentHash),
      database.prepare(
        `INSERT INTO artisan_catalog_bridge_commands(
          id,artifact_id,publication_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,NULL,?,?,'CREATE_ARTIFACT',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Artifact already exists for this submission');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function createArtisanCatalogPublication(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.artifactId !== 'string' || !ID_PATTERN.test(input.artifactId)) invalid('Artifact is invalid');
  if (!STOREFRONTS.has(input.storefrontKey)) invalid('Storefront target is invalid');
  if (!CLASSIFICATIONS.has(input.contentClassification || 'NEUTRAL')) invalid('Content classification is invalid');
  if (input.storefrontKey === 'CATHOLIC_CHRISTIAN' && input.contentClassification === 'JEWISH_RELIGIOUS_CULTURAL') {
    invalid('Jewish religious/cultural content cannot target the Catholic storefront');
  }
  if (input.storefrontKey === 'HEBREW_JEWISH' && input.contentClassification === 'CATHOLIC_RELIGIOUS') {
    invalid('Catholic religious content cannot target the Hebrew/Jewish storefront');
  }
  const publicTitle = input.publicTitle == null || input.publicTitle === ''
    ? ''
    : textField(input.publicTitle, 'Public title', {min: 1, max: 200});
  const artifact = await database.prepare(
    'SELECT id,rights_status,consent_status FROM artisan_artifacts WHERE id=?'
  ).bind(input.artifactId).first();
  if (!artifact) throw new HttpError(404, 'Artifact not found');
  if (artifact.rights_status === 'BLOCKED') throw new HttpError(409, 'Artifact rights are blocked');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-catalog-publication.v1',
    artifact_id: input.artifactId,
    storefront_key: input.storefrontKey,
    status: 'DRAFT',
    content_classification: input.contentClassification || 'NEUTRAL',
    public_title: publicTitle
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-catalog-publication-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan publication retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-pub-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-cbcmd-${(await sha256Hex(`${input.requestId}\npublication`)).slice(0, 32)}`;
  const result = {
    publication_id: id,
    artifact_id: input.artifactId,
    storefront_key: input.storefrontKey,
    status: 'DRAFT',
    content_classification: input.contentClassification || 'NEUTRAL',
    public_title: publicTitle,
    published: false,
    dual_default: false,
    content_version: 1,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_catalog_publications(
          id,artifact_id,storefront_key,status,content_classification,public_title,content_version,content_hash
        ) VALUES(?,?,?,'DRAFT',?,?,1,?)`
      ).bind(
        id, input.artifactId, input.storefrontKey,
        input.contentClassification || 'NEUTRAL', publicTitle, contentHash
      ),
      database.prepare(
        `INSERT INTO artisan_catalog_bridge_commands(
          id,artifact_id,publication_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'CREATE_PUBLICATION',?)`
      ).bind(commandId, input.artifactId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Publication already exists for this storefront target');
    throw error;
  }
  return {...result, idempotent: false};
}

async function priorBridgeCommand(database, requestId, requestHash, conflictMessage) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, conflictMessage);
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  return actor.subject;
}

const ADVANCE_TRANSITIONS = Object.freeze({
  DRAFT: 'CONTENT_REVIEW',
  CONTENT_REVIEW: 'APPROVED',
  APPROVED: 'CATALOG_APPROVED',
  CATALOG_APPROVED: 'PUBLISHED'
});

export async function clearArtisanArtifactRights(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.artifactId !== 'string' || !ID_PATTERN.test(input.artifactId)) invalid('Artifact is invalid');
  const artifact = await database.prepare(
    'SELECT id,rights_status,consent_status FROM artisan_artifacts WHERE id=?'
  ).bind(input.artifactId).first();
  if (!artifact) throw new HttpError(404, 'Artifact not found');
  if (artifact.rights_status === 'BLOCKED') throw new HttpError(409, 'Artifact rights are blocked');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-artifact-rights.v1',
    artifact_id: input.artifactId,
    rights_status: 'CLEARED',
    consent_status: 'ITEM_SPECIFIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-artifact-rights-clear.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorBridgeCommand(
    database, input.requestId, requestHash, 'Artisan rights retry conflicts with the original request'
  );
  if (replay) return replay;
  const commandId = `artisan-cbcmd-${(await sha256Hex(`${input.requestId}\nrights`)).slice(0, 32)}`;
  const result = {
    artifact_id: input.artifactId,
    rights_status: 'CLEARED',
    consent_status: 'ITEM_SPECIFIC',
    disability_exposed: false,
    faith_inferred: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_artifacts
       SET rights_status='CLEARED',consent_status='ITEM_SPECIFIC',content_hash=?
       WHERE id=?`
    ).bind(contentHash, input.artifactId),
    database.prepare(
      `INSERT INTO artisan_catalog_bridge_commands(
        id,artifact_id,publication_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,NULL,?,?,'CLEAR_RIGHTS',?)`
    ).bind(commandId, input.artifactId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function advanceArtisanCatalogPublication(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicationId !== 'string' || !ID_PATTERN.test(input.publicationId)) {
    invalid('Publication is invalid');
  }
  const publication = await database.prepare(
    `SELECT p.id,p.artifact_id,p.storefront_key,p.status,p.content_classification,p.public_title,
            p.content_version,a.rights_status,a.consent_status
     FROM artisan_catalog_publications p
     JOIN artisan_artifacts a ON a.id=p.artifact_id
     WHERE p.id=?`
  ).bind(input.publicationId).first();
  if (!publication) throw new HttpError(404, 'Publication not found');
  const nextStatus = ADVANCE_TRANSITIONS[publication.status];
  if (!nextStatus) throw new HttpError(409, `Publication cannot advance from ${publication.status}`);
  if (publication.rights_status !== 'CLEARED' || publication.consent_status !== 'ITEM_SPECIFIC') {
    throw new HttpError(409, 'Cleared rights and item-specific consent are required before advance');
  }
  if (nextStatus === 'PUBLISHED' && !publication.public_title) {
    invalid('Published catalog products require a public title');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-catalog-publication-advance.v1',
    publication_id: publication.id,
    from_status: publication.status,
    to_status: nextStatus,
    storefront_key: publication.storefront_key
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-catalog-publication-advance-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorBridgeCommand(
    database, input.requestId, requestHash, 'Artisan publication advance retry conflicts with the original request'
  );
  if (replay) return replay;
  const commandId = `artisan-cbcmd-${(await sha256Hex(`${input.requestId}\nadvance`)).slice(0, 32)}`;
  const result = {
    publication_id: publication.id,
    artifact_id: publication.artifact_id,
    storefront_key: publication.storefront_key,
    status: nextStatus,
    published: nextStatus === 'PUBLISHED',
    public_title: publication.public_title,
    content_classification: publication.content_classification,
    disability_exposed: false,
    faith_inferred: false,
    private_idd_included: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_catalog_publications
       SET status=?,content_hash=?
       WHERE id=? AND status=?`
    ).bind(nextStatus, contentHash, publication.id, publication.status),
    database.prepare(
      `INSERT INTO artisan_catalog_bridge_commands(
        id,artifact_id,publication_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'ADVANCE_PUBLICATION',?)`
    ).bind(
      commandId, publication.artifact_id, publication.id, input.requestId, requestHash, JSON.stringify(result)
    )
  ]);
  return {...result, idempotent: false};
}

export async function createArtisanSandboxOrder(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicationId !== 'string' || !ID_PATTERN.test(input.publicationId)) {
    invalid('Publication is invalid');
  }
  if (!Number.isInteger(input?.amountCents) || input.amountCents < 1 || input.amountCents > 100000000) {
    invalid('Amount is invalid');
  }
  const publication = await database.prepare(
    `SELECT id,artifact_id,storefront_key,status,public_title
     FROM artisan_catalog_publications WHERE id=?`
  ).bind(input.publicationId).first();
  if (!publication) throw new HttpError(404, 'Publication not found');
  if (publication.status !== 'PUBLISHED') {
    throw new HttpError(409, 'Only published artisan catalog products can enter the sandbox order bridge');
  }
  if (publication.storefront_key !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(409, 'Sandbox artisan order bridge currently accepts Catholic-targeted publications only');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-sandbox-order.v1',
    publication_id: publication.id,
    storefront_key: publication.storefront_key,
    amount_cents: input.amountCents,
    status: 'SANDBOX_PREPARED',
    live_charge_executed: false,
    disability_exposed: false,
    faith_inferred: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-sandbox-order-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorBridgeCommand(
    database, input.requestId, requestHash, 'Artisan sandbox order retry conflicts with the original request'
  );
  if (replay) return replay;
  const orderId = `artisan-sord-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const orderRef = `NYA-ART-${(await sha256Hex(`${input.requestId}\nref`)).slice(0, 12).toUpperCase()}`;
  const commandId = `artisan-cbcmd-${(await sha256Hex(`${input.requestId}\nsandbox`)).slice(0, 32)}`;
  const result = {
    sandbox_order_id: orderId,
    order_ref: orderRef,
    publication_id: publication.id,
    storefront_key: publication.storefront_key,
    public_title: publication.public_title,
    status: 'SANDBOX_PREPARED',
    amount_cents: input.amountCents,
    live_charge_executed: false,
    disability_exposed: false,
    faith_inferred: false,
    private_idd_included: false,
    notice: 'Sandbox artisan order bridge prepared. Live payment stays blocked until authorized.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_catalog_sandbox_orders(
        id,publication_id,storefront_key,order_ref,status,amount_cents,
        live_charge_executed,disability_exposed,faith_inferred,content_hash
      ) VALUES(?,?,?,?,'SANDBOX_PREPARED',?,0,0,0,?)`
    ).bind(
      orderId, publication.id, publication.storefront_key, orderRef, input.amountCents, contentHash
    ),
    database.prepare(
      `INSERT INTO artisan_catalog_bridge_commands(
        id,artifact_id,publication_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,'CREATE_SANDBOX_ORDER',?)`
    ).bind(
      commandId, publication.artifact_id, publication.id, input.requestId, requestHash, JSON.stringify(result)
    )
  ]);
  return {...result, idempotent: false};
}

export async function listPublishedArtisanCatalogProducts(database, storefrontKey) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!STOREFRONTS.has(storefrontKey)) invalid('Storefront target is invalid');
  const rows = await database.prepare(
    `SELECT id,storefront_key,public_title,content_classification,content_version,created_at
     FROM artisan_catalog_publications
     WHERE storefront_key=? AND status='PUBLISHED'
     ORDER BY created_at DESC,id ASC`
  ).bind(storefrontKey).all();
  return {
    storefront_key: storefrontKey,
    disability_exposed: false,
    faith_inferred: false,
    private_idd_included: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      publication_id: row.id,
      storefront_key: row.storefront_key,
      public_title: row.public_title,
      content_classification: row.content_classification,
      content_version: Number(row.content_version),
      created_at: Number(row.created_at)
    }))
  };
}

export async function listArtisanArtifacts(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,submission_id,participant_id,title,rights_status,consent_status
     FROM artisan_artifacts
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    catalog_published: false,
    payment_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      artifact_id: row.id,
      submission_id: row.submission_id,
      participant_id: row.participant_id,
      title: row.title,
      rights_status: row.rights_status,
      consent_status: row.consent_status,
      catalog_published: false,
      payment_executed: false
    }))
  };
}

export async function listArtisanCatalogPublications(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,artifact_id,storefront_key,status,content_classification,public_title
     FROM artisan_catalog_publications
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    published: false,
    catalog_published: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      publication_id: row.id,
      artifact_id: row.artifact_id,
      storefront_key: row.storefront_key,
      status: row.status,
      content_classification: row.content_classification,
      public_title: row.public_title,
      published: false,
      catalog_published: false
    }))
  };
}

export async function listArtisanSandboxOrders(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,publication_id,order_ref,status,amount_cents,storefront_key
     FROM artisan_catalog_sandbox_orders
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    live_charge_executed: false,
    payment_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      sandbox_order_id: row.id,
      publication_id: row.publication_id,
      order_ref: row.order_ref,
      status: row.status,
      amount_cents: Number(row.amount_cents),
      storefront_key: row.storefront_key,
      live_charge_executed: false,
      payment_executed: false
    }))
  };
}
