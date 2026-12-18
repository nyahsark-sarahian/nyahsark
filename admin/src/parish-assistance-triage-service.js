import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const RISK = new Set(['CLEAR', 'NEEDS_HUMAN', 'EMERGENCY_PATH']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const URGENT = /\b(suicidal|weapon|overdose|bleeding now|call 911|immediate danger)\b/i;
const ALLOWED_SHARE = new Set(['need_summary', 'safe_contact_preference', 'parish_id', 'risk_screen']);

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
    'SELECT request_hash,result_json FROM assistance_triage_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Assistance triage retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function submitAssistanceTriageRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Assistance triage is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Assistance request authorization required');
  }
  const needSummary = textField(input.needSummary, 'Need summary', {min: 1, max: 800});
  const safeContactPreference = textField(input.safeContactPreference, 'Safe contact preference', {min: 1, max: 200});
  let riskScreen = typeof input.riskScreen === 'string' && RISK.has(input.riskScreen) ? input.riskScreen : 'CLEAR';
  if (URGENT.test(needSummary)) riskScreen = 'EMERGENCY_PATH';
  if (riskScreen === 'EMERGENCY_PATH') {
    invalid('Urgent danger requires local emergency or human escalation paths, not automated aid');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.assistance-triage-request.v1',
    requester_subject: requester,
    parish_id: input.parishId,
    need_summary: needSummary,
    safe_contact_preference: safeContactPreference,
    risk_screen: riskScreen,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.assistance-triage-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const triageRequestId = `triage-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `triage-cmd-${(await sha256Hex(`${input.requestId}\nsubmit`)).slice(0, 32)}`;
  const result = {
    triage_request_id: triageRequestId,
    requester_subject: requester,
    parish_id: input.parishId,
    need_summary: needSummary,
    safe_contact_preference: safeContactPreference,
    risk_screen: riskScreen,
    status: 'SUBMITTED',
    aid_promised: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO assistance_triage_requests(
        id,requester_subject,parish_id,need_summary,safe_contact_preference,risk_screen,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(
      triageRequestId, requester, input.parishId, needSummary, safeContactPreference, riskScreen, contentHash
    ),
    database.prepare(
      `INSERT INTO assistance_triage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_REQUEST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishMinistryProfile(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Ministry profiles are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Ministry profile authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 160});
  const serviceArea = textField(input.serviceArea, 'Service area', {min: 1, max: 200});
  const capacityNote = textField(input.capacityNote, 'Capacity note', {min: 1, max: 400});
  const verifiedAt = Number(input.verifiedAt || Math.floor(Date.now() / 1000));
  if (!Number.isInteger(verifiedAt) || verifiedAt <= 0) invalid('Verification date is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ministry-profile.v1',
    public_slug: input.publicSlug,
    parish_id: input.parishId,
    display_name: displayName,
    service_area: serviceArea,
    capacity_note: capacityNote,
    verified_at: verifiedAt,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ministry-profile-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const ministryId = `triage-min-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `triage-cmd-${(await sha256Hex(`${input.requestId}\nministry`)).slice(0, 32)}`;
  const result = {
    ministry_id: ministryId,
    public_slug: input.publicSlug,
    parish_id: input.parishId,
    display_name: displayName,
    service_area: serviceArea,
    capacity_note: capacityNote,
    verified_at: verifiedAt,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ministry_profiles(
        id,public_slug,parish_id,display_name,service_area,capacity_note,verified_at,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(
      ministryId, input.publicSlug, input.parishId, displayName, serviceArea, capacityNote, verifiedAt, contentHash
    ),
    database.prepare(
      `INSERT INTO assistance_triage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_MINISTRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordTriageDecision(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Triage decisions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Triage decisions require coordinator/owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.triageRequestId !== 'string' || !ID_PATTERN.test(input.triageRequestId)) invalid('Triage request is invalid');
  if (input.autonomous === true) invalid('System may not autonomously finalize a referral');
  const triageRequest = await database.prepare(
    `SELECT id,status,parish_id FROM assistance_triage_requests WHERE id=?`
  ).bind(input.triageRequestId).first();
  if (!triageRequest || ['WITHDRAWN', 'CLOSED', 'DECLINED'].includes(triageRequest.status)) {
    throw new HttpError(404, 'Assistance triage request not found');
  }
  let ministry = null;
  if (input.ministryId) {
    if (typeof input.ministryId !== 'string' || !ID_PATTERN.test(input.ministryId)) invalid('Ministry is invalid');
    ministry = await database.prepare(
      `SELECT id,parish_id,display_name,service_area,capacity_note,status
       FROM ministry_profiles WHERE id=?`
    ).bind(input.ministryId).first();
    if (!ministry || ministry.status !== 'PUBLISHED') throw new HttpError(404, 'Ministry profile not found');
    if (ministry.parish_id !== triageRequest.parish_id) invalid('Ministry parish scope does not match request');
  }
  const rationale = textField(input.rationale, 'Rationale', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.triage-decision.v1',
    triage_request_id: triageRequest.id,
    coordinator_subject: actor.subject,
    ministry_id: ministry?.id || null,
    rationale,
    autonomous: 0,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.triage-decision-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const decisionId = `triage-dec-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `triage-cmd-${(await sha256Hex(`${input.requestId}\ndecision`)).slice(0, 32)}`;
  const result = {
    decision_id: decisionId,
    triage_request_id: triageRequest.id,
    ministry_id: ministry?.id || null,
    ministry: ministry ? {
      ministry_id: ministry.id,
      display_name: ministry.display_name,
      service_area: ministry.service_area,
      capacity_note: ministry.capacity_note
    } : null,
    rationale,
    autonomous: false,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO triage_decisions(
        id,request_id,coordinator_subject,ministry_id,rationale,autonomous,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,'RECORDED','CATHOLIC',?)`
    ).bind(decisionId, triageRequest.id, actor.subject, ministry?.id || null, rationale, contentHash),
    database.prepare(
      `UPDATE assistance_triage_requests SET status='TRIAGED' WHERE id=?`
    ).bind(triageRequest.id),
    database.prepare(
      `INSERT INTO assistance_triage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_TRIAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createAssistanceReferral(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Assistance referrals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Referral creation requires coordinator/owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.triageRequestId !== 'string' || !ID_PATTERN.test(input.triageRequestId)) invalid('Triage request is invalid');
  if (typeof input?.ministryId !== 'string' || !ID_PATTERN.test(input.ministryId)) invalid('Ministry is invalid');
  if (!Array.isArray(input?.sharedFields) || input.sharedFields.length < 1) invalid('Shared fields are invalid');
  const sharedFields = [...new Set(input.sharedFields)];
  if (sharedFields.some((field) => !ALLOWED_SHARE.has(field))) invalid('Shared field is not allowed');
  const triageRequest = await database.prepare(
    `SELECT id,status,need_summary,safe_contact_preference,parish_id,risk_screen
     FROM assistance_triage_requests WHERE id=?`
  ).bind(input.triageRequestId).first();
  if (!triageRequest || ['WITHDRAWN', 'CLOSED', 'DECLINED'].includes(triageRequest.status)) {
    throw new HttpError(404, 'Assistance triage request not found');
  }
  const ministry = await database.prepare(
    `SELECT id,parish_id,status FROM ministry_profiles WHERE id=?`
  ).bind(input.ministryId).first();
  if (!ministry || ministry.status !== 'PUBLISHED') throw new HttpError(404, 'Ministry profile not found');
  if (ministry.parish_id !== triageRequest.parish_id) invalid('Ministry parish scope does not match request');
  const consentVersion = textField(input.consentVersion || 'consent-v1', 'Consent version', {min: 1, max: 40});
  const manifest = Object.fromEntries(sharedFields.map((field) => [field, triageRequest[field]]));
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.assistance-referral.v1',
    triage_request_id: triageRequest.id,
    ministry_id: ministry.id,
    consent_version: consentVersion,
    shared_fields: manifest,
    status: 'PENDING_CONSENT',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.assistance-referral-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const referralId = `triage-ref-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `triage-cmd-${(await sha256Hex(`${input.requestId}\nreferral`)).slice(0, 32)}`;
  const result = {
    referral_id: referralId,
    triage_request_id: triageRequest.id,
    ministry_id: ministry.id,
    consent_version: consentVersion,
    shared_fields: manifest,
    status: 'PENDING_CONSENT',
    aid_promised: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO assistance_triage_referrals(
        id,request_id,ministry_id,consent_version,shared_fields_json,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'PENDING_CONSENT','CATHOLIC',?)`
    ).bind(referralId, triageRequest.id, ministry.id, consentVersion, JSON.stringify(manifest), contentHash),
    database.prepare(
      `INSERT INTO assistance_triage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_REFERRAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function decideAssistanceReferral(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Assistance referrals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.referralId !== 'string' || !ID_PATTERN.test(input.referralId)) invalid('Referral is invalid');
  if (!['APPROVED', 'DECLINED', 'WITHDRAWN'].includes(input.decision)) invalid('Referral decision is invalid');
  const referral = await database.prepare(
    `SELECT id,request_id,ministry_id,status,shared_fields_json FROM assistance_triage_referrals WHERE id=?`
  ).bind(input.referralId).first();
  if (!referral || referral.status !== 'PENDING_CONSENT') throw new HttpError(404, 'Assistance referral not found');
  const triageRequest = await database.prepare(
    `SELECT id,requester_subject,status FROM assistance_triage_requests WHERE id=?`
  ).bind(referral.request_id).first();
  if (!triageRequest) throw new HttpError(404, 'Assistance triage request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== triageRequest.requester_subject) {
    throw new HttpError(403, 'Referral decision authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.assistance-referral-decide.v1',
    referral_id: referral.id,
    status: input.decision,
    shared_fields: JSON.parse(referral.shared_fields_json),
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.assistance-referral-decide-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `triage-cmd-${(await sha256Hex(`${input.requestId}\ndecide`)).slice(0, 32)}`;
  const requestStatus = input.decision === 'APPROVED' ? 'REFERRED' : input.decision === 'WITHDRAWN' ? 'WITHDRAWN' : 'DECLINED';
  const result = {
    referral_id: referral.id,
    triage_request_id: triageRequest.id,
    ministry_id: referral.ministry_id,
    status: input.decision,
    request_status: requestStatus,
    shared_fields: JSON.parse(referral.shared_fields_json),
    aid_promised: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE assistance_triage_referrals SET status=?,content_hash=? WHERE id=?`
    ).bind(input.decision, contentHash, referral.id),
    database.prepare(
      `UPDATE assistance_triage_requests SET status=? WHERE id=?`
    ).bind(requestStatus, triageRequest.id),
    database.prepare(
      `INSERT INTO assistance_triage_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'DECIDE_REFERRAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listTriageDecisions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Triage decisions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,request_id,coordinator_subject,rationale,status
     FROM triage_decisions
     WHERE coordinator_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      decision_id: row.id,
      request_id: row.request_id,
      coordinator_subject: row.coordinator_subject,
      rationale: row.rationale,
      status: row.status
    }))
  };
}
