import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const STOREFRONTS = new Set(['CATHOLIC_CHRISTIAN', 'HEBREW_JEWISH']);
const CLASSIFICATIONS = new Set(['NEUTRAL', 'CATHOLIC_RELIGIOUS', 'JEWISH_RELIGIOUS_CULTURAL']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

export async function createArtisanArtifact(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.submissionId !== 'string' || !ID_PATTERN.test(input.submissionId)) invalid('Submission is invalid');
  const title = textField(input.title, 'Artifact title', {min: 1, max: 200});
  const submission = await database.prepare(
    `SELECT id,participant_id,status FROM artisan_submissions WHERE id=?`
  ).bind(input.submissionId).first();
  if (!submission) throw new HttpError(404, 'Submission not found');
  if (submission.status !== 'APPROVED') throw new HttpError(409, 'Only QC-approved submissions can become artifacts');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-artifact.v1',
    submission_id: input.submissionId,
    participant_id: submission.participant_id,
    title,
    rights_status: 'PENDING',
    consent_status: 'NONE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-artifact-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan artifact retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-artf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-cbcmd-${(await sha256Hex(`${input.requestId}\nartifact`)).slice(0, 32)}`;
  const result = {
    artifact_id: id,
    submission_id: input.submissionId,
    participant_id: submission.participant_id,
    title,
    rights_status: 'PENDING',
    consent_status: 'NONE',
    catalog_unassigned: true,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_artifacts(
          id,submission_id,participant_id,title,rights_status,consent_status,content_hash
        ) VALUES(?,?,?,?,'PENDING','NONE',?)`
      ).bind(id, input.submissionId, submission.participant_id, title, contentHash),
      database.prepare(
        `INSERT INTO artisan_catalog_bridge_commands(
          id,artifact_id,publication_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,NULL,?,?,'CREATE_ARTIFACT',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Artifact already exists for this submission');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function createArtisanCatalogPublication(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan catalog bridge is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.artifactId !== 'string' || !ID_PATTERN.test(input.artifactId)) invalid('Artifact is invalid');
  if (!STOREFRONTS.has(input.storefrontKey)) invalid('Storefront target is invalid');
  if (!CLASSIFICATIONS.has(input.contentClassification || 'NEUTRAL')) invalid('Content classification is invalid');
  if (input.storefrontKey === 'CATHOLIC_CHRISTIAN' && input.contentClassification === 'JEWISH_RELIGIOUS_CULTURAL') {
    invalid('Jewish religious/cultural content cannot target the Catholic storefront');
  }
  if (input.storefrontKey === 'HEBREW_JEWISH' && input.contentClassification === 'CATHOLIC_RELIGIOUS') {
    invalid('Catholic religious content cannot target the Hebrew/Jewish storefront');
  }
  const publicTitle = input.publicTitle == null || input.publicTitle === ''
    ? ''
    : textField(input.publicTitle, 'Public title', {min: 1, max: 200});
  const artifact = await database.prepare(
    'SELECT id,rights_status,consent_status FROM artisan_artifacts WHERE id=?'
  ).bind(input.artifactId).first();
  if (!artifact) throw new HttpError(404, 'Artifact not found');
  if (artifact.rights_status === 'BLOCKED') throw new HttpError(409, 'Artifact rights are blocked');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-catalog-publication.v1',
    artifact_id: input.artifactId,
    storefront_key: input.storefrontKey,
    status: 'DRAFT',
    content_classification: input.contentClassification || 'NEUTRAL',
    public_title: publicTitle
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-catalog-publication-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_catalog_bridge_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan publication retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-pub-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-cbcmd-${(await sha256Hex(`${input.requestId}\npublication`)).slice(0, 32)}`;
  const result = {
    publication_id: id,
    artifact_id: input.artifactId,
    storefront_key: input.storefrontKey,
    status: 'DRAFT',
    content_classification: input.contentClassification || 'NEUTRAL',
    public_title: publicTitle,
    published: false,
    dual_default: false,
    content_version: 1,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_catalog_publications(
          id,artifact_id,storefront_key,status,content_classification,public_title,content_version,content_hash
        ) VALUES(?,?,?,'DRAFT',?,?,1,?)`
      ).bind(
        id, input.artifactId, input.storefrontKey,
        input.contentClassification || 'NEUTRAL', publicTitle, contentHash
      ),
      database.prepare(
        `INSERT INTO artisan_catalog_bridge_commands(
          id,artifact_id,publication_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'CREATE_PUBLICATION',?)`
      ).bind(commandId, input.artifactId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Publication already exists for this storefront target');
    throw error;
  }
  return {...result, idempotent: false};
}
