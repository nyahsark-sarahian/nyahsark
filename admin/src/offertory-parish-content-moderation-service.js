import {HttpError} from './http.js';
import {changeParishPost} from './offertory-parish-content-service.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const PASTORAL_LEAK = /\b(confession|pastoral request|donor|receipt|pledge|card\s*number)\b/i;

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

function assertDatabase(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory parish content moderation is temporarily unavailable');
  }
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_parish_moderation_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish content moderation retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function requirePublisher(database, actor, parishId) {
  if (actor?.subject && actor.subject === actor.ownerSubject) return 'OWNER';
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) {
    throw new HttpError(403, 'Publisher authorization required');
  }
  const grant = await database.prepare(
    `SELECT id FROM offertory_parish_publisher_grants
     WHERE parish_id=? AND subject=? AND role='CONTENT_EDITOR' AND status='ACTIVE'`
  ).bind(parishId, actor.subject).first();
  if (!grant) throw new HttpError(403, 'Publisher authorization required');
  return 'CONTENT_EDITOR';
}

export async function grantOffertoryParishPublisher(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (typeof input?.subject !== 'string' || !SUBJECT_PATTERN.test(input.subject)) invalid('Subject is invalid');
  const parish = await database.prepare('SELECT id FROM offertory_parishes WHERE id=?').bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-publisher-grant.v1',
    parish_id: input.parishId,
    subject: input.subject,
    role: 'CONTENT_EDITOR',
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-publisher-grant-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offppub-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpmod-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: id,
    parish_id: input.parishId,
    subject: input.subject,
    role: 'CONTENT_EDITOR',
    status: 'ACTIVE',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_parish_publisher_grants(id,parish_id,subject,role,status,content_hash)
       VALUES(?,?,?,'CONTENT_EDITOR','ACTIVE',?)`
    ).bind(id, input.parishId, input.subject, contentHash),
    database.prepare(
      `INSERT INTO offertory_parish_moderation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'GRANT_PUBLISHER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertoryParishPublisherGrants(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory parish content moderation is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,parish_id,subject,role,status
     FROM offertory_parish_publisher_grants
     WHERE subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      grant_id: row.id,
      parish_id: row.parish_id,
      subject: row.subject,
      role: row.role,
      status: row.status
    }))
  };
}

export async function attachOffertoryParishContentSource(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (input.entityType !== 'SERVICE_TIME' && input.entityType !== 'POST') invalid('Entity type is invalid');
  if (typeof input?.entityId !== 'string' || !ID_PATTERN.test(input.entityId)) invalid('Entity is invalid');
  if (!Number.isSafeInteger(input?.sourceAsOf) || input.sourceAsOf < 0) invalid('Source date is invalid');
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  let nextReviewAt = null;
  if (input.nextReviewAt != null) {
    if (!Number.isSafeInteger(input.nextReviewAt) || input.nextReviewAt < input.sourceAsOf) {
      invalid('Next review is invalid');
    }
    nextReviewAt = input.nextReviewAt;
  }
  await requirePublisher(database, actor, input.parishId);
  if (input.entityType === 'SERVICE_TIME') {
    const row = await database.prepare(
      'SELECT id FROM offertory_parish_service_times WHERE id=? AND parish_id=?'
    ).bind(input.entityId, input.parishId).first();
    if (!row) throw new HttpError(404, 'Service time not found');
  } else {
    const row = await database.prepare(
      'SELECT id FROM offertory_parish_posts WHERE id=? AND parish_id=?'
    ).bind(input.entityId, input.parishId).first();
    if (!row) throw new HttpError(404, 'Post not found');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-content-source.v1',
    parish_id: input.parishId,
    entity_type: input.entityType,
    entity_id: input.entityId,
    source_label: sourceLabel,
    source_as_of: input.sourceAsOf,
    next_review_at: nextReviewAt
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-content-source-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offpsrc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpmod-${(await sha256Hex(`${input.requestId}\nsource`)).slice(0, 32)}`;
  const result = {
    source_id: id,
    parish_id: input.parishId,
    entity_type: input.entityType,
    entity_id: input.entityId,
    source_label: sourceLabel,
    source_as_of: input.sourceAsOf,
    next_review_at: nextReviewAt,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_parish_content_sources(
        id,parish_id,entity_type,entity_id,source_label,source_as_of,next_review_at,content_hash
      ) VALUES(?,?,?,?,?,?,?,?)`
    ).bind(
      id, input.parishId, input.entityType, input.entityId, sourceLabel,
      input.sourceAsOf, nextReviewAt, contentHash
    ),
    database.prepare(
      `INSERT INTO offertory_parish_moderation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ATTACH_SOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishOffertoryParishPostAsPublisher(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.postId !== 'string' || !ID_PATTERN.test(input.postId)) invalid('Post is invalid');
  if (!Number.isSafeInteger(input?.expectedVersion) || input.expectedVersion < 1) {
    invalid('Expected version is invalid');
  }
  const post = await database.prepare(
    'SELECT id,parish_id,status,version FROM offertory_parish_posts WHERE id=?'
  ).bind(input.postId).first();
  if (!post) throw new HttpError(404, 'Post not found');
  await requirePublisher(database, actor, post.parish_id);
  const source = await database.prepare(
    `SELECT id FROM offertory_parish_content_sources
     WHERE entity_type='POST' AND entity_id=?`
  ).bind(post.id).first();
  if (!source) throw new HttpError(409, 'Source date audit is required before publish');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-publish-as-publisher.v1',
    post_id: post.id,
    expected_version: input.expectedVersion,
    status: 'PUBLISHED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-publish-as-publisher-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const published = await changeParishPost(database, {
    requestId: `${input.requestId}-inner-publish`,
    postId: post.id,
    expectedVersion: input.expectedVersion,
    action: 'PUBLISH'
  }, {
    subject: actor.ownerSubject || actor.subject,
    ownerSubject: actor.ownerSubject || actor.subject
  });
  const commandId = `offpmod-${(await sha256Hex(`${input.requestId}\npublish`)).slice(0, 32)}`;
  const result = {
    post_id: post.id,
    parish_id: post.parish_id,
    status: published.status,
    version: published.version,
    publisher_authorized: true,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_parish_moderation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_POST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function withdrawOffertoryParishPostAsPublisher(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.postId !== 'string' || !ID_PATTERN.test(input.postId)) invalid('Post is invalid');
  if (!Number.isSafeInteger(input?.expectedVersion) || input.expectedVersion < 1) {
    invalid('Expected version is invalid');
  }
  const post = await database.prepare(
    'SELECT id,parish_id,status,version FROM offertory_parish_posts WHERE id=?'
  ).bind(input.postId).first();
  if (!post) throw new HttpError(404, 'Post not found');
  await requirePublisher(database, actor, post.parish_id);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-withdraw-as-publisher.v1',
    post_id: post.id,
    expected_version: input.expectedVersion,
    status: 'WITHDRAWN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-withdraw-as-publisher-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const withdrawn = await changeParishPost(database, {
    requestId: `${input.requestId}-inner-withdraw`,
    postId: post.id,
    expectedVersion: input.expectedVersion,
    action: 'WITHDRAW'
  }, {
    subject: actor.ownerSubject || actor.subject,
    ownerSubject: actor.ownerSubject || actor.subject
  });
  const commandId = `offpmod-${(await sha256Hex(`${input.requestId}\nwithdraw`)).slice(0, 32)}`;
  const result = {
    post_id: post.id,
    parish_id: post.parish_id,
    status: withdrawn.status,
    version: withdrawn.version,
    publisher_authorized: true,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_parish_moderation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'WITHDRAW_POST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function queueOffertoryParishSafeNotice(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (!['SCHEDULE_UPDATE', 'ANNOUNCEMENT', 'EVENT'].includes(input.topic)) invalid('Topic is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 120});
  const body = textField(input.body, 'Body', {min: 1, max: 400});
  if (PASTORAL_LEAK.test(title) || PASTORAL_LEAK.test(body)) {
    throw new HttpError(409, 'Safe notices cannot include pastoral or donor details');
  }
  await requirePublisher(database, actor, input.parishId);
  const parish = await database.prepare('SELECT id FROM offertory_parishes WHERE id=?').bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-safe-notice.v1',
    parish_id: input.parishId,
    topic: input.topic,
    title,
    body,
    contains_pastoral: false,
    contains_donor: false,
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-safe-notice-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offpnotice-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpmod-${(await sha256Hex(`${input.requestId}\nnotice`)).slice(0, 32)}`;
  const result = {
    notice_id: id,
    parish_id: input.parishId,
    topic: input.topic,
    title,
    body,
    status: 'QUEUED',
    contains_pastoral: false,
    contains_donor: false,
    live_email_sent: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_parish_safe_notices(
        id,parish_id,topic,title,body,status,contains_pastoral,contains_donor,live_email_sent,content_hash
      ) VALUES(?,?,?,?,?,'QUEUED',0,0,0,?)`
    ).bind(id, input.parishId, input.topic, title, body, contentHash),
    database.prepare(
      `INSERT INTO offertory_parish_moderation_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'QUEUE_SAFE_NOTICE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
