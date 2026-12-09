import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const HEX64 = /^[0-9a-f]{64}$/;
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
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Manuscript curation requires owner authorization');
  return subject(actor.subject);
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM manuscript_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Manuscript retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function ingestManuscriptWork(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Manuscripts are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input?.sourceAltered === true) invalid('Source manuscripts must not be altered');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const rightsLabel = textField(input.rightsLabel, 'Rights label', {min: 1, max: 160});
  const provenanceLabel = textField(input.provenanceLabel, 'Provenance label', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-work.v1', public_slug: input.publicSlug, title, rights_label: rightsLabel,
    provenance_label: provenanceLabel, source_altered: 0, status: 'INGESTING', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-work-ingest.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const manuscriptId = `mss-wrk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mss-cmd-${(await sha256Hex(`${input.requestId}\nwork`)).slice(0, 32)}`;
  const result = {
    manuscript_id: manuscriptId, public_slug: input.publicSlug, title, rights_label: rightsLabel,
    provenance_label: provenanceLabel, source_altered: false, status: 'INGESTING', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO manuscript_works(
        id,public_slug,title,rights_label,provenance_label,source_altered,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,'INGESTING','CATHOLIC',?)`
    ).bind(manuscriptId, input.publicSlug, title, rightsLabel, provenanceLabel, contentHash),
    database.prepare(
      `INSERT INTO manuscript_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'INGEST_MANUSCRIPT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function captureManuscriptPage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Manuscript pages are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.manuscriptId !== 'string' || !ID_PATTERN.test(input.manuscriptId)) invalid('Manuscript is invalid');
  const pageOrder = Number(input.pageOrder);
  if (!Number.isInteger(pageOrder) || pageOrder < 1) invalid('Page order is invalid');
  if (typeof input?.imageHash !== 'string' || !HEX64.test(input.imageHash)) invalid('Image hash is invalid');
  const manuscript = await database.prepare(`SELECT id,status FROM manuscript_works WHERE id=?`).bind(input.manuscriptId).first();
  if (!manuscript || !['INGESTING', 'QC', 'READY'].includes(manuscript.status)) throw new HttpError(404, 'Manuscript not found');
  const colorLabel = textField(input.colorLabel, 'Color label', {min: 1, max: 80});
  const scaleLabel = textField(input.scaleLabel, 'Scale label', {min: 1, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-page.v1', manuscript_id: manuscript.id, page_order: pageOrder,
    color_label: colorLabel, scale_label: scaleLabel, image_hash: input.imageHash, status: 'CAPTURED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-page-capture.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const pageId = `mss-pg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mss-cmd-${(await sha256Hex(`${input.requestId}\npage`)).slice(0, 32)}`;
  const result = {
    page_id: pageId, manuscript_id: manuscript.id, page_order: pageOrder, color_label: colorLabel,
    scale_label: scaleLabel, image_hash: input.imageHash, status: 'CAPTURED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO manuscript_pages(
        id,manuscript_id,page_order,color_label,scale_label,image_hash,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CAPTURED','CATHOLIC',?)`
    ).bind(pageId, manuscript.id, pageOrder, colorLabel, scaleLabel, input.imageHash, contentHash),
    database.prepare(`UPDATE manuscript_works SET status='QC' WHERE id=?`).bind(manuscript.id),
    database.prepare(
      `INSERT INTO manuscript_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'CAPTURE_PAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordManuscriptTranscription(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Manuscript transcriptions are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.pageId !== 'string' || !ID_PATTERN.test(input.pageId)) invalid('Page is invalid');
  if (input?.machineSuggestionOnly === false) invalid('Machine text remains suggestion-only until human verification');
  const page = await database.prepare(`SELECT id,status FROM manuscript_pages WHERE id=?`).bind(input.pageId).first();
  if (!page || page.status === 'QC_FAILED') throw new HttpError(404, 'Captured manuscript page not found');
  const diplomaticText = textField(input.diplomaticText, 'Diplomatic text', {min: 1, max: 4000});
  const normalizedText = textField(input.normalizedText, 'Normalized text', {min: 1, max: 4000});
  const uncertaintyNote = textField(input.uncertaintyNote, 'Uncertainty note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-transcription.v1', page_id: page.id, diplomatic_text: diplomaticText,
    normalized_text: normalizedText, uncertainty_note: uncertaintyNote, machine_suggestion_only: 1,
    human_verified: 0, status: 'DRAFT', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-transcription-record.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const transcriptionId = `mss-tr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mss-cmd-${(await sha256Hex(`${input.requestId}\ntranscription`)).slice(0, 32)}`;
  const result = {
    transcription_id: transcriptionId, page_id: page.id, machine_suggestion_only: true, human_verified: false,
    status: 'DRAFT', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO manuscript_transcriptions(
        id,page_id,diplomatic_text,normalized_text,uncertainty_note,machine_suggestion_only,human_verified,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,1,0,'DRAFT','CATHOLIC',?)`
    ).bind(transcriptionId, page.id, diplomaticText, normalizedText, uncertaintyNote, contentHash),
    database.prepare(
      `INSERT INTO manuscript_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'RECORD_TRANSCRIPTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function verifyManuscriptTranscription(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Manuscript transcription verification is temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.transcriptionId !== 'string' || !ID_PATTERN.test(input.transcriptionId)) invalid('Transcription is invalid');
  if (input?.humanVerified !== true) invalid('Transcriptions require human verification');
  const transcription = await database.prepare(
    `SELECT id,status,content_hash FROM manuscript_transcriptions WHERE id=?`
  ).bind(input.transcriptionId).first();
  if (!transcription || transcription.status !== 'DRAFT') throw new HttpError(404, 'Draft transcription not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-transcription-verify.v1', transcription_id: transcription.id,
    human_verified: 1, status: 'VERIFIED', prior_content_hash: transcription.content_hash, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-transcription-verify.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `mss-cmd-${(await sha256Hex(`${input.requestId}\nverify`)).slice(0, 32)}`;
  const result = {
    transcription_id: transcription.id, human_verified: true, status: 'VERIFIED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE manuscript_transcriptions SET human_verified=1, status='VERIFIED', content_hash=? WHERE id=?`
    ).bind(contentHash, transcription.id),
    database.prepare(
      `INSERT INTO manuscript_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'VERIFY_TRANSCRIPTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createManuscriptTranslation(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Manuscript translations are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.transcriptionId !== 'string' || !ID_PATTERN.test(input.transcriptionId)) invalid('Transcription is invalid');
  if (input?.illegibleClaim === true) invalid('Translations must not claim text where the source is illegible');
  if (input?.humanReviewed !== true) invalid('Translations require human review');
  const transcription = await database.prepare(
    `SELECT id,status,human_verified FROM manuscript_transcriptions WHERE id=?`
  ).bind(input.transcriptionId).first();
  if (!transcription || transcription.status !== 'VERIFIED' || transcription.human_verified !== 1) {
    throw new HttpError(404, 'Verified transcription not found');
  }
  const languageLabel = textField(input.languageLabel, 'Language label', {min: 1, max: 80});
  const translationText = textField(input.translationText, 'Translation text', {min: 1, max: 4000});
  const uncertaintyNote = textField(input.uncertaintyNote, 'Uncertainty note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-translation.v1', transcription_id: transcription.id, language_label: languageLabel,
    translation_text: translationText, uncertainty_note: uncertaintyNote, illegible_claim: 0,
    human_reviewed: 1, status: 'REVIEWED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.manuscript-translation-create.v1', request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const translationId = `mss-tl-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `mss-cmd-${(await sha256Hex(`${input.requestId}\ntranslation`)).slice(0, 32)}`;
  const result = {
    translation_id: translationId, transcription_id: transcription.id, language_label: languageLabel,
    illegible_claim: false, human_reviewed: true, status: 'REVIEWED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO manuscript_translations(
        id,transcription_id,language_label,translation_text,uncertainty_note,illegible_claim,human_reviewed,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,0,1,'REVIEWED','CATHOLIC',?)`
    ).bind(translationId, transcription.id, languageLabel, translationText, uncertaintyNote, contentHash),
    database.prepare(
      `INSERT INTO manuscript_commands(id,request_id,request_hash,action,result_json) VALUES(?,?,?,'CREATE_TRANSLATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
