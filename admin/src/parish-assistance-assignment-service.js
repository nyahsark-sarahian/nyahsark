import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const ROLES = new Set(['PRIEST', 'DEACON', 'EXTRAORDINARY_MINISTER']);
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
    'SELECT request_hash,result_json FROM parish_assignment_commands WHERE request_cmd_id=?'
  ).bind(requestCmdId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Parish assignment retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerParishVerifiedResponder(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance routing is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Parish responder registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.role !== 'string' || !ROLES.has(input.role)) invalid('Responder role is invalid');
  const accountSubject = subject(input.accountSubject);
  const organizationLabel = textField(input.organizationLabel, 'Organization label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-verified-responder.v1',
    account_subject: accountSubject,
    role: input.role,
    organization_label: organizationLabel,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-responder-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const responderId = `parish-resp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `parish-acmd-${(await sha256Hex(`${input.requestId}\nregister`)).slice(0, 32)}`;
  const result = {
    responder_id: responderId,
    account_subject: accountSubject,
    role: input.role,
    organization_label: organizationLabel,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_verified_responders(
        id,account_subject,role,organization_label,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(responderId, accountSubject, input.role, organizationLabel, contentHash),
    database.prepare(
      `INSERT INTO parish_assignment_commands(
        id,request_id,assignment_id,responder_id,request_cmd_id,request_hash,action,result_json
      ) VALUES(?,?,NULL,?,?,?,'REGISTER_RESPONDER',?)`
    ).bind(commandId, null, responderId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assignParishAssistanceRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance routing is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Parish assignment requires coordinator authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assistanceRequestId !== 'string' || !ID_PATTERN.test(input.assistanceRequestId)) invalid('Assistance request is invalid');
  if (typeof input?.responderId !== 'string' || !ID_PATTERN.test(input.responderId)) invalid('Responder is invalid');
  const reason = textField(input.reason, 'Assignment reason', {min: 1, max: 400});
  const assistance = await database.prepare(
    `SELECT id,status,faith_scope FROM parish_assistance_requests WHERE id=?`
  ).bind(input.assistanceRequestId).first();
  if (!assistance || assistance.status !== 'SUBMITTED' || assistance.faith_scope !== 'CATHOLIC') {
    throw new HttpError(404, 'Parish assistance request not found');
  }
  const responder = await database.prepare(
    `SELECT id,account_subject,role,status,content_hash FROM parish_verified_responders WHERE id=?`
  ).bind(input.responderId).first();
  if (!responder || responder.status !== 'ACTIVE') throw new HttpError(404, 'Verified parish responder not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-request-assignment.v1',
    request_id: assistance.id,
    responder_id: responder.id,
    responder_subject: responder.account_subject,
    responder_role: responder.role,
    verification_snapshot_hash: responder.content_hash,
    state: 'PROPOSED',
    reason,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assign.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const assignmentId = `parish-asg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `parish-acmd-${(await sha256Hex(`${input.requestId}\nassign`)).slice(0, 32)}`;
  const result = {
    assignment_id: assignmentId,
    request_id: assistance.id,
    responder_id: responder.id,
    responder_subject: responder.account_subject,
    responder_role: responder.role,
    verification_snapshot_hash: responder.content_hash,
    state: 'PROPOSED',
    reason,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_request_assignments(
        id,request_id,responder_id,responder_subject,responder_role,verification_snapshot_hash,state,reason,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,'PROPOSED',?,'CATHOLIC',?)`
    ).bind(
      assignmentId,
      assistance.id,
      responder.id,
      responder.account_subject,
      responder.role,
      responder.content_hash,
      reason,
      contentHash
    ),
    database.prepare(
      `INSERT INTO parish_assignment_commands(
        id,request_id,assignment_id,responder_id,request_cmd_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,?,'ASSIGN',?)`
    ).bind(commandId, assistance.id, assignmentId, responder.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function decideParishAssignment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance routing is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) invalid('Assignment is invalid');
  if (input.decision !== 'ACCEPTED' && input.decision !== 'REJECTED') invalid('Decision is invalid');
  const assignment = await database.prepare(
    `SELECT id,request_id,responder_id,responder_subject,state FROM parish_request_assignments WHERE id=?`
  ).bind(input.assignmentId).first();
  if (!assignment || assignment.state !== 'PROPOSED') throw new HttpError(404, 'Parish assignment not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== assignment.responder_subject) {
    throw new HttpError(403, 'Assigned responder authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assignment-decision.v1',
    assignment_id: assignment.id,
    decision: input.decision,
    actor: actor.subject
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-assignment-decide.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `parish-acmd-${(await sha256Hex(`${input.requestId}\ndecide`)).slice(0, 32)}`;
  const result = {
    assignment_id: assignment.id,
    request_id: assignment.request_id,
    state: input.decision,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE parish_request_assignments SET state=? WHERE id=? AND state='PROPOSED'`
    ).bind(input.decision, assignment.id),
    database.prepare(
      `INSERT INTO parish_assignment_commands(
        id,request_id,assignment_id,responder_id,request_cmd_id,request_hash,action,result_json
      ) VALUES(?,?,?,?,?,?,'DECIDE',?)`
    ).bind(
      commandId,
      assignment.request_id,
      assignment.id,
      assignment.responder_id,
      input.requestId,
      requestHash,
      JSON.stringify(result)
    )
  ]);
  return {...result, idempotent: false};
}

export async function listParishAssignmentsForRequest(database, assistanceRequestId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance routing is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof assistanceRequestId !== 'string' || !ID_PATTERN.test(assistanceRequestId)) {
    throw new HttpError(404, 'Parish assistance request not found');
  }
  const request = await database.prepare(
    `SELECT id,requester_subject FROM parish_assistance_requests WHERE id=?`
  ).bind(assistanceRequestId).first();
  if (!request) throw new HttpError(404, 'Parish assistance request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== request.requester_subject) {
    throw new HttpError(403, 'Parish assistance request authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,responder_subject,responder_role,state,reason,created_at
     FROM parish_request_assignments WHERE request_id=?
     ORDER BY created_at DESC,id ASC LIMIT 50`
  ).bind(assistanceRequestId).all();
  return {
    request_id: assistanceRequestId,
    items: (rows?.results || []).map((row) => ({
      assignment_id: row.id,
      responder_subject: row.responder_subject,
      responder_role: row.responder_role,
      state: row.state,
      reason: row.reason,
      created_at: Number(row.created_at)
    }))
  };
}

export async function listParishVerifiedResponders(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance routing is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,account_subject,role,organization_label,status,faith_scope
     FROM parish_verified_responders
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    automatic_assignment: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      responder_id: row.id,
      account_subject: row.account_subject,
      role: row.role,
      organization_label: row.organization_label,
      status: row.status,
      faith_scope: row.faith_scope,
      automatic_assignment: false
    }))
  };
}

export async function listOwnerParishAssignments(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assignments are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT a.id,a.state,a.reason
     FROM parish_request_assignments a
     WHERE a.responder_subject=?
     ORDER BY a.created_at DESC,a.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      assignment_id: row.id,
      status: row.state,
      reason: row.reason
    }))
  };
}
