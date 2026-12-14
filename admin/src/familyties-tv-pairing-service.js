import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const CODE_PATTERN = /^[0-9]{6}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CHALLENGE_TTL_SECONDS = 120;
const GRANT_TTL_SECONDS = 86_400;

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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_tv_pairing_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'TV pairing retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function createFamilyTvPairChallenge(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV pairing is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familySpaceId !== 'string' || !ID_PATTERN.test(input.familySpaceId)) {
    invalid('Family space is invalid');
  }
  if (!CODE_PATTERN.test(input?.displayCode || '')) invalid('Pairing code is invalid');
  const deviceLabel = textField(input.deviceLabel || 'Living room TV', 'Device label', {min: 1, max: 120});
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  const space = await database.prepare('SELECT id FROM family_spaces WHERE id=?').bind(input.familySpaceId).first();
  if (!space) throw new HttpError(404, 'Family space not found');
  const membership = await database.prepare(
    `SELECT id FROM family_memberships
     WHERE family_id=? AND account_subject=? AND status='ACTIVE'`
  ).bind(input.familySpaceId, actor.subject).first();
  if (!membership && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Family membership required');
  }
  const codeHash = await sha256Hex(`nyahsark.tv-pair-code.v1\n${input.displayCode}`);
  const duplicate = await database.prepare(
    `SELECT id FROM family_tv_pair_challenges WHERE code_hash=? AND status='OPEN'`
  ).bind(codeHash).first();
  if (duplicate) throw new HttpError(409, 'Pairing code already open');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-pair-challenge.v1',
    family_space_id: input.familySpaceId,
    device_label: deviceLabel,
    code_hash: codeHash,
    ttl_seconds: CHALLENGE_TTL_SECONDS
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-pair-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const deviceId = `fttvdev-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const challengeId = `fttvchal-${(await sha256Hex(`${input.requestId}\nchal`)).slice(0, 32)}`;
  const commandId = `fttvcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const expiresAt = now + CHALLENGE_TTL_SECONDS;
  const result = {
    challenge_id: challengeId,
    device_id: deviceId,
    family_space_id: input.familySpaceId,
    device_label: deviceLabel,
    status: 'OPEN',
    expires_at: expiresAt,
    ttl_seconds: CHALLENGE_TTL_SECONDS,
    display_code: input.displayCode,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_tv_devices(id,family_space_id,device_label,status,content_hash)
       VALUES(?,?,?,'PENDING',?)`
    ).bind(deviceId, input.familySpaceId, deviceLabel, contentHash),
    database.prepare(
      `INSERT INTO family_tv_pair_challenges(
        id,family_space_id,device_id,code_hash,expires_at,status,content_hash
      ) VALUES(?,?,?,?,?,'OPEN',?)`
    ).bind(challengeId, input.familySpaceId, deviceId, codeHash, expiresAt, contentHash),
    database.prepare(
      `INSERT INTO family_tv_pairing_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_CHALLENGE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify({
      ...result,
      display_code: undefined
    }))
  ]);
  return {...result, idempotent: false};
}

export async function approveFamilyTvPairChallenge(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV pairing is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!CODE_PATTERN.test(input?.displayCode || '')) invalid('Pairing code is invalid');
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  const codeHash = await sha256Hex(`nyahsark.tv-pair-code.v1\n${input.displayCode}`);
  const challenge = await database.prepare(
    `SELECT id,family_space_id,device_id,expires_at,status FROM family_tv_pair_challenges WHERE code_hash=?`
  ).bind(codeHash).first();
  if (!challenge) throw new HttpError(404, 'Pairing challenge not found');
  const membership = await database.prepare(
    `SELECT id FROM family_memberships
     WHERE family_id=? AND account_subject=? AND status='ACTIVE'`
  ).bind(challenge.family_space_id, actor.subject).first();
  if (!membership && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Family membership required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-pair-approve.v1',
    challenge_id: challenge.id,
    approved_by: actor.subject,
    status: 'APPROVED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-pair-approve-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (challenge.status !== 'OPEN') throw new HttpError(409, 'Pairing challenge is not open');
  if (Number(challenge.expires_at) < now) {
    await database.batch([
      database.prepare(
        `UPDATE family_tv_pair_challenges SET status='EXPIRED' WHERE id=? AND status='OPEN'`
      ).bind(challenge.id)
    ]);
    throw new HttpError(409, 'Pairing challenge expired');
  }
  const grantId = `fttvgrant-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fttvcmd-${(await sha256Hex(`${input.requestId}\napprove`)).slice(0, 32)}`;
  const grantExpires = now + GRANT_TTL_SECONDS;
  const result = {
    challenge_id: challenge.id,
    device_id: challenge.device_id,
    family_space_id: challenge.family_space_id,
    grant_id: grantId,
    scope: 'TV_RECEIVER',
    status: 'APPROVED',
    grant_expires_at: grantExpires,
    unrestricted_admin: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_pair_challenges
       SET status='CONSUMED',approved_by_subject=?,content_hash=?
       WHERE id=? AND status='OPEN'`
    ).bind(actor.subject, contentHash, challenge.id),
    database.prepare(
      `UPDATE family_tv_devices
       SET status='ACTIVE',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='PENDING'`
    ).bind(contentHash, challenge.device_id),
    database.prepare(
      `INSERT INTO family_tv_receiver_grants(
        id,device_id,family_space_id,scope,status,expires_at,content_hash
      ) VALUES(?,?,?,'TV_RECEIVER','ACTIVE',?,?)`
    ).bind(grantId, challenge.device_id, challenge.family_space_id, grantExpires, contentHash),
    database.prepare(
      `INSERT INTO family_tv_pairing_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'APPROVE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function revokeFamilyTvReceiverGrant(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV pairing is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.grantId !== 'string' || !ID_PATTERN.test(input.grantId)) invalid('Grant is invalid');
  const grant = await database.prepare(
    `SELECT id,device_id,family_space_id,status FROM family_tv_receiver_grants WHERE id=?`
  ).bind(input.grantId).first();
  if (!grant) throw new HttpError(404, 'Receiver grant not found');
  const membership = await database.prepare(
    `SELECT id FROM family_memberships
     WHERE family_id=? AND account_subject=? AND status='ACTIVE'`
  ).bind(grant.family_space_id, actor.subject).first();
  if (!membership && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Family membership required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-pair-revoke.v1',
    grant_id: grant.id,
    status: 'REVOKED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-pair-revoke-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (grant.status !== 'ACTIVE') throw new HttpError(409, 'Receiver grant is not active');
  const commandId = `fttvcmd-${(await sha256Hex(`${input.requestId}\nrevoke`)).slice(0, 32)}`;
  const result = {
    grant_id: grant.id,
    device_id: grant.device_id,
    family_space_id: grant.family_space_id,
    status: 'REVOKED',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_receiver_grants SET status='REVOKED',content_hash=? WHERE id=? AND status='ACTIVE'`
    ).bind(contentHash, grant.id),
    database.prepare(
      `UPDATE family_tv_devices SET status='REVOKED',content_hash=?,updated_at=unixepoch() WHERE id=?`
    ).bind(contentHash, grant.device_id),
    database.prepare(
      `INSERT INTO family_tv_pairing_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVOKE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getFamilyTvPairChallengeStatus(database, challengeId) {
  if (typeof challengeId !== 'string' || !ID_PATTERN.test(challengeId)) invalid('Challenge is invalid');
  const row = await database.prepare(
    `SELECT id,family_space_id,device_id,expires_at,status FROM family_tv_pair_challenges WHERE id=?`
  ).bind(challengeId).first();
  if (!row) throw new HttpError(404, 'Pairing challenge not found');
  return {
    challenge_id: row.id,
    family_space_id: row.family_space_id,
    device_id: row.device_id,
    expires_at: Number(row.expires_at),
    status: row.status
  };
}
