import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const LANG_PATTERN = /^[a-z]{2,8}(?:-[A-Za-z0-9]{1,12}){0,2}$/;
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

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Language preservation curation requires owner authorization');
  return subject(actor.subject);
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM language_preservation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Language preservation retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function preserveLanguageResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Language resources are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (typeof input?.languageCode !== 'string' || !LANG_PATTERN.test(input.languageCode)) invalid('Language code is invalid');
  if (input?.speakerConsent !== true) invalid('Speaker consent is required');
  if (input?.sourceAltered === true) invalid('Preservation masters must not alter source materials');
  if (input?.publicDefault === true) invalid('Preserved resources are not public by default');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const dialectLabel = textField(input.dialectLabel, 'Dialect label', {min: 1, max: 120});
  const provenanceLabel = textField(input.provenanceLabel, 'Provenance label', {min: 1, max: 400});
  const rightsLabel = textField(input.rightsLabel, 'Rights label', {min: 1, max: 160});
  const classificationLabel = textField(input.classificationLabel, 'Classification label', {min: 1, max: 120});
  const sensitivityLabel = textField(input.sensitivityLabel, 'Sensitivity label', {min: 1, max: 120});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-resource.v1', public_slug: input.publicSlug, title, language_code: input.languageCode,
    dialect_label: dialectLabel, provenance_label: provenanceLabel, rights_label: rightsLabel, speaker_consent: 1,
    classification_label: classificationLabel, sensitivity_label: sensitivityLabel, source_altered: 0,
    public_default: 0, status: 'PRESERVED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-resource-preserve.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `lan-res-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lan-cmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId, public_slug: input.publicSlug, title, language_code: input.languageCode,
    dialect_label: dialectLabel, speaker_consent: true, source_altered: false, public_default: false,
    status: 'PRESERVED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO language_resources(
        id,public_slug,title,language_code,dialect_label,provenance_label,rights_label,speaker_consent,classification_label,sensitivity_label,source_altered,public_default,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,1,?,?,0,0,'PRESERVED','CATHOLIC',?)`
    ).bind(resourceId, input.publicSlug, title, input.languageCode, dialectLabel, provenanceLabel, rightsLabel, classificationLabel, sensitivityLabel, contentHash),
    database.prepare(
      `INSERT INTO language_preservation_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'PRESERVE_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishLanguageResourceAccess(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Language publications are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.resourceId !== 'string' || !ID_PATTERN.test(input.resourceId)) invalid('Resource is invalid');
  if (!['PUBLIC_APPROVED', 'COMMUNITY_RESTRICTED'].includes(input.accessMode)) invalid('Access mode is invalid');
  const resource = await database.prepare(`SELECT id,status FROM language_resources WHERE id=?`).bind(input.resourceId).first();
  if (!resource || !['PRESERVED', 'RESTRICTED'].includes(resource.status)) throw new HttpError(404, 'Preserved language resource not found');
  const scriptLabel = textField(input.scriptLabel, 'Script label', {min: 1, max: 80});
  const transcriptOrCaptions = textField(input.transcriptOrCaptions, 'Transcript or captions', {min: 1, max: 800});
  const coverageHonestyNote = textField(input.coverageHonestyNote, 'Coverage honesty note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-resource-publication.v1', resource_id: resource.id, script_label: scriptLabel,
    transcript_or_captions: transcriptOrCaptions, coverage_honesty_note: coverageHonestyNote,
    access_mode: input.accessMode, status: 'APPROVED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-resource-publish.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const publicationId = `lan-pub-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lan-cmd-${(await sha256Hex(`${input.requestId}\npublication`)).slice(0, 32)}`;
  const nextStatus = input.accessMode === 'COMMUNITY_RESTRICTED' ? 'RESTRICTED' : 'PRESERVED';
  const result = {
    publication_id: publicationId, resource_id: resource.id, script_label: scriptLabel,
    access_mode: input.accessMode, status: 'APPROVED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO language_resource_publications(
        id,resource_id,script_label,transcript_or_captions,coverage_honesty_note,access_mode,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'APPROVED','CATHOLIC',?)`
    ).bind(publicationId, resource.id, scriptLabel, transcriptOrCaptions, coverageHonestyNote, input.accessMode, contentHash),
    database.prepare(`UPDATE language_resources SET status=? WHERE id=?`).bind(nextStatus, resource.id),
    database.prepare(
      `INSERT INTO language_preservation_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'PUBLISH_RESOURCE_ACCESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitLanguageContribution(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Language contributions are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input?.consentGiven !== true) invalid('Contributions require consent');
  const contributorSubject = subject(actor.subject);
  const materialSummary = textField(input.materialSummary, 'Material summary', {min: 1, max: 800});
  const authorityLabel = textField(input.authorityLabel, 'Authority label', {min: 1, max: 160});
  const provenanceLabel = textField(input.provenanceLabel, 'Provenance label', {min: 1, max: 400});
  const desiredAccessLabel = textField(input.desiredAccessLabel, 'Desired access label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-contribution.v1', public_slug: input.publicSlug, contributor_subject: contributorSubject,
    material_summary: materialSummary, authority_label: authorityLabel, provenance_label: provenanceLabel,
    consent_given: 1, desired_access_label: desiredAccessLabel, status: 'SUBMITTED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-contribution-submit.v1', request_id: input.requestId, content_hash: contentHash, actor: contributorSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const contributionId = `lan-ctr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lan-cmd-${(await sha256Hex(`${input.requestId}\ncontribution`)).slice(0, 32)}`;
  const result = {
    contribution_id: contributionId, public_slug: input.publicSlug, contributor_subject: contributorSubject,
    consent_given: true, status: 'SUBMITTED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO language_contributions(
        id,public_slug,contributor_subject,material_summary,authority_label,provenance_label,consent_given,desired_access_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,1,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(contributionId, input.publicSlug, contributorSubject, materialSummary, authorityLabel, provenanceLabel, desiredAccessLabel, contentHash),
    database.prepare(
      `INSERT INTO language_preservation_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'SUBMIT_CONTRIBUTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function reviewLanguageContribution(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Language contribution reviews are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.contributionId !== 'string' || !ID_PATTERN.test(input.contributionId)) invalid('Contribution is invalid');
  if (!['APPROVE', 'REJECT', 'REQUEST_CHANGES'].includes(input.decision)) invalid('Review decision is invalid');
  if (input?.rightsReviewed !== true || input?.fluentLanguageReviewed !== true || input?.communityReviewed !== true) {
    invalid('Rights, fluent-language, and community reviews are all required');
  }
  const contribution = await database.prepare(
    `SELECT id,status FROM language_contributions WHERE id=?`
  ).bind(input.contributionId).first();
  if (!contribution || !['SUBMITTED', 'CHANGES_REQUESTED'].includes(contribution.status)) {
    throw new HttpError(404, 'Reviewable language contribution not found');
  }
  const noteText = textField(input.noteText, 'Note', {min: 1, max: 400});
  const nextStatus = input.decision === 'APPROVE' ? 'APPROVED' : input.decision === 'REJECT' ? 'REJECTED' : 'CHANGES_REQUESTED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-contribution-review.v1', contribution_id: contribution.id, decision: input.decision,
    rights_reviewed: 1, fluent_language_reviewed: 1, community_reviewed: 1, note_text: noteText,
    status: 'RECORDED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.language-contribution-review.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `lan-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `lan-cmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId, contribution_id: contribution.id, decision: input.decision,
    contribution_status: nextStatus, status: 'RECORDED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO language_contribution_reviews(
        id,contribution_id,reviewer_subject,rights_reviewed,fluent_language_reviewed,community_reviewed,decision,note_text,status,faith_scope,content_hash
      ) VALUES(?,?,?,1,1,1,?,?,'RECORDED','CATHOLIC',?)`
    ).bind(reviewId, contribution.id, actor.subject, input.decision, noteText, contentHash),
    database.prepare(`UPDATE language_contributions SET status=? WHERE id=?`).bind(nextStatus, contribution.id),
    database.prepare(
      `INSERT INTO language_preservation_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'REVIEW_CONTRIBUTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
