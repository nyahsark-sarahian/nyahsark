import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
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
    'SELECT request_hash,result_json FROM curial_drafting_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Curial drafting retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function openCurialMatter(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Curial matters are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Curial matter authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const jurisdictionLabel = textField(input.jurisdictionLabel, 'Jurisdiction label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-matter.v1',
    public_slug: input.publicSlug,
    title,
    jurisdiction_label: jurisdictionLabel,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-matter-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const matterId = `cdw-mat-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cdw-cmd-${(await sha256Hex(`${input.requestId}\nmatter`)).slice(0, 32)}`;
  const result = {
    matter_id: matterId,
    public_slug: input.publicSlug,
    title,
    jurisdiction_label: jurisdictionLabel,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO curial_matters(
        id,public_slug,title,jurisdiction_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(matterId, input.publicSlug, title, jurisdictionLabel, contentHash),
    database.prepare(
      `INSERT INTO curial_drafting_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_MATTER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createCurialDraft(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Curial drafts are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Curial draft authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.matterId !== 'string' || !ID_PATTERN.test(input.matterId)) invalid('Matter is invalid');
  if (input.representedAsIssued === true) invalid('Drafts and exports may not be represented as issued');
  const matter = await database.prepare(
    `SELECT id,status FROM curial_matters WHERE id=?`
  ).bind(input.matterId).first();
  if (!matter || !['OPEN', 'IN_REVIEW'].includes(matter.status)) throw new HttpError(404, 'Curial matter not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const bodySummary = textField(input.bodySummary, 'Body summary', {min: 1, max: 800});
  const author = subject(input.authorSubject || actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-draft.v1',
    matter_id: matter.id,
    title,
    body_summary: bodySummary,
    status: 'DRAFT',
    represented_as_issued: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-draft-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const draftId = `cdw-dft-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const revisionId = `cdw-rev-${(await sha256Hex(`${input.requestId}\nrev1`)).slice(0, 32)}`;
  const commandId = `cdw-cmd-${(await sha256Hex(`${input.requestId}\ndraft`)).slice(0, 32)}`;
  const result = {
    draft_id: draftId,
    matter_id: matter.id,
    title,
    revision_id: revisionId,
    revision_number: 1,
    body_summary: bodySummary,
    status: 'DRAFT',
    represented_as_issued: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO curial_document_drafts(
        id,matter_id,title,status,represented_as_issued,faith_scope,content_hash
      ) VALUES(?,?,?,'DRAFT',0,'CATHOLIC',?)`
    ).bind(draftId, matter.id, title, contentHash),
    database.prepare(
      `INSERT INTO curial_draft_revisions(
        id,draft_id,revision_number,author_subject,body_summary,status,faith_scope,content_hash
      ) VALUES(?,?,1,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(revisionId, draftId, author, bodySummary, contentHash),
    database.prepare(
      `INSERT INTO curial_drafting_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_DRAFT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addCurialDraftRevision(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Curial draft revisions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Curial revision authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.draftId !== 'string' || !ID_PATTERN.test(input.draftId)) invalid('Draft is invalid');
  if (input.representedAsIssued === true) invalid('Drafts and exports may not be represented as issued');
  const draft = await database.prepare(
    `SELECT id,status FROM curial_document_drafts WHERE id=?`
  ).bind(input.draftId).first();
  if (!draft || !['DRAFT', 'IN_REVIEW'].includes(draft.status)) throw new HttpError(404, 'Curial draft not found');
  const prior = await database.prepare(
    `SELECT MAX(revision_number) AS max_revision FROM curial_draft_revisions WHERE draft_id=?`
  ).bind(draft.id).first();
  const revisionNumber = Number(prior?.max_revision || 0) + 1;
  const author = subject(input.authorSubject || actor.subject);
  const bodySummary = textField(input.bodySummary, 'Body summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-draft-revision.v1',
    draft_id: draft.id,
    revision_number: revisionNumber,
    author_subject: author,
    body_summary: bodySummary,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-draft-revision-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const revisionId = `cdw-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cdw-cmd-${(await sha256Hex(`${input.requestId}\nrevision`)).slice(0, 32)}`;
  const result = {
    revision_id: revisionId,
    draft_id: draft.id,
    revision_number: revisionNumber,
    author_subject: author,
    body_summary: bodySummary,
    status: 'RECORDED',
    represented_as_issued: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO curial_draft_revisions(
        id,draft_id,revision_number,author_subject,body_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(revisionId, draft.id, revisionNumber, author, bodySummary, contentHash),
    database.prepare(
      `INSERT INTO curial_drafting_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_REVISION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishCurialPrecedent(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Curial precedents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Precedent publishing requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['EFFECTIVE', 'SUPERSEDED', 'WITHDRAWN'].includes(input.effectiveStatus)) invalid('Effective status is invalid');
  if (input.bindingDetermination === true) invalid('Precedents are never a binding determination');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const issuerLabel = textField(input.issuerLabel, 'Issuer label', {min: 1, max: 160});
  const jurisdictionLabel = textField(input.jurisdictionLabel, 'Jurisdiction label', {min: 1, max: 160});
  const snippetSummary = textField(input.snippetSummary, 'Snippet summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-precedent.v1',
    public_slug: input.publicSlug,
    title,
    issuer_label: issuerLabel,
    jurisdiction_label: jurisdictionLabel,
    effective_status: input.effectiveStatus,
    snippet_summary: snippetSummary,
    binding_determination: 0,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-precedent-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const precedentId = `cdw-pre-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cdw-cmd-${(await sha256Hex(`${input.requestId}\nprecedent`)).slice(0, 32)}`;
  const result = {
    precedent_id: precedentId,
    public_slug: input.publicSlug,
    title,
    issuer_label: issuerLabel,
    jurisdiction_label: jurisdictionLabel,
    effective_status: input.effectiveStatus,
    snippet_summary: snippetSummary,
    binding_determination: false,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO curial_precedent_documents(
        id,public_slug,title,issuer_label,jurisdiction_label,effective_status,binding_determination,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,0,'PUBLISHED','CATHOLIC',?)`
    ).bind(precedentId, input.publicSlug, title, issuerLabel, jurisdictionLabel, input.effectiveStatus, contentHash),
    database.prepare(
      `INSERT INTO curial_drafting_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_PRECEDENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchCurialPrecedents(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Curial precedent search is temporarily unavailable');
  const q = typeof input.q === 'string' && input.q.trim() ? textField(input.q, 'Query', {min: 1, max: 80}) : '';
  const rows = await database.prepare(
    `SELECT id,public_slug,title,issuer_label,jurisdiction_label,effective_status
     FROM curial_precedent_documents
     WHERE status='PUBLISHED'
       AND (?='' OR title LIKE '%' || ? || '%' OR issuer_label LIKE '%' || ? || '%')
     ORDER BY title ASC
     LIMIT 50`
  ).bind(q, q, q).all();
  return {
    items: (rows.results || []).map((row) => ({
      precedent_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      issuer_label: row.issuer_label,
      jurisdiction_label: row.jurisdiction_label,
      effective_status: row.effective_status,
      binding_determination: false
    }))
  };
}

export async function createCurialCheckFinding(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Curial check findings are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Check findings require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.draftId !== 'string' || !ID_PATTERN.test(input.draftId)) invalid('Draft is invalid');
  if (!['CITATION', 'TERMINOLOGY'].includes(input.findingType)) invalid('Finding type is invalid');
  const draft = await database.prepare(
    `SELECT id FROM curial_document_drafts WHERE id=?`
  ).bind(input.draftId).first();
  if (!draft) throw new HttpError(404, 'Curial draft not found');
  const findingSummary = textField(input.findingSummary, 'Finding summary', {min: 1, max: 800});
  const evidenceSummary = textField(input.evidenceSummary, 'Evidence summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-check-finding.v1',
    draft_id: draft.id,
    finding_type: input.findingType,
    finding_summary: findingSummary,
    evidence_summary: evidenceSummary,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-check-finding-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const findingId = `cdw-fnd-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cdw-cmd-${(await sha256Hex(`${input.requestId}\nfinding`)).slice(0, 32)}`;
  const result = {
    finding_id: findingId,
    draft_id: draft.id,
    finding_type: input.findingType,
    finding_summary: findingSummary,
    evidence_summary: evidenceSummary,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO curial_check_findings(
        id,draft_id,finding_type,finding_summary,evidence_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(findingId, draft.id, input.findingType, findingSummary, evidenceSummary, contentHash),
    database.prepare(
      `INSERT INTO curial_drafting_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_FINDING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function resolveCurialCheckFinding(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Curial check resolution is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Check resolution requires human reviewer authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.findingId !== 'string' || !ID_PATTERN.test(input.findingId)) invalid('Finding is invalid');
  if (!['ACCEPTED', 'EDITED', 'DISMISSED'].includes(input.status)) invalid('Resolution status is invalid');
  const finding = await database.prepare(
    `SELECT id,status FROM curial_check_findings WHERE id=?`
  ).bind(input.findingId).first();
  if (!finding || finding.status !== 'OPEN') throw new HttpError(404, 'Curial check finding not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-check-finding-resolve.v1',
    finding_id: finding.id,
    status: input.status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.curial-check-finding-resolve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `cdw-cmd-${(await sha256Hex(`${input.requestId}\nresolve`)).slice(0, 32)}`;
  const result = {
    finding_id: finding.id,
    status: input.status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE curial_check_findings SET status=? WHERE id=?`
    ).bind(input.status, finding.id),
    database.prepare(
      `INSERT INTO curial_drafting_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RESOLVE_FINDING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
