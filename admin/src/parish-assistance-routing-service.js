import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const PRIEST_ONLY = new Set(['SACRAMENTAL_CARE', 'FUNERAL_SUPPORT']);

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_routing_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish routing retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function listParishRoutingQueue(database) {
  if (!database?.prepare) throw new HttpError(503, 'Parish routing is temporarily unavailable');
  const rows = await database.prepare(
    `SELECT r.id AS intake_request_id,r.status,r.summary,c.stable_code,c.display_name,
            a.id AS assignment_id,a.status AS assignment_status
     FROM parish_taxonomy_intake_requests r
     JOIN parish_service_taxonomy_categories c ON c.id=r.taxonomy_category_id
     LEFT JOIN parish_routing_assignments a ON a.intake_request_id=r.id AND a.status='ACTIVE'
     WHERE r.status IN ('SUBMITTED','NEEDS_INFO')
     ORDER BY r.created_at ASC
     LIMIT 100`
  ).all();
  const items = (rows?.results ?? rows ?? []).map((row) => ({
    intake_request_id: row.intake_request_id,
    status: row.status,
    stable_code: row.stable_code,
    category_display_name: row.display_name,
    summary_preview: String(row.summary || '').slice(0, 80),
    assignment_id: row.assignment_id || null,
    assignment_status: row.assignment_status || null,
    sensitive_narrative_exposed: false
  }));
  return {
    items,
    count: items.length,
    automatic_assignment: false,
    live_routing_enabled: false
  };
}

export async function proposeParishRoutingAssignment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish routing is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.intakeRequestId !== 'string' || !ID_PATTERN.test(input.intakeRequestId)) {
    invalid('Intake request is invalid');
  }
  if (typeof input?.credentialId !== 'string' || !ID_PATTERN.test(input.credentialId)) {
    invalid('Credential is invalid');
  }
  if (input.automaticAssignment === true) throw new HttpError(400, 'Automatic assignment is not allowed');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-routing-propose-cmd.v1',
    request_id: input.requestId,
    intake_request_id: input.intakeRequestId,
    credential_id: input.credentialId,
    automatic_assignment: false,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const intake = await database.prepare(
    `SELECT r.id,r.status,c.stable_code
     FROM parish_taxonomy_intake_requests r
     JOIN parish_service_taxonomy_categories c ON c.id=r.taxonomy_category_id
     WHERE r.id=?`
  ).bind(input.intakeRequestId).first();
  if (!intake) throw new HttpError(404, 'Intake request not found');
  if (intake.status !== 'SUBMITTED' && intake.status !== 'NEEDS_INFO') {
    throw new HttpError(409, 'Intake request is not routable');
  }
  const credential = await database.prepare(
    `SELECT id,role_code,status,expires_at FROM parish_responder_credentials WHERE id=?`
  ).bind(input.credentialId).first();
  if (!credential || credential.status !== 'ACTIVE') throw new HttpError(404, 'Credential not found');
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  if (Number(credential.expires_at) < now) throw new HttpError(403, 'Credential expired');
  if (PRIEST_ONLY.has(intake.stable_code) && credential.role_code !== 'PRIEST') {
    throw new HttpError(403, 'Role is not eligible for this request category');
  }
  const active = await database.prepare(
    `SELECT id FROM parish_routing_assignments WHERE intake_request_id=? AND status='ACTIVE'`
  ).bind(intake.id).first();
  if (active) throw new HttpError(409, 'Intake already has an active assignment');
  const basisLabel = `Human proposal: ${credential.role_code} for ${intake.stable_code}`;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-routing-proposal.v1',
    intake_request_id: intake.id,
    proposed_credential_id: credential.id,
    proposed_role_code: credential.role_code,
    status: 'PROPOSED',
    automatic_assignment: false
  }));
  const proposalId = `paxroute-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxrtcmd-${(await sha256Hex(`${input.requestId}\npropose`)).slice(0, 32)}`;
  const result = {
    proposal_id: proposalId,
    intake_request_id: intake.id,
    proposed_credential_id: credential.id,
    proposed_role_code: credential.role_code,
    status: 'PROPOSED',
    expected_version: 1,
    basis_label: basisLabel,
    automatic_assignment: false,
    committed: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO parish_routing_proposals(
          id,intake_request_id,proposed_credential_id,proposed_role_code,status,expected_version,
          basis_label,sensitive_narrative,automatic_assignment,content_hash
        ) VALUES(?,?,?,?,'PROPOSED',1,?,NULL,0,?)`
      ).bind(proposalId, intake.id, credential.id, credential.role_code, basisLabel, contentHash),
      database.prepare(
        `INSERT INTO parish_routing_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'PROPOSE_ASSIGNMENT',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    const concurrentReplay = await priorCommand(database, input.requestId, requestHash);
    if (concurrentReplay) return concurrentReplay;
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listParishRoutingProposals(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish routing is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT p.id,p.intake_request_id,p.proposed_credential_id,p.proposed_role_code,p.status,p.basis_label,
            c.responder_subject,c.jurisdiction_label
     FROM parish_routing_proposals p
     JOIN parish_responder_credentials c ON c.id=p.proposed_credential_id
     WHERE c.responder_subject=?
     ORDER BY p.created_at DESC,p.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    automatic_assignment: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      proposal_id: row.id,
      intake_request_id: row.intake_request_id,
      credential_id: row.proposed_credential_id,
      responder_subject: row.responder_subject,
      role_code: row.proposed_role_code,
      jurisdiction_label: row.jurisdiction_label,
      status: row.status,
      basis_label: row.basis_label,
      automatic_assignment: false
    }))
  };
}

export async function confirmParishRoutingAssignment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish routing is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.proposalId !== 'string' || !ID_PATTERN.test(input.proposalId)) invalid('Proposal is invalid');
  if (!Number.isSafeInteger(input?.expectedVersion) || input.expectedVersion < 1) {
    invalid('Expected version is invalid');
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-routing-confirm-cmd.v1',
    request_id: input.requestId,
    proposal_id: input.proposalId,
    expected_version: input.expectedVersion,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const proposal = await database.prepare(
    `SELECT p.id,p.intake_request_id,p.proposed_credential_id,p.proposed_role_code,p.status,
            p.expected_version,c.stable_code
     FROM parish_routing_proposals p
     JOIN parish_taxonomy_intake_requests r ON r.id=p.intake_request_id
     JOIN parish_service_taxonomy_categories c ON c.id=r.taxonomy_category_id
     WHERE p.id=?`
  ).bind(input.proposalId).first();
  if (!proposal) throw new HttpError(404, 'Proposal not found');
  if (proposal.status !== 'PROPOSED') throw new HttpError(409, 'Proposal is not open');
  if (Number(proposal.expected_version) !== input.expectedVersion) {
    throw new HttpError(409, 'Stale proposal version');
  }
  const credential = await database.prepare(
    'SELECT id,role_code,status,expires_at FROM parish_responder_credentials WHERE id=?'
  ).bind(proposal.proposed_credential_id).first();
  if (!credential || credential.status !== 'ACTIVE') throw new HttpError(403, 'Credential no longer eligible');
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  if (Number(credential.expires_at) < now) throw new HttpError(403, 'Credential expired');
  if (credential.role_code !== proposal.proposed_role_code
    || (PRIEST_ONLY.has(proposal.stable_code) && credential.role_code !== 'PRIEST')) {
    throw new HttpError(403, 'Role is not eligible for this request category');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-routing-confirm.v1',
    proposal_id: proposal.id,
    intake_request_id: proposal.intake_request_id,
    expected_version: input.expectedVersion,
    status: 'CONFIRMED',
    automatic_assignment: false
  }));
  const existing = await database.prepare(
    `SELECT id FROM parish_routing_assignments WHERE intake_request_id=? AND status='ACTIVE'`
  ).bind(proposal.intake_request_id).first();
  if (existing) throw new HttpError(409, 'Intake already has an active assignment');
  const assignmentId = `paxasn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxrtcmd-${(await sha256Hex(`${input.requestId}\nconfirm`)).slice(0, 32)}`;
  const result = {
    assignment_id: assignmentId,
    proposal_id: proposal.id,
    intake_request_id: proposal.intake_request_id,
    credential_id: proposal.proposed_credential_id,
    role_code: proposal.proposed_role_code,
    status: 'ACTIVE',
    automatic_assignment: false,
    committed: true,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `UPDATE parish_routing_proposals
         SET status='CONFIRMED',content_hash=?,updated_at=unixepoch()
         WHERE id=? AND status='PROPOSED' AND expected_version=?`
      ).bind(contentHash, proposal.id, input.expectedVersion),
      database.prepare(
        `INSERT INTO parish_routing_assignments(
          id,intake_request_id,credential_id,proposal_id,status,content_hash
        ) VALUES(?,?,?,?,'ACTIVE',?)`
      ).bind(assignmentId, proposal.intake_request_id, proposal.proposed_credential_id, proposal.id, contentHash),
      database.prepare(
        `INSERT INTO parish_routing_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'CONFIRM_ASSIGNMENT',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    const concurrentReplay = await priorCommand(database, input.requestId, requestHash);
    if (concurrentReplay) return concurrentReplay;
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Concurrent assignment already confirmed');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function reassignParishRoutingAssignment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish routing is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.intakeRequestId !== 'string' || !ID_PATTERN.test(input.intakeRequestId)) {
    invalid('Intake request is invalid');
  }
  if (typeof input?.credentialId !== 'string' || !ID_PATTERN.test(input.credentialId)) {
    invalid('Credential is invalid');
  }
  const reason = typeof input?.reason === 'string' && input.reason.trim()
    ? input.reason.trim().slice(0, 200)
    : 'Human reassignment';
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-routing-reassign-cmd.v1',
    request_id: input.requestId,
    intake_request_id: input.intakeRequestId,
    credential_id: input.credentialId,
    reason,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const current = await database.prepare(
    `SELECT a.id,a.credential_id,c.stable_code
     FROM parish_routing_assignments a
     JOIN parish_taxonomy_intake_requests r ON r.id=a.intake_request_id
     JOIN parish_service_taxonomy_categories c ON c.id=r.taxonomy_category_id
     WHERE a.intake_request_id=? AND a.status='ACTIVE'`
  ).bind(input.intakeRequestId).first();
  if (!current) throw new HttpError(404, 'Active assignment not found');
  const credential = await database.prepare(
    `SELECT id,role_code,status,expires_at FROM parish_responder_credentials WHERE id=?`
  ).bind(input.credentialId).first();
  if (!credential || credential.status !== 'ACTIVE') throw new HttpError(404, 'Credential not found');
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  if (Number(credential.expires_at) < now) throw new HttpError(403, 'Credential expired');
  if (PRIEST_ONLY.has(current.stable_code) && credential.role_code !== 'PRIEST') {
    throw new HttpError(403, 'Role is not eligible for this request category');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-routing-reassign.v1',
    intake_request_id: input.intakeRequestId,
    previous_assignment_id: current.id,
    new_credential_id: credential.id,
    reason
  }));
  const proposalId = `paxroute-${(await sha256Hex(`${input.requestId}\nprop`)).slice(0, 32)}`;
  const assignmentId = `paxasn-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxrtcmd-${(await sha256Hex(`${input.requestId}\nreassign`)).slice(0, 32)}`;
  const result = {
    previous_assignment_id: current.id,
    assignment_id: assignmentId,
    proposal_id: proposalId,
    intake_request_id: input.intakeRequestId,
    credential_id: credential.id,
    role_code: credential.role_code,
    status: 'ACTIVE',
    previous_revoked: true,
    reason,
    automatic_assignment: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `UPDATE parish_routing_assignments SET status='REVOKED',content_hash=? WHERE id=? AND status='ACTIVE'`
      ).bind(contentHash, current.id),
      database.prepare(
        `INSERT INTO parish_routing_proposals(
          id,intake_request_id,proposed_credential_id,proposed_role_code,status,expected_version,
          basis_label,sensitive_narrative,automatic_assignment,content_hash
        ) VALUES(?,?,?,?,'CONFIRMED',1,?,NULL,0,?)`
      ).bind(proposalId, input.intakeRequestId, credential.id, credential.role_code, reason, contentHash),
      database.prepare(
        `INSERT INTO parish_routing_assignments(
          id,intake_request_id,credential_id,proposal_id,status,content_hash
        ) VALUES(?,?,?,?,'ACTIVE',?)`
      ).bind(assignmentId, input.intakeRequestId, credential.id, proposalId, contentHash),
      database.prepare(
        `INSERT INTO parish_routing_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'REASSIGN',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    const concurrentReplay = await priorCommand(database, input.requestId, requestHash);
    if (concurrentReplay) return concurrentReplay;
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Concurrent reassignment already committed');
    throw error;
  }
  return {...result, idempotent: false};
}
