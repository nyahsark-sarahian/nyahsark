import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const RANKING = /\b(superior|better than|true church only|merge into one)\b/i;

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
    'SELECT request_hash,result_json FROM ecumenical_research_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Ecumenical research retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function openEcumenicalProject(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Ecumenical projects are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!Array.isArray(input?.traditions) || input.traditions.length < 2 || input.traditions.length > 8) {
    invalid('At least two traditions are required');
  }
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Ecumenical project authorization required');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const topicSummary = textField(input.topicSummary, 'Topic summary', {min: 1, max: 800});
  if (RANKING.test(topicSummary)) invalid('Unsupported ranking or merging of traditions is not allowed');
  const traditions = [];
  for (const tradition of input.traditions) {
    traditions.push(textField(tradition, 'Tradition', {min: 1, max: 80}));
  }
  if (new Set(traditions.map((item) => item.toLowerCase())).size !== traditions.length) {
    invalid('Traditions must be unique');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecumenical-project.v1',
    owner_subject: ownerSubject,
    title,
    topic_summary: topicSummary,
    traditions,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecumenical-project-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const projectId = `ecu-prj-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ecu-cmd-${(await sha256Hex(`${input.requestId}\nproject`)).slice(0, 32)}`;
  const result = {
    project_id: projectId,
    owner_subject: ownerSubject,
    title,
    topic_summary: topicSummary,
    traditions,
    status: 'OPEN',
    ranking_or_merge: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ecumenical_projects(
        id,owner_subject,title,topic_summary,traditions_json,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(projectId, ownerSubject, title, topicSummary, JSON.stringify(traditions), contentHash),
    database.prepare(
      `INSERT INTO ecumenical_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_PROJECT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishEcumenicalSource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Ecumenical sources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Ecumenical source authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.verified !== true) invalid('Unverified sources cannot enter the approved registry');
  const traditionLabel = textField(input.traditionLabel, 'Tradition label', {min: 1, max: 80});
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const issuerLabel = textField(input.issuerLabel, 'Issuer label', {min: 1, max: 160});
  const editionLabel = textField(input.editionLabel, 'Edition label', {min: 1, max: 160});
  const locator = textField(input.locator, 'Locator', {min: 1, max: 200});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecumenical-source.v1',
    public_slug: input.publicSlug,
    tradition_label: traditionLabel,
    title,
    issuer_label: issuerLabel,
    edition_label: editionLabel,
    locator,
    verified: 1,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecumenical-source-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const sourceId = `ecu-src-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ecu-cmd-${(await sha256Hex(`${input.requestId}\nsource`)).slice(0, 32)}`;
  const result = {
    source_id: sourceId,
    public_slug: input.publicSlug,
    tradition_label: traditionLabel,
    title,
    issuer_label: issuerLabel,
    edition_label: editionLabel,
    locator,
    verified: true,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ecumenical_sources(
        id,public_slug,tradition_label,title,issuer_label,edition_label,locator,verified,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,1,'PUBLISHED','CATHOLIC',?)`
    ).bind(sourceId, input.publicSlug, traditionLabel, title, issuerLabel, editionLabel, locator, contentHash),
    database.prepare(
      `INSERT INTO ecumenical_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_SOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listEcumenicalSources(database, query = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Ecumenical sources are temporarily unavailable');
  const tradition = typeof query.traditionLabel === 'string'
    ? query.traditionLabel.normalize('NFKC').trim().toLowerCase()
    : '';
  const q = typeof query.q === 'string' ? query.q.normalize('NFKC').trim().toLowerCase() : '';
  const rows = await database.prepare(
    `SELECT id AS source_id,public_slug,tradition_label,title,issuer_label,edition_label,locator,verified,status,faith_scope
     FROM ecumenical_sources WHERE status='PUBLISHED' AND verified=1 ORDER BY tradition_label,title,id`
  ).all();
  const items = (rows?.results || []).filter((row) => {
    if (tradition && row.tradition_label.toLowerCase() !== tradition) return false;
    if (q && !`${row.title} ${row.issuer_label} ${row.locator}`.toLowerCase().includes(q)) return false;
    return true;
  });
  return {items, faith_scope: 'CATHOLIC'};
}

export async function recordEcumenicalReview(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Ecumenical reviews are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  if (!['APPROVE', 'RETURN', 'OBJECT'].includes(input.decision)) invalid('Decision is invalid');
  const reviewer = subject(input.reviewerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== reviewer) {
    throw new HttpError(403, 'Ecumenical review authorization required');
  }
  const project = await database.prepare(
    `SELECT id,status,traditions_json FROM ecumenical_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status === 'WITHDRAWN') throw new HttpError(404, 'Ecumenical project not found');
  const traditionScope = textField(input.traditionScope, 'Tradition scope', {min: 1, max: 80});
  const traditions = JSON.parse(project.traditions_json);
  if (!traditions.map((item) => item.toLowerCase()).includes(traditionScope.toLowerCase())) {
    invalid('Tradition scope is not part of this project');
  }
  const rationale = textField(input.rationale, 'Rationale', {min: 1, max: 800});
  if (RANKING.test(rationale)) invalid('Reviews may not declare tradition superiority');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecumenical-review.v1',
    project_id: project.id,
    reviewer_subject: reviewer,
    tradition_scope: traditionScope,
    decision: input.decision,
    rationale,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ecumenical-review-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `ecu-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ecu-cmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const projectStatus = input.decision === 'OBJECT' ? 'BLOCKED' : (input.decision === 'APPROVE' ? 'IN_REVIEW' : 'IN_REVIEW');
  const result = {
    review_id: reviewId,
    project_id: project.id,
    reviewer_subject: reviewer,
    tradition_scope: traditionScope,
    decision: input.decision,
    rationale,
    project_status: projectStatus,
    publication_allowed: input.decision !== 'OBJECT',
    ranking_or_merge: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ecumenical_reviews(
        id,project_id,reviewer_subject,tradition_scope,decision,rationale,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(reviewId, project.id, reviewer, traditionScope, input.decision, rationale, contentHash),
    database.prepare(
      `UPDATE ecumenical_projects SET status=? WHERE id=?`
    ).bind(projectStatus, project.id),
    database.prepare(
      `INSERT INTO ecumenical_research_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listEcumenicalReviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Ecumenical reviews are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,project_id,reviewer_subject,tradition_scope,decision,rationale,status
     FROM ecumenical_reviews
     WHERE reviewer_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      review_id: row.id,
      project_id: row.project_id,
      reviewer_subject: row.reviewer_subject,
      tradition_scope: row.tradition_scope,
      decision: row.decision,
      rationale: row.rationale,
      status: row.status
    }))
  };
}
