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
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Vocation curation requires owner authorization');
  }
  return subject(actor.subject);
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vocation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Vocation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishVocationPath(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Vocation paths are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input?.humanReviewed !== true) invalid('Vocation paths require human review');
  if (input?.suitabilityRecommendation === true) invalid('Suitability recommendations are forbidden');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  const datedLabel = textField(input.datedLabel, 'Dated label', {min: 1, max: 80});
  const languageLabel = textField(input.languageLabel, 'Language label', {min: 1, max: 80});
  const accessibilityLabel = textField(input.accessibilityLabel, 'Accessibility label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-path.v1',
    public_slug: input.publicSlug,
    title,
    source_label: sourceLabel,
    dated_label: datedLabel,
    language_label: languageLabel,
    accessibility_label: accessibilityLabel,
    human_reviewed: 1,
    suitability_recommendation: 0,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-path-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const pathId = `voc-pth-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `voc-cmd-${(await sha256Hex(`${input.requestId}\npath`)).slice(0, 32)}`;
  const result = {
    path_id: pathId,
    public_slug: input.publicSlug,
    title,
    source_label: sourceLabel,
    dated_label: datedLabel,
    language_label: languageLabel,
    accessibility_label: accessibilityLabel,
    human_reviewed: true,
    suitability_recommendation: false,
    status: 'APPROVED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vocation_paths(
        id,public_slug,title,source_label,dated_label,language_label,accessibility_label,human_reviewed,suitability_recommendation,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,1,0,'APPROVED','CATHOLIC',?)`
    ).bind(pathId, input.publicSlug, title, sourceLabel, datedLabel, languageLabel, accessibilityLabel, contentHash),
    database.prepare(
      `INSERT INTO vocation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_VOCATION_PATH',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function registerReligiousCommunity(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Religious communities are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (!['VERIFIED', 'PENDING', 'WITHDRAWN'].includes(input.verificationStatus)) invalid('Verification status is invalid');
  if (input.verificationStatus !== 'VERIFIED') invalid('Only verified communities may be listed as searchable');
  const identityLabel = textField(input.identityLabel, 'Identity label', {min: 1, max: 160});
  const charismLabel = textField(input.charismLabel, 'Charism label', {min: 1, max: 200});
  const locationLabel = textField(input.locationLabel, 'Location label', {min: 1, max: 160});
  const eligibilityInformation = textField(input.eligibilityInformation, 'Eligibility information', {min: 1, max: 800});
  const honestGapsLabel = textField(input.honestGapsLabel, 'Honest gaps label', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-religious-community.v1',
    public_slug: input.publicSlug,
    identity_label: identityLabel,
    charism_label: charismLabel,
    location_label: locationLabel,
    eligibility_information: eligibilityInformation,
    verification_status: input.verificationStatus,
    honest_gaps_label: honestGapsLabel,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-religious-community-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const communityId = `voc-com-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `voc-cmd-${(await sha256Hex(`${input.requestId}\ncommunity`)).slice(0, 32)}`;
  const result = {
    community_id: communityId,
    public_slug: input.publicSlug,
    identity_label: identityLabel,
    charism_label: charismLabel,
    location_label: locationLabel,
    eligibility_information: eligibilityInformation,
    verification_status: input.verificationStatus,
    honest_gaps_label: honestGapsLabel,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vocation_religious_communities(
        id,public_slug,identity_label,charism_label,location_label,eligibility_information,verification_status,honest_gaps_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(communityId, input.publicSlug, identityLabel, charismLabel, locationLabel, eligibilityInformation, input.verificationStatus, honestGapsLabel, contentHash),
    database.prepare(
      `INSERT INTO vocation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_COMMUNITY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function registerVocationDirector(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Vocation directors are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (typeof input?.communityId !== 'string' || !ID_PATTERN.test(input.communityId)) invalid('Community is invalid');
  if (input?.verified !== true) invalid('Vocation directors must be verified');
  const community = await database.prepare(
    `SELECT id,verification_status,status FROM vocation_religious_communities WHERE id=?`
  ).bind(input.communityId).first();
  if (!community || community.status !== 'ACTIVE' || community.verification_status !== 'VERIFIED') {
    throw new HttpError(404, 'Verified religious community not found');
  }
  const displayName = textField(input.displayName, 'Display name', {min: 1, max: 160});
  const contactChannel = textField(input.contactChannel, 'Contact channel', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-director.v1',
    community_id: community.id,
    public_slug: input.publicSlug,
    display_name: displayName,
    contact_channel: contactChannel,
    verified: 1,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-director-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const directorId = `voc-dir-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `voc-cmd-${(await sha256Hex(`${input.requestId}\ndirector`)).slice(0, 32)}`;
  const result = {
    director_id: directorId,
    community_id: community.id,
    public_slug: input.publicSlug,
    display_name: displayName,
    contact_channel: contactChannel,
    verified: true,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vocation_directors(
        id,community_id,public_slug,display_name,contact_channel,verified,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,1,'ACTIVE','CATHOLIC',?)`
    ).bind(directorId, community.id, input.publicSlug, displayName, contactChannel, contentHash),
    database.prepare(
      `INSERT INTO vocation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_DIRECTOR',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitVocationInquiry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Vocation inquiries are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.directorId !== 'string' || !ID_PATTERN.test(input.directorId)) invalid('Director is invalid');
  if (input?.consentGiven !== true) invalid('Vocation inquiries require explicit consent');
  if (input?.promiseMade === true) invalid('Inquiries must not promise outcomes');
  const director = await database.prepare(
    `SELECT id,verified,status FROM vocation_directors WHERE id=?`
  ).bind(input.directorId).first();
  if (!director || director.status !== 'ACTIVE' || director.verified !== 1) {
    throw new HttpError(404, 'Verified vocation director not found');
  }
  const consentedSummary = textField(input.consentedSummary, 'Consented summary', {min: 1, max: 400});
  const safeguardingNote = textField(input.safeguardingNote, 'Safeguarding note', {min: 1, max: 400});
  const inquirerSubject = subject(actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-inquiry.v1',
    director_id: director.id,
    inquirer_subject: inquirerSubject,
    consented_summary: consentedSummary,
    consent_given: 1,
    promise_made: 0,
    safeguarding_note: safeguardingNote,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-inquiry-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: inquirerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const inquiryId = `voc-inq-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `voc-cmd-${(await sha256Hex(`${input.requestId}\ninquiry`)).slice(0, 32)}`;
  const result = {
    inquiry_id: inquiryId,
    director_id: director.id,
    inquirer_subject: inquirerSubject,
    consent_given: true,
    promise_made: false,
    safeguarding_note: safeguardingNote,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vocation_inquiries(
        id,director_id,inquirer_subject,consented_summary,consent_given,promise_made,safeguarding_note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,1,0,?,'QUEUED','CATHOLIC',?)`
    ).bind(inquiryId, director.id, inquirerSubject, consentedSummary, safeguardingNote, contentHash),
    database.prepare(
      `INSERT INTO vocation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_INQUIRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function acknowledgeVocationInquiry(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Vocation inquiry acknowledgments are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.inquiryId !== 'string' || !ID_PATTERN.test(input.inquiryId)) invalid('Inquiry is invalid');
  const inquiry = await database.prepare(
    `SELECT id,status,content_hash FROM vocation_inquiries WHERE id=?`
  ).bind(input.inquiryId).first();
  if (!inquiry || inquiry.status !== 'QUEUED') throw new HttpError(404, 'Queued vocation inquiry not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-inquiry-acknowledge.v1',
    inquiry_id: inquiry.id,
    status: 'ACKNOWLEDGED',
    promise_made: 0,
    prior_content_hash: inquiry.content_hash,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vocation-inquiry-acknowledge.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `voc-cmd-${(await sha256Hex(`${input.requestId}\nack`)).slice(0, 32)}`;
  const result = {
    inquiry_id: inquiry.id,
    status: 'ACKNOWLEDGED',
    promise_made: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE vocation_inquiries SET status='ACKNOWLEDGED', content_hash=? WHERE id=?`
    ).bind(contentHash, inquiry.id),
    database.prepare(
      `INSERT INTO vocation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ACKNOWLEDGE_INQUIRY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
