import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const REGION_PATTERN = /^[A-Z]{2}(?:-[A-Z0-9]{1,8}){0,2}$/;
const RESOURCE_KINDS = new Set(['PRAYER', 'SCRIPTURE', 'SAFETY', 'CONTACT', 'OTHER']);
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
    'SELECT request_hash,result_json FROM support_toolkit_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Support toolkit retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishPctResource(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support toolkit resources are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Support toolkit authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.resourceKind !== 'string' || !RESOURCE_KINDS.has(input.resourceKind)) invalid('Resource kind is invalid');
  if (input.discreetMode !== true && input.discreetMode !== false) invalid('Discreet mode is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.pct-resource.v1',
    public_slug: input.publicSlug,
    title,
    summary,
    resource_kind: input.resourceKind,
    discreet_mode: input.discreetMode ? 1 : 0,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.pct-resource-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const resourceId = `pct-res-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `pct-cmd-${(await sha256Hex(`${input.requestId}\nresource`)).slice(0, 32)}`;
  const result = {
    resource_id: resourceId,
    public_slug: input.publicSlug,
    title,
    summary,
    resource_kind: input.resourceKind,
    discreet_mode: !!input.discreetMode,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO pct_resources(
        id,public_slug,title,summary,resource_kind,discreet_mode,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(resourceId, input.publicSlug, title, summary, input.resourceKind, input.discreetMode ? 1 : 0, contentHash),
    database.prepare(
      `INSERT INTO support_toolkit_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_RESOURCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listPctResources(database, {discreetOnly} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Support toolkit resources are temporarily unavailable');
  const rows = discreetOnly
    ? await database.prepare(
      `SELECT id AS resource_id,public_slug,title,summary,resource_kind,discreet_mode,status,faith_scope
       FROM pct_resources WHERE status='PUBLISHED' AND discreet_mode=1
       ORDER BY resource_kind,title,id`
    ).all()
    : await database.prepare(
      `SELECT id AS resource_id,public_slug,title,summary,resource_kind,discreet_mode,status,faith_scope
       FROM pct_resources WHERE status='PUBLISHED'
       ORDER BY discreet_mode DESC,resource_kind,title,id`
    ).all();
  return {items: rows?.results || [], faith_scope: 'CATHOLIC'};
}

export async function publishPctCommunicationGuide(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Communication guides are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Support toolkit authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const guideBody = textField(input.guideBody, 'Guide body', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.pct-communication-guide.v1',
    public_slug: input.publicSlug,
    title,
    summary,
    guide_body: guideBody,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.pct-guide-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const guideId = `pct-gde-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `pct-cmd-${(await sha256Hex(`${input.requestId}\nguide`)).slice(0, 32)}`;
  const result = {
    guide_id: guideId,
    public_slug: input.publicSlug,
    title,
    summary,
    guide_body: guideBody,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    law_evasion: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO pct_communication_guides(
        id,public_slug,title,summary,guide_body,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(guideId, input.publicSlug, title, summary, guideBody, contentHash),
    database.prepare(
      `INSERT INTO support_toolkit_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_GUIDE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listPctCommunicationGuides(database) {
  if (!database?.prepare) throw new HttpError(503, 'Communication guides are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id AS guide_id,public_slug,title,summary,guide_body,status,faith_scope
     FROM pct_communication_guides WHERE status='PUBLISHED' ORDER BY title,id`
  ).all();
  return {items: rows?.results || [], faith_scope: 'CATHOLIC', law_evasion: false};
}

export async function submitPctSupportRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Support requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.regionCode !== 'string' || !REGION_PATTERN.test(input.regionCode)) invalid('Region is invalid');
  if (input.anonymous !== true && input.anonymous !== false) invalid('Anonymous flag is invalid');
  const needSummary = textField(input.needSummary, 'Need summary', {min: 1, max: 400});
  const preferredContact = textField(input.preferredContact, 'Preferred contact', {min: 0, max: 160, allowEmpty: true});
  let requesterSubject = null;
  if (!input.anonymous) {
    requesterSubject = subject(input.requesterSubject || actor.subject);
    if (actor.subject !== actor.ownerSubject && actor.subject !== requesterSubject) {
      throw new HttpError(403, 'Support request authorization required');
    }
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.pct-support-request.v1',
    requester_subject: requesterSubject,
    anonymous_allowed: input.anonymous ? 1 : 0,
    region_code: input.regionCode,
    need_summary: needSummary,
    preferred_contact: preferredContact,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.pct-support-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const supportId = `pct-sup-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `pct-cmd-${(await sha256Hex(`${input.requestId}\nsupport`)).slice(0, 32)}`;
  const result = {
    support_request_id: supportId,
    region_code: input.regionCode,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    safety_guaranteed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO pct_support_requests(
        id,requester_subject,anonymous_allowed,region_code,need_summary,preferred_contact,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(supportId, requesterSubject, input.anonymous ? 1 : 0, input.regionCode, needSummary, preferredContact, contentHash),
    database.prepare(
      `INSERT INTO support_toolkit_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_SUPPORT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
