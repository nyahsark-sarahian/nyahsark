import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const KINDS = new Set(['PRIVATE', 'PARISH', 'ORGANIZATION']);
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

async function requireActiveAccount(database, accountId, actor) {
  if (typeof accountId !== 'string' || !ID_PATTERN.test(accountId)) invalid('Account is invalid');
  const account = await database.prepare(
    'SELECT id,account_subject,status FROM rosary_accounts WHERE id=?'
  ).bind(accountId).first();
  if (!account || account.status !== 'ACTIVE') throw new HttpError(404, 'Rosary account not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account.account_subject) {
    throw new HttpError(403, 'Rosary group authorization required');
  }
  return account;
}

export async function createRosaryGroup(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary groups are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  await requireActiveAccount(database, input.creatorAccountId, actor);
  if (!KINDS.has(input.groupKind || 'PRIVATE')) invalid('Group kind is invalid');
  const publicSlug = textField(input.publicSlug, 'Group slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Group slug is invalid');
  const displayName = textField(input.displayName, 'Group name', {min: 1, max: 160});
  const groupKind = input.groupKind || 'PRIVATE';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-group.v1',
    public_slug: publicSlug,
    display_name: displayName,
    group_kind: groupKind,
    creator_account_id: input.creatorAccountId,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-group-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_group_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Rosary group retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const groupId = `rosary-group-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const membershipId = `rosary-gm-${(await sha256Hex(`${input.requestId}\nowner`)).slice(0, 32)}`;
  const commandId = `rosary-gcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const membershipHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-group-membership.v1',
    group_id: groupId,
    account_id: input.creatorAccountId,
    role: 'OWNER',
    status: 'ACTIVE'
  }));
  const result = {
    group_id: groupId,
    public_slug: publicSlug,
    display_name: displayName,
    group_kind: groupKind,
    creator_account_id: input.creatorAccountId,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    membership_id: membershipId,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO rosary_groups(
          id,public_slug,display_name,group_kind,creator_account_id,status,faith_scope,content_hash
        ) VALUES(?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
      ).bind(groupId, publicSlug, displayName, groupKind, input.creatorAccountId, contentHash),
      database.prepare(
        `INSERT INTO rosary_group_memberships(id,group_id,account_id,role,status,content_hash)
         VALUES(?,?,?,'OWNER','ACTIVE',?)`
      ).bind(membershipId, groupId, input.creatorAccountId, membershipHash),
      database.prepare(
        `INSERT INTO rosary_group_commands(id,group_id,membership_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,?,'CREATE_GROUP',?)`
      ).bind(commandId, groupId, membershipId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Group slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function joinRosaryGroup(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary groups are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.groupId !== 'string' || !ID_PATTERN.test(input.groupId)) invalid('Group is invalid');
  await requireActiveAccount(database, input.accountId, actor);
  const group = await database.prepare(
    `SELECT id,status,group_kind FROM rosary_groups WHERE id=?`
  ).bind(input.groupId).first();
  if (!group || group.status !== 'ACTIVE') throw new HttpError(404, 'Rosary group not found');
  const existing = await database.prepare(
    `SELECT id,status FROM rosary_group_memberships WHERE group_id=? AND account_id=?`
  ).bind(input.groupId, input.accountId).first();
  if (existing?.status === 'ACTIVE') throw new HttpError(409, 'Already a member of this Rosary group');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-group-membership.v1',
    group_id: input.groupId,
    account_id: input.accountId,
    role: 'MEMBER',
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-group-join.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_group_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Rosary group join retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const membershipId = `rosary-gm-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-gcmd-${(await sha256Hex(`${input.requestId}\njoin`)).slice(0, 32)}`;
  const result = {
    membership_id: membershipId,
    group_id: input.groupId,
    account_id: input.accountId,
    role: 'MEMBER',
    status: 'ACTIVE',
    group_kind: group.group_kind,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO rosary_group_memberships(id,group_id,account_id,role,status,content_hash)
       VALUES(?,?,?,'MEMBER','ACTIVE',?)`
    ).bind(membershipId, input.groupId, input.accountId, contentHash),
    database.prepare(
      `INSERT INTO rosary_group_commands(id,group_id,membership_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'JOIN_GROUP',?)`
    ).bind(commandId, input.groupId, membershipId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listRosaryGroupsForAccount(database, accountId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary groups are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  await requireActiveAccount(database, accountId, actor);
  const rows = await database.prepare(
    `SELECT g.id,g.public_slug,g.display_name,g.group_kind,g.status,m.role,m.id AS membership_id
     FROM rosary_group_memberships m
     JOIN rosary_groups g ON g.id=m.group_id
     WHERE m.account_id=? AND m.status='ACTIVE' AND g.status='ACTIVE'
     ORDER BY g.display_name
     LIMIT 50`
  ).bind(accountId).all();
  return {
    items: (rows.results || []).map((row) => ({
      group_id: row.id,
      public_slug: row.public_slug,
      display_name: row.display_name,
      group_kind: row.group_kind,
      status: row.status,
      role: row.role,
      membership_id: row.membership_id,
      faith_scope: 'CATHOLIC'
    })),
    has_more: false,
    faith_scope: 'CATHOLIC'
  };
}

export async function listRosaryGroupMemberships(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary groups are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT m.id,m.group_id,m.role,m.status,g.public_slug,g.display_name,a.account_subject
     FROM rosary_group_memberships m
     JOIN rosary_accounts a ON a.id=m.account_id
     JOIN rosary_groups g ON g.id=m.group_id
     WHERE a.account_subject=?
     ORDER BY m.created_at DESC,m.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    hardware: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      membership_id: row.id,
      group_id: row.group_id,
      account_subject: row.account_subject,
      public_slug: row.public_slug,
      display_name: row.display_name,
      role: row.role,
      status: row.status,
      hardware: false
    }))
  };
}
