import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const OBJECT_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/-]{7,199}$/;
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

async function requireProjectMember(database, projectId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,role,status FROM vault_memberships WHERE project_id=? AND account_subject=?`
  ).bind(projectId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Vault membership authorization required');
  return row;
}

export async function createVaultDocument(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault documents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  const uploader = subject(input.uploadedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== uploader) {
    throw new HttpError(403, 'Vault document authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, input.projectId, uploader);
  const project = await database.prepare(
    `SELECT id,status FROM vault_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status !== 'ACTIVE') throw new HttpError(404, 'Vault project not found');
  let folderId = null;
  if (input.folderId != null && input.folderId !== '') {
    if (typeof input.folderId !== 'string' || !ID_PATTERN.test(input.folderId)) invalid('Folder is invalid');
    const folder = await database.prepare(
      `SELECT id,project_id,status FROM vault_folders WHERE id=?`
    ).bind(input.folderId).first();
    if (!folder || folder.project_id !== input.projectId || folder.status !== 'ACTIVE') {
      throw new HttpError(404, 'Vault folder not found');
    }
    folderId = input.folderId;
  }
  const title = textField(input.title, 'Document title', {min: 1, max: 160});
  if (typeof input?.objectKey !== 'string' || !OBJECT_KEY_PATTERN.test(input.objectKey)) invalid('Object key is invalid');
  const mimeType = textField(input.mimeType || 'application/octet-stream', 'MIME type', {min: 3, max: 120});
  if (!Number.isSafeInteger(input.byteSize) || input.byteSize < 1 || input.byteSize > 104_857_600) {
    invalid('Byte size is invalid');
  }
  const versionHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-document-version.v1',
    project_id: input.projectId,
    object_key: input.objectKey,
    mime_type: mimeType,
    byte_size: input.byteSize,
    uploaded_by_subject: uploader,
    approval_state: 'DRAFT',
    version_number: 1
  }));
  const documentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-document.v1',
    project_id: input.projectId,
    folder_id: folderId,
    title,
    status: 'ACTIVE',
    current_version: 1,
    version_hash: versionHash
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-document-create.v1',
    request_id: input.requestId,
    content_hash: documentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_document_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault document retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const documentId = `vault-doc-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const versionId = `vault-ver-${(await sha256Hex(`${input.requestId}\nv1`)).slice(0, 32)}`;
  const commandId = `vault-dcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    document_id: documentId,
    version_id: versionId,
    project_id: input.projectId,
    folder_id: folderId,
    title,
    status: 'ACTIVE',
    current_version: 1,
    object_key: input.objectKey,
    mime_type: mimeType,
    byte_size: input.byteSize,
    uploaded_by_subject: uploader,
    approval_state: 'DRAFT',
    content_hash: documentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_documents(id,project_id,folder_id,title,status,current_version,content_hash)
       VALUES(?,?,?,?,'ACTIVE',1,?)`
    ).bind(documentId, input.projectId, folderId, title, documentHash),
    database.prepare(
      `INSERT INTO vault_document_versions(
        id,document_id,project_id,version_number,object_key,mime_type,byte_size,uploaded_by_subject,approval_state,content_hash
      ) VALUES(?,?,?,1,?,?,?,?,'DRAFT',?)`
    ).bind(versionId, documentId, input.projectId, input.objectKey, mimeType, input.byteSize, uploader, versionHash),
    database.prepare(
      `INSERT INTO vault_document_commands(id,project_id,document_id,version_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,?,'CREATE_DOCUMENT',?)`
    ).bind(commandId, input.projectId, documentId, versionId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerVaultDocuments(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault documents are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT d.id,d.title,d.status,v.object_key,v.uploaded_by_subject
     FROM vault_documents d
     JOIN vault_document_versions v
       ON v.document_id=d.id AND v.version_number=d.current_version
     WHERE v.uploaded_by_subject=?
     ORDER BY d.created_at DESC,d.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      document_id: row.id,
      title: row.title,
      status: row.status,
      object_key: row.object_key,
      uploaded_by_subject: row.uploaded_by_subject
    }))
  };
}

export async function listOwnerVaultDocumentVersions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault document versions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,object_key,approval_state
     FROM vault_document_versions
     WHERE uploaded_by_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      version_id: row.id,
      object_key: row.object_key,
      status: row.approval_state
    }))
  };
}

export async function submitVaultDocumentVersion(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault documents are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  const document = await database.prepare(
    `SELECT id,project_id,status,current_version FROM vault_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document || document.status !== 'ACTIVE') throw new HttpError(404, 'Vault document not found');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Vault document authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, document.project_id, actorSubject);
  const version = await database.prepare(
    `SELECT id,approval_state,version_number FROM vault_document_versions
     WHERE document_id=? AND version_number=?`
  ).bind(input.documentId, Number(document.current_version)).first();
  if (!version) throw new HttpError(404, 'Vault document version not found');
  if (version.approval_state !== 'DRAFT') throw new HttpError(409, 'Document version is not a draft');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-document-submit.v1',
    request_id: input.requestId,
    document_id: input.documentId,
    version_id: version.id,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_document_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault document submit retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commandId = `vault-dcmd-${(await sha256Hex(`${input.requestId}\nsubmit`)).slice(0, 32)}`;
  const result = {
    document_id: input.documentId,
    version_id: version.id,
    project_id: document.project_id,
    version_number: Number(version.version_number),
    approval_state: 'SUBMITTED'
  };
  await database.batch([
    database.prepare(
      `UPDATE vault_document_versions SET approval_state='SUBMITTED' WHERE id=? AND approval_state='DRAFT'`
    ).bind(version.id),
    database.prepare(
      `INSERT INTO vault_document_commands(id,project_id,document_id,version_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,?,'SUBMIT_VERSION',?)`
    ).bind(commandId, document.project_id, input.documentId, version.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getVaultDocument(database, documentId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault documents are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof documentId !== 'string' || !ID_PATTERN.test(documentId)) throw new HttpError(404, 'Vault document not found');
  const document = await database.prepare(
    `SELECT id,project_id,folder_id,title,status,current_version FROM vault_documents WHERE id=?`
  ).bind(documentId).first();
  if (!document) throw new HttpError(404, 'Vault document not found');
  if (actor.subject !== actor.ownerSubject) {
    await requireProjectMember(database, document.project_id, actor.subject);
  }
  const version = await database.prepare(
    `SELECT id,version_number,object_key,mime_type,byte_size,uploaded_by_subject,approval_state
     FROM vault_document_versions WHERE document_id=? AND version_number=?`
  ).bind(documentId, Number(document.current_version)).first();
  return {
    document_id: document.id,
    project_id: document.project_id,
    folder_id: document.folder_id || null,
    title: document.title,
    status: document.status,
    current_version: Number(document.current_version),
    version_id: version?.id || null,
    object_key: version?.object_key || null,
    mime_type: version?.mime_type || null,
    byte_size: version ? Number(version.byte_size) : null,
    uploaded_by_subject: version?.uploaded_by_subject || null,
    approval_state: version?.approval_state || null
  };
}
