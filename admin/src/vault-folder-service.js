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

export async function createVaultFolder(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault folders are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Vault folder authorization required');
  }
  if (actor.subject !== actor.ownerSubject) {
    await requireProjectMember(database, input.projectId, actorSubject);
  }
  const project = await database.prepare(
    `SELECT id,status FROM vault_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status !== 'ACTIVE') throw new HttpError(404, 'Vault project not found');
  let parentId = null;
  if (input.parentId != null && input.parentId !== '') {
    if (typeof input.parentId !== 'string' || !ID_PATTERN.test(input.parentId)) invalid('Parent folder is invalid');
    const parent = await database.prepare(
      `SELECT id,project_id,status FROM vault_folders WHERE id=?`
    ).bind(input.parentId).first();
    if (!parent || parent.project_id !== input.projectId || parent.status !== 'ACTIVE') {
      throw new HttpError(404, 'Parent folder not found');
    }
    parentId = input.parentId;
  }
  const displayName = textField(input.displayName, 'Folder name', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-folder.v1',
    project_id: input.projectId,
    parent_id: parentId,
    display_name: displayName,
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-folder-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_folder_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault folder retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const folderId = `vault-folder-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-fcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    folder_id: folderId,
    project_id: input.projectId,
    parent_id: parentId,
    display_name: displayName,
    status: 'ACTIVE',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_folders(id,project_id,parent_id,display_name,status,content_hash)
       VALUES(?,?,?,?,'ACTIVE',?)`
    ).bind(folderId, input.projectId, parentId, displayName, contentHash),
    database.prepare(
      `INSERT INTO vault_folder_commands(id,project_id,folder_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'CREATE',?)`
    ).bind(commandId, input.projectId, folderId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listVaultFolders(database, projectId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault folders are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof projectId !== 'string' || !ID_PATTERN.test(projectId)) throw new HttpError(404, 'Vault project not found');
  if (actor.subject !== actor.ownerSubject) {
    await requireProjectMember(database, projectId, actor.subject);
  }
  const rows = await database.prepare(
    `SELECT id,project_id,parent_id,display_name,status
     FROM vault_folders
     WHERE project_id=? AND status='ACTIVE'
     ORDER BY CASE WHEN parent_id IS NULL THEN 0 ELSE 1 END, display_name
     LIMIT 200`
  ).bind(projectId).all();
  return {
    project_id: projectId,
    items: (rows.results || []).map((row) => ({
      folder_id: row.id,
      parent_id: row.parent_id || null,
      display_name: row.display_name,
      status: row.status
    })),
    has_more: false
  };
}
