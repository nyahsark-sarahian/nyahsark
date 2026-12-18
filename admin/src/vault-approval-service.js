import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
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

async function requireProjectMember(database, projectId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,role,status FROM vault_memberships WHERE project_id=? AND account_subject=?`
  ).bind(projectId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Vault membership authorization required');
  return row;
}

export async function openVaultApprovalRun(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault approvals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  const opener = subject(input.actorSubject || actor.subject);
  const reviewer = subject(input.assignedReviewerSubject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== opener) {
    throw new HttpError(403, 'Vault approval authorization required');
  }
  const document = await database.prepare(
    `SELECT id,project_id,status,current_version FROM vault_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document || document.status !== 'ACTIVE') throw new HttpError(404, 'Vault document not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, document.project_id, opener);
  await requireProjectMember(database, document.project_id, reviewer);
  const version = await database.prepare(
    `SELECT id,approval_state,content_hash FROM vault_document_versions
     WHERE document_id=? AND version_number=?`
  ).bind(input.documentId, Number(document.current_version)).first();
  if (!version) throw new HttpError(404, 'Vault document version not found');
  if (version.approval_state !== 'SUBMITTED' && version.approval_state !== 'DRAFT') {
    throw new HttpError(409, 'Document version is not reviewable');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-approval-run.v1',
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    version_hash: version.content_hash,
    assigned_reviewer_subject: reviewer,
    state: 'OPEN'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-approval-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_approval_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault approval open retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const runId = `vault-apr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-aprcmd-${(await sha256Hex(`${input.requestId}\nopen`)).slice(0, 32)}`;
  const result = {
    run_id: runId,
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    version_hash: version.content_hash,
    assigned_reviewer_subject: reviewer,
    state: 'OPEN',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_approval_runs(
        id,project_id,document_id,version_id,version_hash,assigned_reviewer_subject,state,content_hash
      ) VALUES(?,?,?,?,?,?,'OPEN',?)`
    ).bind(runId, document.project_id, document.id, version.id, version.content_hash, reviewer, contentHash),
    database.prepare(
      `UPDATE vault_document_versions SET approval_state='SUBMITTED'
       WHERE id=? AND approval_state IN ('DRAFT','SUBMITTED')`
    ).bind(version.id),
    database.prepare(
      `INSERT INTO vault_approval_commands(id,project_id,run_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'OPEN_RUN',?)`
    ).bind(commandId, document.project_id, runId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerVaultApprovalRuns(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault approvals are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,project_id,document_id,version_id,assigned_reviewer_subject,state
     FROM vault_approval_runs
     WHERE assigned_reviewer_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      run_id: row.id,
      project_id: row.project_id,
      document_id: row.document_id,
      version_id: row.version_id,
      assigned_reviewer_subject: row.assigned_reviewer_subject,
      status: row.state
    }))
  };
}

export async function decideVaultApprovalRun(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault approvals are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.runId !== 'string' || !ID_PATTERN.test(input.runId)) invalid('Approval run is invalid');
  if (input.decision !== 'APPROVED' && input.decision !== 'REJECTED') invalid('Decision is invalid');
  const reason = textField(input.reason, 'Decision reason', {min: 1, max: 400});
  const decider = subject(input.decidedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== decider) {
    throw new HttpError(403, 'Vault approval authorization required');
  }
  const run = await database.prepare(
    `SELECT id,project_id,document_id,version_id,assigned_reviewer_subject,state
     FROM vault_approval_runs WHERE id=?`
  ).bind(input.runId).first();
  if (!run) throw new HttpError(404, 'Vault approval run not found');
  if (actor.subject !== actor.ownerSubject) {
    if (decider !== run.assigned_reviewer_subject) throw new HttpError(403, 'Assigned reviewer authorization required');
    await requireProjectMember(database, run.project_id, decider);
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-approval-decision.v1',
    run_id: run.id,
    project_id: run.project_id,
    decision: input.decision,
    reason,
    decided_by_subject: decider
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-approval-decide.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_approval_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault approval decide retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  if (run.state !== 'OPEN') throw new HttpError(409, 'Approval run is not open');
  const decisionId = `vault-apd-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-aprcmd-${(await sha256Hex(`${input.requestId}\ndecide`)).slice(0, 32)}`;
  const versionState = input.decision === 'APPROVED' ? 'APPROVED' : 'REJECTED';
  const result = {
    run_id: run.id,
    decision_id: decisionId,
    project_id: run.project_id,
    document_id: run.document_id,
    version_id: run.version_id,
    decision: input.decision,
    reason,
    decided_by_subject: decider,
    state: 'DECIDED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_approval_decisions(
        id,run_id,project_id,decision,reason,decided_by_subject,content_hash
      ) VALUES(?,?,?,?,?,?,?)`
    ).bind(decisionId, run.id, run.project_id, input.decision, reason, decider, contentHash),
    database.prepare(
      `UPDATE vault_approval_runs SET state='DECIDED' WHERE id=? AND state='OPEN'`
    ).bind(run.id),
    database.prepare(
      `UPDATE vault_document_versions SET approval_state=? WHERE id=?`
    ).bind(versionState, run.version_id),
    database.prepare(
      `INSERT INTO vault_approval_commands(id,project_id,run_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'DECIDE_RUN',?)`
    ).bind(commandId, run.project_id, run.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listVaultApprovalRuns(database, projectId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault approvals are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof projectId !== 'string' || !ID_PATTERN.test(projectId)) throw new HttpError(404, 'Vault project not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, projectId, actor.subject);
  const rows = await database.prepare(
    `SELECT id,document_id,version_id,assigned_reviewer_subject,state,created_at
     FROM vault_approval_runs WHERE project_id=?
     ORDER BY created_at DESC,id ASC LIMIT 100`
  ).bind(projectId).all();
  return {
    project_id: projectId,
    items: (rows?.results || []).map((row) => ({
      run_id: row.id,
      document_id: row.document_id,
      version_id: row.version_id,
      assigned_reviewer_subject: row.assigned_reviewer_subject,
      state: row.state,
      created_at: Number(row.created_at)
    }))
  };
}
