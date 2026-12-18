import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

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
    'SELECT request_hash,result_json FROM ecclesiastical_archive_verification_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Archive verification retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerEcclesiasticalArchive(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Ecclesiastical archives are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Archive registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const holdingSummary = textField(input.holdingSummary, 'Holding summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecclesiastical-archive.v1',
    public_slug: input.publicSlug,
    title,
    holding_summary: holdingSummary,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecclesiastical-archive-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const archiveId = `eav-arc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eav-cmd-${(await sha256Hex(`${input.requestId}\narchive`)).slice(0, 32)}`;
  const result = {
    archive_id: archiveId,
    public_slug: input.publicSlug,
    title,
    holding_summary: holdingSummary,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ecclesiastical_archives(
        id,public_slug,title,holding_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(archiveId, input.publicSlug, title, holdingSummary, contentHash),
    database.prepare(
      `INSERT INTO ecclesiastical_archive_verification_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_ARCHIVE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishArchiveDocument(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive documents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Archive document authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.archiveId !== 'string' || !ID_PATTERN.test(input.archiveId)) invalid('Archive is invalid');
  if (typeof input?.publicReference !== 'string' || !SLUG_PATTERN.test(input.publicReference)) invalid('Public reference is invalid');
  if (!['PUBLIC', 'AUTHORIZED', 'RESTRICTED'].includes(input.accessClass)) invalid('Access class is invalid');
  if (typeof input?.sourceImageHash !== 'string' || !HEX64.test(input.sourceImageHash)) invalid('Source image hash is invalid');
  const archive = await database.prepare(
    `SELECT id,status FROM ecclesiastical_archives WHERE id=?`
  ).bind(input.archiveId).first();
  if (!archive || archive.status !== 'ACTIVE') throw new HttpError(404, 'Ecclesiastical archive not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const provenanceSummary = textField(input.provenanceSummary, 'Provenance summary', {min: 1, max: 800});
  const status = input.accessClass === 'PUBLIC' ? 'VERIFIED_PUBLIC' : 'RESTRICTED';
  if (input.accessClass === 'PUBLIC' && input.verified !== true) {
    invalid('Public archive documents require verification before publication');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-document.v1',
    archive_id: archive.id,
    public_reference: input.publicReference,
    title,
    provenance_summary: provenanceSummary,
    access_class: input.accessClass,
    status,
    version: 1,
    source_image_hash: input.sourceImageHash,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-document-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const documentId = `eav-doc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eav-cmd-${(await sha256Hex(`${input.requestId}\ndocument`)).slice(0, 32)}`;
  const result = {
    document_id: documentId,
    archive_id: archive.id,
    public_reference: input.publicReference,
    title,
    provenance_summary: provenanceSummary,
    access_class: input.accessClass,
    status,
    version: 1,
    source_image_hash: input.sourceImageHash,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_documents(
        id,archive_id,public_reference,title,provenance_summary,access_class,status,version,source_image_hash,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,1,?,'CATHOLIC',?)`
    ).bind(
      documentId, archive.id, input.publicReference, title, provenanceSummary,
      input.accessClass, status, input.sourceImageHash, contentHash
    ),
    database.prepare(
      `INSERT INTO ecclesiastical_archive_verification_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_DOCUMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchArchiveDocuments(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Archive search is temporarily unavailable');
  if (typeof input?.archiveId !== 'string' || !ID_PATTERN.test(input.archiveId)) invalid('Archive is invalid');
  const archive = await database.prepare(
    `SELECT id,status FROM ecclesiastical_archives WHERE id=?`
  ).bind(input.archiveId).first();
  if (!archive || archive.status !== 'ACTIVE') throw new HttpError(404, 'Ecclesiastical archive not found');
  const q = typeof input.q === 'string' && input.q.trim() ? textField(input.q, 'Query', {min: 1, max: 80}) : '';
  const authorized = input.authorized === true;
  const rows = await database.prepare(
    `SELECT id,public_reference,title,provenance_summary,access_class,status,version
     FROM archive_documents
     WHERE archive_id=?
       AND (
         (access_class='PUBLIC' AND status='VERIFIED_PUBLIC')
         OR (?=1 AND access_class IN ('AUTHORIZED','RESTRICTED'))
       )
       AND (?='' OR title LIKE '%' || ? || '%' OR public_reference LIKE '%' || ? || '%')
     ORDER BY title ASC
     LIMIT 50`
  ).bind(archive.id, authorized ? 1 : 0, q, q, q).all();
  return {
    archive_id: archive.id,
    items: (rows.results || []).map((row) => ({
      document_id: row.id,
      public_reference: row.public_reference,
      title: row.title,
      provenance_summary: row.access_class === 'PUBLIC' || authorized ? row.provenance_summary : null,
      access_class: row.access_class,
      status: row.status,
      version: row.version
    }))
  };
}

export async function createTranscriptionSegment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Transcription segments are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Transcription authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  if (!['OCR', 'HUMAN', 'OCR_THEN_HUMAN'].includes(input.methodLabel)) invalid('Method label is invalid');
  const document = await database.prepare(
    `SELECT id,source_image_hash,status FROM archive_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document) throw new HttpError(404, 'Archive document not found');
  if (typeof input?.sourceImageHash !== 'string' || input.sourceImageHash !== document.source_image_hash) {
    invalid('Transcription must reference the immutable source image hash');
  }
  const regionLabel = textField(input.regionLabel, 'Region label', {min: 1, max: 80});
  const textSummary = textField(input.textSummary, 'Text summary', {min: 1, max: 800});
  const uncertaintyNote = textField(input.uncertaintyNote, 'Uncertainty note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.transcription-segment.v1',
    document_id: document.id,
    region_label: regionLabel,
    method_label: input.methodLabel,
    text_summary: textSummary,
    uncertainty_note: uncertaintyNote,
    source_image_hash: document.source_image_hash,
    status: 'DRAFT',
    version: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.transcription-segment-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const segmentId = `eav-seg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eav-cmd-${(await sha256Hex(`${input.requestId}\nsegment`)).slice(0, 32)}`;
  const result = {
    segment_id: segmentId,
    document_id: document.id,
    region_label: regionLabel,
    method_label: input.methodLabel,
    text_summary: textSummary,
    uncertainty_note: uncertaintyNote,
    source_image_hash: document.source_image_hash,
    status: 'DRAFT',
    version: 1,
    publishable: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO transcription_segments(
        id,document_id,region_label,method_label,text_summary,uncertainty_note,source_image_hash,status,version,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'DRAFT',1,'CATHOLIC',?)`
    ).bind(
      segmentId, document.id, regionLabel, input.methodLabel, textSummary,
      uncertaintyNote, document.source_image_hash, contentHash
    ),
    database.prepare(
      `INSERT INTO ecclesiastical_archive_verification_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_SEGMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function verifyTranscriptionSegment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Transcription verification is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Human verification requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.segmentId !== 'string' || !ID_PATTERN.test(input.segmentId)) invalid('Segment is invalid');
  if (input.humanVerified !== true) invalid('Only a human-verified transcription version may publish');
  const segment = await database.prepare(
    `SELECT id,status,version FROM transcription_segments WHERE id=?`
  ).bind(input.segmentId).first();
  if (!segment || segment.status !== 'DRAFT') throw new HttpError(404, 'Transcription segment not found');
  const reviewer = subject(input.reviewerSubject || actor.subject);
  const rationale = textField(input.rationale, 'Rationale', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.transcription-segment-verify.v1',
    segment_id: segment.id,
    reviewer_subject: reviewer,
    rationale,
    status: 'HUMAN_VERIFIED',
    version: segment.version + 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.transcription-segment-verify-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `eav-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eav-cmd-${(await sha256Hex(`${input.requestId}\nverify`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    segment_id: segment.id,
    reviewer_subject: reviewer,
    decision: 'VERIFY',
    rationale,
    status: 'HUMAN_VERIFIED',
    version: segment.version + 1,
    publishable: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE transcription_segments SET status='HUMAN_VERIFIED',version=version+1 WHERE id=?`
    ).bind(segment.id),
    database.prepare(
      `INSERT INTO archive_verification_reviews(
        id,subject_type,subject_id,reviewer_subject,decision,rationale,status,faith_scope,content_hash
      ) VALUES(?,'SEGMENT',?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(reviewId, segment.id, reviewer, 'VERIFY', rationale, contentHash),
    database.prepare(
      `INSERT INTO ecclesiastical_archive_verification_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'VERIFY_SEGMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listArchiveVerificationReviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Transcription verification is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,subject_id,reviewer_subject,decision,rationale,status
     FROM archive_verification_reviews
     WHERE reviewer_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      review_id: row.id,
      subject_id: row.subject_id,
      reviewer_subject: row.reviewer_subject,
      decision: row.decision,
      rationale: row.rationale,
      status: row.status
    }))
  };
}

export async function createArchiveInconsistency(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive inconsistencies are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Inconsistency candidacy requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  if (typeof input?.leftAssertionSummary !== 'string' || typeof input?.rightAssertionSummary !== 'string') {
    invalid('Both assertions are required');
  }
  if (input.presentedAsFact === true) invalid('Inconsistency candidates may not be presented as fact before review');
  const document = await database.prepare(
    `SELECT id FROM archive_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document) throw new HttpError(404, 'Archive document not found');
  const leftSummary = textField(input.leftAssertionSummary, 'Left assertion summary', {min: 1, max: 800});
  const rightSummary = textField(input.rightAssertionSummary, 'Right assertion summary', {min: 1, max: 800});
  const uncertaintyNote = textField(input.uncertaintyNote, 'Uncertainty note', {min: 1, max: 400});
  const leftHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-assertion.v1', left: leftSummary, document_id: document.id
  }));
  const rightHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-assertion.v1', right: rightSummary, document_id: document.id
  }));
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-inconsistency.v1',
    document_id: document.id,
    left_assertion_summary: leftSummary,
    right_assertion_summary: rightSummary,
    uncertainty_note: uncertaintyNote,
    presented_as_fact: 0,
    status: 'CANDIDATE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-inconsistency-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const leftId = `eav-ast-${(await sha256Hex(`${input.requestId}\nleft`)).slice(0, 32)}`;
  const rightId = `eav-ast-${(await sha256Hex(`${input.requestId}\nright`)).slice(0, 32)}`;
  const inconsistencyId = `eav-inc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eav-cmd-${(await sha256Hex(`${input.requestId}\ninconsistency`)).slice(0, 32)}`;
  const result = {
    inconsistency_id: inconsistencyId,
    document_id: document.id,
    left_assertion_id: leftId,
    right_assertion_id: rightId,
    uncertainty_note: uncertaintyNote,
    presented_as_fact: false,
    status: 'CANDIDATE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO archive_assertions(
        id,document_id,segment_id,assertion_summary,status,faith_scope,content_hash
      ) VALUES(?,?,NULL,?,'CANDIDATE','CATHOLIC',?)`
    ).bind(leftId, document.id, leftSummary, leftHash),
    database.prepare(
      `INSERT INTO archive_assertions(
        id,document_id,segment_id,assertion_summary,status,faith_scope,content_hash
      ) VALUES(?,?,NULL,?,'CANDIDATE','CATHOLIC',?)`
    ).bind(rightId, document.id, rightSummary, rightHash),
    database.prepare(
      `INSERT INTO archive_inconsistencies(
        id,document_id,left_assertion_id,right_assertion_id,uncertainty_note,presented_as_fact,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,'CANDIDATE','CATHOLIC',?)`
    ).bind(inconsistencyId, document.id, leftId, rightId, uncertaintyNote, contentHash),
    database.prepare(
      `INSERT INTO ecclesiastical_archive_verification_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_INCONSISTENCY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function classifyArchiveInconsistency(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Archive inconsistency review is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Inconsistency classification requires human review authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.inconsistencyId !== 'string' || !ID_PATTERN.test(input.inconsistencyId)) invalid('Inconsistency is invalid');
  if (!['CLASSIFY', 'RESOLVE', 'DISMISS'].includes(input.decision)) invalid('Decision is invalid');
  const inconsistency = await database.prepare(
    `SELECT id,status FROM archive_inconsistencies WHERE id=?`
  ).bind(input.inconsistencyId).first();
  if (!inconsistency || inconsistency.status !== 'CANDIDATE') throw new HttpError(404, 'Archive inconsistency not found');
  const reviewer = subject(input.reviewerSubject || actor.subject);
  const rationale = textField(input.rationale, 'Rationale', {min: 1, max: 800});
  const nextStatus = input.decision === 'DISMISS' ? 'DISMISSED' : input.decision === 'RESOLVE' ? 'RESOLVED' : 'CLASSIFIED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-inconsistency-classify.v1',
    inconsistency_id: inconsistency.id,
    reviewer_subject: reviewer,
    decision: input.decision,
    rationale,
    status: nextStatus,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.archive-inconsistency-classify-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `eav-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eav-cmd-${(await sha256Hex(`${input.requestId}\nclassify`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    inconsistency_id: inconsistency.id,
    reviewer_subject: reviewer,
    decision: input.decision,
    rationale,
    status: nextStatus,
    presented_as_fact: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE archive_inconsistencies SET status=? WHERE id=?`
    ).bind(nextStatus, inconsistency.id),
    database.prepare(
      `INSERT INTO archive_verification_reviews(
        id,subject_type,subject_id,reviewer_subject,decision,rationale,status,faith_scope,content_hash
      ) VALUES(?,'INCONSISTENCY',?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(reviewId, inconsistency.id, reviewer, input.decision, rationale, contentHash),
    database.prepare(
      `INSERT INTO ecclesiastical_archive_verification_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CLASSIFY_INCONSISTENCY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
