import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const DENIED_ROLES = new Set(['FINANCE', 'FUNDRAISER', 'MERCHANT', 'IDD', 'STORE_CATHOLIC', 'STORE_HEBREW']);
const PASTORAL_ROLES = new Set(['PASTORAL_INTAKE', 'AUTHORIZED_CLERGY']);
const EMERGENCY_NOTICE = 'If anyone is in immediate danger, contact local emergency services. This app is not an emergency dispatch service and does not promise clergy availability.';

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
    throw new HttpError(503, 'Offertory pastoral workflow is temporarily unavailable');
  }
}

function denyCommerceRoles(actor) {
  if (actor?.claimedRole && DENIED_ROLES.has(actor.claimedRole)) {
    throw new HttpError(403, 'Finance, merchant, and storefront staff cannot access pastoral workflow');
  }
}

function requireOwner(actor) {
  denyCommerceRoles(actor);
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_pastoral_workflow_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Pastoral workflow retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function requirePastoralGrant(database, actor, roles, parishId = null) {
  denyCommerceRoles(actor);
  if (actor?.subject && actor.subject === actor.ownerSubject) return 'OWNER';
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) {
    throw new HttpError(403, 'Pastoral authorization required');
  }
  const rows = await database.prepare(
    `SELECT role,parish_id FROM offertory_pastoral_role_grants
     WHERE subject=? AND status='ACTIVE'`
  ).bind(actor.subject).all();
  const grants = rows?.results ?? rows ?? [];
  const match = grants.find((grant) => {
    if (!roles.includes(grant.role)) return false;
    if (parishId == null) return true;
    return grant.parish_id == null || grant.parish_id === parishId;
  });
  if (!match) throw new HttpError(403, 'Pastoral authorization required');
  return match.role;
}

export async function grantOffertoryPastoralRole(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.subject !== 'string' || !SUBJECT_PATTERN.test(input.subject)) invalid('Subject is invalid');
  if (!PASTORAL_ROLES.has(input.role)) invalid('Role is invalid');
  let parishId = null;
  if (input.parishId != null && input.parishId !== '') {
    if (typeof input.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
    const parish = await database.prepare('SELECT id FROM offertory_parishes WHERE id=?').bind(input.parishId).first();
    if (!parish) throw new HttpError(404, 'Parish not found');
    parishId = parish.id;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-role-grant.v1',
    subject: input.subject,
    role: input.role,
    parish_id: parishId,
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-role-grant-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offpgrant-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpwcmd-${(await sha256Hex(`${input.requestId}\ngrant`)).slice(0, 32)}`;
  const result = {
    grant_id: id,
    subject: input.subject,
    role: input.role,
    parish_id: parishId,
    status: 'ACTIVE',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_pastoral_role_grants(id,subject,role,parish_id,status,content_hash)
       VALUES(?,?,?,?, 'ACTIVE',?)`
    ).bind(id, input.subject, input.role, parishId, contentHash),
    database.prepare(
      `INSERT INTO offertory_pastoral_workflow_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'GRANT_ROLE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function triageOffertoryPastoralRequest(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.pastoralRequestId !== 'string' || !ID_PATTERN.test(input.pastoralRequestId)) {
    invalid('Pastoral request is invalid');
  }
  const row = await database.prepare(
    'SELECT id,parish_id,status,version FROM offertory_pastoral_requests WHERE id=?'
  ).bind(input.pastoralRequestId).first();
  if (!row) throw new HttpError(404, 'Pastoral request not found');
  await requirePastoralGrant(database, actor, ['PASTORAL_INTAKE'], row.parish_id);
  if (row.status !== 'SUBMITTED') throw new HttpError(409, 'Pastoral request is not awaiting triage');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-triage.v1',
    pastoral_request_id: row.id,
    status: 'TRIAGED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-triage-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const nextVersion = Number(row.version) + 1;
  const commandId = `offpwcmd-${(await sha256Hex(`${input.requestId}\ntriage`)).slice(0, 32)}`;
  const result = {
    pastoral_request_id: row.id,
    status: 'TRIAGED',
    version: nextVersion,
    donation_required: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_pastoral_requests
       SET status='TRIAGED',version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='SUBMITTED'`
    ).bind(nextVersion, contentHash, row.id),
    database.prepare(
      `INSERT INTO offertory_pastoral_workflow_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'TRIAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function assignOffertoryPastoralRequest(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.pastoralRequestId !== 'string' || !ID_PATTERN.test(input.pastoralRequestId)) {
    invalid('Pastoral request is invalid');
  }
  if (typeof input?.assigneeSubject !== 'string' || !SUBJECT_PATTERN.test(input.assigneeSubject)) {
    invalid('Assignee is invalid');
  }
  const row = await database.prepare(
    'SELECT id,parish_id,status,version FROM offertory_pastoral_requests WHERE id=?'
  ).bind(input.pastoralRequestId).first();
  if (!row) throw new HttpError(404, 'Pastoral request not found');
  await requirePastoralGrant(database, actor, ['PASTORAL_INTAKE'], row.parish_id);
  if (!['TRIAGED', 'REASSIGNED', 'NEEDS_INFORMATION'].includes(row.status)) {
    throw new HttpError(409, 'Pastoral request is not ready for assignment');
  }
  const assigneeGrant = await database.prepare(
    `SELECT id FROM offertory_pastoral_role_grants
     WHERE subject=? AND role='AUTHORIZED_CLERGY' AND status='ACTIVE'
       AND (parish_id IS NULL OR parish_id=?)`
  ).bind(input.assigneeSubject, row.parish_id).first();
  if (!assigneeGrant) throw new HttpError(409, 'Assignee lacks authorized clergy grant');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-assign.v1',
    pastoral_request_id: row.id,
    assignee_subject: input.assigneeSubject,
    status: 'ASSIGNED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-assign-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const assignmentId = `offpassign-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpwcmd-${(await sha256Hex(`${input.requestId}\nassign`)).slice(0, 32)}`;
  const nextVersion = Number(row.version) + 1;
  const result = {
    pastoral_request_id: row.id,
    assignment_id: assignmentId,
    assignee_subject: input.assigneeSubject,
    status: 'ASSIGNED',
    version: nextVersion,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_pastoral_assignments(
        id,pastoral_request_id,assignee_subject,assignee_role,status,content_hash
      ) VALUES(?,?,?,'AUTHORIZED_CLERGY','PROPOSED',?)`
    ).bind(assignmentId, row.id, input.assigneeSubject, contentHash),
    database.prepare(
      `UPDATE offertory_pastoral_requests
       SET status='ASSIGNED',version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status IN ('TRIAGED','REASSIGNED','NEEDS_INFORMATION')`
    ).bind(nextVersion, contentHash, row.id),
    database.prepare(
      `INSERT INTO offertory_pastoral_workflow_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ASSIGN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function acknowledgeOffertoryPastoralAssignment(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.assignmentId !== 'string' || !ID_PATTERN.test(input.assignmentId)) {
    invalid('Assignment is invalid');
  }
  const assignment = await database.prepare(
    `SELECT a.id,a.pastoral_request_id,a.assignee_subject,a.status AS assignment_status,
            r.status AS request_status,r.version,r.parish_id
     FROM offertory_pastoral_assignments a
     JOIN offertory_pastoral_requests r ON r.id=a.pastoral_request_id
     WHERE a.id=?`
  ).bind(input.assignmentId).first();
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  denyCommerceRoles(actor);
  const isOwner = actor?.subject && actor.subject === actor.ownerSubject;
  if (!isOwner && actor?.subject !== assignment.assignee_subject) {
    throw new HttpError(403, 'Only the assigned clergy may acknowledge');
  }
  if (!isOwner) {
    await requirePastoralGrant(database, actor, ['AUTHORIZED_CLERGY'], assignment.parish_id);
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-acknowledge.v1',
    assignment_id: assignment.id,
    pastoral_request_id: assignment.pastoral_request_id,
    status: 'ACKNOWLEDGED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-acknowledge-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (assignment.assignment_status !== 'PROPOSED' || assignment.request_status !== 'ASSIGNED') {
    throw new HttpError(409, 'Assignment is not awaiting acknowledgment');
  }
  const nextVersion = Number(assignment.version) + 1;
  const commandId = `offpwcmd-${(await sha256Hex(`${input.requestId}\nack`)).slice(0, 32)}`;
  const result = {
    pastoral_request_id: assignment.pastoral_request_id,
    assignment_id: assignment.id,
    status: 'ACKNOWLEDGED',
    version: nextVersion,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_pastoral_assignments SET status='ACCEPTED',content_hash=?
       WHERE id=? AND status='PROPOSED'`
    ).bind(contentHash, assignment.id),
    database.prepare(
      `UPDATE offertory_pastoral_requests
       SET status='ACKNOWLEDGED',version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='ASSIGNED'`
    ).bind(nextVersion, contentHash, assignment.pastoral_request_id),
    database.prepare(
      `INSERT INTO offertory_pastoral_workflow_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ACKNOWLEDGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerPastoralEscalations(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Pastoral escalations are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT e.id,e.route_label,e.urgency,e.emergency_dispatch
     FROM offertory_pastoral_escalations e
     JOIN offertory_pastoral_requests r ON r.id=e.pastoral_request_id
     WHERE r.requester_key=? AND r.requester_kind='ACCOUNT'
     ORDER BY e.created_at DESC,e.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      escalation_id: row.id,
      route_label: row.route_label,
      status: row.urgency,
      emergency_dispatch: Number(row.emergency_dispatch) === 1
    }))
  };
}

export async function escalateOffertoryPastoralRequest(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.pastoralRequestId !== 'string' || !ID_PATTERN.test(input.pastoralRequestId)) {
    invalid('Pastoral request is invalid');
  }
  const urgency = input.urgency === 'URGENT' ? 'URGENT' : 'STANDARD';
  const routeLabel = textField(input.routeLabel, 'Route label', {min: 1, max: 160});
  const row = await database.prepare(
    'SELECT id,parish_id,status FROM offertory_pastoral_requests WHERE id=?'
  ).bind(input.pastoralRequestId).first();
  if (!row) throw new HttpError(404, 'Pastoral request not found');
  if (['CLOSED', 'CANCELLED', 'UNABLE_TO_SERVE'].includes(row.status)) {
    throw new HttpError(409, 'Pastoral request is closed');
  }
  await requirePastoralGrant(database, actor, ['PASTORAL_INTAKE', 'AUTHORIZED_CLERGY'], row.parish_id);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-escalate.v1',
    pastoral_request_id: row.id,
    route_label: routeLabel,
    urgency,
    emergency_dispatch: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-escalate-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offpescal-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpwcmd-${(await sha256Hex(`${input.requestId}\nescalate`)).slice(0, 32)}`;
  const result = {
    escalation_id: id,
    pastoral_request_id: row.id,
    route_label: routeLabel,
    urgency,
    emergency_notice: EMERGENCY_NOTICE,
    emergency_notice_shown: true,
    emergency_dispatch: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_pastoral_escalations(
        id,pastoral_request_id,route_label,urgency,emergency_notice_shown,emergency_dispatch,content_hash
      ) VALUES(?,?,?,?,1,0,?)`
    ).bind(id, row.id, routeLabel, urgency, contentHash),
    database.prepare(
      `INSERT INTO offertory_pastoral_workflow_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ESCALATE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function postOffertoryPastoralMessage(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.pastoralRequestId !== 'string' || !ID_PATTERN.test(input.pastoralRequestId)) {
    invalid('Pastoral request is invalid');
  }
  const body = textField(input.body, 'Message', {min: 1, max: 1000});
  const row = await database.prepare(
    'SELECT id,parish_id,status FROM offertory_pastoral_requests WHERE id=?'
  ).bind(input.pastoralRequestId).first();
  if (!row) throw new HttpError(404, 'Pastoral request not found');
  if (['CLOSED', 'CANCELLED', 'UNABLE_TO_SERVE'].includes(row.status)) {
    throw new HttpError(409, 'Pastoral request is closed');
  }
  await requirePastoralGrant(database, actor, ['PASTORAL_INTAKE', 'AUTHORIZED_CLERGY'], row.parish_id);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-message.v1',
    pastoral_request_id: row.id,
    channel: 'IN_APP',
    body
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-message-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `offpmsg-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offpwcmd-${(await sha256Hex(`${input.requestId}\nmessage`)).slice(0, 32)}`;
  const result = {
    message_id: id,
    pastoral_request_id: row.id,
    channel: 'IN_APP',
    body,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_pastoral_messages(
        id,pastoral_request_id,author_subject,channel,body,content_hash
      ) VALUES(?,?,?,'IN_APP',?,?)`
    ).bind(id, row.id, actor.subject, body, contentHash),
    database.prepare(
      `INSERT INTO offertory_pastoral_workflow_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'MESSAGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function closeOffertoryPastoralRequest(database, input, actor) {
  assertDatabase(database);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.pastoralRequestId !== 'string' || !ID_PATTERN.test(input.pastoralRequestId)) {
    invalid('Pastoral request is invalid');
  }
  const closure = input.closureStatus === 'CANCELLED' || input.closureStatus === 'UNABLE_TO_SERVE'
    ? input.closureStatus
    : 'CLOSED';
  const row = await database.prepare(
    'SELECT id,parish_id,status,version FROM offertory_pastoral_requests WHERE id=?'
  ).bind(input.pastoralRequestId).first();
  if (!row) throw new HttpError(404, 'Pastoral request not found');
  if (['CLOSED', 'CANCELLED', 'UNABLE_TO_SERVE'].includes(row.status)) {
    throw new HttpError(409, 'Pastoral request is already closed');
  }
  await requirePastoralGrant(database, actor, ['PASTORAL_INTAKE', 'AUTHORIZED_CLERGY'], row.parish_id);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-close.v1',
    pastoral_request_id: row.id,
    status: closure
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-close-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const nextVersion = Number(row.version) + 1;
  const commandId = `offpwcmd-${(await sha256Hex(`${input.requestId}\nclose`)).slice(0, 32)}`;
  const result = {
    pastoral_request_id: row.id,
    status: closure,
    version: nextVersion,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE offertory_pastoral_requests
       SET status=?,version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status NOT IN ('CLOSED','CANCELLED','UNABLE_TO_SERVE')`
    ).bind(closure, nextVersion, contentHash, row.id),
    database.prepare(
      `INSERT INTO offertory_pastoral_workflow_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CLOSE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOffertoryPastoralRoleGrants(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory pastoral workflow is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,subject,role,parish_id,status
     FROM offertory_pastoral_role_grants
     WHERE subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_email_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      grant_id: row.id,
      subject: row.subject,
      role: row.role,
      parish_id: row.parish_id,
      status: row.status,
      live_email_sent: false
    }))
  };
}
