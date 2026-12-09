import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const AUTHORITY_LEVELS = new Set(['MAGISTERIUM', 'COUNCIL', 'PAPAL', 'DICASTERY', 'CATECHISM', 'OTHER']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const PERSONALIZED = /\b(diagnose|prescribe|my doctor|lawsuit|should i leave my spouse)\b/i;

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
    'SELECT request_hash,result_json FROM ethics_research_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Ethics research retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createEthicsProject(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Ethics projects are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Ethics project authorization required');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const questionSummary = textField(input.questionSummary, 'Question summary', {min: 1, max: 800});
  if (PERSONALIZED.test(questionSummary)) {
    invalid('Personalized clinical, legal, or individual judgment requests require a human pastoral path');
  }
  const boundaryNote = textField(
    input.boundaryNote || 'General research only. Not personalized pastoral, medical, or legal advice.',
    'Boundary note',
    {min: 1, max: 400}
  );
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ethics-project.v1',
    owner_subject: ownerSubject,
    title,
    question_summary: questionSummary,
    boundary_note: boundaryNote,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ethics-project-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const projectId = `eth-prj-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eth-cmd-${(await sha256Hex(`${input.requestId}\nproject`)).slice(0, 32)}`;
  const result = {
    project_id: projectId,
    owner_subject: ownerSubject,
    title,
    question_summary: questionSummary,
    boundary_note: boundaryNote,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    personalized_advice: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ethics_projects(
        id,owner_subject,title,question_summary,boundary_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(projectId, ownerSubject, title, questionSummary, boundaryNote, contentHash),
    database.prepare(
      `INSERT INTO ethics_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_PROJECT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishMagisterialDocument(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Magisterial documents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Magisterial document authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.authorityLevel !== 'string' || !AUTHORITY_LEVELS.has(input.authorityLevel)) invalid('Authority level is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const editionLabel = textField(input.editionLabel, 'Edition label', {min: 1, max: 160});
  const locator = textField(input.locator, 'Locator', {min: 1, max: 200});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.magisterial-document.v1',
    public_slug: input.publicSlug,
    title,
    authority_level: input.authorityLevel,
    edition_label: editionLabel,
    locator,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.magisterial-document-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const documentId = `eth-doc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eth-cmd-${(await sha256Hex(`${input.requestId}\ndocument`)).slice(0, 32)}`;
  const result = {
    document_id: documentId,
    public_slug: input.publicSlug,
    title,
    authority_level: input.authorityLevel,
    edition_label: editionLabel,
    locator,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO magisterial_documents(
        id,public_slug,title,authority_level,edition_label,locator,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(documentId, input.publicSlug, title, input.authorityLevel, editionLabel, locator, contentHash),
    database.prepare(
      `INSERT INTO ethics_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_DOCUMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listMagisterialDocuments(database, query) {
  if (!database?.prepare) throw new HttpError(503, 'Magisterial documents are temporarily unavailable');
  const q = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const rows = await database.prepare(
    `SELECT id AS document_id,public_slug,title,authority_level,edition_label,locator,status,faith_scope
     FROM magisterial_documents WHERE status='PUBLISHED' ORDER BY authority_level,title,id`
  ).all();
  const items = (rows?.results || []).filter((row) => {
    if (!q) return true;
    return `${row.title} ${row.edition_label} ${row.locator}`.toLowerCase().includes(q);
  });
  return {items, faith_scope: 'CATHOLIC'};
}

export async function compareEthicsTeachings(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Ethics comparisons are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  if (!Array.isArray(input?.documentIds) || input.documentIds.length < 2 || input.documentIds.length > 5) {
    invalid('Compare requires two to five documents');
  }
  const creator = subject(input.createdBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== creator) {
    throw new HttpError(403, 'Ethics comparison authorization required');
  }
  const project = await database.prepare(
    `SELECT id,owner_subject,status FROM ethics_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status === 'WITHDRAWN') throw new HttpError(404, 'Ethics project not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== project.owner_subject) {
    throw new HttpError(403, 'Ethics project authorization required');
  }
  const uniqueIds = [...new Set(input.documentIds)].sort();
  if (uniqueIds.length !== input.documentIds.length) invalid('Document ids must be unique');
  const documents = [];
  for (const documentId of uniqueIds) {
    if (typeof documentId !== 'string' || !ID_PATTERN.test(documentId)) invalid('Document is invalid');
    const document = await database.prepare(
      `SELECT id AS document_id,title,authority_level,edition_label,locator,status
       FROM magisterial_documents WHERE id=?`
    ).bind(documentId).first();
    if (!document || document.status !== 'PUBLISHED') throw new HttpError(404, 'Magisterial document not found');
    documents.push(document);
  }
  const comparisonSummary = textField(input.comparisonSummary, 'Comparison summary', {min: 1, max: 800});
  const unresolvedConflict = input.unresolvedConflict === true;
  const status = unresolvedConflict ? 'BLOCKED' : 'RECORDED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ethics-comparison.v1',
    project_id: project.id,
    created_by_subject: creator,
    document_ids: uniqueIds,
    comparison_summary: comparisonSummary,
    unresolved_conflict: unresolvedConflict ? 1 : 0,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ethics-compare-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const comparisonId = `eth-cmp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `eth-cmd-${(await sha256Hex(`${input.requestId}\ncompare`)).slice(0, 32)}`;
  const result = {
    comparison_id: comparisonId,
    project_id: project.id,
    documents,
    comparison_summary: comparisonSummary,
    unresolved_conflict: unresolvedConflict,
    status,
    faith_scope: 'CATHOLIC',
    publication_allowed: !unresolvedConflict,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ethics_comparisons(
        id,project_id,created_by_subject,document_ids_json,comparison_summary,unresolved_conflict,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(
      comparisonId, project.id, creator, JSON.stringify(uniqueIds), comparisonSummary,
      unresolvedConflict ? 1 : 0, status, contentHash
    ),
    database.prepare(
      `INSERT INTO ethics_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'COMPARE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
