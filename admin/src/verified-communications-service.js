import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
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

async function priorCommand(database, requestCmdId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM verified_comms_commands WHERE request_cmd_id=?'
  ).bind(requestCmdId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Verified communications retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerVerifiedAnnouncement(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Verified communications are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Verified announcement registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicCode !== 'string' || !CODE_PATTERN.test(input.publicCode)) invalid('Public code is invalid');
  const issuer = subject(input.issuerSubject || actor.subject);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const channelLabel = textField(input.channelLabel, 'Channel label', {min: 1, max: 120});
  const bodyText = textField(input.bodyText, 'Body text', {min: 1, max: 2000});
  const bodyHash = await sha256Hex(bodyText);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.verified-announcement.v1',
    issuer_subject: issuer,
    public_code: input.publicCode,
    title,
    body_hash: bodyHash,
    channel_label: channelLabel,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.verified-announcement-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const announcementId = `vcc-ann-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vcc-cmd-${(await sha256Hex(`${input.requestId}\nregister`)).slice(0, 32)}`;
  const result = {
    announcement_id: announcementId,
    public_code: input.publicCode,
    title,
    body_hash: bodyHash,
    channel_label: channelLabel,
    issuer_subject: issuer,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO verified_announcements(
        id,issuer_subject,public_code,title,body_hash,channel_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(announcementId, issuer, input.publicCode, title, bodyHash, channelLabel, contentHash),
    database.prepare(
      `INSERT INTO verified_comms_commands(id,request_cmd_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_ANNOUNCEMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function checkVerifiedCommunication(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Verified communications are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.submittedCode !== 'string' || !CODE_PATTERN.test(input.submittedCode)) invalid('Submitted code is invalid');
  const checker = subject(input.checkerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== checker) {
    throw new HttpError(403, 'Verification check authorization required');
  }
  const announcement = await database.prepare(
    `SELECT id,public_code,title,channel_label,status,body_hash FROM verified_announcements WHERE public_code=?`
  ).bind(input.submittedCode).first();
  let resultCode = 'UNKNOWN';
  let evidence = 'No matching authenticated Catholic announcement was found for this code.';
  let announcementId = null;
  if (announcement && announcement.status === 'ACTIVE') {
    resultCode = 'AUTHENTIC';
    evidence = `Matches authenticated announcement “${announcement.title}” on ${announcement.channel_label}.`;
    announcementId = announcement.id;
  } else if (announcement && announcement.status === 'REVOKED') {
    resultCode = 'MISMATCH';
    evidence = 'A matching code exists but the announcement was revoked.';
    announcementId = announcement.id;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.verification-check.v1',
    announcement_id: announcementId,
    submitted_code: input.submittedCode,
    checker_subject: checker,
    result: resultCode,
    evidence_summary: evidence,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.verification-check-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const checkId = `vcc-chk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vcc-cmd-${(await sha256Hex(`${input.requestId}\ncheck`)).slice(0, 32)}`;
  const result = {
    check_id: checkId,
    announcement_id: announcementId,
    submitted_code: input.submittedCode,
    result: resultCode,
    evidence_summary: evidence,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO verification_checks(
        id,announcement_id,submitted_code,checker_subject,result,evidence_summary,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'CATHOLIC',?)`
    ).bind(checkId, announcementId, input.submittedCode, checker, resultCode, evidence, contentHash),
    database.prepare(
      `INSERT INTO verified_comms_commands(id,request_cmd_id,request_hash,action,result_json)
       VALUES(?,?,?,'CHECK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function openImpersonationReview(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Verified communications are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.checkId !== 'string' || !ID_PATTERN.test(input.checkId)) invalid('Check is invalid');
  if (!['IMPERSONATION', 'DEEPFAKE', 'UNCLEAR', 'CLEARED'].includes(input.suspicionClass)) {
    invalid('Suspicion class is invalid');
  }
  const reviewer = subject(input.reviewerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== reviewer) {
    throw new HttpError(403, 'Impersonation review authorization required');
  }
  const check = await database.prepare(
    `SELECT id,result FROM verification_checks WHERE id=?`
  ).bind(input.checkId).first();
  if (!check) throw new HttpError(404, 'Verification check not found');
  const note = textField(input.note, 'Review note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.impersonation-review.v1',
    check_id: check.id,
    reviewer_subject: reviewer,
    suspicion_class: input.suspicionClass,
    note,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.impersonation-review-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reviewId = `vcc-rev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vcc-cmd-${(await sha256Hex(`${input.requestId}\nreview`)).slice(0, 32)}`;
  const result = {
    review_id: reviewId,
    check_id: check.id,
    suspicion_class: input.suspicionClass,
    note,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO impersonation_reviews(
        id,check_id,reviewer_subject,suspicion_class,note,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OPEN','CATHOLIC',?)`
    ).bind(reviewId, check.id, reviewer, input.suspicionClass, note, contentHash),
    database.prepare(
      `INSERT INTO verified_comms_commands(id,request_cmd_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_REVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
