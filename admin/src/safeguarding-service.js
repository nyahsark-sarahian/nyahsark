import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const JURISDICTION_PATTERN = /^[A-Z]{2}(?:-[A-Z0-9]{1,8}){0,2}$/;
const CONCERN_CATEGORIES = new Set(['CHILD', 'VULNERABLE_ADULT', 'CLERGY', 'VOLUNTEER', 'OTHER']);
const AUDIENCES = new Set(['PUBLIC', 'REPORTER', 'MANDATED', 'ALL']);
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
    'SELECT request_hash,result_json FROM safeguarding_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Safeguarding retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function submitSafeguardingReport(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Safeguarding reports are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.jurisdictionCode !== 'string' || !JURISDICTION_PATTERN.test(input.jurisdictionCode)) {
    invalid('Jurisdiction is invalid');
  }
  if (typeof input?.concernCategory !== 'string' || !CONCERN_CATEGORIES.has(input.concernCategory)) {
    invalid('Concern category is invalid');
  }
  if (input.immediateDangerIndicated !== true && input.immediateDangerIndicated !== false) {
    invalid('Immediate danger indicator is invalid');
  }
  if (input.anonymous !== true && input.anonymous !== false) invalid('Anonymous flag is invalid');
  const concernSummary = textField(input.concernSummary, 'Concern summary', {min: 1, max: 800});
  const safeContact = textField(input.safeContact, 'Safe contact', {min: 0, max: 160, allowEmpty: true});
  const consentVersion = textField(input.consentVersion, 'Consent version', {min: 1, max: 40});
  let reporterSubject = null;
  if (!input.anonymous) {
    reporterSubject = subject(input.reporterSubject || actor.subject);
    if (actor.subject !== actor.ownerSubject && actor.subject !== reporterSubject) {
      throw new HttpError(403, 'Safeguarding report authorization required');
    }
  }
  const statusToken = `safe-tok-${(await sha256Hex(`${input.requestId}\nstatus-token`)).slice(0, 40)}`;
  const statusTokenHash = await sha256Hex(statusToken);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.safeguarding-report.v1',
    jurisdiction_code: input.jurisdictionCode,
    concern_category: input.concernCategory,
    immediate_danger_indicated: input.immediateDangerIndicated ? 1 : 0,
    concern_summary: concernSummary,
    safe_contact: safeContact,
    consent_version: consentVersion,
    anonymous_allowed: input.anonymous ? 1 : 0,
    reporter_subject: reporterSubject,
    status: 'RECEIVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.safeguarding-report-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reportId = `safe-rep-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `safe-cmd-${(await sha256Hex(`${input.requestId}\nreport`)).slice(0, 32)}`;
  const result = {
    report_id: reportId,
    status_token: statusToken,
    jurisdiction_code: input.jurisdictionCode,
    concern_category: input.concernCategory,
    immediate_danger_indicated: !!input.immediateDangerIndicated,
    status: 'RECEIVED',
    faith_scope: 'CATHOLIC',
    emergency_response: false,
    ai_triage: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO safeguarding_reports(
        id,status_token_hash,reporter_subject,anonymous_allowed,jurisdiction_code,concern_category,
        immediate_danger_indicated,concern_summary,safe_contact,consent_version,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,?,'RECEIVED','CATHOLIC',?)`
    ).bind(
      reportId,
      statusTokenHash,
      reporterSubject,
      input.anonymous ? 1 : 0,
      input.jurisdictionCode,
      input.concernCategory,
      input.immediateDangerIndicated ? 1 : 0,
      concernSummary,
      safeContact,
      consentVersion,
      contentHash
    ),
    database.prepare(
      `INSERT INTO safeguarding_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_REPORT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishSafeguardingResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Safeguarding resources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Safeguarding resource authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.jurisdictionCode !== 'string' || !JURISDICTION_PATTERN.test(input.jurisdictionCode)) {
    invalid('Jurisdiction is invalid');
  }
  if (typeof input?.audience !== 'string' || !AUDIENCES.has(input.audience)) invalid('Audience is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const resourceUrl = textField(input.resourceUrl, 'Resource URL', {min: 8, max: 300});
  if (!/^https:\/\//i.test(resourceUrl)) invalid('Resource URL must use https');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.safeguarding-resource.v1',
    public_slug: input.publicSlug,
    title,
    audience: input.audience,
    jurisdiction_code: input.jurisdictionCode,
    summary,
    resource_url: resourceUrl,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.safeguarding-resource-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `safe-res-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `safe-cmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId,
    public_slug: input.publicSlug,
    title,
    audience: input.audience,
    jurisdiction_code: input.jurisdictionCode,
    summary,
    resource_url: resourceUrl,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO safeguarding_resources(
        id,public_slug,title,audience,jurisdiction_code,summary,resource_url,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(resourceId, input.publicSlug, title, input.audience, input.jurisdictionCode, summary, resourceUrl, contentHash),
    database.prepare(
      `INSERT INTO safeguarding_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listSafeguardingResources(database, {jurisdictionCode} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Safeguarding resources are temporarily unavailable');
  if (jurisdictionCode !== undefined && (typeof jurisdictionCode !== 'string' || !JURISDICTION_PATTERN.test(jurisdictionCode))) {
    invalid('Jurisdiction is invalid');
  }
  const rows = jurisdictionCode
    ? await database.prepare(
      `SELECT id AS resource_id,public_slug,title,audience,jurisdiction_code,summary,resource_url,status,faith_scope
       FROM safeguarding_resources WHERE status='PUBLISHED' AND jurisdiction_code=?
       ORDER BY title,id`
    ).bind(jurisdictionCode).all()
    : await database.prepare(
      `SELECT id AS resource_id,public_slug,title,audience,jurisdiction_code,summary,resource_url,status,faith_scope
       FROM safeguarding_resources WHERE status='PUBLISHED'
       ORDER BY jurisdiction_code,title,id`
    ).all();
  return {items: rows?.results || [], faith_scope: 'CATHOLIC'};
}

export async function recordSafeguardingReferral(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Safeguarding referrals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Safeguarding referral recording requires trained owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.reportId !== 'string' || !ID_PATTERN.test(input.reportId)) invalid('Report is invalid');
  const referredBy = subject(input.referredBySubject || actor.subject);
  const partnerLabel = textField(input.partnerLabel, 'Partner label', {min: 1, max: 160});
  const referralNote = textField(input.referralNote, 'Referral note', {min: 1, max: 400});
  const report = await database.prepare(
    `SELECT id,status FROM safeguarding_reports WHERE id=?`
  ).bind(input.reportId).first();
  if (!report || report.status === 'CLOSED') throw new HttpError(404, 'Safeguarding report not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.safeguarding-referral.v1',
    report_id: report.id,
    referred_by_subject: referredBy,
    partner_label: partnerLabel,
    referral_note: referralNote,
    status: 'SENT_QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.safeguarding-referral-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const referralId = `safe-ref-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `safe-cmd-${(await sha256Hex(`${input.requestId}\nreferral`)).slice(0, 32)}`;
  const result = {
    referral_id: referralId,
    report_id: report.id,
    referred_by_subject: referredBy,
    partner_label: partnerLabel,
    status: 'SENT_QUEUED',
    faith_scope: 'CATHOLIC',
    ai_triage: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO safeguarding_referrals(
        id,report_id,referred_by_subject,partner_label,referral_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'SENT_QUEUED','CATHOLIC',?)`
    ).bind(referralId, report.id, referredBy, partnerLabel, referralNote, contentHash),
    database.prepare(
      `UPDATE safeguarding_reports SET status='REFERRED' WHERE id=? AND status IN ('RECEIVED','TRIAGE')`
    ).bind(report.id),
    database.prepare(
      `INSERT INTO safeguarding_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_REFERRAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listSafeguardingReferrals(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Safeguarding referrals are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,report_id,referred_by_subject,partner_label,referral_note,status
     FROM safeguarding_referrals
     WHERE referred_by_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      referral_id: row.id,
      report_id: row.report_id,
      referred_by_subject: row.referred_by_subject,
      partner_label: row.partner_label,
      referral_note: row.referral_note,
      status: row.status
    }))
  };
}
