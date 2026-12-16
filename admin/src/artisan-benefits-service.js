import {HttpError} from './http.js';
import {publishArtisanBenefitsResource as publishBenefitsResourceOnSupportSurface} from './artisan-support-surface-service.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

export async function createArtisanBenefitsResource(database, input, actor) {
  // Compatibility wrapper: 0109 publishes resources in one owner command.
  return publishBenefitsResourceOnSupportSurface(database, {
    requestId: input.requestId,
    title: input.title,
    jurisdictionLabel: input.jurisdictionCode || input.jurisdictionLabel,
    sourceLabel: input.sourceLabel,
    sourceDateUtc: input.sourceDateUtc || input.source_date_utc,
    summary: input.summary,
    counselorReferralLabel: input.counselorLabel || input.counselorReferralLabel || 'Qualified disability benefits counselor',
    certaintyClaim: input.eligibilityCertainty === true || input.certaintyClaim === true
  }, actor);
}

export async function publishArtisanBenefitsResource(database, input, actor) {
  // Existing 0109 path already inserts as PUBLISHED; keep an explicit alias for callers.
  if (typeof input?.resourceId === 'string' && ID_PATTERN.test(input.resourceId)) {
    const row = await database.prepare(
      `SELECT id,status,title,jurisdiction_label,source_label,source_date_utc,certainty_claim
       FROM artisan_benefits_resources WHERE id=?`
    ).bind(input.resourceId).first();
    if (!row) throw new HttpError(404, 'Benefits resource not found');
    if (row.status !== 'PUBLISHED') throw new HttpError(409, 'Only published benefits resources are listed');
    return {
      resource_id: row.id,
      status: row.status,
      eligibility_certainty: false,
      certainty_claim: false,
      notice: 'Published for participant education. No benefits claim is presented as certainty.',
      idempotent: true
    };
  }
  return createArtisanBenefitsResource(database, input, actor);
}

export async function listArtisanBenefitsResources(database, jurisdictionCode) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan benefits resources are temporarily unavailable');
  const jurisdiction = textField(jurisdictionCode, 'Jurisdiction', {min: 1, max: 120});
  const rows = await database.prepare(
    `SELECT id,title,jurisdiction_label,source_label,source_date_utc,summary,counselor_referral_label,created_at
     FROM artisan_benefits_resources
     WHERE status='PUBLISHED' AND jurisdiction_label=?
     ORDER BY source_date_utc DESC,id ASC`
  ).bind(jurisdiction).all();
  return {
    jurisdiction_code: jurisdiction,
    eligibility_certainty: false,
    notice: 'Educational resources only. Ask a qualified benefits counselor for personal advice.',
    items: (rows?.results ?? rows ?? []).map((row) => ({
      resource_id: row.id,
      jurisdiction_label: row.jurisdiction_label,
      title: row.title,
      summary: row.summary,
      source_label: row.source_label,
      source_date_utc: row.source_date_utc,
      counselor_referral_label: row.counselor_referral_label,
      eligibility_certainty: false,
      created_at: Number(row.created_at)
    }))
  };
}

export async function createArtisanBenefitsReferral(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Artisan benefits resources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (input.eligibilityDecided === true) {
    throw new HttpError(409, 'Benefits referrals must not decide eligibility');
  }
  const participant = await database.prepare(
    'SELECT id,account_subject FROM artisan_participants WHERE id=?'
  ).bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const isOwner = actor.subject === actor.ownerSubject;
  const isSelf = participant.account_subject && actor.subject === participant.account_subject;
  if (!isOwner && !isSelf) throw new HttpError(403, 'Participant authorization required');
  let resourceId = null;
  let counselorFromResource = null;
  if (input.resourceId != null && input.resourceId !== '') {
    if (typeof input.resourceId !== 'string' || !ID_PATTERN.test(input.resourceId)) invalid('Resource is invalid');
    const resource = await database.prepare(
      `SELECT id,status,counselor_referral_label FROM artisan_benefits_resources WHERE id=?`
    ).bind(input.resourceId).first();
    if (!resource || resource.status !== 'PUBLISHED') throw new HttpError(404, 'Benefits resource not found');
    resourceId = resource.id;
    counselorFromResource = resource.counselor_referral_label;
  }
  const counselorLabel = textField(
    input.counselorLabel || counselorFromResource || 'Qualified disability benefits counselor',
    'Counselor label',
    {min: 1, max: 200}
  );
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-benefits-referral.v1',
    participant_id: input.participantId,
    resource_id: resourceId,
    counselor_label: counselorLabel,
    status: 'QUEUED',
    live_email_sent: false,
    eligibility_decided: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-benefits-referral-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_benefits_referral_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Benefits referral retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `artisan-benref-${(await sha256Hex(input.requestId)).slice(0, 28)}`;
  const commandId = `artisan-benrefcmd-${(await sha256Hex(`${input.requestId}\nreferral`)).slice(0, 32)}`;
  const result = {
    referral_id: id,
    participant_id: input.participantId,
    resource_id: resourceId,
    counselor_label: counselorLabel,
    status: 'QUEUED',
    live_email_sent: false,
    eligibility_decided: false,
    notice: 'Referral queued for a qualified counselor. No eligibility decision was made. Live email stays off.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_benefits_referrals(
        id,participant_id,resource_id,counselor_label,status,live_email_sent,eligibility_decided,content_hash
      ) VALUES(?,?,?,?,'QUEUED',0,0,?)`
    ).bind(id, input.participantId, resourceId, counselorLabel, contentHash),
    database.prepare(
      `INSERT INTO artisan_benefits_referral_commands(
        id,referral_id,request_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,'CREATE_REFERRAL',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

function requireActor(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  return actor.subject;
}

function isOwner(actor) {
  return Boolean(actor?.subject && actor.subject === actor.ownerSubject);
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian' && storefrontKey !== 'UNASSIGNED') {
    throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  }
}

function referralRow(row) {
  return {
    referral_id: row.id,
    resource_id: row.resource_id,
    counselor_label: row.counselor_label,
    status: row.status,
    live_email_sent: false,
    eligibility_decided: false
  };
}

export async function listArtisanBenefitsReferrals(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan benefits resources are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  if (input?.liveEmailSent === true || input?.eligibilityDecided === true) {
    invalid('Live email and eligibility decisions stay off');
  }
  const listed = isOwner(actor)
    ? await database.prepare(
      `SELECT id,resource_id,counselor_label,status
       FROM artisan_benefits_referrals
       ORDER BY created_at DESC, id DESC LIMIT 20`
    ).all()
    : await database.prepare(
      `SELECT r.id,r.resource_id,r.counselor_label,r.status
       FROM artisan_benefits_referrals r
       JOIN artisan_participants p ON p.id=r.participant_id
       WHERE p.account_subject=?
       ORDER BY r.created_at DESC, r.id DESC LIMIT 20`
    ).bind(actor.subject).all();
  const items = (listed.results || []).map(referralRow);
  return {state: items.length ? 'ready' : 'empty', live_email_sent: false, eligibility_decided: false, items};
}

export async function getArtisanBenefitsReferral(database, referralId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Artisan benefits resources are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  if (typeof referralId !== 'string' || !ID_PATTERN.test(referralId)) invalid('Referral is invalid');
  const row = await database.prepare(
    `SELECT r.id,r.resource_id,r.counselor_label,r.status,p.account_subject
     FROM artisan_benefits_referrals r
     JOIN artisan_participants p ON p.id=r.participant_id
     WHERE r.id=?`
  ).bind(referralId).first();
  if (!row) throw new HttpError(404, 'Benefits referral not found');
  if (!isOwner(actor) && actor.subject !== row.account_subject) {
    throw new HttpError(403, 'Benefits referral is not allowed');
  }
  return referralRow(row);
}
