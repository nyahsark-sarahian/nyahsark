import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM canon_law_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Canon law research retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishCanonSource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Canon sources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Canon source publishing requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const jurisdictionLabel = textField(input.jurisdictionLabel, 'Jurisdiction label', {min: 1, max: 160});
  const versionLabel = textField(input.versionLabel, 'Version label', {min: 1, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-source.v1',
    public_slug: input.publicSlug,
    title,
    jurisdiction_label: jurisdictionLabel,
    version_label: versionLabel,
    status: 'VERIFIED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-source-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const sourceId = `can-src-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `can-cmd-${(await sha256Hex(`${input.requestId}\nsource`)).slice(0, 32)}`;
  const result = {
    source_id: sourceId,
    public_slug: input.publicSlug,
    title,
    jurisdiction_label: jurisdictionLabel,
    version_label: versionLabel,
    status: 'VERIFIED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO canon_sources(
        id,public_slug,title,jurisdiction_label,version_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'VERIFIED','CATHOLIC',?)`
    ).bind(sourceId, input.publicSlug, title, jurisdictionLabel, versionLabel, contentHash),
    database.prepare(
      `INSERT INTO canon_law_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_SOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function addCanonProvision(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Canon provisions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Canon provision authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.sourceId !== 'string' || !ID_PATTERN.test(input.sourceId)) invalid('Source is invalid');
  const source = await database.prepare(
    `SELECT id,status FROM canon_sources WHERE id=?`
  ).bind(input.sourceId).first();
  if (!source || source.status !== 'VERIFIED') throw new HttpError(404, 'Verified canon source not found');
  const citationLabel = textField(input.citationLabel, 'Citation label', {min: 1, max: 160});
  const topicLabel = textField(input.topicLabel, 'Topic label', {min: 1, max: 160});
  const snippetSummary = textField(input.snippetSummary, 'Snippet summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-provision.v1',
    source_id: source.id,
    citation_label: citationLabel,
    topic_label: topicLabel,
    snippet_summary: snippetSummary,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-provision-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const provisionId = `can-prv-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `can-cmd-${(await sha256Hex(`${input.requestId}\nprovision`)).slice(0, 32)}`;
  const result = {
    provision_id: provisionId,
    source_id: source.id,
    citation_label: citationLabel,
    topic_label: topicLabel,
    snippet_summary: snippetSummary,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO canon_provisions(
        id,source_id,citation_label,topic_label,snippet_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(provisionId, source.id, citationLabel, topicLabel, snippetSummary, contentHash),
    database.prepare(
      `INSERT INTO canon_law_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_PROVISION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function searchCanonLaw(database, input = {}, actor = null) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Canon law search is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Canon corpus search requires authorized grant');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const queryText = textField(input.q || input.queryText, 'Query', {min: 1, max: 200});
  const jurisdictionLabel = input.jurisdictionLabel
    ? textField(input.jurisdictionLabel, 'Jurisdiction label', {min: 1, max: 160})
    : null;
  const asOfLabel = input.asOfLabel
    ? textField(input.asOfLabel, 'As-of label', {min: 1, max: 40})
    : null;
  const rows = await database.prepare(
    `SELECT p.id,p.citation_label,p.topic_label,p.snippet_summary,s.title AS source_title,s.version_label,s.jurisdiction_label,s.status AS source_status
     FROM canon_provisions p
     JOIN canon_sources s ON s.id=p.source_id
     WHERE p.status='ACTIVE' AND s.status='VERIFIED'
       AND (? IS NULL OR s.jurisdiction_label=?)
       AND (
         p.citation_label LIKE '%' || ? || '%'
         OR p.topic_label LIKE '%' || ? || '%'
         OR p.snippet_summary LIKE '%' || ? || '%'
         OR s.title LIKE '%' || ? || '%'
       )
     ORDER BY p.citation_label ASC
     LIMIT 50`
  ).bind(jurisdictionLabel, jurisdictionLabel, queryText, queryText, queryText, queryText).all();
  const items = (rows.results || []).map((row) => ({
    provision_id: row.id,
    citation_label: row.citation_label,
    topic_label: row.topic_label,
    snippet_summary: row.snippet_summary,
    source_title: row.source_title,
    version_label: row.version_label,
    jurisdiction_label: row.jurisdiction_label,
    source_status: row.source_status
  }));
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-search.v1',
    query_text: queryText,
    jurisdiction_label: jurisdictionLabel,
    as_of_label: asOfLabel,
    result_count: items.length,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-search-run.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const runId = `can-run-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `can-cmd-${(await sha256Hex(`${input.requestId}\nsearch`)).slice(0, 32)}`;
  const result = {
    search_run_id: runId,
    query_text: queryText,
    jurisdiction_label: jurisdictionLabel,
    as_of_label: asOfLabel,
    result_count: items.length,
    items,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO canon_search_runs(
        id,query_text,jurisdiction_label,as_of_label,result_count,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(runId, queryText, jurisdictionLabel, asOfLabel, items.length, contentHash),
    database.prepare(
      `INSERT INTO canon_law_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SEARCH_CORPUS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishCanonJurisprudence(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Canon jurisprudence is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Jurisprudence publishing requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['LICENSED', 'PRIVATE'].includes(input.accessClass)) invalid('Access class is invalid');
  const tribunalLabel = textField(input.tribunalLabel, 'Tribunal label', {min: 1, max: 160});
  const decisionDateLabel = textField(input.decisionDateLabel, 'Decision date label', {min: 1, max: 40});
  const proceduralPosture = textField(input.proceduralPosture, 'Procedural posture', {min: 1, max: 160});
  const stableLocator = textField(input.stableLocator, 'Stable locator', {min: 1, max: 200});
  const treatmentSummary = textField(input.treatmentSummary, 'Treatment summary', {min: 1, max: 800});
  const status = input.accessClass === 'PRIVATE' ? 'COMPARTMENTED' : 'PUBLISHED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-jurisprudence.v1',
    public_slug: input.publicSlug,
    tribunal_label: tribunalLabel,
    decision_date_label: decisionDateLabel,
    procedural_posture: proceduralPosture,
    stable_locator: stableLocator,
    treatment_summary: treatmentSummary,
    access_class: input.accessClass,
    status,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-jurisprudence-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const recordId = `can-jur-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `can-cmd-${(await sha256Hex(`${input.requestId}\njurisprudence`)).slice(0, 32)}`;
  const result = {
    jurisprudence_id: recordId,
    public_slug: input.publicSlug,
    tribunal_label: tribunalLabel,
    decision_date_label: decisionDateLabel,
    procedural_posture: proceduralPosture,
    stable_locator: stableLocator,
    treatment_summary: treatmentSummary,
    access_class: input.accessClass,
    status,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO canon_jurisprudence_records(
        id,public_slug,tribunal_label,decision_date_label,procedural_posture,stable_locator,treatment_summary,access_class,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(
      recordId, input.publicSlug, tribunalLabel, decisionDateLabel, proceduralPosture, stableLocator, treatmentSummary, input.accessClass, status, contentHash
    ),
    database.prepare(
      `INSERT INTO canon_law_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_JURISPRUDENCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listCanonJurisprudence(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Canon jurisprudence is temporarily unavailable');
  const includePrivate = input.includePrivate === true;
  const rows = await database.prepare(
    `SELECT id,public_slug,tribunal_label,decision_date_label,procedural_posture,stable_locator,treatment_summary,access_class,status
     FROM canon_jurisprudence_records
     WHERE status='PUBLISHED'
        OR (?=1 AND status='COMPARTMENTED' AND access_class='PRIVATE')
     ORDER BY decision_date_label DESC
     LIMIT 50`
  ).bind(includePrivate ? 1 : 0).all();
  return {
    items: (rows.results || []).map((row) => ({
      jurisprudence_id: row.id,
      public_slug: row.public_slug,
      tribunal_label: row.tribunal_label,
      decision_date_label: row.decision_date_label,
      procedural_posture: row.procedural_posture,
      stable_locator: row.stable_locator,
      treatment_summary: row.treatment_summary,
      access_class: row.access_class,
      status: row.status
    }))
  };
}

export async function openCanonResearchMatter(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Canon research matters are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Canon research matters require owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const documentVersionLabel = textField(input.documentVersionLabel, 'Document version label', {min: 1, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-matter.v1',
    public_slug: input.publicSlug,
    title,
    document_version_label: documentVersionLabel,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-matter-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const matterId = `can-mat-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `can-cmd-${(await sha256Hex(`${input.requestId}\nmatter`)).slice(0, 32)}`;
  const result = {
    matter_id: matterId,
    public_slug: input.publicSlug,
    title,
    document_version_label: documentVersionLabel,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO canon_research_matters(
        id,public_slug,title,document_version_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(matterId, input.publicSlug, title, documentVersionLabel, contentHash),
    database.prepare(
      `INSERT INTO canon_law_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_MATTER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createCanonIssueFlag(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Canon issue flags are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Issue flags require assigned canonist authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.matterId !== 'string' || !ID_PATTERN.test(input.matterId)) invalid('Matter is invalid');
  if (input.isFinding === true) invalid('Issue flags are never findings');
  const matter = await database.prepare(
    `SELECT id,status FROM canon_research_matters WHERE id=?`
  ).bind(input.matterId).first();
  if (!matter || !['OPEN', 'IN_REVIEW'].includes(matter.status)) throw new HttpError(404, 'Canon research matter not found');
  const issueSummary = textField(input.issueSummary, 'Issue summary', {min: 1, max: 800});
  const evidenceSummary = textField(input.evidenceSummary, 'Evidence summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-issue-flag.v1',
    matter_id: matter.id,
    issue_summary: issueSummary,
    evidence_summary: evidenceSummary,
    status: 'OPEN',
    is_finding: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-issue-flag-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const flagId = `can-flg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `can-cmd-${(await sha256Hex(`${input.requestId}\nflag`)).slice(0, 32)}`;
  const result = {
    flag_id: flagId,
    matter_id: matter.id,
    issue_summary: issueSummary,
    evidence_summary: evidenceSummary,
    status: 'OPEN',
    is_finding: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO canon_issue_flags(
        id,matter_id,issue_summary,evidence_summary,status,is_finding,faith_scope,content_hash
      ) VALUES(?,?,?,?,'OPEN',0,'CATHOLIC',?)`
    ).bind(flagId, matter.id, issueSummary, evidenceSummary, contentHash),
    database.prepare(
      `INSERT INTO canon_law_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_ISSUE_FLAG',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function disposeCanonIssueFlag(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Canon issue disposition is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Issue disposition requires qualified human review');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.flagId !== 'string' || !ID_PATTERN.test(input.flagId)) invalid('Flag is invalid');
  if (!['ACCEPTED', 'EDITED', 'DISMISSED', 'ESCALATED'].includes(input.status)) invalid('Disposition status is invalid');
  if (input.isFinding === true) invalid('Issue flags are never findings');
  const flag = await database.prepare(
    `SELECT id,status FROM canon_issue_flags WHERE id=?`
  ).bind(input.flagId).first();
  if (!flag || flag.status !== 'OPEN') throw new HttpError(404, 'Canon issue flag not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-issue-disposition.v1',
    flag_id: flag.id,
    status: input.status,
    is_finding: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.canon-issue-disposition-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `can-cmd-${(await sha256Hex(`${input.requestId}\ndispose`)).slice(0, 32)}`;
  const result = {
    flag_id: flag.id,
    status: input.status,
    is_finding: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE canon_issue_flags SET status=? WHERE id=?`
    ).bind(input.status, flag.id),
    database.prepare(
      `INSERT INTO canon_law_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'DISPOSE_ISSUE_FLAG',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
