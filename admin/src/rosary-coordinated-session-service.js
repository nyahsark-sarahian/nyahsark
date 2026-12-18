import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MYSTERIES = new Set(['JOYFUL', 'SORROWFUL', 'GLORIOUS', 'LUMINOUS']);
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

export async function createRosaryCoordinatedSession(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary coordinated sessions are temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const publicSlug = textField(input.publicSlug, 'Session slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Session slug is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  if (!MYSTERIES.has(input.mysterySet)) invalid('Mystery set is invalid');
  if (!Number.isSafeInteger(input.startsAt) || input.startsAt < 0) invalid('Start time is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-coordinated-session.v1',
    public_slug: publicSlug,
    title,
    mystery_set: input.mysterySet,
    status: 'LIVE',
    starts_at: input.startsAt,
    individual_enumeration: false,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-coordinated-session-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_coordinated_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Rosary coordinated session retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const sessionId = `rosary-live-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-lcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    session_id: sessionId,
    public_slug: publicSlug,
    title,
    mystery_set: input.mysterySet,
    status: 'LIVE',
    starts_at: input.startsAt,
    participant_count: 0,
    individual_enumeration: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO rosary_coordinated_sessions(
          id,public_slug,title,mystery_set,status,starts_at,participant_count,individual_enumeration,faith_scope,content_hash
        ) VALUES(?,?,?,?,'LIVE',?,0,0,'CATHOLIC',?)`
      ).bind(sessionId, publicSlug, title, input.mysterySet, input.startsAt, contentHash),
      database.prepare(
        `INSERT INTO rosary_coordinated_commands(id,session_id,participation_id,request_id,request_hash,action,result_json)
         VALUES(?,?,NULL,?,?,'CREATE_SESSION',?)`
      ).bind(commandId, sessionId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Session slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function joinRosaryCoordinatedSession(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary coordinated sessions are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.sessionId !== 'string' || !ID_PATTERN.test(input.sessionId)) invalid('Session is invalid');
  if (typeof input?.accountId !== 'string' || !ID_PATTERN.test(input.accountId)) invalid('Account is invalid');
  const account = await database.prepare(
    'SELECT id,account_subject,status FROM rosary_accounts WHERE id=?'
  ).bind(input.accountId).first();
  if (!account || account.status !== 'ACTIVE') throw new HttpError(404, 'Rosary account not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account.account_subject) {
    throw new HttpError(403, 'Rosary session join authorization required');
  }
  const session = await database.prepare(
    `SELECT id,status,participant_count FROM rosary_coordinated_sessions WHERE id=?`
  ).bind(input.sessionId).first();
  if (!session) throw new HttpError(404, 'Coordinated session not found');
  if (session.status !== 'LIVE' && session.status !== 'SCHEDULED') {
    throw new HttpError(409, 'Coordinated session is not open');
  }
  const existing = await database.prepare(
    `SELECT id,status FROM rosary_coordinated_participations WHERE session_id=? AND account_id=?`
  ).bind(input.sessionId, input.accountId).first();
  if (existing?.status === 'JOINED') throw new HttpError(409, 'Already joined this coordinated session');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-coordinated-participation.v1',
    session_id: input.sessionId,
    account_id: input.accountId,
    status: 'JOINED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-coordinated-join.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_coordinated_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Rosary coordinated join retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const participationId = `rosary-part-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-lcmd-${(await sha256Hex(`${input.requestId}\njoin`)).slice(0, 32)}`;
  const nextCount = Number(session.participant_count) + 1;
  const result = {
    participation_id: participationId,
    session_id: input.sessionId,
    account_id: input.accountId,
    status: 'JOINED',
    participant_count: nextCount,
    individual_enumeration: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO rosary_coordinated_participations(id,session_id,account_id,status,content_hash)
       VALUES(?,?,?,'JOINED',?)`
    ).bind(participationId, input.sessionId, input.accountId, contentHash),
    database.prepare(
      `UPDATE rosary_coordinated_sessions SET participant_count=participant_count+1,status='LIVE' WHERE id=?`
    ).bind(input.sessionId),
    database.prepare(
      `INSERT INTO rosary_coordinated_commands(id,session_id,participation_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,?,?,'JOIN_SESSION',?)`
    ).bind(commandId, input.sessionId, participationId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listOwnerRosaryCoordinatedSessions(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary coordinated sessions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,public_slug,title,mystery_set,status,starts_at,participant_count,individual_enumeration
     FROM rosary_coordinated_sessions
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      session_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      mystery_set: row.mystery_set,
      status: row.status,
      starts_at: Number(row.starts_at),
      participant_count: Number(row.participant_count),
      individual_enumeration: Number(row.individual_enumeration)
    }))
  };
}

export async function listOwnerRosaryParticipations(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary coordinated sessions are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT p.id,p.session_id,p.account_id,p.status
     FROM rosary_coordinated_participations p
     JOIN rosary_accounts a ON a.id=p.account_id
     WHERE a.account_subject=?
     ORDER BY p.created_at DESC,p.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      participation_id: row.id,
      session_id: row.session_id,
      account_id: row.account_id,
      status: row.status
    }))
  };
}

export async function listLiveRosaryParticipation(database) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary coordinated sessions are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,public_slug,title,mystery_set,status,starts_at,participant_count
     FROM rosary_coordinated_sessions
     WHERE status IN ('LIVE','SCHEDULED')
     ORDER BY starts_at ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows.results || []).map((row) => ({
      session_id: row.id,
      public_slug: row.public_slug,
      title: row.title,
      mystery_set: row.mystery_set,
      status: row.status,
      starts_at: Number(row.starts_at),
      participant_count: Number(row.participant_count),
      individual_enumeration: false,
      faith_scope: 'CATHOLIC'
    })),
    has_more: false,
    individual_enumeration: false,
    faith_scope: 'CATHOLIC'
  };
}
