import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const DIAGNOSIS = /\b(diagnosed with|diagnosis|icd-?10|medical proof required)\b/i;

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
    'SELECT request_hash,result_json FROM disability_accommodation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Disability accommodation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createAccessibilityProfile(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Accessibility profiles are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.consent !== true) invalid('Consent is required to create an accessibility profile');
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Accessibility profile authorization required');
  }
  const preferencesSummary = textField(input.preferencesSummary, 'Preferences summary', {min: 1, max: 800});
  const barriersSummary = textField(input.barriersSummary || 'None stated', 'Barriers summary', {min: 0, max: 800});
  if (DIAGNOSIS.test(preferencesSummary) || DIAGNOSIS.test(barriersSummary)) {
    invalid('Profiles capture preferences and barriers, not diagnoses or medical proof');
  }
  const consentVersion = textField(input.consentVersion || 'consent-v1', 'Consent version', {min: 1, max: 40});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accessibility-profile.v1',
    owner_subject: ownerSubject,
    preferences_summary: preferencesSummary,
    barriers_summary: barriersSummary,
    consent_version: consentVersion,
    diagnosis_captured: 0,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accessibility-profile-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const profileId = `acc-prf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\nprofile`)).slice(0, 32)}`;
  const result = {
    profile_id: profileId,
    owner_subject: ownerSubject,
    preferences_summary: preferencesSummary,
    barriers_summary: barriersSummary,
    consent_version: consentVersion,
    diagnosis_captured: false,
    status: 'ACTIVE',
    private: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO disability_accessibility_profiles(
        id,owner_subject,preferences_summary,barriers_summary,consent_version,diagnosis_captured,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,'ACTIVE','CATHOLIC',?)`
    ).bind(profileId, ownerSubject, preferencesSummary, barriersSummary, consentVersion, contentHash),
    database.prepare(
      `INSERT INTO disability_accommodation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_PROFILE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitAccommodationRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Accommodation requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.profileId !== 'string' || !ID_PATTERN.test(input.profileId)) invalid('Profile is invalid');
  if (typeof input?.orgId !== 'string' || !ID_PATTERN.test(input.orgId)) invalid('Organization is invalid');
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Accommodation request authorization required');
  }
  const profile = await database.prepare(
    `SELECT id,owner_subject,status FROM disability_accessibility_profiles WHERE id=?`
  ).bind(input.profileId).first();
  if (!profile || profile.status !== 'ACTIVE') throw new HttpError(404, 'Accessibility profile not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== profile.owner_subject) {
    throw new HttpError(403, 'Accessibility profile authorization required');
  }
  const requestSummary = textField(input.requestSummary, 'Request summary', {min: 1, max: 800});
  if (DIAGNOSIS.test(requestSummary)) {
    invalid('Accommodation requests do not collect diagnoses');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-request.v1',
    profile_id: profile.id,
    owner_subject: ownerSubject,
    org_id: input.orgId,
    request_summary: requestSummary,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-request-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const accommodationRequestId = `acc-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\nrequest`)).slice(0, 32)}`;
  const result = {
    accommodation_request_id: accommodationRequestId,
    profile_id: profile.id,
    owner_subject: ownerSubject,
    org_id: input.orgId,
    request_summary: requestSummary,
    status: 'SUBMITTED',
    ai_decision: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO disability_accommodation_requests(
        id,profile_id,owner_subject,org_id,request_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(accommodationRequestId, profile.id, ownerSubject, input.orgId, requestSummary, contentHash),
    database.prepare(
      `INSERT INTO disability_accommodation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_REQUEST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordAccommodationPlan(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Accommodation plans are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Accommodation decisions require coordinator/owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.accommodationRequestId !== 'string' || !ID_PATTERN.test(input.accommodationRequestId)) {
    invalid('Accommodation request is invalid');
  }
  if (!['APPROVED', 'DENIED'].includes(input.decision)) invalid('Decision is invalid');
  if (input.autonomous === true) invalid('AI may not approve or deny accommodations');
  const accommodationRequest = await database.prepare(
    `SELECT id,status FROM disability_accommodation_requests WHERE id=?`
  ).bind(input.accommodationRequestId).first();
  if (!accommodationRequest || ['WITHDRAWN', 'FULFILLED'].includes(accommodationRequest.status)) {
    throw new HttpError(404, 'Accommodation request not found');
  }
  const reasonSummary = textField(input.reasonSummary, 'Reason summary', {min: 1, max: 800});
  const deliveryOwner = subject(input.deliveryOwnerSubject || actor.subject);
  const timelineSummary = textField(input.timelineSummary, 'Timeline summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-plan.v1',
    accommodation_request_id: accommodationRequest.id,
    decision: input.decision,
    reason_summary: reasonSummary,
    delivery_owner_subject: deliveryOwner,
    timeline_summary: timelineSummary,
    autonomous: 0,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-plan-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const planId = `acc-pln-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\nplan`)).slice(0, 32)}`;
  const result = {
    plan_id: planId,
    accommodation_request_id: accommodationRequest.id,
    decision: input.decision,
    reason_summary: reasonSummary,
    delivery_owner_subject: deliveryOwner,
    timeline_summary: timelineSummary,
    autonomous: false,
    appeal_available: true,
    status: 'RECORDED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO disability_accommodation_plans(
        id,request_id,decision,reason_summary,delivery_owner_subject,timeline_summary,autonomous,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,0,'RECORDED','CATHOLIC',?)`
    ).bind(planId, accommodationRequest.id, input.decision, reasonSummary, deliveryOwner, timelineSummary, contentHash),
    database.prepare(
      `UPDATE disability_accommodation_requests SET status=? WHERE id=?`
    ).bind(input.decision, accommodationRequest.id),
    database.prepare(
      `INSERT INTO disability_accommodation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_PLAN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerAccommodationPlans(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Accommodation plans are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,request_id,decision,reason_summary,delivery_owner_subject,timeline_summary,autonomous,status
     FROM disability_accommodation_plans
     WHERE delivery_owner_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      plan_id: row.id,
      request_id: row.request_id,
      decision: row.decision,
      reason_summary: row.reason_summary,
      delivery_owner_subject: row.delivery_owner_subject,
      timeline_summary: row.timeline_summary,
      autonomous: row.autonomous,
      status: row.status
    }))
  };
}

export async function appealAccommodationDecision(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Accommodation appeals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.accommodationRequestId !== 'string' || !ID_PATTERN.test(input.accommodationRequestId)) {
    invalid('Accommodation request is invalid');
  }
  const accommodationRequest = await database.prepare(
    `SELECT id,owner_subject,status FROM disability_accommodation_requests WHERE id=?`
  ).bind(input.accommodationRequestId).first();
  if (!accommodationRequest || !['APPROVED', 'DENIED'].includes(accommodationRequest.status)) {
    throw new HttpError(404, 'Accommodation request not found');
  }
  if (actor.subject !== actor.ownerSubject && actor.subject !== accommodationRequest.owner_subject) {
    throw new HttpError(403, 'Accommodation appeal authorization required');
  }
  const reasonSummary = textField(input.reasonSummary, 'Appeal reason', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-appeal.v1',
    accommodation_request_id: accommodationRequest.id,
    reason_summary: reasonSummary,
    status: 'APPEALED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-appeal-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\nappeal`)).slice(0, 32)}`;
  const result = {
    accommodation_request_id: accommodationRequest.id,
    status: 'APPEALED',
    reason_summary: reasonSummary,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE disability_accommodation_requests SET status='APPEALED',content_hash=? WHERE id=?`
    ).bind(contentHash, accommodationRequest.id),
    database.prepare(
      `INSERT INTO disability_accommodation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPEAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishAdaptedResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Adapted resources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Adapted resource authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input.rightsStatus !== 'CLEARED') invalid('Only rights-cleared adapted resources may be published');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const topicLabel = textField(input.topicLabel, 'Topic label', {min: 1, max: 160});
  const formatLabel = textField(input.formatLabel, 'Format label', {min: 1, max: 80});
  const accessibilityMetadata = textField(input.accessibilityMetadata, 'Accessibility metadata', {min: 1, max: 400});
  const versionLabel = textField(input.versionLabel || 'v1', 'Version label', {min: 1, max: 40});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adapted-resource.v1',
    public_slug: input.publicSlug,
    title,
    topic_label: topicLabel,
    format_label: formatLabel,
    accessibility_metadata: accessibilityMetadata,
    version_label: versionLabel,
    rights_status: 'CLEARED',
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adapted-resource-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `acc-res-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId,
    public_slug: input.publicSlug,
    title,
    topic_label: topicLabel,
    format_label: formatLabel,
    accessibility_metadata: accessibilityMetadata,
    version_label: versionLabel,
    rights_status: 'CLEARED',
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO disability_adapted_resources(
        id,public_slug,title,topic_label,format_label,accessibility_metadata,version_label,rights_status,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'CLEARED','PUBLISHED','CATHOLIC',?)`
    ).bind(
      resourceId, input.publicSlug, title, topicLabel, formatLabel,
      accessibilityMetadata, versionLabel, contentHash
    ),
    database.prepare(
      `INSERT INTO disability_accommodation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listAdaptedResources(database, query = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Adapted resources are temporarily unavailable');
  const format = typeof query.formatLabel === 'string' ? query.formatLabel.normalize('NFKC').trim().toLowerCase() : '';
  const rows = await database.prepare(
    `SELECT id AS resource_id,public_slug,title,topic_label,format_label,accessibility_metadata,version_label,rights_status,status,faith_scope
     FROM disability_adapted_resources WHERE status='PUBLISHED' AND rights_status='CLEARED' ORDER BY title,id`
  ).all();
  const items = (rows?.results || []).filter((row) => !format || row.format_label.toLowerCase() === format);
  return {items, faith_scope: 'CATHOLIC'};
}
