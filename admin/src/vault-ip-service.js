import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const IP_TYPES = new Set(['ENGINEERING_DESIGN', 'FIRMWARE', 'TECHNICAL_DOC', 'OTHER_IP']);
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

export async function createVaultIpRecord(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault IP records are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  if (typeof input?.ipType !== 'string' || !IP_TYPES.has(input.ipType)) invalid('IP type is invalid');
  const custodian = subject(input.custodianSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== custodian) {
    throw new HttpError(403, 'Vault IP authorization required');
  }
  const document = await database.prepare(
    `SELECT id,project_id,status,current_version FROM vault_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document || document.status !== 'ACTIVE') throw new HttpError(404, 'Vault document not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, document.project_id, custodian);
  const version = await database.prepare(
    `SELECT id FROM vault_document_versions WHERE document_id=? AND version_number=?`
  ).bind(input.documentId, Number(document.current_version)).first();
  if (!version) throw new HttpError(404, 'Vault document version not found');
  const jurisdiction = textField(input.jurisdiction || 'US', 'Jurisdiction', {min: 2, max: 80});
  const evidenceRef = textField(input.evidenceRef || `vault-ip/${document.id}/${version.id}`, 'Evidence ref', {min: 8, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-ip-record.v1',
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    ip_type: input.ipType,
    custodian_subject: custodian,
    jurisdiction,
    status: 'RESTRICTED',
    evidence_ref: evidenceRef
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-ip-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_ip_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault IP retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const recordId = `vault-ip-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-ipcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    record_id: recordId,
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    ip_type: input.ipType,
    custodian_subject: custodian,
    jurisdiction,
    status: 'RESTRICTED',
    evidence_ref: evidenceRef,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_ip_records(
        id,project_id,document_id,version_id,ip_type,custodian_subject,jurisdiction,status,evidence_ref,content_hash
      ) VALUES(?,?,?,?,?,?,?,'RESTRICTED',?,?)`
    ).bind(recordId, document.project_id, document.id, version.id, input.ipType, custodian, jurisdiction, evidenceRef, contentHash),
    database.prepare(
      `INSERT INTO vault_ip_commands(id,project_id,record_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'CREATE_IP_RECORD',?)`
    ).bind(commandId, document.project_id, recordId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listVaultIpRecords(database, projectId, actor, {ipType} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault IP records are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof projectId !== 'string' || !ID_PATTERN.test(projectId)) throw new HttpError(404, 'Vault project not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, projectId, actor.subject);
  const project = await database.prepare(
    `SELECT id,status FROM vault_projects WHERE id=?`
  ).bind(projectId).first();
  if (!project || project.status !== 'ACTIVE') throw new HttpError(404, 'Vault project not found');
  if (ipType != null && ipType !== '' && !IP_TYPES.has(ipType)) invalid('IP type is invalid');
  const rows = ipType
    ? await database.prepare(
      `SELECT id,document_id,version_id,ip_type,custodian_subject,jurisdiction,status,evidence_ref
       FROM vault_ip_records WHERE project_id=? AND ip_type=? AND status IN ('ACTIVE','RESTRICTED')
       ORDER BY created_at DESC,id ASC LIMIT 100`
    ).bind(projectId, ipType).all()
    : await database.prepare(
      `SELECT id,document_id,version_id,ip_type,custodian_subject,jurisdiction,status,evidence_ref
       FROM vault_ip_records WHERE project_id=? AND status IN ('ACTIVE','RESTRICTED')
       ORDER BY created_at DESC,id ASC LIMIT 100`
    ).bind(projectId).all();
  return {
    project_id: projectId,
    items: (rows?.results || []).map((row) => ({
      record_id: row.id,
      document_id: row.document_id,
      version_id: row.version_id,
      ip_type: row.ip_type,
      custodian_subject: row.custodian_subject,
      jurisdiction: row.jurisdiction,
      status: row.status,
      evidence_ref: row.evidence_ref
    }))
  };
}
