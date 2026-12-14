import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const MAX_HOUSEHOLDS = 16;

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
    'SELECT request_hash,result_json FROM family_tv_room_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'TV room retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function requireFamilyMember(database, familySpaceId, actor) {
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (actor.subject === actor.ownerSubject) return;
  const membership = await database.prepare(
    `SELECT id FROM family_memberships
     WHERE family_id=? AND account_subject=? AND status='ACTIVE'`
  ).bind(familySpaceId, actor.subject).first();
  if (!membership) throw new HttpError(403, 'Family membership required');
}

async function loadRoom(database, roomId) {
  const room = await database.prepare(
    `SELECT id,host_family_space_id,host_subject,title,status,max_households,admitted_count,
            synthetic_media,live_sfu_bound,scheduled_for
     FROM family_tv_rooms WHERE id=?`
  ).bind(roomId).first();
  if (!room) throw new HttpError(404, 'TV room not found');
  return room;
}

export async function createFamilyTvRoom(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV rooms are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familySpaceId !== 'string' || !ID_PATTERN.test(input.familySpaceId)) {
    invalid('Family space is invalid');
  }
  await requireFamilyMember(database, input.familySpaceId, actor);
  const space = await database.prepare('SELECT id FROM family_spaces WHERE id=?').bind(input.familySpaceId).first();
  if (!space) throw new HttpError(404, 'Family space not found');
  const title = textField(input.title || 'Family gathering', 'Room title', {min: 1, max: 160});
  const scheduledFor = input.scheduledFor == null
    ? null
    : (Number.isSafeInteger(input.scheduledFor) && input.scheduledFor >= 0 ? input.scheduledFor : invalid('Schedule is invalid'));
  const status = scheduledFor == null ? 'OPEN' : 'SCHEDULED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room.v1',
    host_family_space_id: input.familySpaceId,
    host_subject: actor.subject,
    title,
    status,
    max_households: MAX_HOUSEHOLDS,
    synthetic_media: true,
    live_sfu_bound: false,
    scheduled_for: scheduledFor
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const roomId = `fttvroom-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const membershipId = `fttvrmem-${(await sha256Hex(`${input.requestId}\nhost`)).slice(0, 32)}`;
  const commandId = `fttvrcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const membershipHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-membership.v1',
    room_id: roomId,
    household_family_id: input.familySpaceId,
    status: 'ADMITTED',
    seat_number: 1
  }));
  const result = {
    room_id: roomId,
    host_family_space_id: input.familySpaceId,
    host_subject: actor.subject,
    title,
    status,
    max_households: MAX_HOUSEHOLDS,
    admitted_count: 1,
    synthetic_media: true,
    live_sfu_bound: false,
    scheduled_for: scheduledFor,
    public_discovery: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_tv_rooms(
        id,host_family_space_id,host_subject,title,status,max_households,admitted_count,
        synthetic_media,live_sfu_bound,scheduled_for,content_hash
      ) VALUES(?,?,?,?,?,?,1,1,0,?,?)`
    ).bind(roomId, input.familySpaceId, actor.subject, title, status, MAX_HOUSEHOLDS, scheduledFor, contentHash),
    database.prepare(
      `INSERT INTO family_tv_room_memberships(
        id,room_id,household_family_id,status,seat_number,content_hash
      ) VALUES(?,?,?,'ADMITTED',1,?)`
    ).bind(membershipId, roomId, input.familySpaceId, membershipHash),
    database.prepare(
      `INSERT INTO family_tv_room_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_ROOM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function inviteFamilyTvRoomHousehold(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV rooms are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  if (typeof input?.householdFamilyId !== 'string' || !ID_PATTERN.test(input.householdFamilyId)) {
    invalid('Household is invalid');
  }
  const room = await loadRoom(database, input.roomId);
  await requireFamilyMember(database, room.host_family_space_id, actor);
  if (actor.subject !== room.host_subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Room host authorization required');
  }
  if (room.status === 'CLOSED') throw new HttpError(409, 'Room is closed');
  const household = await database.prepare('SELECT id FROM family_spaces WHERE id=?')
    .bind(input.householdFamilyId).first();
  if (!household) throw new HttpError(404, 'Household not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-invite.v1',
    room_id: room.id,
    household_family_id: input.householdFamilyId,
    status: 'INVITED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-invite-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const existing = await database.prepare(
    'SELECT id,status FROM family_tv_room_memberships WHERE room_id=? AND household_family_id=?'
  ).bind(room.id, input.householdFamilyId).first();
  if (existing && existing.status !== 'REMOVED' && existing.status !== 'LEFT' && existing.status !== 'DECLINED') {
    throw new HttpError(409, 'Household already invited or present');
  }
  const membershipId = existing?.id || `fttvrmem-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fttvrcmd-${(await sha256Hex(`${input.requestId}\ninvite`)).slice(0, 32)}`;
  const result = {
    room_id: room.id,
    membership_id: membershipId,
    household_family_id: input.householdFamilyId,
    status: 'INVITED',
    content_hash: contentHash
  };
  const statements = existing
    ? [database.prepare(
      `UPDATE family_tv_room_memberships
       SET status='INVITED',seat_number=NULL,content_hash=?,updated_at=unixepoch()
       WHERE id=?`
    ).bind(contentHash, membershipId)]
    : [database.prepare(
      `INSERT INTO family_tv_room_memberships(
        id,room_id,household_family_id,status,seat_number,content_hash
      ) VALUES(?,?,?,'INVITED',NULL,?)`
    ).bind(membershipId, room.id, input.householdFamilyId, contentHash)];
  statements.push(database.prepare(
    `INSERT INTO family_tv_room_commands(id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,'INVITE_HOUSEHOLD',?)`
  ).bind(commandId, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function requestFamilyTvRoomJoin(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV rooms are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  if (typeof input?.householdFamilyId !== 'string' || !ID_PATTERN.test(input.householdFamilyId)) {
    invalid('Household is invalid');
  }
  const room = await loadRoom(database, input.roomId);
  await requireFamilyMember(database, input.householdFamilyId, actor);
  if (room.status === 'LOCKED' || room.status === 'CLOSED') {
    throw new HttpError(409, 'Room is not accepting joins');
  }
  if (room.status !== 'OPEN' && room.status !== 'SCHEDULED') {
    throw new HttpError(409, 'Room is not joinable');
  }
  const membership = await database.prepare(
    'SELECT id,status FROM family_tv_room_memberships WHERE room_id=? AND household_family_id=?'
  ).bind(room.id, input.householdFamilyId).first();
  if (!membership || membership.status !== 'INVITED') {
    throw new HttpError(403, 'Invitation required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-join.v1',
    room_id: room.id,
    household_family_id: input.householdFamilyId,
    status: 'WAITING'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-join-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `fttvrcmd-${(await sha256Hex(`${input.requestId}\njoin`)).slice(0, 32)}`;
  const result = {
    room_id: room.id,
    membership_id: membership.id,
    household_family_id: input.householdFamilyId,
    status: 'WAITING',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_room_memberships
       SET status='WAITING',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status='INVITED'`
    ).bind(contentHash, membership.id),
    database.prepare(
      `INSERT INTO family_tv_room_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REQUEST_JOIN',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function admitFamilyTvRoomHousehold(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV rooms are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  if (typeof input?.householdFamilyId !== 'string' || !ID_PATTERN.test(input.householdFamilyId)) {
    invalid('Household is invalid');
  }
  const room = await loadRoom(database, input.roomId);
  await requireFamilyMember(database, room.host_family_space_id, actor);
  if (actor.subject !== room.host_subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Room host authorization required');
  }
  if (room.status === 'LOCKED' || room.status === 'CLOSED') {
    throw new HttpError(409, 'Room is not accepting admissions');
  }
  if (Number(room.admitted_count) >= MAX_HOUSEHOLDS) {
    throw new HttpError(409, 'Room household capacity is full');
  }
  const membership = await database.prepare(
    'SELECT id,status FROM family_tv_room_memberships WHERE room_id=? AND household_family_id=?'
  ).bind(room.id, input.householdFamilyId).first();
  if (!membership || (membership.status !== 'WAITING' && membership.status !== 'INVITED')) {
    throw new HttpError(409, 'Household is not awaiting admission');
  }
  const seatNumber = Number(room.admitted_count) + 1;
  if (seatNumber > MAX_HOUSEHOLDS) throw new HttpError(409, 'Room household capacity is full');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-admit.v1',
    room_id: room.id,
    household_family_id: input.householdFamilyId,
    status: 'ADMITTED',
    seat_number: seatNumber
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-admit-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `fttvrcmd-${(await sha256Hex(`${input.requestId}\nadmit`)).slice(0, 32)}`;
  const result = {
    room_id: room.id,
    membership_id: membership.id,
    household_family_id: input.householdFamilyId,
    status: 'ADMITTED',
    seat_number: seatNumber,
    admitted_count: seatNumber,
    media_token_issued: false,
    live_sfu_bound: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_rooms
       SET admitted_count=admitted_count+1,status=CASE WHEN status='SCHEDULED' THEN 'OPEN' ELSE status END,
           content_hash=?,updated_at=unixepoch()
       WHERE id=? AND admitted_count<? AND status IN ('OPEN','SCHEDULED')`
    ).bind(contentHash, room.id, MAX_HOUSEHOLDS),
    database.prepare(
      `UPDATE family_tv_room_memberships
       SET status='ADMITTED',seat_number=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status IN ('WAITING','INVITED')`
    ).bind(seatNumber, contentHash, membership.id),
    database.prepare(
      `INSERT INTO family_tv_room_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ADMIT_HOUSEHOLD',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function removeFamilyTvRoomHousehold(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV rooms are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  if (typeof input?.householdFamilyId !== 'string' || !ID_PATTERN.test(input.householdFamilyId)) {
    invalid('Household is invalid');
  }
  const room = await loadRoom(database, input.roomId);
  await requireFamilyMember(database, room.host_family_space_id, actor);
  if (actor.subject !== room.host_subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Room host authorization required');
  }
  if (input.householdFamilyId === room.host_family_space_id) {
    throw new HttpError(409, 'Host household cannot be removed');
  }
  const membership = await database.prepare(
    'SELECT id,status,seat_number FROM family_tv_room_memberships WHERE room_id=? AND household_family_id=?'
  ).bind(room.id, input.householdFamilyId).first();
  if (!membership) throw new HttpError(404, 'Membership not found');
  if (membership.status === 'REMOVED') throw new HttpError(409, 'Household already removed');
  const wasAdmitted = membership.status === 'ADMITTED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-remove.v1',
    room_id: room.id,
    household_family_id: input.householdFamilyId,
    status: 'REMOVED',
    media_revoked: true
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-remove-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `fttvrcmd-${(await sha256Hex(`${input.requestId}\nremove`)).slice(0, 32)}`;
  const result = {
    room_id: room.id,
    membership_id: membership.id,
    household_family_id: input.householdFamilyId,
    status: 'REMOVED',
    media_revoked: true,
    live_sfu_bound: false,
    content_hash: contentHash
  };
  const statements = [
    database.prepare(
      `UPDATE family_tv_room_memberships
       SET status='REMOVED',seat_number=NULL,content_hash=?,updated_at=unixepoch()
       WHERE id=?`
    ).bind(contentHash, membership.id)
  ];
  if (wasAdmitted) {
    statements.push(database.prepare(
      `UPDATE family_tv_rooms
       SET admitted_count=CASE WHEN admitted_count>0 THEN admitted_count-1 ELSE 0 END,
           content_hash=?,updated_at=unixepoch()
       WHERE id=?`
    ).bind(contentHash, room.id));
  }
  statements.push(database.prepare(
    `INSERT INTO family_tv_room_commands(id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,'REMOVE_HOUSEHOLD',?)`
  ).bind(commandId, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function lockFamilyTvRoom(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV rooms are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  const room = await loadRoom(database, input.roomId);
  await requireFamilyMember(database, room.host_family_space_id, actor);
  if (actor.subject !== room.host_subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Room host authorization required');
  }
  if (room.status === 'CLOSED') throw new HttpError(409, 'Room is closed');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-lock.v1',
    room_id: room.id,
    status: 'LOCKED'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-lock-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `fttvrcmd-${(await sha256Hex(`${input.requestId}\nlock`)).slice(0, 32)}`;
  const result = {
    room_id: room.id,
    status: 'LOCKED',
    live_sfu_bound: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_rooms SET status='LOCKED',content_hash=?,updated_at=unixepoch()
       WHERE id=? AND status IN ('OPEN','SCHEDULED','LOCKED')`
    ).bind(contentHash, room.id),
    database.prepare(
      `INSERT INTO family_tv_room_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'LOCK_ROOM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function closeFamilyTvRoom(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV rooms are temporarily unavailable');
  }
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  const room = await loadRoom(database, input.roomId);
  await requireFamilyMember(database, room.host_family_space_id, actor);
  if (actor.subject !== room.host_subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Room host authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-close.v1',
    room_id: room.id,
    status: 'CLOSED',
    media_revoked: true
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-close-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `fttvrcmd-${(await sha256Hex(`${input.requestId}\nclose`)).slice(0, 32)}`;
  const result = {
    room_id: room.id,
    status: 'CLOSED',
    media_revoked: true,
    live_sfu_bound: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE family_tv_rooms SET status='CLOSED',content_hash=?,updated_at=unixepoch() WHERE id=?`
    ).bind(contentHash, room.id),
    database.prepare(
      `INSERT INTO family_tv_room_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CLOSE_ROOM',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getFamilyTvRoomSnapshot(database, roomId) {
  if (typeof roomId !== 'string' || !ID_PATTERN.test(roomId)) invalid('Room is invalid');
  const room = await loadRoom(database, roomId);
  const rows = await database.prepare(
    `SELECT id,household_family_id,status,seat_number
     FROM family_tv_room_memberships WHERE room_id=? ORDER BY COALESCE(seat_number,999),created_at`
  ).bind(roomId).all();
  const memberships = (rows?.results ?? rows ?? []).map((row) => ({
    membership_id: row.id,
    household_family_id: row.household_family_id,
    status: row.status,
    seat_number: row.seat_number == null ? null : Number(row.seat_number)
  }));
  return {
    room_id: room.id,
    host_family_space_id: room.host_family_space_id,
    host_subject: room.host_subject,
    title: room.title,
    status: room.status,
    max_households: Number(room.max_households),
    admitted_count: Number(room.admitted_count),
    synthetic_media: Number(room.synthetic_media) === 1,
    live_sfu_bound: false,
    scheduled_for: room.scheduled_for == null ? null : Number(room.scheduled_for),
    public_discovery: false,
    memberships
  };
}
