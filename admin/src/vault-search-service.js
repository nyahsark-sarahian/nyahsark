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

export async function indexVaultDocumentForSearch(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault search is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Vault search authorization required');
  }
  const document = await database.prepare(
    `SELECT id,project_id,title,status,current_version FROM vault_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document || document.status !== 'ACTIVE') throw new HttpError(404, 'Vault document not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, document.project_id, actorSubject);
  const version = await database.prepare(
    `SELECT id,version_number,approval_state FROM vault_document_versions
     WHERE document_id=? AND version_number=?`
  ).bind(input.documentId, Number(document.current_version)).first();
  if (!version) throw new HttpError(404, 'Vault document version not found');
  const titleNorm = textField(document.title, 'Document title', {min: 1, max: 160}).toLocaleLowerCase('en-US');
  const indexRef = `vault-idx/${document.project_id}/${document.id}/${version.id}`;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-search-document.v1',
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    title_norm: titleNorm,
    permission_policy_version: 1,
    index_ref: indexRef,
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-search-index.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_search_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault search index retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const searchId = `vault-search-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-scmd-${(await sha256Hex(`${input.requestId}\nindex`)).slice(0, 32)}`;
  const result = {
    search_id: searchId,
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    title_norm: titleNorm,
    index_ref: indexRef,
    permission_policy_version: 1,
    status: 'ACTIVE',
    content_hash: contentHash
  };
  const existing = await database.prepare(
    `SELECT id FROM vault_search_documents WHERE document_id=? AND version_id=?`
  ).bind(document.id, version.id).first();
  const statements = [];
  if (existing) {
    statements.push(database.prepare(
      `UPDATE vault_search_documents
       SET title_norm=?,permission_policy_version=1,index_ref=?,status='ACTIVE',content_hash=?
       WHERE id=?`
    ).bind(titleNorm, indexRef, contentHash, existing.id));
    result.search_id = existing.id;
  } else {
    statements.push(database.prepare(
      `INSERT INTO vault_search_documents(
        id,project_id,document_id,version_id,title_norm,permission_policy_version,index_ref,status,content_hash
      ) VALUES(?,?,?,?,?,1,?,'ACTIVE',?)`
    ).bind(searchId, document.project_id, document.id, version.id, titleNorm, indexRef, contentHash));
  }
  statements.push(database.prepare(
    `INSERT INTO vault_search_commands(id,project_id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,?,'INDEX_DOCUMENT',?)`
  ).bind(commandId, document.project_id, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function searchVaultDocuments(database, projectId, query, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault search is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof projectId !== 'string' || !ID_PATTERN.test(projectId)) throw new HttpError(404, 'Vault project not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, projectId, actor.subject);
  const project = await database.prepare(
    `SELECT id,status FROM vault_projects WHERE id=?`
  ).bind(projectId).first();
  if (!project || project.status !== 'ACTIVE') throw new HttpError(404, 'Vault project not found');
  const needle = textField(query, 'Search query', {min: 1, max: 80}).toLocaleLowerCase('en-US');
  const rows = await database.prepare(
    `SELECT id,document_id,version_id,title_norm,index_ref,permission_policy_version
     FROM vault_search_documents
     WHERE project_id=? AND status='ACTIVE' AND instr(title_norm,?)>0
     ORDER BY title_norm ASC,id ASC
     LIMIT 50`
  ).bind(projectId, needle).all();
  return {
    project_id: projectId,
    query: needle,
    items: (rows?.results || []).map((row) => ({
      search_id: row.id,
      document_id: row.document_id,
      version_id: row.version_id,
      title_norm: row.title_norm,
      index_ref: row.index_ref,
      permission_policy_version: Number(row.permission_policy_version)
    }))
  };
}
