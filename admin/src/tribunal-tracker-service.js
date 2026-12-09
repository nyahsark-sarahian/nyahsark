import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CASE_TYPES = new Set(['NULLITY', 'DISPENSATION', 'ADMINISTRATIVE', 'OTHER']);
const PROCEDURAL = new Set([
  'INTAKE', 'PENDING', 'IN_PROGRESS', 'AWAITING_PARTY', 'DECIDED', 'CLOSED', 'WITHDRAWN'
]);
const ROLES = new Set(['PARTY', 'REPRESENTATIVE', 'TRIBUNAL_STAFF', 'OBSERVER']);
const DOC_TYPES = new Set(['PETITION', 'MANDATE', 'EVIDENCE', 'DECREE', 'CORRESPONDENCE', 'OTHER']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const HEX64 = /^[0-9a-f]{64}$/;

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
    'SELECT request_hash,result_json FROM tribunal_tracker_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Tribunal tracker retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function requireCaseGrant(database, caseId, actor, roles = null) {
  if (actor.subject === actor.ownerSubject) return {role: 'TRIBUNAL_STAFF', via: 'owner'};
  const grant = await database.prepare(
    `SELECT role,status FROM tribunal_case_grants WHERE case_id=? AND subject=? AND status='ACTIVE'`
  ).bind(caseId, actor.subject).first();
  if (!grant) throw new HttpError(404, 'Tribunal case not found');
  if (roles && !roles.includes(grant.role)) throw new HttpError(403, 'Tribunal case authorization required');
  return grant;
}

export async function openTribunalCase(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Tribunal cases are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Tribunal case opening requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.tribunalId !== 'string' || !ID_PATTERN.test(input.tribunalId)) invalid('Tribunal is invalid');
  if (typeof input?.caseType !== 'string' || !CASE_TYPES.has(input.caseType)) invalid('Case type is invalid');
  const publicRef = textField(input.publicRef, 'Public reference', {min: 8, max: 40});
  const disclosureLabel = textField(input.disclosureLabel || 'Intake received', 'Disclosure label', {min: 1, max: 120});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-case.v1',
    tribunal_id: input.tribunalId,
    public_ref: publicRef,
    case_type: input.caseType,
    procedural_status: 'INTAKE',
    disclosure_label: disclosureLabel,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-case-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const caseId = `tri-case-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `tri-cmd-${(await sha256Hex(`${input.requestId}\ncase`)).slice(0, 32)}`;
  const result = {
    case_id: caseId,
    tribunal_id: input.tribunalId,
    public_ref: publicRef,
    case_type: input.caseType,
    procedural_status: 'INTAKE',
    disclosure_label: disclosureLabel,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    public: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO tribunal_cases(
        id,tribunal_id,public_ref,case_type,procedural_status,disclosure_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?, 'INTAKE',?,'OPEN','CATHOLIC',?)`
    ).bind(caseId, input.tribunalId, publicRef, input.caseType, disclosureLabel, contentHash),
    database.prepare(
      `INSERT INTO tribunal_tracker_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_CASE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function grantTribunalCaseAccess(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Tribunal grants are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Tribunal grant authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  if (typeof input?.role !== 'string' || !ROLES.has(input.role)) invalid('Role is invalid');
  const grantee = subject(input.subject);
  const tribunalCase = await database.prepare(
    `SELECT id,status FROM tribunal_cases WHERE id=?`
  ).bind(input.caseId).first();
  if (!tribunalCase || tribunalCase.status === 'ARCHIVED') throw new HttpError(404, 'Tribunal case not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-grant.v1',
    case_id: tribunalCase.id,
    subject: grantee,
    role: input.role,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-grant-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const grantId = `tri-grn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `tri-cmd-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: grantId,
    case_id: tribunalCase.id,
    subject: grantee,
    role: input.role,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO tribunal_case_grants(id,case_id,subject,role,status,faith_scope,content_hash)
       VALUES(?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(grantId, tribunalCase.id, grantee, input.role, contentHash),
    database.prepare(
      `INSERT INTO tribunal_tracker_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'GRANT_ACCESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitTribunalDocument(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Tribunal documents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  if (typeof input?.documentType !== 'string' || !DOC_TYPES.has(input.documentType)) invalid('Document type is invalid');
  if (typeof input?.contentChecksum !== 'string' || !HEX64.test(input.contentChecksum)) invalid('Content checksum is invalid');
  const uploader = subject(input.uploadedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== uploader) {
    throw new HttpError(403, 'Tribunal document authorization required');
  }
  const tribunalCase = await database.prepare(
    `SELECT id,status FROM tribunal_cases WHERE id=?`
  ).bind(input.caseId).first();
  if (!tribunalCase || tribunalCase.status !== 'OPEN') throw new HttpError(404, 'Tribunal case not found');
  await requireCaseGrant(database, tribunalCase.id, actor, ['PARTY', 'REPRESENTATIVE', 'TRIBUNAL_STAFF']);
  const fileName = textField(input.fileName, 'File name', {min: 1, max: 160});
  const versionLabel = textField(input.versionLabel || 'v1', 'Version label', {min: 1, max: 40});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-document.v1',
    case_id: tribunalCase.id,
    uploaded_by_subject: uploader,
    document_type: input.documentType,
    file_name: fileName,
    content_checksum: input.contentChecksum,
    version_label: versionLabel,
    scan_status: 'QUEUED',
    disclosure_state: 'PRIVATE',
    status: 'RECEIVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-document-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const documentId = `tri-doc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `tri-cmd-${(await sha256Hex(`${input.requestId}\ndocument`)).slice(0, 32)}`;
  const result = {
    document_id: documentId,
    case_id: tribunalCase.id,
    uploaded_by_subject: uploader,
    document_type: input.documentType,
    file_name: fileName,
    content_checksum: input.contentChecksum,
    version_label: versionLabel,
    scan_status: 'QUEUED',
    disclosure_state: 'PRIVATE',
    status: 'RECEIVED',
    receipt_issued: true,
    public: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO tribunal_documents(
        id,case_id,uploaded_by_subject,document_type,file_name,content_checksum,version_label,
        scan_status,disclosure_state,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'QUEUED','PRIVATE','RECEIVED','CATHOLIC',?)`
    ).bind(
      documentId, tribunalCase.id, uploader, input.documentType, fileName,
      input.contentChecksum, versionLabel, contentHash
    ),
    database.prepare(
      `INSERT INTO tribunal_tracker_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_DOCUMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getTribunalCaseStatus(database, caseId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Tribunal cases are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof caseId !== 'string' || !ID_PATTERN.test(caseId)) throw new HttpError(404, 'Tribunal case not found');
  const tribunalCase = await database.prepare(
    `SELECT id AS case_id,tribunal_id,public_ref,case_type,procedural_status,disclosure_label,status,faith_scope
     FROM tribunal_cases WHERE id=?`
  ).bind(caseId).first();
  if (!tribunalCase) throw new HttpError(404, 'Tribunal case not found');
  await requireCaseGrant(database, tribunalCase.case_id, actor);
  const events = await database.prepare(
    `SELECT id AS event_id,procedural_status,disclosure_label,notification_status,created_at
     FROM tribunal_status_events WHERE case_id=? ORDER BY created_at,id`
  ).bind(caseId).all();
  return {
    ...tribunalCase,
    public: false,
    internal_notes_exposed: false,
    events: events?.results || []
  };
}

export async function recordTribunalStatus(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Tribunal status events are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Tribunal status authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.caseId !== 'string' || !ID_PATTERN.test(input.caseId)) invalid('Case is invalid');
  if (typeof input?.proceduralStatus !== 'string' || !PROCEDURAL.has(input.proceduralStatus)) {
    invalid('Procedural status is invalid');
  }
  const tribunalCase = await database.prepare(
    `SELECT id,status FROM tribunal_cases WHERE id=?`
  ).bind(input.caseId).first();
  if (!tribunalCase || tribunalCase.status === 'ARCHIVED') throw new HttpError(404, 'Tribunal case not found');
  const disclosureLabel = textField(input.disclosureLabel, 'Disclosure label', {min: 1, max: 120});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-status.v1',
    case_id: tribunalCase.id,
    procedural_status: input.proceduralStatus,
    disclosure_label: disclosureLabel,
    notification_status: 'QUEUED',
    created_by_subject: actor.subject,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.tribunal-status-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const eventId = `tri-evt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `tri-cmd-${(await sha256Hex(`${input.requestId}\nstatus`)).slice(0, 32)}`;
  const caseStatus = ['CLOSED', 'WITHDRAWN', 'DECIDED'].includes(input.proceduralStatus) ? 'CLOSED' : 'OPEN';
  const result = {
    event_id: eventId,
    case_id: tribunalCase.id,
    procedural_status: input.proceduralStatus,
    disclosure_label: disclosureLabel,
    notification_status: 'QUEUED',
    case_status: caseStatus,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO tribunal_status_events(
        id,case_id,procedural_status,disclosure_label,notification_status,created_by_subject,faith_scope,content_hash
      ) VALUES(?,?,?,?,'QUEUED',?,'CATHOLIC',?)`
    ).bind(eventId, tribunalCase.id, input.proceduralStatus, disclosureLabel, actor.subject, contentHash),
    database.prepare(
      `UPDATE tribunal_cases SET procedural_status=?,disclosure_label=?,status=?,content_hash=? WHERE id=?`
    ).bind(input.proceduralStatus, disclosureLabel, caseStatus, contentHash, tribunalCase.id),
    database.prepare(
      `INSERT INTO tribunal_tracker_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_STATUS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
