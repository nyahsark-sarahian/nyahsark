import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const KINDS = new Set(['DISCUSSION', 'ANNOUNCEMENT']);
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

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Author subject is invalid');
  return value;
}

async function requireActiveMember(database, familyId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Family membership authorization required');
  return row;
}

export async function createFamilyPost(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family forum is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (!KINDS.has(input.postKind || 'DISCUSSION')) invalid('Post kind is invalid');
  const authorSubject = subject(input.authorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== authorSubject) {
    throw new HttpError(403, 'Family forum authorization required');
  }
  await requireActiveMember(database, input.familyId, authorSubject);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const bodyText = textField(input.bodyText, 'Body', {min: 1, max: 2000});
  const postKind = input.postKind || 'DISCUSSION';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-post.v1',
    family_id: input.familyId,
    author_subject: authorSubject,
    post_kind: postKind,
    title,
    body_text: bodyText,
    visibility: 'FAMILY_ONLY',
    moderation_state: 'VISIBLE',
    faith_inferred: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-post-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_forum_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family post retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const postId = `family-post-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `family-fcmd-${(await sha256Hex(`${input.requestId}\npost`)).slice(0, 32)}`;
  const result = {
    post_id: postId,
    family_id: input.familyId,
    author_subject: authorSubject,
    post_kind: postKind,
    title,
    body_text: bodyText,
    visibility: 'FAMILY_ONLY',
    moderation_state: 'VISIBLE',
    faith_inferred: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_posts(
        id,family_id,author_subject,post_kind,title,body_text,visibility,moderation_state,content_hash
      ) VALUES(?,?,?,?,?,?,'FAMILY_ONLY','VISIBLE',?)`
    ).bind(postId, input.familyId, authorSubject, postKind, title, bodyText, contentHash),
    database.prepare(
      `INSERT INTO family_forum_commands(id,family_id,post_id,comment_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,NULL,?,?,'CREATE_POST',?)`
    ).bind(commandId, input.familyId, postId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createFamilyPostComment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family forum is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (typeof input?.postId !== 'string' || !ID_PATTERN.test(input.postId)) invalid('Post is invalid');
  const authorSubject = subject(input.authorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== authorSubject) {
    throw new HttpError(403, 'Family forum authorization required');
  }
  await requireActiveMember(database, input.familyId, authorSubject);
  const post = await database.prepare(
    `SELECT id,family_id,moderation_state FROM family_posts WHERE id=?`
  ).bind(input.postId).first();
  if (!post || post.family_id !== input.familyId) throw new HttpError(404, 'Family post not found');
  if (post.moderation_state !== 'VISIBLE') throw new HttpError(409, 'Family post is not open for comments');
  const bodyText = textField(input.bodyText, 'Comment', {min: 1, max: 1000});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-post-comment.v1',
    family_id: input.familyId,
    post_id: input.postId,
    author_subject: authorSubject,
    body_text: bodyText,
    moderation_state: 'VISIBLE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-post-comment-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_forum_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family comment retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commentId = `family-cmt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `family-fcmd-${(await sha256Hex(`${input.requestId}\ncomment`)).slice(0, 32)}`;
  const result = {
    comment_id: commentId,
    post_id: input.postId,
    family_id: input.familyId,
    author_subject: authorSubject,
    body_text: bodyText,
    moderation_state: 'VISIBLE',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_post_comments(
        id,post_id,family_id,author_subject,body_text,moderation_state,content_hash
      ) VALUES(?,?,?,?,?,'VISIBLE',?)`
    ).bind(commentId, input.postId, input.familyId, authorSubject, bodyText, contentHash),
    database.prepare(
      `INSERT INTO family_forum_commands(id,family_id,post_id,comment_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,?,'CREATE_COMMENT',?)`
    ).bind(commandId, input.familyId, input.postId, commentId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFamilyPosts(database, familyId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family forum is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof familyId !== 'string' || !ID_PATTERN.test(familyId)) throw new HttpError(404, 'Family not found');
  if (actor.subject !== actor.ownerSubject) {
    await requireActiveMember(database, familyId, actor.subject);
  }
  const rows = await database.prepare(
    `SELECT id,family_id,author_subject,post_kind,title,body_text,visibility,moderation_state,created_at
     FROM family_posts
     WHERE family_id=? AND moderation_state='VISIBLE'
     ORDER BY created_at DESC
     LIMIT 50`
  ).bind(familyId).all();
  return {
    family_id: familyId,
    items: (rows.results || []).map((row) => ({
      post_id: row.id,
      author_subject: row.author_subject,
      post_kind: row.post_kind,
      title: row.title,
      body_text: row.body_text,
      visibility: row.visibility,
      moderation_state: row.moderation_state,
      created_at: Number(row.created_at),
      faith_inferred: false
    })),
    has_more: false,
    faith_inferred: false
  };
}
