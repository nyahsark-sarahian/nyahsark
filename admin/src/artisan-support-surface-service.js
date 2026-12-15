import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const OBJECT_KEY = /^[A-Za-z0-9][A-Za-z0-9._/-]{7,239}$/;
const DATE_UTC = /^\d{4}-\d{2}-\d{2}$/;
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

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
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

function refuseLiveEmail(input) {
  if (input?.liveEmailSent === true || input?.live_email_sent === true || input?.sendEmail === true) {
    invalid('Live email stays off');
  }
}

function refuseLiveStorage(input) {
  if (input?.liveStorage === true || input?.live_storage === true || input?.fileBytes || input?.file_bytes) {
    invalid('Live storage stays off');
  }
}

function recognitionRow(row) {
  return {
    recognition_id: row.id,
    participant_id: row.participant_id,
    title: row.title,
    body_summary: row.body_summary,
    public_share_consent: Number(row.public_share_consent) === 1,
    status: row.status,
    punitive_comparison: false,
    comparison_rank: null,
    live_email_sent: false,
    faith_scope: row.faith_scope,
    created_at: Number(row.created_at)
  };
}

async function requireRecognitionActor(database, recognitionId, actor) {
  requireActor(actor);
  const recognition = await database.prepare(
    `SELECT r.id, r.participant_id, r.title, r.body_summary, r.public_share_consent, r.status,
            r.faith_scope, r.created_at, p.account_subject
     FROM artisan_recognitions r
     JOIN artisan_participants p ON p.id=r.participant_id
     WHERE r.id=?`
  ).bind(recognitionId).first();
  if (!recognition) throw new HttpError(404, 'Recognition not found');
  if (!isOwner(actor) && actor.subject !== recognition.account_subject) {
    throw new HttpError(403, 'Recognition consent is not allowed');
  }
  return recognition;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_support_surface_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan support-surface retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishArtisanBenefitsResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Benefits resources are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input.certaintyClaim === true || input.certaintyClaim === 1) invalid('Benefits certainty claims are not allowed');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const jurisdictionLabel = textField(input.jurisdictionLabel, 'Jurisdiction', {min: 1, max: 120});
  const sourceLabel = textField(input.sourceLabel, 'Source', {min: 1, max: 160});
  if (typeof input?.sourceDateUtc !== 'string' || !DATE_UTC.test(input.sourceDateUtc)) invalid('Source date is invalid');
  const summary = textField(input.summary, 'Summary', {min: 1, max: 800});
  const counselorReferralLabel = textField(input.counselorReferralLabel, 'Counselor referral', {min: 1, max: 200});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-benefits-resource.v1',
    title, jurisdiction_label: jurisdictionLabel, source_label: sourceLabel,
    source_date_utc: input.sourceDateUtc, summary, counselor_referral_label: counselorReferralLabel,
    certainty_claim: false, status: 'PUBLISHED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-benefits-resource-publish.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `artisan-ben-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\nbenefits`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId, title, jurisdiction_label: jurisdictionLabel, source_label: sourceLabel,
    source_date_utc: input.sourceDateUtc, counselor_referral_label: counselorReferralLabel,
    certainty_claim: false, status: 'PUBLISHED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_benefits_resources(
        id,title,jurisdiction_label,source_label,source_date_utc,summary,counselor_referral_label,
        certainty_claim,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,0,'PUBLISHED','CATHOLIC',?)`
    ).bind(resourceId, title, jurisdictionLabel, sourceLabel, input.sourceDateUtc, summary, counselorReferralLabel, contentHash),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_BENEFITS_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function grantArtisanSupportAccess(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Support grants are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (typeof input?.supportSubject !== 'string' || !SUBJECT_PATTERN.test(input.supportSubject) || UNSAFE.test(input.supportSubject)) {
    invalid('Support subject is invalid');
  }
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-support-grant.v1',
    participant_id: participant.id, support_subject: input.supportSubject, status: 'ACTIVE', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-support-grant.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const grantId = `artisan-sgr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: grantId, participant_id: participant.id, support_subject: input.supportSubject,
    status: 'ACTIVE', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_support_grants(
        id,participant_id,support_subject,status,faith_scope,content_hash
      ) VALUES(?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(grantId, participant.id, input.supportSubject, contentHash),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'GRANT_SUPPORT_ACCESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function revokeArtisanSupportAccess(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Support grants are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.grantId !== 'string' || !ID_PATTERN.test(input.grantId)) invalid('Grant is invalid');
  const grant = await database.prepare(
    'SELECT id,participant_id,support_subject,status FROM artisan_support_grants WHERE id=?'
  ).bind(input.grantId).first();
  if (!grant) throw new HttpError(404, 'Support grant not found');
  if (grant.status !== 'ACTIVE' && grant.status !== 'INVITED') throw new HttpError(409, 'Support grant cannot be revoked from its current status');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-support-grant-revoke.v1',
    grant_id: grant.id, status: 'REVOKED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-support-grant-revoke.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\nrevoke`)).slice(0, 32)}`;
  const result = {
    grant_id: grant.id, participant_id: grant.participant_id, support_subject: grant.support_subject,
    status: 'REVOKED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_support_grants SET status='REVOKED', content_hash=? WHERE id=?`
    ).bind(contentHash, grant.id),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVOKE_SUPPORT_ACCESS',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function sendArtisanSupportMessage(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Support messages are temporarily unavailable');
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.grantId !== 'string' || !ID_PATTERN.test(input.grantId)) invalid('Grant is invalid');
  const grant = await database.prepare(
    'SELECT id,participant_id,status FROM artisan_support_grants WHERE id=?'
  ).bind(input.grantId).first();
  if (!grant || grant.status !== 'ACTIVE') throw new HttpError(404, 'Active support grant not found');
  const bodySummary = textField(input.bodySummary, 'Message body', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-support-message.v1',
    grant_id: grant.id, participant_id: grant.participant_id, body_summary: bodySummary,
    notification_status: 'QUEUED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-support-message.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const messageId = `artisan-smsg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\nmessage`)).slice(0, 32)}`;
  const result = {
    message_id: messageId, grant_id: grant.id, participant_id: grant.participant_id,
    notification_status: 'QUEUED', faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_support_messages(
        id,grant_id,participant_id,body_summary,notification_status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'QUEUED','CATHOLIC',?)`
    ).bind(messageId, grant.id, grant.participant_id, bodySummary, contentHash),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SEND_SUPPORT_MESSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

function benefitsRow(row) {
  return {
    resource_id: row.id,
    title: row.title,
    jurisdiction_label: row.jurisdiction_label,
    source_label: row.source_label,
    source_date_utc: row.source_date_utc,
    counselor_referral_label: row.counselor_referral_label,
    certainty_claim: false,
    status: row.status,
    faith_scope: row.faith_scope,
    live_email_sent: false
  };
}

export async function listArtisanBenefitsResources(database, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Benefits resources are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const listed = await database.prepare(
    `SELECT id,title,jurisdiction_label,source_label,source_date_utc,counselor_referral_label,status,faith_scope
     FROM artisan_benefits_resources WHERE status='PUBLISHED' AND faith_scope='CATHOLIC'
     ORDER BY created_at DESC, id DESC LIMIT 20`
  ).all();
  const items = (listed.results || []).map(benefitsRow);
  return {
    state: items.length ? 'ready' : 'empty',
    certainty_claim: false,
    live_email_sent: false,
    items
  };
}

export async function getArtisanBenefitsResource(database, resourceId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Benefits resources are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof resourceId !== 'string' || !ID_PATTERN.test(resourceId)) invalid('Benefits resource is invalid');
  const row = await database.prepare(
    `SELECT id,title,jurisdiction_label,source_label,source_date_utc,counselor_referral_label,status,faith_scope
     FROM artisan_benefits_resources WHERE id=? AND status='PUBLISHED'`
  ).bind(resourceId).first();
  if (!row) throw new HttpError(404, 'Benefits resource not found');
  return benefitsRow(row);
}

function grantRow(row) {
  return {
    grant_id: row.id,
    participant_id: row.participant_id,
    status: row.status,
    faith_scope: row.faith_scope,
    live_email_sent: false
  };
}

async function requireGrantActor(database, grantId, actor) {
  requireActor(actor);
  const grant = await database.prepare(
    `SELECT g.id, g.participant_id, g.status, g.faith_scope, p.account_subject
     FROM artisan_support_grants g
     JOIN artisan_participants p ON p.id=g.participant_id
     WHERE g.id=?`
  ).bind(grantId).first();
  if (!grant) throw new HttpError(404, 'Support grant not found');
  if (!isOwner(actor) && actor.subject !== grant.account_subject) {
    throw new HttpError(403, 'Support grant is not allowed');
  }
  return grant;
}

export async function listArtisanSupportGrants(database, participantId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Support grants are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const participant = await database.prepare(
    'SELECT id,account_subject FROM artisan_participants WHERE id=?'
  ).bind(participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  if (!isOwner(actor) && actor.subject !== participant.account_subject) {
    throw new HttpError(403, 'Support grant is not allowed');
  }
  const listed = await database.prepare(
    `SELECT id,participant_id,status,faith_scope FROM artisan_support_grants
     WHERE participant_id=? ORDER BY created_at DESC, id DESC`
  ).bind(participant.id).all();
  const items = (listed.results || []).map(grantRow);
  return {
    state: items.length ? 'ready' : 'empty',
    live_email_sent: false,
    items
  };
}

export async function getArtisanSupportGrant(database, grantId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Support grants are temporarily unavailable');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof grantId !== 'string' || !ID_PATTERN.test(grantId)) invalid('Grant is invalid');
  const grant = await requireGrantActor(database, grantId, actor);
  return grantRow(grant);
}

function messageRow(row) {
  return {
    message_id: row.id,
    grant_id: row.grant_id,
    participant_id: row.participant_id,
    body_summary: row.body_summary,
    notification_status: row.notification_status,
    live_email_sent: false,
    faith_scope: row.faith_scope
  };
}

export async function listArtisanSupportMessages(database, participantId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Support messages are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const participant = await database.prepare(
    'SELECT id,account_subject FROM artisan_participants WHERE id=?'
  ).bind(participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  if (!isOwner(actor) && actor.subject !== participant.account_subject) {
    throw new HttpError(403, 'Support message is not allowed');
  }
  const listed = await database.prepare(
    `SELECT id,grant_id,participant_id,body_summary,notification_status,faith_scope
     FROM artisan_support_messages WHERE participant_id=?
     ORDER BY created_at DESC, id DESC`
  ).bind(participant.id).all();
  const items = (listed.results || []).map(messageRow);
  return {
    state: items.length ? 'ready' : 'empty',
    live_email_sent: false,
    items
  };
}

export async function getArtisanSupportMessage(database, messageId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Support messages are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof messageId !== 'string' || !ID_PATTERN.test(messageId)) invalid('Message is invalid');
  const row = await database.prepare(
    `SELECT m.id, m.grant_id, m.participant_id, m.body_summary, m.notification_status, m.faith_scope,
            p.account_subject
     FROM artisan_support_messages m
     JOIN artisan_participants p ON p.id=m.participant_id
     WHERE m.id=?`
  ).bind(messageId).first();
  if (!row) throw new HttpError(404, 'Support message not found');
  if (!isOwner(actor) && actor.subject !== row.account_subject) {
    throw new HttpError(403, 'Support message is not allowed');
  }
  return messageRow(row);
}

function portfolioRow(row) {
  return {
    item_id: row.id,
    participant_id: row.participant_id,
    title: row.title,
    visibility: row.visibility,
    public_consent: Number(row.public_consent) === 1,
    storefront_target: row.storefront_target || null,
    file_uploaded: false,
    live_storage: false,
    live_email_sent: false,
    faith_scope: row.faith_scope,
    created_at: Number(row.created_at)
  };
}

async function requirePortfolioActor(database, itemId, actor) {
  requireActor(actor);
  const item = await database.prepare(
    `SELECT i.id, i.participant_id, i.title, i.visibility, i.public_consent, i.storefront_target,
            i.faith_scope, i.created_at, p.account_subject
     FROM artisan_portfolio_items i
     JOIN artisan_participants p ON p.id=i.participant_id
     WHERE i.id=?`
  ).bind(itemId).first();
  if (!item) throw new HttpError(404, 'Portfolio item not found');
  if (!isOwner(actor) && actor.subject !== item.account_subject) {
    throw new HttpError(403, 'Portfolio consent is not allowed');
  }
  return item;
}

export async function listArtisanPortfolioItems(database, participantId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Portfolio items are temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const participant = await database.prepare(
    'SELECT id,account_subject FROM artisan_participants WHERE id=?'
  ).bind(participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  if (!isOwner(actor) && actor.subject !== participant.account_subject) {
    throw new HttpError(403, 'Portfolio consent is not allowed');
  }
  const listed = await database.prepare(
    `SELECT id,participant_id,title,visibility,public_consent,storefront_target,faith_scope,created_at
     FROM artisan_portfolio_items WHERE participant_id=? ORDER BY created_at DESC, id DESC`
  ).bind(participant.id).all();
  const items = (listed.results || []).map(portfolioRow);
  return {
    state: items.length ? 'ready' : 'empty',
    file_uploaded: false,
    live_storage: false,
    live_email_sent: false,
    items
  };
}

export async function getArtisanPortfolioItem(database, itemId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Portfolio items are temporarily unavailable');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  if (typeof itemId !== 'string' || !ID_PATTERN.test(itemId)) invalid('Portfolio item is invalid');
  const item = await requirePortfolioActor(database, itemId, actor);
  return portfolioRow(item);
}

export async function addArtisanPortfolioItem(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Portfolio items are temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (typeof input?.objectKey !== 'string' || !OBJECT_KEY.test(input.objectKey)) invalid('Object key is invalid');
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-portfolio-item.v1',
    participant_id: participant.id, title, object_key: input.objectKey,
    visibility: 'PRIVATE', public_consent: false, storefront_target: null, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-portfolio-item-add.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const itemId = `artisan-pfo-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\nportfolio`)).slice(0, 32)}`;
  const result = {
    item_id: itemId, participant_id: participant.id, title, object_key: input.objectKey,
    visibility: 'PRIVATE', public_consent: false, file_uploaded: false, live_storage: false,
    live_email_sent: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_portfolio_items(
        id,participant_id,title,object_key,visibility,public_consent,storefront_target,faith_scope,content_hash
      ) VALUES(?,?,?,?,'PRIVATE',0,NULL,'CATHOLIC',?)`
    ).bind(itemId, participant.id, title, input.objectKey, contentHash),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADD_PORTFOLIO_ITEM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function setArtisanPortfolioConsent(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Portfolio consent is temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key || input?.storefrontTarget || input?.storefront_target);
  refuseLiveEmail(input);
  refuseLiveStorage(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.itemId !== 'string' || !ID_PATTERN.test(input.itemId)) invalid('Portfolio item is invalid');
  const item = await requirePortfolioActor(database, input.itemId, actor);
  const publicConsent = input.publicConsent === true || input.publicConsent === 1;
  const storefrontTarget = publicConsent ? (input.storefrontTarget || input.storefront_target) : null;
  if (publicConsent && storefrontTarget !== 'CATHOLIC_CHRISTIAN') {
    invalid('Storefront target is required for public consent');
  }
  const visibility = publicConsent ? 'CONSENT_REQUIRED' : 'PRIVATE';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-portfolio-consent.v1',
    item_id: item.id, visibility, public_consent: publicConsent,
    storefront_target: storefrontTarget, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-portfolio-consent.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\nconsent`)).slice(0, 32)}`;
  const result = {
    item_id: item.id, visibility, public_consent: publicConsent,
    storefront_target: storefrontTarget, file_uploaded: false, live_storage: false,
    live_email_sent: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_portfolio_items
       SET visibility=?, public_consent=?, storefront_target=?, content_hash=?
       WHERE id=?`
    ).bind(visibility, publicConsent ? 1 : 0, storefrontTarget, contentHash, item.id),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SET_PORTFOLIO_CONSENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listArtisanRecognitions(database, participantId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Recognition is temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const participant = await database.prepare(
    'SELECT id,account_subject FROM artisan_participants WHERE id=?'
  ).bind(participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  if (!isOwner(actor) && actor.subject !== participant.account_subject) {
    throw new HttpError(403, 'Recognition consent is not allowed');
  }
  const listed = await database.prepare(
    `SELECT id,participant_id,title,body_summary,public_share_consent,status,faith_scope,created_at
     FROM artisan_recognitions WHERE participant_id=? ORDER BY created_at DESC, id DESC`
  ).bind(participant.id).all();
  const items = (listed.results || []).map(recognitionRow);
  return {
    state: items.length ? 'ready' : 'empty',
    punitive_comparison: false,
    live_email_sent: false,
    items
  };
}

export async function getArtisanRecognition(database, recognitionId, actor, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Recognition is temporarily unavailable');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof recognitionId !== 'string' || !ID_PATTERN.test(recognitionId)) invalid('Recognition is invalid');
  const recognition = await requireRecognitionActor(database, recognitionId, actor);
  return recognitionRow(recognition);
}

export async function offerArtisanRecognition(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Recognition is temporarily unavailable');
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (input.comparisonRank != null) invalid('Punitive recognition ranking is not allowed');
  const participant = await database.prepare('SELECT id FROM artisan_participants WHERE id=?').bind(input.participantId).first();
  if (!participant) throw new HttpError(404, 'Participant not found');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const bodySummary = textField(input.bodySummary, 'Body', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-recognition.v1',
    participant_id: participant.id, title, body_summary: bodySummary,
    public_share_consent: false, comparison_rank: null, status: 'OFFERED', faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-recognition-offer.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const recognitionId = `artisan-rec-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\nrecognition`)).slice(0, 32)}`;
  const result = {
    recognition_id: recognitionId, participant_id: participant.id, title,
    public_share_consent: false, status: 'OFFERED', punitive_comparison: false,
    live_email_sent: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_recognitions(
        id,participant_id,title,body_summary,public_share_consent,comparison_rank,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,0,NULL,'OFFERED','CATHOLIC',?)`
    ).bind(recognitionId, participant.id, title, bodySummary, contentHash),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OFFER_RECOGNITION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function setArtisanRecognitionConsent(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Recognition consent is temporarily unavailable');
  requireActor(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.recognitionId !== 'string' || !ID_PATTERN.test(input.recognitionId)) invalid('Recognition is invalid');
  const recognition = await requireRecognitionActor(database, input.recognitionId, actor);
  const publicShare = input.publicShareConsent === true || input.publicShareConsent === 1;
  const status = publicShare ? 'ACCEPTED' : 'DECLINED_PUBLIC';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-recognition-consent.v1',
    recognition_id: recognition.id, public_share_consent: publicShare, status, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-recognition-consent.v1',
    request_id: input.requestId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `artisan-ssc-${(await sha256Hex(`${input.requestId}\nrecconsent`)).slice(0, 32)}`;
  const result = {
    recognition_id: recognition.id, public_share_consent: publicShare, status,
    punitive_comparison: false, live_email_sent: false, faith_scope: 'CATHOLIC', content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE artisan_recognitions SET public_share_consent=?, status=?, content_hash=? WHERE id=?`
    ).bind(publicShare ? 1 : 0, status, contentHash, recognition.id),
    database.prepare(
      `INSERT INTO artisan_support_surface_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SET_RECOGNITION_CONSENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
