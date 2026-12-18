import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const ROLES = new Set(['PRIEST', 'DEACON', 'COORDINATOR', 'VOLUNTEER']);
const PRIEST_ONLY = new Set(['SACRAMENTAL_CARE', 'FUNERAL_SUPPORT']);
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_responder_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish responder retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function verifyParishResponderCredential(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish responder credentials are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.responderSubject !== 'string' || !SUBJECT_PATTERN.test(input.responderSubject)) {
    invalid('Responder subject is invalid');
  }
  if (!ROLES.has(input.roleCode)) invalid('Role is invalid');
  const jurisdictionLabel = textField(input.jurisdictionLabel, 'Jurisdiction', {min: 1, max: 160});
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  const expiresAt = Number.isSafeInteger(input?.expiresAt) && input.expiresAt > now
    ? input.expiresAt
    : now + 86_400 * 365;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-responder-credential.v1',
    responder_subject: input.responderSubject,
    role_code: input.roleCode,
    jurisdiction_label: jurisdictionLabel,
    status: 'ACTIVE',
    expires_at: expiresAt
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-responder-verify.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `paxcred-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxrcmd-${(await sha256Hex(`${input.requestId}\nverify`)).slice(0, 32)}`;
  const result = {
    credential_id: id,
    responder_subject: input.responderSubject,
    role_code: input.roleCode,
    jurisdiction_label: jurisdictionLabel,
    status: 'ACTIVE',
    expires_at: expiresAt,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_responder_credentials(
        id,responder_subject,role_code,jurisdiction_label,status,expires_at,content_hash
      ) VALUES(?,?,?,?,'ACTIVE',?,?)`
    ).bind(id, input.responderSubject, input.roleCode, jurisdictionLabel, expiresAt, contentHash),
    database.prepare(
      `INSERT INTO parish_responder_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'VERIFY_CREDENTIAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function revokeParishResponderCredential(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish responder credentials are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.credentialId !== 'string' || !ID_PATTERN.test(input.credentialId)) {
    invalid('Credential is invalid');
  }
  const row = await database.prepare(
    'SELECT id,status FROM parish_responder_credentials WHERE id=?'
  ).bind(input.credentialId).first();
  if (!row) throw new HttpError(404, 'Credential not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-responder-revoke.v1',
    credential_id: row.id,
    status: 'REVOKED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-responder-revoke-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (row.status !== 'ACTIVE') throw new HttpError(409, 'Credential is not active');
  const commandId = `paxrcmd-${(await sha256Hex(`${input.requestId}\nrevoke`)).slice(0, 32)}`;
  const result = {
    credential_id: row.id,
    status: 'REVOKED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE parish_responder_credentials
       SET status='REVOKED',content_hash=?,updated_at=unixepoch() WHERE id=? AND status='ACTIVE'`
    ).bind(contentHash, row.id),
    database.prepare(
      `INSERT INTO parish_responder_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVOKE_CREDENTIAL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

async function loadActiveCredential(database, credentialId, now) {
  const credential = await database.prepare(
    `SELECT id,responder_subject,role_code,status,expires_at FROM parish_responder_credentials WHERE id=?`
  ).bind(credentialId).first();
  if (!credential) throw new HttpError(404, 'Credential not found');
  if (credential.status === 'REVOKED') throw new HttpError(403, 'Credential revoked');
  if (credential.status !== 'ACTIVE' || Number(credential.expires_at) < now) {
    if (credential.status === 'ACTIVE') {
      await database.batch([
        database.prepare(
          `UPDATE parish_responder_credentials SET status='EXPIRED',updated_at=unixepoch()
           WHERE id=? AND status='ACTIVE'`
        ).bind(credential.id)
      ]);
    }
    throw new HttpError(403, 'Credential expired');
  }
  return credential;
}

export async function recordParishResponderDisposition(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish responder disposition is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.intakeRequestId !== 'string' || !ID_PATTERN.test(input.intakeRequestId)) {
    invalid('Intake request is invalid');
  }
  if (typeof input?.credentialId !== 'string' || !ID_PATTERN.test(input.credentialId)) {
    invalid('Credential is invalid');
  }
  if (input.disposition !== 'ACCEPTED' && input.disposition !== 'DECLINED') invalid('Disposition is invalid');
  if (input.automaticAssignment === true) throw new HttpError(400, 'Automatic assignment is not allowed');
  if (input.confessionalContent === true) throw new HttpError(400, 'Confessional content is not accepted');
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  const credential = await loadActiveCredential(database, input.credentialId, now);
  if (actor.subject !== actor.ownerSubject && actor.subject !== credential.responder_subject) {
    throw new HttpError(403, 'Responder authorization required');
  }
  const intake = await database.prepare(
    `SELECT r.id,r.status,c.stable_code
     FROM parish_taxonomy_intake_requests r
     JOIN parish_service_taxonomy_categories c ON c.id=r.taxonomy_category_id
     WHERE r.id=?`
  ).bind(input.intakeRequestId).first();
  if (!intake) throw new HttpError(404, 'Intake request not found');
  if (intake.status !== 'SUBMITTED' && intake.status !== 'NEEDS_INFO') {
    throw new HttpError(409, 'Intake request is not actionable');
  }
  if (PRIEST_ONLY.has(intake.stable_code) && credential.role_code !== 'PRIEST') {
    throw new HttpError(403, 'Role is not eligible for this request category');
  }
  const note = input.note == null || input.note === ''
    ? null
    : textField(input.note, 'Disposition note', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-responder-disposition.v1',
    intake_request_id: intake.id,
    credential_id: credential.id,
    disposition: input.disposition,
    automatic_assignment: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-responder-disposition-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const dispositionId = `paxdisp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `paxrcmd-${(await sha256Hex(`${input.requestId}\ndisp`)).slice(0, 32)}`;
  const action = input.disposition === 'ACCEPTED' ? 'ACCEPT_ASSIGNMENT' : 'DECLINE_ASSIGNMENT';
  const result = {
    disposition_id: dispositionId,
    intake_request_id: intake.id,
    credential_id: credential.id,
    role_code: credential.role_code,
    disposition: input.disposition,
    automatic_assignment: false,
    note,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO parish_responder_dispositions(
        id,intake_request_id,credential_id,disposition,note,automatic_assignment,content_hash
      ) VALUES(?,?,?,?,?,0,?)`
    ).bind(dispositionId, intake.id, credential.id, input.disposition, note, contentHash),
    database.prepare(
      `INSERT INTO parish_responder_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?)`
    ).bind(commandId, input.requestId, requestHash, action, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listParishResponderDispositions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish responder disposition is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT d.id,d.intake_request_id,d.credential_id,d.disposition,d.note,
            c.responder_subject,c.role_code,c.jurisdiction_label
     FROM parish_responder_dispositions d
     JOIN parish_responder_credentials c ON c.id=d.credential_id
     WHERE c.responder_subject=?
     ORDER BY d.created_at DESC,d.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    automatic_assignment: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      disposition_id: row.id,
      intake_request_id: row.intake_request_id,
      credential_id: row.credential_id,
      responder_subject: row.responder_subject,
      role_code: row.role_code,
      jurisdiction_label: row.jurisdiction_label,
      status: row.disposition,
      note: row.note,
      automatic_assignment: false
    }))
  };
}

export async function listParishResponderCredentials(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Parish responder credentials are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,responder_subject,role_code,jurisdiction_label,status,expires_at
     FROM parish_responder_credentials
     WHERE responder_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    automatic_assignment: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      credential_id: row.id,
      responder_subject: row.responder_subject,
      role_code: row.role_code,
      jurisdiction_label: row.jurisdiction_label,
      status: row.status,
      expires_at: Number(row.expires_at),
      automatic_assignment: false
    }))
  };
}
