import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const REVIEW_FLOW = {
  PENDING: ['ASSIGNED', 'BLOCKED', 'SKIPPED_WITH_AUTHORITY'],
  ASSIGNED: ['IN_REVIEW', 'RETURNED', 'BLOCKED'],
  IN_REVIEW: ['COMPLETED', 'RETURNED', 'BLOCKED'],
  RETURNED: ['ASSIGNED', 'IN_REVIEW', 'BLOCKED'],
  BLOCKED: ['ASSIGNED', 'IN_REVIEW']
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
    'SELECT request_hash,result_json FROM appt_dossier_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Appointment dossier retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function openAppointmentDossier(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Appointment dossiers are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Dossier creation requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.suitabilityScored === true) invalid('Dossiers never compute suitability or ranking scores');
  const opaqueReference = textField(input.opaqueReference, 'Opaque reference', {min: 8, max: 80});
  if (!ID_PATTERN.test(opaqueReference)) invalid('Opaque reference is invalid');
  const purposeSummary = textField(input.purposeSummary, 'Purpose summary', {min: 1, max: 400});
  const processTypeLabel = textField(input.processTypeLabel, 'Process type label', {min: 1, max: 160});
  const classificationLabel = textField(input.classificationLabel, 'Classification label', {min: 1, max: 160});
  const competentAuthorityLabel = textField(input.competentAuthorityLabel, 'Competent authority label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-dossier.v1',
    opaque_reference: opaqueReference,
    purpose_summary: purposeSummary,
    process_type_label: processTypeLabel,
    classification_label: classificationLabel,
    competent_authority_label: competentAuthorityLabel,
    status: 'DRAFT',
    suitability_scored: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-dossier-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const dossierId = `dos-doss-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `dos-cmd-${(await sha256Hex(`${input.requestId}\ndossier`)).slice(0, 32)}`;
  const result = {
    dossier_id: dossierId,
    opaque_reference: opaqueReference,
    purpose_summary: purposeSummary,
    process_type_label: processTypeLabel,
    classification_label: classificationLabel,
    competent_authority_label: competentAuthorityLabel,
    status: 'DRAFT',
    suitability_scored: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO appt_dossiers(
        id,opaque_reference,purpose_summary,process_type_label,classification_label,competent_authority_label,
        status,suitability_scored,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'DRAFT',0,'CATHOLIC',?)`
    ).bind(
      dossierId, opaqueReference, purposeSummary, processTypeLabel, classificationLabel, competentAuthorityLabel, contentHash
    ),
    database.prepare(
      `INSERT INTO appt_dossier_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_DOSSIER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addAppointmentDossierDocument(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Appointment dossier documents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Document registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.dossierId !== 'string' || !ID_PATTERN.test(input.dossierId)) invalid('Dossier is invalid');
  const dossier = await database.prepare(
    `SELECT id,status FROM appt_dossiers WHERE id=?`
  ).bind(input.dossierId).first();
  if (!dossier || ['SEALED', 'ARCHIVED', 'WITHDRAWN', 'CANCELLED'].includes(dossier.status)) {
    throw new HttpError(404, 'Appointment dossier not found');
  }
  const documentClass = textField(input.documentClass, 'Document class', {min: 1, max: 80});
  const provenanceSummary = textField(input.provenanceSummary, 'Provenance summary', {min: 1, max: 400});
  const objectKey = textField(input.objectKey, 'Object key', {min: 8, max: 200});
  if (!['REQUESTED', 'RECEIVED', 'INVALID', 'EXPIRED'].includes(input.status || 'RECEIVED')) {
    invalid('Document status is invalid');
  }
  const status = input.status || 'RECEIVED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-dossier-document.v1',
    dossier_id: dossier.id,
    document_class: documentClass,
    provenance_summary: provenanceSummary,
    object_key: objectKey,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-dossier-document-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const documentId = `dos-doc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `dos-cmd-${(await sha256Hex(`${input.requestId}\ndocument`)).slice(0, 32)}`;
  const result = {
    document_id: documentId,
    dossier_id: dossier.id,
    document_class: documentClass,
    provenance_summary: provenanceSummary,
    object_key: objectKey,
    status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO appt_dossier_documents(
        id,dossier_id,document_class,provenance_summary,object_key,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(documentId, dossier.id, documentClass, provenanceSummary, objectKey, status, contentHash),
    database.prepare(
      `UPDATE appt_dossiers SET status='INTAKE' WHERE id=? AND status='DRAFT'`
    ).bind(dossier.id),
    database.prepare(
      `INSERT INTO appt_dossier_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_DOCUMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listAppointmentDossierDocuments(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Appointment dossier documents are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,dossier_id,document_class,provenance_summary,status
     FROM appt_dossier_documents
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      document_id: row.id,
      dossier_id: row.dossier_id,
      document_class: row.document_class,
      provenance_summary: row.provenance_summary,
      status: row.status
    }))
  };
}

export async function grantAppointmentDossierAccess(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Appointment dossier grants are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Dossier grants require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.dossierId !== 'string' || !ID_PATTERN.test(input.dossierId)) invalid('Dossier is invalid');
  if (!['COORDINATOR', 'REVIEWER', 'DOCUMENT_PROVIDER'].includes(input.grantScope)) invalid('Grant scope is invalid');
  const dossier = await database.prepare(
    `SELECT id FROM appt_dossiers WHERE id=?`
  ).bind(input.dossierId).first();
  if (!dossier) throw new HttpError(404, 'Appointment dossier not found');
  const grantee = subject(input.granteeSubject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-dossier-grant.v1',
    dossier_id: dossier.id,
    grantee_subject: grantee,
    grant_scope: input.grantScope,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-dossier-grant-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const grantId = `dos-grn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `dos-cmd-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: grantId,
    dossier_id: dossier.id,
    grantee_subject: grantee,
    grant_scope: input.grantScope,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO appt_dossier_grants(
        id,dossier_id,grantee_subject,grant_scope,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(grantId, dossier.id, grantee, input.grantScope, contentHash),
    database.prepare(
      `INSERT INTO appt_dossier_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'GRANT_ACCESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function approveAppointmentRequirementSet(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Appointment requirement sets are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Requirement-set approval requires human owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.humanApproved !== true) invalid('Requirement sets require explicit human approval');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const processTypeLabel = textField(input.processTypeLabel, 'Process type label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-requirement-set.v1',
    public_slug: input.publicSlug,
    title,
    process_type_label: processTypeLabel,
    status: 'APPROVED',
    human_approved: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-requirement-set-approve.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const setId = `dos-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `dos-cmd-${(await sha256Hex(`${input.requestId}\nreqset`)).slice(0, 32)}`;
  const result = {
    requirement_set_id: setId,
    public_slug: input.publicSlug,
    title,
    process_type_label: processTypeLabel,
    status: 'APPROVED',
    human_approved: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO appt_requirement_sets(
        id,public_slug,title,process_type_label,status,human_approved,faith_scope,content_hash
      ) VALUES(?,?,?,?,'APPROVED',1,'CATHOLIC',?)`
    ).bind(setId, input.publicSlug, title, processTypeLabel, contentHash),
    database.prepare(
      `INSERT INTO appt_dossier_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE_REQUIREMENT_SET',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordAppointmentRequirementFinding(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Appointment requirement findings are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Requirement findings require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.dossierId !== 'string' || !ID_PATTERN.test(input.dossierId)) invalid('Dossier is invalid');
  if (typeof input?.requirementSetId !== 'string' || !ID_PATTERN.test(input.requirementSetId)) invalid('Requirement set is invalid');
  if (!['PRESENT', 'MISSING', 'INVALID', 'EXPIRED', 'WAIVED', 'NOT_APPLICABLE'].includes(input.findingStatus)) {
    invalid('Finding status is invalid');
  }
  if (input.suitabilityInferred === true) invalid('Completeness findings never infer suitability');
  const dossier = await database.prepare(
    `SELECT id FROM appt_dossiers WHERE id=?`
  ).bind(input.dossierId).first();
  if (!dossier) throw new HttpError(404, 'Appointment dossier not found');
  const requirementSet = await database.prepare(
    `SELECT id,status,human_approved FROM appt_requirement_sets WHERE id=?`
  ).bind(input.requirementSetId).first();
  if (!requirementSet || requirementSet.status !== 'APPROVED' || Number(requirementSet.human_approved) !== 1) {
    throw new HttpError(404, 'Approved requirement set not found');
  }
  const documentClass = textField(input.documentClass, 'Document class', {min: 1, max: 80});
  const evidenceSummary = textField(input.evidenceSummary, 'Evidence summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-requirement-finding.v1',
    dossier_id: dossier.id,
    requirement_set_id: requirementSet.id,
    document_class: documentClass,
    finding_status: input.findingStatus,
    evidence_summary: evidenceSummary,
    suitability_inferred: 0,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-requirement-finding-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const findingId = `dos-fnd-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `dos-cmd-${(await sha256Hex(`${input.requestId}\nfinding`)).slice(0, 32)}`;
  const result = {
    finding_id: findingId,
    dossier_id: dossier.id,
    requirement_set_id: requirementSet.id,
    document_class: documentClass,
    finding_status: input.findingStatus,
    evidence_summary: evidenceSummary,
    suitability_inferred: false,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO appt_dossier_requirements(
        id,dossier_id,requirement_set_id,document_class,finding_status,evidence_summary,suitability_inferred,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,0,'RECORDED','CATHOLIC',?)`
    ).bind(
      findingId, dossier.id, requirementSet.id, documentClass, input.findingStatus, evidenceSummary, contentHash
    ),
    database.prepare(
      `UPDATE appt_dossiers SET status=CASE
         WHEN ?='MISSING' OR ?='INVALID' OR ?='EXPIRED' THEN 'INCOMPLETE'
         ELSE status
       END
       WHERE id=?`
    ).bind(input.findingStatus, input.findingStatus, input.findingStatus, dossier.id),
    database.prepare(
      `INSERT INTO appt_dossier_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_REQUIREMENT_FINDING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openAppointmentReviewStage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Appointment review stages are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Review stages require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.dossierId !== 'string' || !ID_PATTERN.test(input.dossierId)) invalid('Dossier is invalid');
  if (input.conclusionExposed === true) invalid('Review stages do not expose substantive conclusions in progress views');
  const dossier = await database.prepare(
    `SELECT id FROM appt_dossiers WHERE id=?`
  ).bind(input.dossierId).first();
  if (!dossier) throw new HttpError(404, 'Appointment dossier not found');
  const stageLabel = textField(input.stageLabel, 'Stage label', {min: 1, max: 160});
  const dueAtLabel = textField(input.dueAtLabel, 'Due date label', {min: 1, max: 80});
  const assignee = input.assigneeSubject ? subject(input.assigneeSubject) : null;
  const status = assignee ? 'ASSIGNED' : 'PENDING';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-review-stage.v1',
    dossier_id: dossier.id,
    stage_label: stageLabel,
    due_at_label: dueAtLabel,
    assignee_subject: assignee,
    status,
    conclusion_exposed: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-review-stage-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const stageId = `dos-stg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `dos-cmd-${(await sha256Hex(`${input.requestId}\nstage`)).slice(0, 32)}`;
  const result = {
    stage_id: stageId,
    dossier_id: dossier.id,
    stage_label: stageLabel,
    due_at_label: dueAtLabel,
    assignee_subject: assignee,
    status,
    conclusion_exposed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO appt_review_stages(
        id,dossier_id,stage_label,due_at_label,status,assignee_subject,conclusion_exposed,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,0,'CATHOLIC',?)`
    ).bind(stageId, dossier.id, stageLabel, dueAtLabel, status, assignee, contentHash),
    database.prepare(
      `UPDATE appt_dossiers SET status='UNDER_REVIEW' WHERE id=? AND status IN ('INTAKE','INCOMPLETE','READY_FOR_REVIEW')`
    ).bind(dossier.id),
    database.prepare(
      `INSERT INTO appt_dossier_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_REVIEW_STAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function transitionAppointmentReviewStage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Appointment review transitions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Review transitions require human reviewer authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.stageId !== 'string' || !ID_PATTERN.test(input.stageId)) invalid('Stage is invalid');
  if (input.conclusionExposed === true) invalid('Review transitions do not expose substantive conclusions');
  const stage = await database.prepare(
    `SELECT id,status,dossier_id FROM appt_review_stages WHERE id=?`
  ).bind(input.stageId).first();
  if (!stage) throw new HttpError(404, 'Review stage not found');
  const allowed = REVIEW_FLOW[stage.status] || [];
  if (!allowed.includes(input.toStatus)) invalid('Review transition is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  const reasonSummary = textField(input.reasonSummary, 'Reason summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-review-transition.v1',
    stage_id: stage.id,
    from_status: stage.status,
    to_status: input.toStatus,
    actor_subject: actorSubject,
    reason_summary: reasonSummary,
    conclusion_exposed: 0,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.appt-review-transition-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const transitionId = `dos-trn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `dos-cmd-${(await sha256Hex(`${input.requestId}\ntransition`)).slice(0, 32)}`;
  const result = {
    transition_id: transitionId,
    stage_id: stage.id,
    dossier_id: stage.dossier_id,
    from_status: stage.status,
    to_status: input.toStatus,
    actor_subject: actorSubject,
    reason_summary: reasonSummary,
    conclusion_exposed: false,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE appt_review_stages SET status=? WHERE id=?`
    ).bind(input.toStatus, stage.id),
    database.prepare(
      `INSERT INTO appt_review_transitions(
        id,stage_id,from_status,to_status,actor_subject,reason_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(
      transitionId, stage.id, stage.status, input.toStatus, actorSubject, reasonSummary, contentHash
    ),
    database.prepare(
      `UPDATE appt_dossiers SET status=CASE
         WHEN ?='COMPLETED' THEN 'REVIEW_COMPLETE'
         WHEN ?='RETURNED' THEN 'RETURNED'
         WHEN ?='BLOCKED' THEN 'ON_HOLD'
         ELSE status
       END
       WHERE id=?`
    ).bind(input.toStatus, input.toStatus, input.toStatus, stage.dossier_id),
    database.prepare(
      `INSERT INTO appt_dossier_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'TRANSITION_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listAppointmentReviewQueue(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Appointment review queue is temporarily unavailable');
  const assignee = typeof input.assigneeSubject === 'string' && input.assigneeSubject
    ? subject(input.assigneeSubject)
    : '';
  const rows = await database.prepare(
    `SELECT id,dossier_id,stage_label,due_at_label,status,assignee_subject
     FROM appt_review_stages
     WHERE conclusion_exposed=0
       AND (?='' OR assignee_subject=?)
       AND status IN ('PENDING','ASSIGNED','IN_REVIEW','RETURNED','BLOCKED')
     ORDER BY due_at_label ASC, created_at ASC
     LIMIT 50`
  ).bind(assignee, assignee).all();
  return {
    items: (rows.results || []).map((row) => ({
      stage_id: row.id,
      dossier_id: row.dossier_id,
      stage_label: row.stage_label,
      due_at_label: row.due_at_label,
      status: row.status,
      assignee_subject: row.assignee_subject,
      conclusion_exposed: false
    }))
  };
}
