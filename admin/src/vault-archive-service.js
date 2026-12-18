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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_archive_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault archive retry conflicts with the original request');
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function archiveVaultDocument(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault archive is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  const authority = subject(input.authoritySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== authority) {
    throw new HttpError(403, 'Vault archive authorization required');
  }
  const document = await database.prepare(
    `SELECT id,project_id,status,current_version FROM vault_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document) throw new HttpError(404, 'Vault document not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, document.project_id, authority);
  const version = await database.prepare(
    `SELECT id FROM vault_document_versions WHERE document_id=? AND version_number=?`
  ).bind(input.documentId, Number(document.current_version)).first();
  if (!version) throw new HttpError(404, 'Vault document version not found');
  const reason = textField(input.reason, 'Archive reason', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-archive.v1',
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    reason,
    authority_subject: authority,
    state: 'ARCHIVED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-archive-document.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (document.status !== 'ACTIVE') throw new HttpError(404, 'Vault document not found');
  const archiveId = `vault-arch-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-archcmd-${(await sha256Hex(`${input.requestId}\narchive`)).slice(0, 32)}`;
  const result = {
    archive_id: archiveId,
    project_id: document.project_id,
    document_id: document.id,
    version_id: version.id,
    reason,
    authority_subject: authority,
    state: 'ARCHIVED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_archives(id,project_id,document_id,version_id,reason,authority_subject,state,content_hash)
       VALUES(?,?,?,?,?,?,'ARCHIVED',?)`
    ).bind(archiveId, document.project_id, document.id, version.id, reason, authority, contentHash),
    database.prepare(
      `UPDATE vault_documents SET status='ARCHIVED' WHERE id=? AND status='ACTIVE'`
    ).bind(document.id),
    database.prepare(
      `INSERT INTO vault_archive_commands(id,project_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'ARCHIVE_DOCUMENT',?)`
    ).bind(commandId, document.project_id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listVaultArchives(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault archive is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,document_id,reason,state
     FROM vault_archives
     WHERE authority_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      archive_id: row.id,
      document_id: row.document_id,
      reason: row.reason,
      status: row.state
    }))
  };
}

export async function restoreVaultDocument(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault archive is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.documentId !== 'string' || !ID_PATTERN.test(input.documentId)) invalid('Document is invalid');
  const authority = subject(input.authoritySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== authority) {
    throw new HttpError(403, 'Vault restore authorization required');
  }
  const document = await database.prepare(
    `SELECT id,project_id,status,current_version FROM vault_documents WHERE id=?`
  ).bind(input.documentId).first();
  if (!document) throw new HttpError(404, 'Archived vault document not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, document.project_id, authority);
  const priorArchive = await database.prepare(
    `SELECT id,version_id FROM vault_archives WHERE document_id=? AND state='ARCHIVED' ORDER BY created_at DESC LIMIT 1`
  ).bind(input.documentId).first();
  if (!priorArchive) throw new HttpError(404, 'Vault archive record not found');
  const reason = textField(input.reason || 'Controlled restore', 'Restore reason', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-restore.v1',
    project_id: document.project_id,
    document_id: document.id,
    version_id: priorArchive.version_id,
    reason,
    authority_subject: authority,
    state: 'RESTORED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-restore-document.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (document.status !== 'ARCHIVED') throw new HttpError(404, 'Archived vault document not found');
  const archiveId = `vault-arch-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-archcmd-${(await sha256Hex(`${input.requestId}\nrestore`)).slice(0, 32)}`;
  const result = {
    archive_id: archiveId,
    project_id: document.project_id,
    document_id: document.id,
    version_id: priorArchive.version_id,
    reason,
    authority_subject: authority,
    state: 'RESTORED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_archives(id,project_id,document_id,version_id,reason,authority_subject,state,content_hash)
       VALUES(?,?,?,?,?,?,'RESTORED',?)`
    ).bind(archiveId, document.project_id, document.id, priorArchive.version_id, reason, authority, contentHash),
    database.prepare(
      `UPDATE vault_documents SET status='ACTIVE' WHERE id=? AND status='ARCHIVED'`
    ).bind(document.id),
    database.prepare(
      `INSERT INTO vault_archive_commands(id,project_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'RESTORE_DOCUMENT',?)`
    ).bind(commandId, document.project_id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordVaultBackupManifest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault backups are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Vault backup authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, input.projectId, actorSubject);
  const project = await database.prepare(
    `SELECT id,status FROM vault_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status !== 'ACTIVE') throw new HttpError(404, 'Vault project not found');
  const manifestRef = textField(input.manifestRef, 'Manifest ref', {min: 8, max: 160});
  if (!Number.isSafeInteger(input.objectCount) || input.objectCount < 0 || input.objectCount > 1_000_000) {
    invalid('Object count is invalid');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-backup-manifest.v1',
    project_id: input.projectId,
    manifest_ref: manifestRef,
    object_count: input.objectCount,
    verification_state: 'RECORDED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-backup-record.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const backupId = `vault-bak-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-archcmd-${(await sha256Hex(`${input.requestId}\nbackup`)).slice(0, 32)}`;
  const result = {
    backup_id: backupId,
    project_id: input.projectId,
    manifest_ref: manifestRef,
    object_count: input.objectCount,
    verification_state: 'RECORDED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO vault_backup_manifests(
        id,project_id,manifest_ref,object_count,verified_at,verification_state,content_hash
      ) VALUES(?,?,?,?,NULL,'RECORDED',?)`
    ).bind(backupId, input.projectId, manifestRef, input.objectCount, contentHash),
    database.prepare(
      `INSERT INTO vault_archive_commands(id,project_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'RECORD_BACKUP',?)`
    ).bind(commandId, input.projectId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function verifyVaultBackupManifest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault backups are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.backupId !== 'string' || !ID_PATTERN.test(input.backupId)) invalid('Backup is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Vault backup authorization required');
  }
  const backup = await database.prepare(
    `SELECT id,project_id,manifest_ref,object_count,verification_state FROM vault_backup_manifests WHERE id=?`
  ).bind(input.backupId).first();
  if (!backup) throw new HttpError(404, 'Vault backup not found');
  if (actor.subject !== actor.ownerSubject) await requireProjectMember(database, backup.project_id, actorSubject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-backup-verify.v1',
    backup_id: backup.id,
    project_id: backup.project_id,
    manifest_ref: backup.manifest_ref,
    object_count: Number(backup.object_count),
    verification_state: 'VERIFIED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-backup-verify-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (backup.verification_state !== 'RECORDED') throw new HttpError(409, 'Vault backup is not recorded');
  const commandId = `vault-archcmd-${(await sha256Hex(`${input.requestId}\nverify`)).slice(0, 32)}`;
  const result = {
    backup_id: backup.id,
    project_id: backup.project_id,
    manifest_ref: backup.manifest_ref,
    object_count: Number(backup.object_count),
    verification_state: 'VERIFIED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE vault_backup_manifests
       SET verification_state='VERIFIED',verified_at=unixepoch(),content_hash=?
       WHERE id=? AND verification_state='RECORDED'`
    ).bind(contentHash, backup.id),
    database.prepare(
      `INSERT INTO vault_archive_commands(id,project_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,'VERIFY_BACKUP',?)`
    ).bind(commandId, backup.project_id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
