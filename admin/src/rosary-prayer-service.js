import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const MYSTERIES = new Set(['JOYFUL', 'SORROWFUL', 'GLORIOUS', 'LUMINOUS']);
const MAX_BEAD = 59;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function assertActiveAccount(database, accountId, actor) {
  if (typeof accountId !== 'string' || !ID_PATTERN.test(accountId)) invalid('Account is invalid');
  const account = await database.prepare(
    'SELECT id,account_subject,status FROM rosary_accounts WHERE id=?'
  ).bind(accountId).first();
  if (!account) throw new HttpError(404, 'Rosary account not found');
  if (account.status !== 'ACTIVE') throw new HttpError(409, 'Rosary account is not active');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account.account_subject) {
    throw new HttpError(403, 'Rosary prayer self authorization required');
  }
  return account;
}

export async function startRosaryPrayerSession(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Rosary prayer is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!MYSTERIES.has(input.mysterySet)) invalid('Mystery set is invalid');
  await assertActiveAccount(database, input.accountId, actor);
  const illuminated = input.illuminated === true;
  const offlineCheckpoint = input.offlineCheckpoint === true;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-prayer-session.v1',
    account_id: input.accountId,
    mystery_set: input.mysterySet,
    status: 'ACTIVE',
    bead_index: 0,
    illuminated,
    offline_checkpoint: offlineCheckpoint
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-prayer-start.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_prayer_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Prayer session retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `rosary-pray-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-pcmd-${(await sha256Hex(`${input.requestId}\nstart`)).slice(0, 32)}`;
  const result = {
    session_id: id,
    account_id: input.accountId,
    mystery_set: input.mysterySet,
    status: 'ACTIVE',
    bead_index: 0,
    illuminated,
    offline_checkpoint: offlineCheckpoint,
    content_version: 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO rosary_prayer_sessions(
        id,account_id,mystery_set,status,bead_index,illuminated,offline_checkpoint,content_version,content_hash
      ) VALUES(?,?,?,'ACTIVE',0,?,?,1,?)`
    ).bind(id, input.accountId, input.mysterySet, illuminated ? 1 : 0, offlineCheckpoint ? 1 : 0, contentHash),
    database.prepare(
      `INSERT INTO rosary_prayer_commands(id,session_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'START',?)`
    ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function advanceRosaryPrayerSession(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Rosary prayer is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.sessionId !== 'string' || !ID_PATTERN.test(input.sessionId)) invalid('Session is invalid');
  const session = await database.prepare(
    `SELECT s.id,s.account_id,s.mystery_set,s.status,s.bead_index,s.illuminated,s.offline_checkpoint,s.content_version,s.content_hash,
            a.account_subject
     FROM rosary_prayer_sessions s
     JOIN rosary_accounts a ON a.id=s.account_id
     WHERE s.id=?`
  ).bind(input.sessionId).first();
  if (!session) throw new HttpError(404, 'Prayer session not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== session.account_subject) {
    throw new HttpError(403, 'Rosary prayer self authorization required');
  }
  if (session.status !== 'ACTIVE' && session.status !== 'PAUSED') throw new HttpError(409, 'Prayer session is not active');
  const nextBead = Number(session.bead_index) + 1;
  if (nextBead > MAX_BEAD) throw new HttpError(409, 'Prayer session already reached the final bead');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-prayer-advance.v1',
    request_id: input.requestId,
    session_id: input.sessionId,
    next_bead_index: nextBead,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_prayer_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Prayer advance retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-prayer-session.v1',
    account_id: session.account_id,
    mystery_set: session.mystery_set,
    status: 'ACTIVE',
    bead_index: nextBead,
    illuminated: Number(session.illuminated) === 1,
    offline_checkpoint: Number(session.offline_checkpoint) === 1,
    prior_hash: session.content_hash
  }));
  const commandId = `rosary-pcmd-${(await sha256Hex(`${input.requestId}\nadvance`)).slice(0, 32)}`;
  const result = {
    session_id: input.sessionId,
    account_id: session.account_id,
    mystery_set: session.mystery_set,
    status: 'ACTIVE',
    bead_index: nextBead,
    illuminated: Number(session.illuminated) === 1,
    offline_checkpoint: Number(session.offline_checkpoint) === 1,
    content_version: Number(session.content_version) + 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE rosary_prayer_sessions
       SET status='ACTIVE',bead_index=?,content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status IN ('ACTIVE','PAUSED')`
    ).bind(nextBead, contentHash, input.sessionId),
    database.prepare(
      `INSERT INTO rosary_prayer_commands(id,session_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'ADVANCE',?)`
    ).bind(commandId, input.sessionId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function completeRosaryPrayerSession(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Rosary prayer is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.sessionId !== 'string' || !ID_PATTERN.test(input.sessionId)) invalid('Session is invalid');
  const session = await database.prepare(
    `SELECT s.id,s.account_id,s.mystery_set,s.status,s.bead_index,s.illuminated,s.offline_checkpoint,s.content_version,s.content_hash,
            a.account_subject
     FROM rosary_prayer_sessions s
     JOIN rosary_accounts a ON a.id=s.account_id
     WHERE s.id=?`
  ).bind(input.sessionId).first();
  if (!session) throw new HttpError(404, 'Prayer session not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== session.account_subject) {
    throw new HttpError(403, 'Rosary prayer self authorization required');
  }
  if (session.status === 'COMPLETED') throw new HttpError(409, 'Prayer session already completed');
  if (Number(session.bead_index) < MAX_BEAD) throw new HttpError(409, 'Prayer session is incomplete');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-prayer-complete.v1',
    request_id: input.requestId,
    session_id: input.sessionId,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_prayer_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Prayer complete retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-prayer-session.v1',
    account_id: session.account_id,
    mystery_set: session.mystery_set,
    status: 'COMPLETED',
    bead_index: Number(session.bead_index),
    illuminated: Number(session.illuminated) === 1,
    offline_checkpoint: Number(session.offline_checkpoint) === 1,
    prior_hash: session.content_hash
  }));
  const commandId = `rosary-pcmd-${(await sha256Hex(`${input.requestId}\ncomplete`)).slice(0, 32)}`;
  const result = {
    session_id: input.sessionId,
    account_id: session.account_id,
    mystery_set: session.mystery_set,
    status: 'COMPLETED',
    bead_index: Number(session.bead_index),
    illuminated: Number(session.illuminated) === 1,
    offline_checkpoint: Number(session.offline_checkpoint) === 1,
    content_version: Number(session.content_version) + 1,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE rosary_prayer_sessions
       SET status='COMPLETED',content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status IN ('ACTIVE','PAUSED')`
    ).bind(contentHash, input.sessionId),
    database.prepare(
      `INSERT INTO rosary_prayer_commands(id,session_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?, 'COMPLETE',?)`
    ).bind(commandId, input.sessionId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
