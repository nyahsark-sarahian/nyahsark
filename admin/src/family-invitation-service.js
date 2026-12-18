import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const TOKEN_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{15,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const DEFAULT_TTL_SECONDS = 14 * 24 * 60 * 60;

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

function subject(value, label = 'Account subject') {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid(`${label} is invalid`);
  return value;
}

async function requireActiveMembership(database, familyId, accountSubject, roles = ['ADMIN', 'MEMBER']) {
  const row = await database.prepare(
    `SELECT id,role,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE' || !roles.includes(row.role)) {
    throw new HttpError(403, 'Family membership authorization required');
  }
  return row;
}

export async function createFamilySpace(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family spaces are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const creatorSubject = subject(input.creatorSubject || actor.subject, 'Creator subject');
  if (actor.subject !== actor.ownerSubject && actor.subject !== creatorSubject) {
    throw new HttpError(403, 'Family creator authorization required');
  }
  const displayName = textField(input.displayName, 'Family name', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-space.v1',
    display_name: displayName,
    creator_subject: creatorSubject,
    status: 'ACTIVE',
    invitation_only: true,
    faith_inferred: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-space-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_invitation_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family create retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const familyId = `family-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const membershipId = `family-mem-${(await sha256Hex(`${input.requestId}\nadmin`)).slice(0, 32)}`;
  const commandId = `family-cmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const membershipHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-membership.v1',
    family_id: familyId,
    account_subject: creatorSubject,
    role: 'ADMIN',
    status: 'ACTIVE'
  }));
  const result = {
    family_id: familyId,
    display_name: displayName,
    creator_subject: creatorSubject,
    status: 'ACTIVE',
    invitation_only: true,
    faith_inferred: false,
    membership_id: membershipId,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_spaces(id,display_name,creator_subject,status,content_hash)
       VALUES(?,?,?,'ACTIVE',?)`
    ).bind(familyId, displayName, creatorSubject, contentHash),
    database.prepare(
      `INSERT INTO family_memberships(id,family_id,account_subject,role,status,content_hash)
       VALUES(?,?,?,'ADMIN','ACTIVE',?)`
    ).bind(membershipId, familyId, creatorSubject, membershipHash),
    database.prepare(
      `INSERT INTO family_invitation_commands(id,family_id,invitation_id,request_id,request_hash,action,result_json)
       VALUES(?,?,NULL,?,?,'CREATE_FAMILY',?)`
    ).bind(commandId, familyId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createFamilyInvitation(database, input, actor, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family invitations are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  const inviteeSubject = subject(input.inviteeSubject, 'Invitee subject');
  const inviterSubject = subject(input.inviterSubject || actor.subject, 'Inviter subject');
  if (actor.subject !== actor.ownerSubject && actor.subject !== inviterSubject) {
    throw new HttpError(403, 'Family invitation authorization required');
  }
  await requireActiveMembership(database, input.familyId, inviterSubject, ['ADMIN']);
  if (inviteeSubject === inviterSubject) invalid('Invitee cannot be the inviter');
  const existingMembership = await database.prepare(
    `SELECT id,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(input.familyId, inviteeSubject).first();
  if (existingMembership?.status === 'ACTIVE') throw new HttpError(409, 'Invitee is already a family member');
  const invitationToken = typeof input.invitationToken === 'string' && TOKEN_PATTERN.test(input.invitationToken)
    ? input.invitationToken
    : `invtok-${(await sha256Hex(`${input.requestId}\n${inviteeSubject}`)).slice(0, 40)}`;
  const tokenHash = await sha256Hex(`nyahsark.family-invitation-token.v1:${invitationToken}`);
  const expiresAt = Number.isSafeInteger(input.expiresAt) && input.expiresAt > nowSeconds
    ? input.expiresAt
    : nowSeconds + DEFAULT_TTL_SECONDS;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-invitation.v1',
    family_id: input.familyId,
    inviter_subject: inviterSubject,
    invitee_subject: inviteeSubject,
    role: 'MEMBER',
    status: 'PENDING',
    expires_at: expiresAt,
    token_hash: tokenHash,
    invitation_only: true
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-invitation-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_invitation_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family invitation retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const invitationId = `family-inv-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `family-cmd-${(await sha256Hex(`${input.requestId}\ninvite`)).slice(0, 32)}`;
  const result = {
    invitation_id: invitationId,
    family_id: input.familyId,
    inviter_subject: inviterSubject,
    invitee_subject: inviteeSubject,
    role: 'MEMBER',
    status: 'PENDING',
    expires_at: expiresAt,
    invitation_token: invitationToken,
    invitation_only: true,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_invitations(
        id,family_id,inviter_subject,invitee_subject,role,status,expires_at,token_hash,content_hash
      ) VALUES(?,?,?,?,'MEMBER','PENDING',?,?,?)`
    ).bind(invitationId, input.familyId, inviterSubject, inviteeSubject, expiresAt, tokenHash, contentHash),
    database.prepare(
      `INSERT INTO family_invitation_commands(id,family_id,invitation_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'CREATE_INVITATION',?)`
    ).bind(commandId, input.familyId, invitationId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function acceptFamilyInvitation(database, input, actor, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family invitations are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.invitationToken !== 'string' || !TOKEN_PATTERN.test(input.invitationToken)) invalid('Invitation token is invalid');
  const acceptorSubject = subject(input.acceptorSubject || actor.subject, 'Acceptor subject');
  if (actor.subject !== actor.ownerSubject && actor.subject !== acceptorSubject) {
    throw new HttpError(403, 'Family invitation acceptance authorization required');
  }
  const tokenHash = await sha256Hex(`nyahsark.family-invitation-token.v1:${input.invitationToken}`);
  const invitation = await database.prepare(
    `SELECT id,family_id,invitee_subject,status,expires_at,content_hash
     FROM family_invitations WHERE token_hash=?`
  ).bind(tokenHash).first();
  if (!invitation) throw new HttpError(404, 'Family invitation not found');
  if (invitation.invitee_subject !== acceptorSubject) throw new HttpError(403, 'Invitation is not addressed to this account');
  if (invitation.status === 'ACCEPTED') {
    const prior = await database.prepare(
      'SELECT request_hash,result_json FROM family_invitation_commands WHERE request_id=?'
    ).bind(input.requestId).first();
    if (prior) return {...JSON.parse(prior.result_json), idempotent: true};
  }
  if (invitation.status !== 'PENDING') throw new HttpError(409, 'Family invitation is not pending');
  if (Number(invitation.expires_at) < nowSeconds) throw new HttpError(409, 'Family invitation has expired');
  const membershipHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-membership.v1',
    family_id: invitation.family_id,
    account_subject: acceptorSubject,
    role: 'MEMBER',
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-invitation-accept.v1',
    request_id: input.requestId,
    invitation_id: invitation.id,
    acceptor_subject: acceptorSubject,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_invitation_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family invitation accept retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const membershipId = `family-mem-${(await sha256Hex(`${input.requestId}\naccept`)).slice(0, 32)}`;
  const commandId = `family-cmd-${(await sha256Hex(`${input.requestId}\naccept`)).slice(0, 32)}`;
  const result = {
    invitation_id: invitation.id,
    family_id: invitation.family_id,
    membership_id: membershipId,
    account_subject: acceptorSubject,
    role: 'MEMBER',
    status: 'ACCEPTED',
    invitation_only: true
  };
  await database.batch([
    database.prepare(
      `UPDATE family_invitations SET status='ACCEPTED' WHERE id=? AND status='PENDING'`
    ).bind(invitation.id),
    database.prepare(
      `INSERT INTO family_memberships(id,family_id,account_subject,role,status,content_hash)
       VALUES(?,?,?,'MEMBER','ACTIVE',?)`
    ).bind(membershipId, invitation.family_id, acceptorSubject, membershipHash),
    database.prepare(
      `INSERT INTO family_invitation_commands(id,family_id,invitation_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'ACCEPT_INVITATION',?)`
    ).bind(commandId, invitation.family_id, invitation.id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFamilyMemberships(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family memberships are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,family_id,account_subject,role,status
     FROM family_memberships
     WHERE account_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      membership_id: row.id,
      family_id: row.family_id,
      account_subject: row.account_subject,
      role: row.role,
      status: row.status
    }))
  };
}

export async function listFamilySpacesForSubject(database, accountSubject, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family spaces are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const subjectValue = subject(accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== subjectValue) {
    throw new HttpError(403, 'Family list authorization required');
  }
  const rows = await database.prepare(
    `SELECT s.id,s.display_name,s.status,m.role,m.id AS membership_id
     FROM family_memberships m
     JOIN family_spaces s ON s.id=m.family_id
     WHERE m.account_subject=? AND m.status='ACTIVE' AND s.status='ACTIVE'
     ORDER BY s.created_at DESC
     LIMIT 50`
  ).bind(subjectValue).all();
  return {
    items: (rows.results || []).map((row) => ({
      family_id: row.id,
      display_name: row.display_name,
      status: row.status,
      role: row.role,
      membership_id: row.membership_id,
      invitation_only: true,
      faith_inferred: false
    })),
    has_more: false
  };
}
