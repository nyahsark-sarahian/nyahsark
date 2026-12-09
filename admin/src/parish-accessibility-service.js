import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const LANG_PATTERN = /^[a-z]{2}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
const FEATURE_CATEGORIES = new Set([
  'ENTRANCE', 'SEATING', 'RESTROOM', 'SENSORY', 'COMMUNICATION', 'CONTACT', 'PARKING', 'OTHER'
]);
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
    'SELECT request_hash,result_json FROM parish_accessibility_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Parish accessibility retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishAccessibilityFact(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish accessibility facts are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Parish accessibility authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishPublicId !== 'string' || !ID_PATTERN.test(input.parishPublicId)) invalid('Parish is invalid');
  if (typeof input?.featureCategory !== 'string' || !FEATURE_CATEGORIES.has(input.featureCategory)) invalid('Feature category is invalid');
  if (typeof input?.verifiedOnDate !== 'string' || !DATE_PATTERN.test(input.verifiedOnDate)) invalid('Verification date is invalid');
  const factSummary = textField(input.factSummary, 'Fact summary', {min: 1, max: 400});
  const limitationsNote = textField(input.limitationsNote, 'Limitations note', {min: 0, max: 400, allowEmpty: true});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accessibility-fact.v1',
    parish_public_id: input.parishPublicId,
    feature_category: input.featureCategory,
    fact_summary: factSummary,
    limitations_note: limitationsNote,
    verified_on_date: input.verifiedOnDate,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accessibility-fact-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const factId = `acc-fact-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\nfact`)).slice(0, 32)}`;
  const result = {
    fact_id: factId,
    parish_public_id: input.parishPublicId,
    feature_category: input.featureCategory,
    fact_summary: factSummary,
    limitations_note: limitationsNote,
    verified_on_date: input.verifiedOnDate,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO accessibility_facts(
        id,parish_public_id,feature_category,fact_summary,limitations_note,verified_on_date,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(factId, input.parishPublicId, input.featureCategory, factSummary, limitationsNote, input.verifiedOnDate, contentHash),
    database.prepare(
      `INSERT INTO parish_accessibility_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_FACT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listAccessibilityFactsForParish(database, parishPublicId) {
  if (!database?.prepare) throw new HttpError(503, 'Parish accessibility facts are temporarily unavailable');
  if (typeof parishPublicId !== 'string' || !ID_PATTERN.test(parishPublicId)) invalid('Parish is invalid');
  const rows = await database.prepare(
    `SELECT id AS fact_id,parish_public_id,feature_category,fact_summary,limitations_note,verified_on_date,status,faith_scope,content_hash
     FROM accessibility_facts WHERE parish_public_id=? AND status='PUBLISHED'
     ORDER BY feature_category,verified_on_date DESC,id`
  ).bind(parishPublicId).all();
  return {items: rows?.results || [], faith_scope: 'CATHOLIC'};
}

export async function publishAccessibleMedia(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Accessible media is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Accessible media authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.mediaPublicId !== 'string' || !ID_PATTERN.test(input.mediaPublicId)) invalid('Media is invalid');
  if (typeof input?.languageTag !== 'string' || !LANG_PATTERN.test(input.languageTag) || input.languageTag.length > 16) {
    invalid('Language tag is invalid');
  }
  if (!['NONE', 'DRAFT', 'PUBLISHED'].includes(input.captionStatus)) invalid('Caption status is invalid');
  if (!['NONE', 'DRAFT', 'PUBLISHED'].includes(input.transcriptStatus)) invalid('Transcript status is invalid');
  if (input.captionStatus === 'NONE' && input.transcriptStatus === 'NONE') {
    invalid('Captions or a transcript must be present');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const mediaRef = textField(input.mediaRef, 'Media reference', {min: 8, max: 200});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accessible-media.v1',
    media_public_id: input.mediaPublicId,
    title,
    language_tag: input.languageTag,
    caption_status: input.captionStatus,
    transcript_status: input.transcriptStatus,
    media_ref: mediaRef,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accessible-media-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const mediaId = `acc-med-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\nmedia`)).slice(0, 32)}`;
  const result = {
    media_id: mediaId,
    media_public_id: input.mediaPublicId,
    title,
    language_tag: input.languageTag,
    caption_status: input.captionStatus,
    transcript_status: input.transcriptStatus,
    media_ref: mediaRef,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO accessible_media(
        id,media_public_id,title,language_tag,caption_status,transcript_status,media_ref,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(mediaId, input.mediaPublicId, title, input.languageTag, input.captionStatus, input.transcriptStatus, mediaRef, contentHash),
    database.prepare(
      `INSERT INTO parish_accessibility_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_MEDIA',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getAccessibleMedia(database, mediaPublicId) {
  if (!database?.prepare) throw new HttpError(503, 'Accessible media is temporarily unavailable');
  if (typeof mediaPublicId !== 'string' || !ID_PATTERN.test(mediaPublicId)) invalid('Media is invalid');
  const row = await database.prepare(
    `SELECT id AS media_id,media_public_id,title,language_tag,caption_status,transcript_status,media_ref,status,faith_scope,content_hash
     FROM accessible_media WHERE media_public_id=? AND status='PUBLISHED'`
  ).bind(mediaPublicId).first();
  if (!row) throw new HttpError(404, 'Accessible media not found');
  return row;
}

export async function submitAccommodationRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Accommodation requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishPublicId !== 'string' || !ID_PATTERN.test(input.parishPublicId)) invalid('Parish is invalid');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Accommodation request authorization required');
  }
  const needSummary = textField(input.needSummary, 'Need summary', {min: 1, max: 400});
  const preferredContact = textField(input.preferredContact, 'Preferred contact', {min: 1, max: 160});
  const consentVersion = textField(input.consentVersion, 'Consent version', {min: 1, max: 40});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-request.v1',
    parish_public_id: input.parishPublicId,
    requester_subject: requester,
    need_summary: needSummary,
    preferred_contact: preferredContact,
    consent_version: consentVersion,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.accommodation-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const accommodationId = `acc-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `acc-cmd-${(await sha256Hex(`${input.requestId}\naccommodation`)).slice(0, 32)}`;
  const result = {
    accommodation_id: accommodationId,
    parish_public_id: input.parishPublicId,
    requester_subject: requester,
    need_summary: needSummary,
    preferred_contact: preferredContact,
    consent_version: consentVersion,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash,
    availability_promised: false
  };
  await database.batch([
    database.prepare(
      `INSERT INTO accommodation_requests(
        id,parish_public_id,requester_subject,need_summary,preferred_contact,consent_version,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(accommodationId, input.parishPublicId, requester, needSummary, preferredContact, consentVersion, contentHash),
    database.prepare(
      `INSERT INTO parish_accessibility_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_ACCOMMODATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
