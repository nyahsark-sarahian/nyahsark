import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const TOPICS = new Set(['PHISHING', 'PASSWORDS', 'DEVICES', 'PRIVACY', 'REPORTING', 'OTHER']);
const CHANNELS = new Set(['EMAIL', 'SMS', 'CHAT', 'SOCIAL', 'OTHER']);
const RISK_LEVELS = new Set(['LOW', 'MEDIUM', 'HIGH', 'UNKNOWN']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const HIGH_MARKERS = [
  /urgent\s+wire/i,
  /gift\s*card/i,
  /verify\s+your\s+password/i,
  /click\s+here\s+immediately/i,
  /suspend(ed|ing)?\s+account/i
];
const MEDIUM_MARKERS = [
  /unexpected\s+invoice/i,
  /confirm\s+your\s+identity/i,
  /limited\s+time\s+offer/i,
  /reset\s+login/i
];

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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM cyber_coach_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Cyber coach retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function assessRisk(excerpt) {
  if (HIGH_MARKERS.some((pattern) => pattern.test(excerpt))) return 'HIGH';
  if (MEDIUM_MARKERS.some((pattern) => pattern.test(excerpt))) return 'MEDIUM';
  if (excerpt.length < 20) return 'UNKNOWN';
  return 'LOW';
}

export async function publishCyberLearningModule(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cyber learning modules are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Cyber learning authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.topic !== 'string' || !TOPICS.has(input.topic)) invalid('Topic is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const summary = textField(input.summary, 'Summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cyber-learning-module.v1',
    public_slug: input.publicSlug,
    title,
    summary,
    topic: input.topic,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cyber-module-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const moduleId = `cyc-mod-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cyc-cmd-${(await sha256Hex(`${input.requestId}\nmodule`)).slice(0, 32)}`;
  const result = {
    module_id: moduleId,
    public_slug: input.publicSlug,
    title,
    summary,
    topic: input.topic,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO cyber_learning_modules(
        id,public_slug,title,summary,topic,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(moduleId, input.publicSlug, title, summary, input.topic, contentHash),
    database.prepare(
      `INSERT INTO cyber_coach_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_MODULE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishCyberGuidance(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cyber guidance is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Cyber guidance authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.riskLevel !== 'string' || !RISK_LEVELS.has(input.riskLevel)) invalid('Risk level is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const guidanceBody = textField(input.guidanceBody, 'Guidance body', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cyber-guidance.v1',
    public_slug: input.publicSlug,
    title,
    risk_level: input.riskLevel,
    guidance_body: guidanceBody,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cyber-guidance-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const guidanceId = `cyc-gde-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cyc-cmd-${(await sha256Hex(`${input.requestId}\nguidance`)).slice(0, 32)}`;
  const result = {
    guidance_id: guidanceId,
    public_slug: input.publicSlug,
    title,
    risk_level: input.riskLevel,
    guidance_body: guidanceBody,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO cyber_guidance_versions(
        id,public_slug,title,risk_level,guidance_body,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(guidanceId, input.publicSlug, title, input.riskLevel, guidanceBody, contentHash),
    database.prepare(
      `INSERT INTO cyber_coach_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_GUIDANCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitCyberCheck(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Cyber message checks are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.channel !== 'string' || !CHANNELS.has(input.channel)) invalid('Channel is invalid');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Cyber check authorization required');
  }
  const redactedExcerpt = textField(input.redactedExcerpt, 'Redacted excerpt', {min: 1, max: 800});
  const assessedRisk = assessRisk(redactedExcerpt);
  const guidance = await database.prepare(
    `SELECT id,title,guidance_body,risk_level FROM cyber_guidance_versions
     WHERE status='PUBLISHED' AND risk_level=? ORDER BY created_at DESC,id LIMIT 1`
  ).bind(assessedRisk).first();
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cyber-check.v1',
    requester_subject: requester,
    channel: input.channel,
    redacted_excerpt: redactedExcerpt,
    assessed_risk: assessedRisk,
    guidance_id: guidance?.id || null,
    status: 'ASSESSED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.cyber-check-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const checkId = `cyc-chk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `cyc-cmd-${(await sha256Hex(`${input.requestId}\ncheck`)).slice(0, 32)}`;
  const result = {
    check_id: checkId,
    requester_subject: requester,
    channel: input.channel,
    assessed_risk: assessedRisk,
    guidance_id: guidance?.id || null,
    guidance_title: guidance?.title || null,
    guidance_body: guidance?.guidance_body || 'No published guidance is available for this risk level yet. Avoid clicking unexpected links and report the message to a trusted contact.',
    status: 'ASSESSED',
    faith_scope: 'CATHOLIC',
    automated_account_action: false,
    exploit_payload: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO cyber_check_submissions(
        id,requester_subject,channel,redacted_excerpt,assessed_risk,guidance_id,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'ASSESSED','CATHOLIC',?)`
    ).bind(checkId, requester, input.channel, redactedExcerpt, assessedRisk, guidance?.id || null, contentHash),
    database.prepare(
      `INSERT INTO cyber_coach_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_CHECK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listCyberLearningModules(database) {
  if (!database?.prepare) throw new HttpError(503, 'Cyber learning modules are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id AS module_id,public_slug,title,summary,topic,status,faith_scope
     FROM cyber_learning_modules WHERE status='PUBLISHED' ORDER BY topic,title,id`
  ).all();
  return {items: rows?.results || [], faith_scope: 'CATHOLIC'};
}

export async function getCyberCheck(database, checkId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Cyber message checks are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof checkId !== 'string' || !ID_PATTERN.test(checkId)) invalid('Check is invalid');
  const row = await database.prepare(
    `SELECT c.id AS check_id,c.requester_subject,c.channel,c.assessed_risk,c.guidance_id,c.status,c.faith_scope,c.content_hash,
            g.title AS guidance_title,g.guidance_body
     FROM cyber_check_submissions c
     LEFT JOIN cyber_guidance_versions g ON g.id=c.guidance_id
     WHERE c.id=?`
  ).bind(checkId).first();
  if (!row) throw new HttpError(404, 'Cyber check not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== row.requester_subject) {
    throw new HttpError(403, 'Cyber check authorization required');
  }
  return {
    ...row,
    automated_account_action: false,
    exploit_payload: false
  };
}
