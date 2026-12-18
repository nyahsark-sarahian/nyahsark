import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const STANCES = new Set(['SUPPORTING', 'CONTRADICTORY', 'MIXED', 'INSUFFICIENT']);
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

function textField(value, label, {min = 1, max, allowEmpty = false}) {
  if (typeof value !== 'string') {
    if (allowEmpty && (value === undefined || value === null)) return '';
    invalid(`${label} is invalid`);
  }
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (allowEmpty && text.length === 0) return '';
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM fact_checker_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Fact checker retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function submitFactClaim(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Fact claims are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const submitter = subject(input.submitterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== submitter) {
    throw new HttpError(403, 'Fact claim authorization required');
  }
  const claimText = textField(input.claimText, 'Claim text', {min: 1, max: 800});
  const contextNote = textField(input.contextNote, 'Context note', {min: 0, max: 400, allowEmpty: true});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.fact-claim.v1',
    submitter_subject: submitter,
    claim_text: claimText,
    context_note: contextNote,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.fact-claim-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const claimId = `fac-clm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\nclaim`)).slice(0, 32)}`;
  const result = {
    claim_id: claimId,
    submitter_subject: submitter,
    claim_text: claimText,
    context_note: contextNote,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    public: false,
    ai_authorized: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO fact_claims(
        id,submitter_subject,claim_text,context_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(claimId, submitter, claimText, contextNote, contentHash),
    database.prepare(
      `INSERT INTO fact_checker_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_CLAIM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishAuthoritySource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Authority sources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Authority source authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const editionLabel = textField(input.editionLabel, 'Edition label', {min: 1, max: 160});
  const locator = textField(input.locator, 'Locator', {min: 1, max: 200});
  const provenanceSummary = textField(input.provenanceSummary, 'Provenance summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.authority-source.v1',
    public_slug: input.publicSlug,
    title,
    edition_label: editionLabel,
    locator,
    provenance_summary: provenanceSummary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.authority-source-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const sourceId = `fac-src-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\nsource`)).slice(0, 32)}`;
  const result = {
    authority_source_id: sourceId,
    public_slug: input.publicSlug,
    title,
    edition_label: editionLabel,
    locator,
    provenance_summary: provenanceSummary,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO authority_sources(
        id,public_slug,title,edition_label,locator,provenance_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(sourceId, input.publicSlug, title, editionLabel, locator, provenanceSummary, contentHash),
    database.prepare(
      `INSERT INTO fact_checker_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_SOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listAuthoritySources(database, query) {
  if (!database?.prepare) throw new HttpError(503, 'Authority sources are temporarily unavailable');
  const q = typeof query === 'string' ? query.normalize('NFKC').trim().toLowerCase() : '';
  const rows = await database.prepare(
    `SELECT id AS authority_source_id,public_slug,title,edition_label,locator,provenance_summary,status,faith_scope
     FROM authority_sources WHERE status='PUBLISHED' ORDER BY title,id`
  ).all();
  const items = (rows?.results || []).filter((row) => {
    if (!q) return true;
    return `${row.title} ${row.edition_label} ${row.locator} ${row.provenance_summary}`.toLowerCase().includes(q);
  });
  return {items, faith_scope: 'CATHOLIC'};
}

export async function recordFactReview(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Fact reviews are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Fact review recording requires qualified owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.claimId !== 'string' || !ID_PATTERN.test(input.claimId)) invalid('Claim is invalid');
  if (typeof input?.evidenceStance !== 'string' || !STANCES.has(input.evidenceStance)) invalid('Evidence stance is invalid');
  const reviewer = subject(input.reviewerSubject || actor.subject);
  const claim = await database.prepare(
    `SELECT id,status FROM fact_claims WHERE id=?`
  ).bind(input.claimId).first();
  if (!claim || claim.status === 'WITHDRAWN') throw new HttpError(404, 'Fact claim not found');
  let authoritySourceId = null;
  if (input.authoritySourceId) {
    if (typeof input.authoritySourceId !== 'string' || !ID_PATTERN.test(input.authoritySourceId)) invalid('Authority source is invalid');
    const source = await database.prepare(
      `SELECT id,status FROM authority_sources WHERE id=?`
    ).bind(input.authoritySourceId).first();
    if (!source || source.status !== 'PUBLISHED') throw new HttpError(404, 'Authority source not found');
    authoritySourceId = source.id;
  }
  if (input.evidenceStance !== 'INSUFFICIENT' && !authoritySourceId) {
    invalid('Authority source is required unless evidence is insufficient');
  }
  const decisionSummary = textField(input.decisionSummary, 'Decision summary', {min: 1, max: 800});
  const uncertaintyNote = textField(input.uncertaintyNote, 'Uncertainty note', {min: 0, max: 400, allowEmpty: true});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.fact-review.v1',
    claim_id: claim.id,
    reviewer_subject: reviewer,
    evidence_stance: input.evidenceStance,
    authority_source_id: authoritySourceId,
    decision_summary: decisionSummary,
    uncertainty_note: uncertaintyNote,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.fact-review-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `fac-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fac-cmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    claim_id: claim.id,
    reviewer_subject: reviewer,
    evidence_stance: input.evidenceStance,
    authority_source_id: authoritySourceId,
    decision_summary: decisionSummary,
    uncertainty_note: uncertaintyNote,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    ai_authorized: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO fact_reviews(
        id,claim_id,reviewer_subject,evidence_stance,authority_source_id,decision_summary,uncertainty_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(reviewId, claim.id, reviewer, input.evidenceStance, authoritySourceId, decisionSummary, uncertaintyNote, contentHash),
    database.prepare(
      `UPDATE fact_claims SET status='IN_REVIEW' WHERE id=? AND status='SUBMITTED'`
    ).bind(claim.id),
    database.prepare(
      `INSERT INTO fact_checker_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFactReviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Fact reviews are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,claim_id,reviewer_subject,decision_summary,uncertainty_note,status
     FROM fact_reviews
     WHERE reviewer_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      review_id: row.id,
      claim_id: row.claim_id,
      reviewer_subject: row.reviewer_subject,
      decision_summary: row.decision_summary,
      uncertainty_note: row.uncertainty_note,
      status: row.status
    }))
  };
}
