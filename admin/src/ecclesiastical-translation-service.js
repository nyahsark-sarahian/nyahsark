import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const LANG = /^[a-z]{2}(?:-[A-Z]{2})?$/;
const HEX64 = /^[0-9a-f]{64}$/;
const ISSUE_TYPES = new Set(['OMISSION', 'ADDITION', 'AMBIGUITY', 'MISTRANSLATION', 'THEOLOGICAL_RISK', 'OTHER']);
const RISK = new Set(['LOW', 'MEDIUM', 'HIGH']);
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
    'SELECT request_hash,result_json FROM translation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Translation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerTranslationSource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Translation sources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Translation source authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (typeof input?.sourceLanguage !== 'string' || !LANG.test(input.sourceLanguage)) invalid('Source language is invalid');
  if (typeof input?.contentChecksum !== 'string' || !HEX64.test(input.contentChecksum)) invalid('Content checksum is invalid');
  if (input.rightsStatus !== 'CLEARED') invalid('Unsupported rights block translation project creation');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-source.v1',
    public_slug: input.publicSlug,
    title,
    source_language: input.sourceLanguage,
    rights_status: 'CLEARED',
    content_checksum: input.contentChecksum,
    status: 'READY',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-source-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const sourceId = `trn-src-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `trn-cmd-${(await sha256Hex(`${input.requestId}\nsource`)).slice(0, 32)}`;
  const result = {
    source_document_id: sourceId,
    public_slug: input.publicSlug,
    title,
    source_language: input.sourceLanguage,
    rights_status: 'CLEARED',
    content_checksum: input.contentChecksum,
    status: 'READY',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO translation_source_documents(
        id,public_slug,title,source_language,rights_status,content_checksum,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'CLEARED',?,'READY','CATHOLIC',?)`
    ).bind(sourceId, input.publicSlug, title, input.sourceLanguage, input.contentChecksum, contentHash),
    database.prepare(
      `INSERT INTO translation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_SOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openTranslationProject(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Translation projects are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.sourceDocumentId !== 'string' || !ID_PATTERN.test(input.sourceDocumentId)) invalid('Source document is invalid');
  if (typeof input?.targetLanguage !== 'string' || !LANG.test(input.targetLanguage)) invalid('Target language is invalid');
  if (!Array.isArray(input?.segments) || input.segments.length < 1 || input.segments.length > 200) {
    invalid('Segments are invalid');
  }
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Translation project authorization required');
  }
  const source = await database.prepare(
    `SELECT id,title,source_language,rights_status,content_checksum,status
     FROM translation_source_documents WHERE id=?`
  ).bind(input.sourceDocumentId).first();
  if (!source || source.status !== 'READY' || source.rights_status !== 'CLEARED') {
    throw new HttpError(404, 'Translation source not found');
  }
  if (input.expectedSourceChecksum && input.expectedSourceChecksum !== source.content_checksum) {
    invalid('Altered source checksum blocks project creation');
  }
  const title = textField(input.title || `Translation of ${source.title}`, 'Title', {min: 1, max: 160});
  const machineDraft = input.machineDraft === true;
  const normalizedSegments = [];
  for (let index = 0; index < input.segments.length; index += 1) {
    const segment = input.segments[index];
    const sourceText = textField(segment?.sourceText, `Segment ${index + 1} source`, {min: 1, max: 2000});
    const targetText = typeof segment?.targetText === 'string'
      ? textField(segment.targetText || ' ', `Segment ${index + 1} target`, {min: 0, max: 2000}).replace(/^ $/, '')
      : '';
    const sourceHash = await sha256Hex(sourceText);
    normalizedSegments.push({
      segment_order: index + 1,
      source_text: sourceText,
      source_hash: sourceHash,
      target_text: targetText,
      target_version: 1,
      status: 'DRAFT'
    });
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-project.v1',
    source_document_id: source.id,
    owner_subject: ownerSubject,
    target_language: input.targetLanguage,
    title,
    status: 'OPEN',
    machine_draft: machineDraft ? 1 : 0,
    segments: normalizedSegments.map((segment) => ({
      segment_order: segment.segment_order,
      source_hash: segment.source_hash,
      target_version: segment.target_version
    })),
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-project-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const projectId = `trn-prj-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `trn-cmd-${(await sha256Hex(`${input.requestId}\nproject`)).slice(0, 32)}`;
  const statements = [
    database.prepare(
      `INSERT INTO translation_projects(
        id,source_document_id,owner_subject,target_language,title,status,machine_draft,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OPEN',?,'CATHOLIC',?)`
    ).bind(projectId, source.id, ownerSubject, input.targetLanguage, title, machineDraft ? 1 : 0, contentHash)
  ];
  const segmentResults = [];
  for (const segment of normalizedSegments) {
    const segmentId = `trn-seg-${(await sha256Hex(`${input.requestId}\n${segment.segment_order}`)).slice(0, 32)}`;
    const segmentHash = await sha256Hex(JSON.stringify({
      format: 'nyahsark.translation-segment.v1',
      project_id: projectId,
      ...segment
    }));
    statements.push(database.prepare(
      `INSERT INTO translation_segments(
        id,project_id,segment_order,source_text,source_hash,target_text,target_version,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'DRAFT','CATHOLIC',?)`
    ).bind(
      segmentId, projectId, segment.segment_order, segment.source_text, segment.source_hash,
      segment.target_text, segment.target_version, segmentHash
    ));
    segmentResults.push({segment_id: segmentId, ...segment});
  }
  const result = {
    project_id: projectId,
    source_document_id: source.id,
    owner_subject: ownerSubject,
    target_language: input.targetLanguage,
    title,
    status: 'OPEN',
    machine_draft: machineDraft,
    machine_approved: false,
    segments: segmentResults,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  statements.push(database.prepare(
    `INSERT INTO translation_commands(id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,'OPEN_PROJECT',?)`
  ).bind(commandId, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function listOwnerTranslationSegments(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Translation segments are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT s.id,s.source_text,s.target_text,s.status
     FROM translation_segments s
     JOIN translation_projects p ON p.id=s.project_id
     WHERE p.owner_subject=?
     ORDER BY s.created_at DESC,s.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      segment_id: row.id,
      source_text: row.source_text,
      target_text: row.target_text,
      status: row.status
    }))
  };
}

export async function listOwnerTranslationProjects(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Translation projects are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,owner_subject,title,status,machine_draft
     FROM translation_projects
     WHERE owner_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      project_id: row.id,
      owner_subject: row.owner_subject,
      title: row.title,
      status: row.status,
      machine_draft: Number(row.machine_draft) === 1
    }))
  };
}

export async function compareTranslationTerminology(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Terminology comparison is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const sourceTerm = textField(input.sourceTerm, 'Source term', {min: 1, max: 120});
  const targetTerm = textField(input.targetTerm, 'Target term', {min: 1, max: 120});
  const termbaseVersion = textField(input.termbaseVersion, 'Termbase version', {min: 1, max: 40});
  const contextNote = textField(input.contextNote, 'Context note', {min: 1, max: 400});
  const riskLevel = typeof input.riskLevel === 'string' && RISK.has(input.riskLevel) ? input.riskLevel : 'MEDIUM';
  const unresolvedHighRisk = riskLevel === 'HIGH' && input.resolved !== true;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-term.v1',
    termbase_version: termbaseVersion,
    source_term: sourceTerm,
    target_term: targetTerm,
    context_note: contextNote,
    risk_level: riskLevel,
    status: unresolvedHighRisk ? 'DRAFT' : 'APPROVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-term-compare.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (unresolvedHighRisk) {
    throw new HttpError(409, 'Unresolved high-risk terminology conflict blocks approval');
  }
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Terminology approval requires owner authorization');
  const entryId = `trn-trm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `trn-cmd-${(await sha256Hex(`${input.requestId}\nterm`)).slice(0, 32)}`;
  const result = {
    terminology_entry_id: entryId,
    termbase_version: termbaseVersion,
    source_term: sourceTerm,
    target_term: targetTerm,
    context_note: contextNote,
    risk_level: riskLevel,
    status: 'APPROVED',
    approval_blocked: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO translation_terminology_entries(
        id,termbase_version,source_term,target_term,context_note,risk_level,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'APPROVED','CATHOLIC',?)`
    ).bind(entryId, termbaseVersion, sourceTerm, targetTerm, contextNote, riskLevel, contentHash),
    database.prepare(
      `INSERT INTO translation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'COMPARE_TERM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function flagTranslationIssue(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Translation issues are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  if (typeof input?.segmentId !== 'string' || !ID_PATTERN.test(input.segmentId)) invalid('Segment is invalid');
  if (typeof input?.issueType !== 'string' || !ISSUE_TYPES.has(input.issueType)) invalid('Issue type is invalid');
  if (typeof input?.riskLevel !== 'string' || !RISK.has(input.riskLevel)) invalid('Risk level is invalid');
  const project = await database.prepare(
    `SELECT id,owner_subject,status,machine_draft FROM translation_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status === 'WITHDRAWN') throw new HttpError(404, 'Translation project not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== project.owner_subject) {
    throw new HttpError(403, 'Translation issue authorization required');
  }
  const segment = await database.prepare(
    `SELECT id,project_id,target_version,status FROM translation_segments WHERE id=?`
  ).bind(input.segmentId).first();
  if (!segment || segment.project_id !== project.id) throw new HttpError(404, 'Translation segment not found');
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-issue.v1',
    project_id: project.id,
    segment_id: segment.id,
    issue_type: input.issueType,
    summary,
    risk_level: input.riskLevel,
    status: 'OPEN',
    target_version: segment.target_version,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-issue-flag.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const issueId = `trn-iss-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `trn-cmd-${(await sha256Hex(`${input.requestId}\nissue`)).slice(0, 32)}`;
  const projectStatus = input.riskLevel === 'HIGH' || project.machine_draft === 1 ? 'BLOCKED' : 'IN_REVIEW';
  const result = {
    issue_id: issueId,
    project_id: project.id,
    segment_id: segment.id,
    issue_type: input.issueType,
    summary,
    risk_level: input.riskLevel,
    status: 'OPEN',
    project_status: projectStatus,
    machine_approved: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO translation_issues(
        id,project_id,segment_id,issue_type,summary,risk_level,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(issueId, project.id, segment.id, input.issueType, summary, input.riskLevel, contentHash),
    database.prepare(
      `UPDATE translation_segments SET status='FLAGGED' WHERE id=?`
    ).bind(segment.id),
    database.prepare(
      `UPDATE translation_projects SET status=? WHERE id=?`
    ).bind(projectStatus, project.id),
    database.prepare(
      `INSERT INTO translation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'FLAG_ISSUE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function resolveTranslationIssue(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Translation issue resolution is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Translation issue resolution requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.issueId !== 'string' || !ID_PATTERN.test(input.issueId)) invalid('Issue is invalid');
  const issue = await database.prepare(
    `SELECT id,project_id,segment_id,status,risk_level FROM translation_issues WHERE id=?`
  ).bind(input.issueId).first();
  if (!issue || issue.status !== 'OPEN') throw new HttpError(404, 'Translation issue not found');
  const project = await database.prepare(
    `SELECT id,machine_draft,status FROM translation_projects WHERE id=?`
  ).bind(issue.project_id).first();
  if (!project) throw new HttpError(404, 'Translation project not found');
  if (project.machine_draft === 1 && input.approveProject === true) {
    throw new HttpError(409, 'Machine draft cannot be approved');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-issue-resolve.v1',
    issue_id: issue.id,
    project_id: project.id,
    status: 'RESOLVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.translation-issue-resolve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const openHigh = await database.prepare(
    `SELECT COUNT(*) AS count FROM translation_issues
     WHERE project_id=? AND status='OPEN' AND id<>? AND risk_level='HIGH'`
  ).bind(project.id, issue.id).first();
  const projectStatus = Number(openHigh?.count || 0) > 0 ? 'BLOCKED' : (input.approveProject === true ? 'APPROVED' : 'IN_REVIEW');
  const commandId = `trn-cmd-${(await sha256Hex(`${input.requestId}\nresolve`)).slice(0, 32)}`;
  const result = {
    issue_id: issue.id,
    project_id: project.id,
    status: 'RESOLVED',
    project_status: projectStatus,
    machine_approved: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE translation_issues SET status='RESOLVED',content_hash=? WHERE id=?`
    ).bind(contentHash, issue.id),
    database.prepare(
      `UPDATE translation_segments SET status='RESOLVED' WHERE id=?`
    ).bind(issue.segment_id),
    database.prepare(
      `UPDATE translation_projects SET status=? WHERE id=?`
    ).bind(projectStatus, project.id),
    database.prepare(
      `INSERT INTO translation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RESOLVE_ISSUE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
