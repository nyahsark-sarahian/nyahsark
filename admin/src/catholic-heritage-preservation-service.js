import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const NEED_FLOW = {
  REPORTED: ['TRIAGED', 'BLOCKED'],
  TRIAGED: ['ASSESSED', 'BLOCKED'],
  ASSESSED: ['PLANNED', 'BLOCKED'],
  PLANNED: ['APPROVED', 'BLOCKED'],
  APPROVED: ['IN_PROGRESS', 'BLOCKED'],
  IN_PROGRESS: ['CLOSED', 'BLOCKED'],
  BLOCKED: ['TRIAGED', 'ASSESSED', 'PLANNED', 'APPROVED', 'IN_PROGRESS']
};

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM catholic_heritage_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Heritage preservation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerHeritageSite(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Heritage sites are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Heritage site registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['PUBLIC_APPROXIMATE', 'RESTRICTED'].includes(input.locationClass)) invalid('Location class is invalid');
  if (!['DRAFT', 'VERIFIED'].includes(input.status || 'DRAFT')) invalid('Status is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const siteType = textField(input.siteType, 'Site type', {min: 1, max: 80});
  const provenanceSummary = textField(input.provenanceSummary, 'Provenance summary', {min: 1, max: 800});
  const status = input.status || 'DRAFT';
  const publicLocationSummary = input.locationClass === 'PUBLIC_APPROXIMATE'
    ? textField(input.publicLocationSummary, 'Public location summary', {min: 1, max: 400})
    : null;
  const restrictedLocationNote = input.locationClass === 'RESTRICTED'
    ? textField(input.restrictedLocationNote || 'Restricted location on file', 'Restricted location note', {min: 1, max: 400})
    : null;
  if (status === 'VERIFIED' && input.verified !== true) invalid('Heritage sites require human verification before public verification status');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-site.v1',
    public_slug: input.publicSlug,
    title,
    site_type: siteType,
    provenance_summary: provenanceSummary,
    location_class: input.locationClass,
    public_location_summary: publicLocationSummary,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-site-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const siteId = `her-sit-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `her-cmd-${(await sha256Hex(`${input.requestId}\nsite`)).slice(0, 32)}`;
  const result = {
    site_id: siteId,
    public_slug: input.publicSlug,
    title,
    site_type: siteType,
    provenance_summary: provenanceSummary,
    location_class: input.locationClass,
    public_location_summary: publicLocationSummary,
    restricted_location_exposed: false,
    status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO heritage_sites(
        id,public_slug,title,site_type,provenance_summary,location_class,public_location_summary,restricted_location_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(
      siteId, input.publicSlug, title, siteType, provenanceSummary, input.locationClass,
      publicLocationSummary, restrictedLocationNote, status, contentHash
    ),
    database.prepare(
      `INSERT INTO catholic_heritage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_SITE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function registerHeritageArtifact(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Heritage artifacts are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Heritage artifact registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.siteId !== 'string' || !ID_PATTERN.test(input.siteId)) invalid('Site is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const site = await database.prepare(
    `SELECT id,status FROM heritage_sites WHERE id=?`
  ).bind(input.siteId).first();
  if (!site) throw new HttpError(404, 'Heritage site not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const custodySummary = textField(input.custodySummary, 'Custody summary', {min: 1, max: 400});
  const status = input.status === 'VERIFIED' ? 'VERIFIED' : 'DRAFT';
  if (status === 'VERIFIED' && input.verified !== true) invalid('Heritage artifacts require human verification before verified status');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-artifact.v1',
    site_id: site.id,
    public_slug: input.publicSlug,
    title,
    custody_summary: custodySummary,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-artifact-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const artifactId = `her-art-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `her-cmd-${(await sha256Hex(`${input.requestId}\nartifact`)).slice(0, 32)}`;
  const result = {
    artifact_id: artifactId,
    site_id: site.id,
    public_slug: input.publicSlug,
    title,
    custody_summary: custodySummary,
    status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO heritage_artifacts(
        id,site_id,public_slug,title,custody_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(artifactId, site.id, input.publicSlug, title, custodySummary, status, contentHash),
    database.prepare(
      `INSERT INTO catholic_heritage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_ARTIFACT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listHeritageSites(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Heritage sites are temporarily unavailable');
  const authorized = input.authorized === true;
  const rows = await database.prepare(
    `SELECT id,public_slug,title,site_type,provenance_summary,location_class,public_location_summary,status
     FROM heritage_sites
     WHERE status='VERIFIED'
        OR (?=1 AND status IN ('DRAFT','VERIFIED'))
     ORDER BY title ASC
     LIMIT 50`
  ).bind(authorized ? 1 : 0).all();
  return {
    items: (rows.results || []).map((row) => ({
      site_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      site_type: row.site_type,
      provenance_summary: row.status === 'VERIFIED' || authorized ? row.provenance_summary : null,
      location_class: row.location_class,
      public_location_summary: row.location_class === 'PUBLIC_APPROXIMATE' ? row.public_location_summary : null,
      restricted_location_exposed: false,
      status: row.status
    }))
  };
}

export async function reportPreservationNeed(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Preservation needs are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.siteId !== 'string' || !ID_PATTERN.test(input.siteId)) invalid('Site is invalid');
  if (input.treatmentByModel === true) invalid('Models cannot determine treatment or safety');
  const site = await database.prepare(
    `SELECT id FROM heritage_sites WHERE id=?`
  ).bind(input.siteId).first();
  if (!site) throw new HttpError(404, 'Heritage site not found');
  let artifactId = null;
  if (input.artifactId) {
    if (typeof input.artifactId !== 'string' || !ID_PATTERN.test(input.artifactId)) invalid('Artifact is invalid');
    const artifact = await database.prepare(
      `SELECT id,site_id FROM heritage_artifacts WHERE id=?`
    ).bind(input.artifactId).first();
    if (!artifact || artifact.site_id !== site.id) throw new HttpError(404, 'Heritage artifact not found');
    artifactId = artifact.id;
  }
  const reporter = subject(input.reporterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== reporter) {
    throw new HttpError(403, 'Preservation need authorization required');
  }
  const needSummary = textField(input.needSummary, 'Need summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-preservation-need.v1',
    site_id: site.id,
    artifact_id: artifactId,
    reporter_subject: reporter,
    need_summary: needSummary,
    status: 'REPORTED',
    treatment_by_model: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-preservation-need-report.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const needId = `her-need-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `her-cmd-${(await sha256Hex(`${input.requestId}\nneed`)).slice(0, 32)}`;
  const result = {
    need_id: needId,
    site_id: site.id,
    artifact_id: artifactId,
    reporter_subject: reporter,
    need_summary: needSummary,
    status: 'REPORTED',
    treatment_by_model: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO heritage_preservation_needs(
        id,site_id,artifact_id,reporter_subject,need_summary,status,treatment_by_model,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'REPORTED',0,'CATHOLIC',?)`
    ).bind(needId, site.id, artifactId, reporter, needSummary, contentHash),
    database.prepare(
      `INSERT INTO catholic_heritage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REPORT_NEED',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function transitionPreservationNeed(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Preservation need transitions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Preservation need transition requires human authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.needId !== 'string' || !ID_PATTERN.test(input.needId)) invalid('Need is invalid');
  if (input.treatmentByModel === true) invalid('Models cannot determine treatment or safety');
  const need = await database.prepare(
    `SELECT id,status FROM heritage_preservation_needs WHERE id=?`
  ).bind(input.needId).first();
  if (!need) throw new HttpError(404, 'Preservation need not found');
  const allowed = NEED_FLOW[need.status] || [];
  if (!allowed.includes(input.toStatus)) invalid('Preservation need transition is not allowed');
  const rationale = textField(input.rationale, 'Rationale', {min: 1, max: 800});
  const actorSubject = subject(input.actorSubject || actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-need-transition.v1',
    need_id: need.id,
    from_status: need.status,
    to_status: input.toStatus,
    actor_subject: actorSubject,
    rationale,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-need-transition-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const transitionId = `her-trn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `her-cmd-${(await sha256Hex(`${input.requestId}\ntransition`)).slice(0, 32)}`;
  const result = {
    transition_id: transitionId,
    need_id: need.id,
    from_status: need.status,
    to_status: input.toStatus,
    actor_subject: actorSubject,
    rationale,
    treatment_by_model: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE heritage_preservation_needs SET status=? WHERE id=?`
    ).bind(input.toStatus, need.id),
    database.prepare(
      `INSERT INTO heritage_need_transitions(
        id,need_id,from_status,to_status,actor_subject,rationale,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(transitionId, need.id, need.status, input.toStatus, actorSubject, rationale, contentHash),
    database.prepare(
      `INSERT INTO catholic_heritage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'TRANSITION_NEED',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listHeritageNeedTransitions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Preservation need transitions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,need_id,to_status,rationale,actor_subject
     FROM heritage_need_transitions
     WHERE actor_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      transition_id: row.id,
      need_id: row.need_id,
      status: row.to_status,
      rationale: row.rationale,
      actor_subject: row.actor_subject
    }))
  };
}

export async function openHeritageInventoryRun(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Heritage inventories are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Inventory runs require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.siteId !== 'string' || !ID_PATTERN.test(input.siteId)) invalid('Site is invalid');
  const site = await database.prepare(
    `SELECT id FROM heritage_sites WHERE id=?`
  ).bind(input.siteId).first();
  if (!site) throw new HttpError(404, 'Heritage site not found');
  const runLabel = textField(input.runLabel, 'Run label', {min: 1, max: 160});
  const snapshotAt = Number(input.snapshotAt);
  if (!Number.isInteger(snapshotAt) || snapshotAt <= 0) invalid('Snapshot time is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-inventory-run.v1',
    site_id: site.id,
    run_label: runLabel,
    snapshot_at: snapshotAt,
    status: 'OPEN',
    rewritten: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-inventory-run-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const runId = `her-inv-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `her-cmd-${(await sha256Hex(`${input.requestId}\ninventory`)).slice(0, 32)}`;
  const result = {
    run_id: runId,
    site_id: site.id,
    run_label: runLabel,
    snapshot_at: snapshotAt,
    status: 'OPEN',
    rewritten: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO heritage_inventory_runs(
        id,site_id,run_label,snapshot_at,status,rewritten,faith_scope,content_hash
      ) VALUES(?,?,?,?,'OPEN',0,'CATHOLIC',?)`
    ).bind(runId, site.id, runLabel, snapshotAt, contentHash),
    database.prepare(
      `INSERT INTO catholic_heritage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_INVENTORY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addHeritageInventoryEntry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Heritage inventory entries are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Inventory entries require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.runId !== 'string' || !ID_PATTERN.test(input.runId)) invalid('Inventory run is invalid');
  if (typeof input?.artifactId !== 'string' || !ID_PATTERN.test(input.artifactId)) invalid('Artifact is invalid');
  if (!['PRESENT', 'MOVED', 'MISSING', 'ADDED'].includes(input.custodyState)) invalid('Custody state is invalid');
  const run = await database.prepare(
    `SELECT id,site_id,status FROM heritage_inventory_runs WHERE id=?`
  ).bind(input.runId).first();
  if (!run || run.status !== 'OPEN') throw new HttpError(404, 'Inventory run not found');
  const artifact = await database.prepare(
    `SELECT id,site_id FROM heritage_artifacts WHERE id=?`
  ).bind(input.artifactId).first();
  if (!artifact || artifact.site_id !== run.site_id) throw new HttpError(404, 'Heritage artifact not found');
  const noteSummary = textField(input.noteSummary, 'Note summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-inventory-entry.v1',
    run_id: run.id,
    artifact_id: artifact.id,
    custody_state: input.custodyState,
    note_summary: noteSummary,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.heritage-inventory-entry-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const entryId = `her-ent-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `her-cmd-${(await sha256Hex(`${input.requestId}\nentry`)).slice(0, 32)}`;
  const result = {
    entry_id: entryId,
    run_id: run.id,
    artifact_id: artifact.id,
    custody_state: input.custodyState,
    note_summary: noteSummary,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO heritage_inventory_entries(
        id,run_id,artifact_id,custody_state,note_summary,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'CATHOLIC',?)`
    ).bind(entryId, run.id, artifact.id, input.custodyState, noteSummary, contentHash),
    database.prepare(
      `INSERT INTO catholic_heritage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_INVENTORY_ENTRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
