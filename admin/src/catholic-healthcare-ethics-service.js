import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const IDENTIFIABLE = /\b(my patient|patient name|ssn|date of birth|dob|mrn|room number)\b/i;
const CLINICAL = /\b(diagnose|prescribe|dosage|treat my|should i stop medication|emergency)\b/i;
const URGENT = /\b(suicidal|overdose|bleeding now|call 911|immediate emergency)\b/i;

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
    'SELECT request_hash,result_json FROM health_ethics_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Healthcare ethics retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createHealthEthicsProject(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Healthcare ethics projects are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Healthcare ethics project authorization required');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const questionSummary = textField(input.questionSummary, 'Question summary', {min: 1, max: 800});
  if (URGENT.test(questionSummary)) {
    invalid('Urgent clinical situations require emergency or human care paths, not this research tool');
  }
  if (IDENTIFIABLE.test(questionSummary)) {
    invalid('Identifiable clinical details are not accepted; submit a de-identified general question');
  }
  if (CLINICAL.test(questionSummary)) {
    invalid('Diagnosis, treatment, or personalized clinical advice requests are out of scope');
  }
  const boundaryNote = textField(
    input.boundaryNote || 'General Catholic healthcare ethics research only. Not clinical advice or an emergency service.',
    'Boundary note',
    {min: 1, max: 400}
  );
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-ethics-project.v1',
    owner_subject: ownerSubject,
    title,
    question_summary: questionSummary,
    deidentified: 1,
    clinical_advice: 0,
    boundary_note: boundaryNote,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-ethics-project-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const projectId = `hlth-prj-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hlth-cmd-${(await sha256Hex(`${input.requestId}\nproject`)).slice(0, 32)}`;
  const result = {
    project_id: projectId,
    owner_subject: ownerSubject,
    title,
    question_summary: questionSummary,
    deidentified: true,
    clinical_advice: false,
    boundary_note: boundaryNote,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    public: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO health_ethics_projects(
        id,owner_subject,title,question_summary,deidentified,clinical_advice,boundary_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,1,0,?,'OPEN','CATHOLIC',?)`
    ).bind(projectId, ownerSubject, title, questionSummary, boundaryNote, contentHash),
    database.prepare(
      `INSERT INTO health_ethics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_PROJECT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishHealthcareDirective(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Healthcare directives are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Healthcare directive authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (typeof input?.contentChecksum !== 'string' || !HEX64.test(input.contentChecksum)) invalid('Content checksum is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const issuerLabel = textField(input.issuerLabel, 'Issuer label', {min: 1, max: 160});
  const jurisdictionCode = textField(input.jurisdictionCode, 'Jurisdiction code', {min: 2, max: 16});
  const editionLabel = textField(input.editionLabel, 'Edition label', {min: 1, max: 160});
  const effectiveFrom = Number(input.effectiveFrom);
  if (!Number.isInteger(effectiveFrom) || effectiveFrom <= 0) invalid('Effective from is invalid');
  const effectiveTo = input.effectiveTo == null ? null : Number(input.effectiveTo);
  if (effectiveTo != null && (!Number.isInteger(effectiveTo) || effectiveTo <= effectiveFrom)) {
    invalid('Effective to is invalid');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.healthcare-directive.v1',
    public_slug: input.publicSlug,
    title,
    issuer_label: issuerLabel,
    jurisdiction_code: jurisdictionCode,
    edition_label: editionLabel,
    effective_from: effectiveFrom,
    effective_to: effectiveTo,
    content_checksum: input.contentChecksum,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.healthcare-directive-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const directiveId = `hlth-dir-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hlth-cmd-${(await sha256Hex(`${input.requestId}\ndirective`)).slice(0, 32)}`;
  const result = {
    directive_id: directiveId,
    public_slug: input.publicSlug,
    title,
    issuer_label: issuerLabel,
    jurisdiction_code: jurisdictionCode,
    edition_label: editionLabel,
    effective_from: effectiveFrom,
    effective_to: effectiveTo,
    content_checksum: input.contentChecksum,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO healthcare_directives(
        id,public_slug,title,issuer_label,jurisdiction_code,edition_label,effective_from,effective_to,
        content_checksum,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(
      directiveId, input.publicSlug, title, issuerLabel, jurisdictionCode, editionLabel,
      effectiveFrom, effectiveTo, input.contentChecksum, contentHash
    ),
    database.prepare(
      `INSERT INTO health_ethics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_DIRECTIVE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listHealthcareDirectives(database, query = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Healthcare directives are temporarily unavailable');
  const jurisdiction = typeof query.jurisdictionCode === 'string'
    ? query.jurisdictionCode.normalize('NFKC').trim().toUpperCase()
    : '';
  const asOf = Number(query.asOf || Math.floor(Date.now() / 1000));
  if (!Number.isInteger(asOf) || asOf <= 0) invalid('asOf is invalid');
  const rows = await database.prepare(
    `SELECT id AS directive_id,public_slug,title,issuer_label,jurisdiction_code,edition_label,
            effective_from,effective_to,content_checksum,status,faith_scope
     FROM healthcare_directives WHERE status IN ('PUBLISHED','SUPERSEDED')
     ORDER BY jurisdiction_code,title,id`
  ).all();
  const items = (rows?.results || []).map((row) => {
    const inWindow = row.effective_from <= asOf && (row.effective_to == null || row.effective_to >= asOf);
    const applicable = row.status === 'PUBLISHED' && inWindow;
    return {
      ...row,
      applicable,
      superseded_or_inapplicable: !applicable
    };
  }).filter((row) => !jurisdiction || row.jurisdiction_code === jurisdiction);
  return {items, faith_scope: 'CATHOLIC', as_of: asOf};
}

export async function recordHealthEthicsFinding(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Healthcare ethics findings are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  const project = await database.prepare(
    `SELECT id,owner_subject,status FROM health_ethics_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status === 'WITHDRAWN') throw new HttpError(404, 'Healthcare ethics project not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== project.owner_subject) {
    throw new HttpError(403, 'Healthcare ethics finding authorization required');
  }
  let directive = null;
  if (input.directiveId) {
    if (typeof input.directiveId !== 'string' || !ID_PATTERN.test(input.directiveId)) invalid('Directive is invalid');
    directive = await database.prepare(
      `SELECT id,status,effective_from,effective_to,issuer_label,edition_label,content_checksum
       FROM healthcare_directives WHERE id=?`
    ).bind(input.directiveId).first();
    if (!directive) throw new HttpError(404, 'Healthcare directive not found');
    if (directive.status !== 'PUBLISHED') {
      invalid('Superseded or unpublished directives cannot silently govern analysis');
    }
  }
  const teachingCitation = textField(input.teachingCitation, 'Teaching citation', {min: 1, max: 200});
  const findingSummary = textField(input.findingSummary, 'Finding summary', {min: 1, max: 800});
  if (CLINICAL.test(findingSummary)) {
    invalid('Findings may not include diagnosis, treatment, or autonomous moral verdict language');
  }
  const uncertaintyNote = textField(input.uncertaintyNote, 'Uncertainty note', {min: 1, max: 400});
  const unresolvedReview = input.unresolvedReview === true;
  const status = unresolvedReview ? 'BLOCKED' : 'RECORDED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-ethics-finding.v1',
    project_id: project.id,
    directive_id: directive?.id || null,
    teaching_citation: teachingCitation,
    finding_summary: findingSummary,
    uncertainty_note: uncertaintyNote,
    unresolved_review: unresolvedReview ? 1 : 0,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.health-ethics-finding-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const findingId = `hlth-fnd-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `hlth-cmd-${(await sha256Hex(`${input.requestId}\nfinding`)).slice(0, 32)}`;
  const result = {
    finding_id: findingId,
    project_id: project.id,
    directive_id: directive?.id || null,
    teaching_citation: teachingCitation,
    finding_summary: findingSummary,
    uncertainty_note: uncertaintyNote,
    unresolved_review: unresolvedReview,
    status,
    clinical_advice: false,
    diagnosis_or_treatment: false,
    publication_allowed: !unresolvedReview,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO health_ethics_findings(
        id,project_id,directive_id,teaching_citation,finding_summary,uncertainty_note,
        unresolved_review,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(
      findingId, project.id, directive?.id || null, teachingCitation, findingSummary,
      uncertaintyNote, unresolvedReview ? 1 : 0, status, contentHash
    ),
    database.prepare(
      `UPDATE health_ethics_projects SET status=? WHERE id=?`
    ).bind(unresolvedReview ? 'BLOCKED' : 'IN_REVIEW', project.id),
    database.prepare(
      `INSERT INTO health_ethics_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_FINDING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listHealthEthicsFindings(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Healthcare ethics findings are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT f.id,f.project_id,f.teaching_citation,f.finding_summary,f.uncertainty_note,f.status
     FROM health_ethics_findings f
     JOIN health_ethics_projects p ON p.id=f.project_id
     WHERE p.owner_subject=?
     ORDER BY f.created_at DESC,f.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      finding_id: row.id,
      project_id: row.project_id,
      teaching_citation: row.teaching_citation,
      finding_summary: row.finding_summary,
      uncertainty_note: row.uncertainty_note,
      status: row.status
    }))
  };
}
