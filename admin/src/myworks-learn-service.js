import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const RESOURCE_KINDS = new Set(['ARTICLE', 'VIDEO', 'AUDIO', 'GUIDE']);
const SPEAKER_ROLES = new Set(['PRIEST', 'SISTER', 'BROTHER', 'LAY', 'OTHER']);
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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_learn_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'MyWorks learn retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createMyWorksEducationalResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks educational resources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'MyWorks resource authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.resourceKind !== 'string' || !RESOURCE_KINDS.has(input.resourceKind)) invalid('Resource kind is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-educational-resource.v1',
    public_slug: input.publicSlug,
    title,
    summary,
    resource_kind: input.resourceKind,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-resource-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `myw-edu-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myw-learncmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId,
    public_slug: input.publicSlug,
    title,
    summary,
    resource_kind: input.resourceKind,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO myworks_educational_resources(
        id,public_slug,title,summary,resource_kind,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(resourceId, input.publicSlug, title, summary, input.resourceKind, contentHash),
    database.prepare(
      `INSERT INTO myworks_learn_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createMyWorksTestimony(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks testimonies are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'MyWorks testimony authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.speakerRole !== 'string' || !SPEAKER_ROLES.has(input.speakerRole)) invalid('Speaker role is invalid');
  if (!Array.isArray(input.subjectTags) || input.subjectTags.length < 1 || input.subjectTags.length > 12) {
    invalid('Subject tags are invalid');
  }
  const tags = input.subjectTags.map((tag, index) => textField(tag, `Subject tag ${index + 1}`, {min: 1, max: 40}));
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const mediaRef = textField(input.mediaRef, 'Media ref', {min: 8, max: 200});
  const subjectTags = JSON.stringify(tags);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-testimony.v1',
    public_slug: input.publicSlug,
    title,
    subject_tags: tags,
    speaker_role: input.speakerRole,
    media_ref: mediaRef,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-testimony-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const testimonyId = `myw-tes-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myw-learncmd-${(await sha256Hex(`${input.requestId}\ntestimony`)).slice(0, 32)}`;
  const result = {
    testimony_id: testimonyId,
    public_slug: input.publicSlug,
    title,
    subject_tags: tags,
    speaker_role: input.speakerRole,
    media_ref: mediaRef,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO myworks_testimonies(
        id,public_slug,title,subject_tags,speaker_role,media_ref,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(testimonyId, input.publicSlug, title, subjectTags, input.speakerRole, mediaRef, contentHash),
    database.prepare(
      `INSERT INTO myworks_learn_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_TESTIMONY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listMyWorksTestimonies(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks testimonies are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,public_slug,title,subject_tags,speaker_role,media_ref,status
     FROM myworks_testimonies
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      testimony_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      subject_tags: row.subject_tags,
      speaker_role: row.speaker_role,
      media_ref: row.media_ref,
      status: row.status
    }))
  };
}

export async function listMyWorksEducationalResources(database) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks educational resources are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,public_slug,title,summary,resource_kind FROM myworks_educational_resources
     WHERE status='PUBLISHED' AND faith_scope='CATHOLIC'
     ORDER BY created_at DESC,id ASC LIMIT 100`
  ).all();
  return {
    items: (rows?.results || []).map((row) => ({
      resource_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      summary: row.summary,
      resource_kind: row.resource_kind
    }))
  };
}

export async function searchMyWorksTestimonies(database, subjectQuery) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks testimonies are temporarily unavailable');
  const needle = textField(subjectQuery, 'Subject query', {min: 1, max: 40}).toLocaleLowerCase('en-US');
  const rows = await database.prepare(
    `SELECT id,public_slug,title,subject_tags,speaker_role,media_ref FROM myworks_testimonies
     WHERE status='PUBLISHED' AND faith_scope='CATHOLIC' AND instr(lower(subject_tags),?)>0
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).bind(needle).all();
  return {
    query: needle,
    items: (rows?.results || []).map((row) => ({
      testimony_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      subject_tags: JSON.parse(row.subject_tags),
      speaker_role: row.speaker_role,
      media_ref: row.media_ref
    }))
  };
}
