import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ROLES = new Set(['OWNER', 'MEMBER', 'READER']);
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

export async function createVaultProject(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const ownerSubject = subject(input.ownerSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== ownerSubject) {
    throw new HttpError(403, 'Vault project authorization required');
  }
  const publicSlug = textField(input.publicSlug, 'Project slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Project slug is invalid');
  const displayName = textField(input.displayName, 'Project name', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-project.v1',
    public_slug: publicSlug,
    display_name: displayName,
    status: 'ACTIVE',
    faith_inferred: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-project-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_project_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault project retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const projectId = `vault-proj-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const membershipId = `vault-mem-${(await sha256Hex(`${input.requestId}\nowner`)).slice(0, 32)}`;
  const commandId = `vault-pcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const membershipHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-membership.v1',
    project_id: projectId,
    account_subject: ownerSubject,
    role: 'OWNER',
    status: 'ACTIVE'
  }));
  const result = {
    project_id: projectId,
    public_slug: publicSlug,
    display_name: displayName,
    status: 'ACTIVE',
    membership_id: membershipId,
    owner_subject: ownerSubject,
    faith_inferred: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO vault_projects(id,public_slug,display_name,status,content_hash)
         VALUES(?,?,?,'ACTIVE',?)`
      ).bind(projectId, publicSlug, displayName, contentHash),
      database.prepare(
        `INSERT INTO vault_memberships(id,project_id,account_subject,role,status,content_hash)
         VALUES(?,?,?,'OWNER','ACTIVE',?)`
      ).bind(membershipId, projectId, ownerSubject, membershipHash),
      database.prepare(
        `INSERT INTO vault_project_commands(id,project_id,membership_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,?,'CREATE_PROJECT',?)`
      ).bind(commandId, projectId, membershipId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Project slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function addVaultMembership(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Project Vault is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.projectId !== 'string' || !ID_PATTERN.test(input.projectId)) invalid('Project is invalid');
  if (!ROLES.has(input.role || 'MEMBER') || (input.role || 'MEMBER') === 'OWNER') invalid('Role is invalid');
  const accountSubject = subject(input.accountSubject);
  const actorMembership = await database.prepare(
    `SELECT id,role,status FROM vault_memberships WHERE project_id=? AND account_subject=?`
  ).bind(input.projectId, actor.subject === actor.ownerSubject ? (input.actorSubject || actor.subject) : actor.subject).first();
  if (actor.subject !== actor.ownerSubject) {
    if (!actorMembership || actorMembership.status !== 'ACTIVE' || actorMembership.role !== 'OWNER') {
      throw new HttpError(403, 'Vault owner authorization required');
    }
  }
  const project = await database.prepare(
    `SELECT id,status FROM vault_projects WHERE id=?`
  ).bind(input.projectId).first();
  if (!project || project.status !== 'ACTIVE') throw new HttpError(404, 'Vault project not found');
  const role = input.role || 'MEMBER';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-membership.v1',
    project_id: input.projectId,
    account_subject: accountSubject,
    role,
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.vault-membership-add.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM vault_project_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Vault membership retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const membershipId = `vault-mem-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `vault-pcmd-${(await sha256Hex(`${input.requestId}\nmember`)).slice(0, 32)}`;
  const result = {
    membership_id: membershipId,
    project_id: input.projectId,
    account_subject: accountSubject,
    role,
    status: 'ACTIVE',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO vault_memberships(id,project_id,account_subject,role,status,content_hash)
         VALUES(?,?,?,?,'ACTIVE',?)`
      ).bind(membershipId, input.projectId, accountSubject, role, contentHash),
      database.prepare(
        `INSERT INTO vault_project_commands(id,project_id,membership_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,?,'ADD_MEMBER',?)`
      ).bind(commandId, input.projectId, membershipId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Account already has vault membership');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listOwnerVaultMemberships(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT m.id,m.project_id,m.account_subject,m.role,m.status
     FROM vault_memberships m
     JOIN vault_memberships owner_seat
       ON owner_seat.project_id=m.project_id
      AND owner_seat.account_subject=?
      AND owner_seat.role='OWNER'
      AND owner_seat.status='ACTIVE'
     WHERE m.role<>'OWNER'
     ORDER BY m.created_at DESC,m.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      membership_id: row.id,
      project_id: row.project_id,
      account_subject: row.account_subject,
      role: row.role,
      status: row.status
    }))
  };
}

export async function listVaultProjectsForSubject(database, accountSubject, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Project Vault is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const subjectValue = subject(accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== subjectValue) {
    throw new HttpError(403, 'Vault list authorization required');
  }
  const rows = await database.prepare(
    `SELECT p.id,p.public_slug,p.display_name,p.status,m.role,m.id AS membership_id
     FROM vault_memberships m
     JOIN vault_projects p ON p.id=m.project_id
     WHERE m.account_subject=? AND m.status='ACTIVE' AND p.status='ACTIVE'
     ORDER BY p.display_name
     LIMIT 50`
  ).bind(subjectValue).all();
  return {
    items: (rows.results || []).map((row) => ({
      project_id: row.id,
      public_slug: row.public_slug,
      display_name: row.display_name,
      status: row.status,
      role: row.role,
      membership_id: row.membership_id,
      faith_inferred: false
    })),
    has_more: false
  };
}
