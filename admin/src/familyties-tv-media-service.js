import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const ROLES = new Set(['PHONE_PUBLISHER', 'TV_RECEIVER']);
const AUDIO_ROUTES = new Set(['TV_OUTPUT', 'PHONE_HEADSET', 'AUDIO_ONLY']);
const GRANT_TTL_SECONDS = 3_600;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_tv_media_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'TV media retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function requireHostOrMember(database, room, actor, membershipFamilyId) {
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (actor.subject === actor.ownerSubject) return;
  if (actor.subject === room.host_subject) return;
  const membership = await database.prepare(
    `SELECT id FROM family_memberships
     WHERE family_id=? AND account_subject=? AND status='ACTIVE'`
  ).bind(membershipFamilyId || room.host_family_space_id, actor.subject).first();
  if (!membership) throw new HttpError(403, 'Family membership required');
}

export async function issueFamilyTvMediaGrant(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV media grants are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  if (typeof input?.membershipId !== 'string' || !ID_PATTERN.test(input.membershipId)) {
    invalid('Membership is invalid');
  }
  if (!ROLES.has(input.endpointRole)) invalid('Endpoint role is invalid');
  const room = await database.prepare(
    `SELECT id,host_family_space_id,host_subject,status FROM family_tv_rooms WHERE id=?`
  ).bind(input.roomId).first();
  if (!room) throw new HttpError(404, 'TV room not found');
  if (room.status !== 'OPEN' && room.status !== 'LOCKED') {
    throw new HttpError(409, 'Room is not media-eligible');
  }
  const membership = await database.prepare(
    `SELECT id,room_id,household_family_id,status FROM family_tv_room_memberships WHERE id=?`
  ).bind(input.membershipId).first();
  if (!membership || membership.room_id !== room.id) throw new HttpError(404, 'Membership not found');
  if (membership.status !== 'ADMITTED') throw new HttpError(409, 'Membership is not admitted');
  await requireHostOrMember(database, room, actor, membership.household_family_id);
  if (input.endpointRole === 'PHONE_PUBLISHER' && input.sourceRoomId && input.sourceRoomId !== room.id) {
    throw new HttpError(403, 'Pairing code for another room cannot authorize this room');
  }
  const now = Number.isSafeInteger(input?.now) ? input.now : Math.floor(Date.now() / 1000);
  const audioRoute = AUDIO_ROUTES.has(input.audioRoute) ? input.audioRoute : (
    input.endpointRole === 'TV_RECEIVER' ? 'TV_OUTPUT' : 'PHONE_HEADSET'
  );
  const expiresAt = now + GRANT_TTL_SECONDS;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-media-grant.v1',
    room_id: room.id,
    membership_id: membership.id,
    endpoint_role: input.endpointRole,
    audio_route: audioRoute,
    expires_at: expiresAt,
    live_sfu_bound: false,
    token_material: null
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-media-issue.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const duplicateAudio = await database.prepare(
    `SELECT id FROM family_tv_media_grants
     WHERE room_id=? AND membership_id=? AND endpoint_role=? AND status='ACTIVE'`
  ).bind(room.id, membership.id, input.endpointRole).first();
  if (duplicateAudio) throw new HttpError(409, 'Active media endpoint already exists for this role');
  const grantId = `fttvmed-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fttvmedcmd-${(await sha256Hex(`${input.requestId}\nissue`)).slice(0, 32)}`;
  const result = {
    grant_id: grantId,
    room_id: room.id,
    membership_id: membership.id,
    endpoint_role: input.endpointRole,
    audio_route: audioRoute,
    status: 'ACTIVE',
    expires_at: expiresAt,
    live_sfu_bound: false,
    token_issued: false,
    token_material: null,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_tv_media_grants(
        id,room_id,membership_id,endpoint_role,status,expires_at,audio_route,live_sfu_bound,token_material,content_hash
      ) VALUES(?,?,?,?,'ACTIVE',?,?,0,NULL,?)`
    ).bind(grantId, room.id, membership.id, input.endpointRole, expiresAt, audioRoute, contentHash),
    database.prepare(
      `INSERT INTO family_tv_media_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ISSUE_MEDIA_GRANT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function setFamilyTvMediaAudioRoute(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV media grants are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.grantId !== 'string' || !ID_PATTERN.test(input.grantId)) invalid('Grant is invalid');
  if (!AUDIO_ROUTES.has(input.audioRoute)) invalid('Audio route is invalid');
  const grant = await database.prepare(
    `SELECT g.id,g.room_id,g.status,g.endpoint_role,r.host_family_space_id,r.host_subject
     FROM family_tv_media_grants g
     JOIN family_tv_rooms r ON r.id=g.room_id
     WHERE g.id=?`
  ).bind(input.grantId).first();
  if (!grant) throw new HttpError(404, 'Media grant not found');
  await requireHostOrMember(database, {
    host_subject: grant.host_subject,
    host_family_space_id: grant.host_family_space_id
  }, actor);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-media-audio.v1',
    grant_id: grant.id,
    audio_route: input.audioRoute
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-media-audio-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (grant.status !== 'ACTIVE') throw new HttpError(409, 'Media grant is not active');
  const commandId = `fttvmedcmd-${(await sha256Hex(`${input.requestId}\naudio`)).slice(0, 32)}`;
  const result = {
    grant_id: grant.id,
    room_id: grant.room_id,
    audio_route: input.audioRoute,
    live_sfu_bound: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_media_grants SET audio_route=?,content_hash=? WHERE id=? AND status='ACTIVE'`
    ).bind(input.audioRoute, contentHash, grant.id),
    database.prepare(
      `INSERT INTO family_tv_media_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SET_AUDIO_ROUTE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function revokeFamilyTvMediaGrant(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV media grants are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.grantId !== 'string' || !ID_PATTERN.test(input.grantId)) invalid('Grant is invalid');
  const grant = await database.prepare(
    `SELECT g.id,g.room_id,g.status,r.host_family_space_id,r.host_subject
     FROM family_tv_media_grants g
     JOIN family_tv_rooms r ON r.id=g.room_id
     WHERE g.id=?`
  ).bind(input.grantId).first();
  if (!grant) throw new HttpError(404, 'Media grant not found');
  await requireHostOrMember(database, {
    host_subject: grant.host_subject,
    host_family_space_id: grant.host_family_space_id
  }, actor);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-media-revoke.v1',
    grant_id: grant.id,
    status: 'REVOKED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-media-revoke-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (grant.status !== 'ACTIVE') throw new HttpError(409, 'Media grant is not active');
  const commandId = `fttvmedcmd-${(await sha256Hex(`${input.requestId}\nrevoke`)).slice(0, 32)}`;
  const result = {
    grant_id: grant.id,
    room_id: grant.room_id,
    status: 'REVOKED',
    publisher_stopped: true,
    live_sfu_bound: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_media_grants SET status='REVOKED',content_hash=? WHERE id=? AND status='ACTIVE'`
    ).bind(contentHash, grant.id),
    database.prepare(
      `INSERT INTO family_tv_media_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REVOKE_MEDIA_GRANT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listFamilyTvMediaGrants(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'FamilyTies TV media grants are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT g.id,g.room_id,g.membership_id,g.endpoint_role,g.status,g.audio_route,g.expires_at
     FROM family_tv_media_grants g
     JOIN family_tv_rooms r ON r.id=g.room_id
     WHERE r.host_subject=?
     ORDER BY g.created_at DESC,g.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_sfu_bound: false,
    token_issued: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      grant_id: row.id,
      room_id: row.room_id,
      membership_id: row.membership_id,
      endpoint_role: row.endpoint_role,
      status: row.status,
      audio_route: row.audio_route,
      expires_at: Number(row.expires_at),
      live_sfu_bound: false,
      token_issued: false
    }))
  };
}
