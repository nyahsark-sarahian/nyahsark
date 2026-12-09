import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const LANG = /^[a-z]{2}(?:-[A-Z]{2})?$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const STALE_AFTER_SECONDS = 180 * 24 * 60 * 60;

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
    'SELECT request_hash,result_json FROM seeker_ocia_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Seeker/OCIA retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishFormationTopic(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation topics are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Formation topic authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 800});
  const sourcesSummary = textField(input.sourcesSummary, 'Sources summary', {min: 1, max: 400});
  const accessibilityFormats = textField(input.accessibilityFormats, 'Accessibility formats', {min: 1, max: 200});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-topic.v1',
    public_slug: input.publicSlug,
    title,
    summary,
    sources_summary: sourcesSummary,
    accessibility_formats: accessibilityFormats,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-topic-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const topicId = `ocia-top-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ocia-cmd-${(await sha256Hex(`${input.requestId}\ntopic`)).slice(0, 32)}`;
  const result = {
    topic_id: topicId,
    public_slug: input.publicSlug,
    title,
    summary,
    sources_summary: sourcesSummary,
    accessibility_formats: accessibilityFormats,
    status: 'PUBLISHED',
    account_required: false,
    faith_inference: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO formation_topics(
        id,public_slug,title,summary,sources_summary,accessibility_formats,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(topicId, input.publicSlug, title, summary, sourcesSummary, accessibilityFormats, contentHash),
    database.prepare(
      `INSERT INTO seeker_ocia_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_TOPIC',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFormationTopics(database) {
  if (!database?.prepare) throw new HttpError(503, 'Formation topics are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id AS topic_id,public_slug,title,summary,sources_summary,accessibility_formats,status,faith_scope
     FROM formation_topics WHERE status='PUBLISHED' ORDER BY title,id`
  ).all();
  return {
    items: rows?.results || [],
    account_required: false,
    faith_inference: false,
    faith_scope: 'CATHOLIC'
  };
}

export async function publishOciaProgram(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'OCIA programs are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'OCIA program authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const parishLabel = textField(input.parishLabel, 'Parish label', {min: 1, max: 160});
  const regionCode = textField(input.regionCode, 'Region code', {min: 2, max: 16}).toUpperCase();
  const scheduleSummary = textField(input.scheduleSummary, 'Schedule summary', {min: 1, max: 400});
  const accessibilitySummary = textField(input.accessibilitySummary, 'Accessibility summary', {min: 1, max: 400});
  const contactSummary = textField(input.contactSummary, 'Contact summary', {min: 1, max: 400});
  const verifiedAt = Number(input.verifiedAt || Math.floor(Date.now() / 1000));
  if (!Number.isInteger(verifiedAt) || verifiedAt <= 0) invalid('Verification date is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ocia-program.v1',
    public_slug: input.publicSlug,
    parish_label: parishLabel,
    region_code: regionCode,
    schedule_summary: scheduleSummary,
    accessibility_summary: accessibilitySummary,
    contact_summary: contactSummary,
    verified_at: verifiedAt,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ocia-program-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const programId = `ocia-prg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ocia-cmd-${(await sha256Hex(`${input.requestId}\nprogram`)).slice(0, 32)}`;
  const result = {
    program_id: programId,
    public_slug: input.publicSlug,
    parish_label: parishLabel,
    region_code: regionCode,
    schedule_summary: scheduleSummary,
    accessibility_summary: accessibilitySummary,
    contact_summary: contactSummary,
    verified_at: verifiedAt,
    status: 'PUBLISHED',
    location_retained: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ocia_programs(
        id,public_slug,parish_label,region_code,schedule_summary,accessibility_summary,
        contact_summary,verified_at,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(
      programId, input.publicSlug, parishLabel, regionCode, scheduleSummary,
      accessibilitySummary, contactSummary, verifiedAt, contentHash
    ),
    database.prepare(
      `INSERT INTO seeker_ocia_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_PROGRAM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOciaPrograms(database, query = {}) {
  if (!database?.prepare) throw new HttpError(503, 'OCIA programs are temporarily unavailable');
  const regionCode = typeof query.regionCode === 'string'
    ? query.regionCode.normalize('NFKC').trim().toUpperCase()
    : '';
  const now = Math.floor(Date.now() / 1000);
  const rows = await database.prepare(
    `SELECT id AS program_id,public_slug,parish_label,region_code,schedule_summary,
            accessibility_summary,contact_summary,verified_at,status,faith_scope
     FROM ocia_programs WHERE status='PUBLISHED' ORDER BY parish_label,id`
  ).all();
  const items = (rows?.results || []).filter((row) => {
    if (now - row.verified_at > STALE_AFTER_SECONDS) return false;
    if (regionCode && row.region_code !== regionCode) return false;
    return true;
  }).map((row) => ({
    ...row,
    location_retained: false,
    distance_available: false
  }));
  return {
    items,
    location_retained: false,
    browse_without_location: !regionCode,
    faith_scope: 'CATHOLIC'
  };
}

export async function createFormationPlan(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation plans are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.languagePreference !== 'string' || !LANG.test(input.languagePreference)) {
    invalid('Language preference is invalid');
  }
  if (!Array.isArray(input?.interests) || input.interests.length < 1 || input.interests.length > 20) {
    invalid('Interests are invalid');
  }
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Formation plan authorization required');
  }
  const title = textField(input.title || 'My formation plan', 'Title', {min: 1, max: 160});
  const accessibilityNeeds = textField(input.accessibilityNeeds || 'None stated', 'Accessibility needs', {min: 1, max: 400});
  const interests = [];
  for (const interest of input.interests) {
    if (typeof interest !== 'string' || !ID_PATTERN.test(interest)) invalid('Interest topic is invalid');
    const topic = await database.prepare(
      `SELECT id,title,public_slug FROM formation_topics WHERE id=? AND status='PUBLISHED'`
    ).bind(interest).first();
    if (!topic) throw new HttpError(404, 'Formation topic not found');
    interests.push({topic_id: topic.id, public_slug: topic.public_slug, title: topic.title, why: 'Explicitly selected'});
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-plan.v1',
    owner_subject: ownerSubject,
    title,
    language_preference: input.languagePreference,
    accessibility_needs: accessibilityNeeds,
    interests,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-plan-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const planId = `ocia-pln-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ocia-cmd-${(await sha256Hex(`${input.requestId}\nplan`)).slice(0, 32)}`;
  const result = {
    plan_id: planId,
    owner_subject: ownerSubject,
    title,
    language_preference: input.languagePreference,
    accessibility_needs: accessibilityNeeds,
    interests,
    status: 'ACTIVE',
    automatic_enrollment: false,
    cross_parish_sharing: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO formation_plans(
        id,owner_subject,title,language_preference,accessibility_needs,interests_json,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(
      planId, ownerSubject, title, input.languagePreference, accessibilityNeeds,
      JSON.stringify(interests), contentHash
    ),
    database.prepare(
      `INSERT INTO seeker_ocia_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_PLAN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function clearFormationPlan(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Formation plans are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.planId !== 'string' || !ID_PATTERN.test(input.planId)) invalid('Plan is invalid');
  const plan = await database.prepare(
    `SELECT id,owner_subject,status FROM formation_plans WHERE id=?`
  ).bind(input.planId).first();
  if (!plan || plan.status === 'DELETED') throw new HttpError(404, 'Formation plan not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== plan.owner_subject) {
    throw new HttpError(403, 'Formation plan authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-plan-clear.v1',
    plan_id: plan.id,
    status: 'CLEARED',
    interests: [],
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.formation-plan-clear-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `ocia-cmd-${(await sha256Hex(`${input.requestId}\nclear`)).slice(0, 32)}`;
  const result = {
    plan_id: plan.id,
    status: 'CLEARED',
    interests: [],
    automatic_enrollment: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE formation_plans SET status='CLEARED',interests_json='[]',content_hash=? WHERE id=?`
    ).bind(contentHash, plan.id),
    database.prepare(
      `INSERT INTO seeker_ocia_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CLEAR_PLAN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitOciaInquiry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'OCIA inquiries are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.programId !== 'string' || !ID_PATTERN.test(input.programId)) invalid('Program is invalid');
  if (input.consent !== true) invalid('Explicit consent is required before contacting a program');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'OCIA inquiry authorization required');
  }
  const program = await database.prepare(
    `SELECT id,status,verified_at FROM ocia_programs WHERE id=?`
  ).bind(input.programId).first();
  if (!program || program.status !== 'PUBLISHED') throw new HttpError(404, 'OCIA program not found');
  const now = Math.floor(Date.now() / 1000);
  if (now - program.verified_at > STALE_AFTER_SECONDS) throw new HttpError(409, 'OCIA program verification is stale');
  let planId = null;
  if (input.planId) {
    if (typeof input.planId !== 'string' || !ID_PATTERN.test(input.planId)) invalid('Plan is invalid');
    const plan = await database.prepare(
      `SELECT id,owner_subject,status FROM formation_plans WHERE id=?`
    ).bind(input.planId).first();
    if (!plan || plan.status !== 'ACTIVE') throw new HttpError(404, 'Formation plan not found');
    if (actor.subject !== actor.ownerSubject && actor.subject !== plan.owner_subject) {
      throw new HttpError(403, 'Formation plan authorization required');
    }
    planId = plan.id;
  }
  const consentVersion = textField(input.consentVersion || 'consent-v1', 'Consent version', {min: 1, max: 40});
  const messageSummary = textField(input.messageSummary, 'Message summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ocia-inquiry.v1',
    plan_id: planId,
    program_id: program.id,
    requester_subject: requester,
    consent_version: consentVersion,
    message_summary: messageSummary,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.ocia-inquiry-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const inquiryId = `ocia-inq-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ocia-cmd-${(await sha256Hex(`${input.requestId}\ninquiry`)).slice(0, 32)}`;
  const result = {
    inquiry_id: inquiryId,
    plan_id: planId,
    program_id: program.id,
    requester_subject: requester,
    consent_version: consentVersion,
    message_summary: messageSummary,
    status: 'SUBMITTED',
    automatic_enrollment: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO ocia_inquiries(
        id,plan_id,program_id,requester_subject,consent_version,message_summary,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(inquiryId, planId, program.id, requester, consentVersion, messageSummary, contentHash),
    database.prepare(
      `INSERT INTO seeker_ocia_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_INQUIRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
