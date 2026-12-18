import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const LANG_PATTERN = /^[a-z]{2}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_tv_privacy_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'TV privacy retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

async function loadRoom(database, roomId) {
  const room = await database.prepare(
    `SELECT id,host_family_space_id,host_subject,status FROM family_tv_rooms WHERE id=?`
  ).bind(roomId).first();
  if (!room) throw new HttpError(404, 'TV room not found');
  return room;
}

export async function setFamilyTvRoomPrivacy(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV privacy is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  const room = actor.subject === actor.ownerSubject
    ? await loadRoom(database, input.roomId)
    : await database.prepare(
      `SELECT r.id,r.host_family_space_id,r.host_subject,r.status
       FROM family_tv_rooms r
       WHERE r.id=?
         AND (
           r.host_subject=?
           OR EXISTS(
             SELECT 1
             FROM family_memberships fm
             JOIN family_spaces fs ON fs.id=fm.family_id AND fs.status='ACTIVE'
             WHERE fm.family_id=r.host_family_space_id
               AND fm.account_subject=?
               AND fm.status='ACTIVE'
           )
         )`
    ).bind(input.roomId, actor.subject, actor.subject).first();
  if (!room) throw new HttpError(404, 'TV room not found');
  if (room.status === 'CLOSED') throw new HttpError(409, 'Room is closed');
  if (input.liveRecording === true || input.recordingDefaultOff === false) {
    throw new HttpError(400, 'Recording defaults stay off in sandbox mode');
  }
  const captionsEnabled = input.captionsEnabled === false ? 0 : 1;
  const recordingConsentRequired = input.recordingConsentRequired === false ? 0 : 1;
  const recordingActive = input.recordingActive === true ? 1 : 0;
  if (recordingActive === 1) {
    throw new HttpError(400, 'Live recording is not available');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-privacy.v1',
    room_id: room.id,
    captions_enabled: captionsEnabled === 1,
    recording_consent_required: recordingConsentRequired === 1,
    recording_default_off: true,
    recording_active: false,
    live_recording_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-room-privacy-set.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `ftvpvcmd-${(await sha256Hex(`${input.requestId}\nprivacy`)).slice(0, 32)}`;
  const result = {
    room_id: room.id,
    captions_enabled: captionsEnabled === 1,
    recording_consent_required: recordingConsentRequired === 1,
    recording_default_off: true,
    recording_active: false,
    live_recording_executed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_tv_room_privacy_settings(
        room_id,captions_enabled,recording_consent_required,recording_default_off,
        recording_active,live_recording_executed,content_hash,updated_at
      ) VALUES(?,?,?,1,0,0,?,unixepoch())
       ON CONFLICT(room_id) DO UPDATE SET
        captions_enabled=excluded.captions_enabled,
        recording_consent_required=excluded.recording_consent_required,
        recording_default_off=1,
        recording_active=0,
        live_recording_executed=0,
        content_hash=excluded.content_hash,
        updated_at=unixepoch()`
    ).bind(room.id, captionsEnabled, recordingConsentRequired, contentHash),
    database.prepare(
      `INSERT INTO family_tv_privacy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SET_PRIVACY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function publishFamilyTvRoomCaption(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV captions are temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  const room = actor.subject === actor.ownerSubject
    ? await loadRoom(database, input.roomId)
    : await database.prepare(
      `SELECT r.id,r.host_family_space_id,r.host_subject,r.status
       FROM family_tv_rooms r
       WHERE r.id=?
         AND (
           r.host_subject=?
           OR EXISTS(
             SELECT 1
             FROM family_memberships fm
             JOIN family_spaces fs ON fs.id=fm.family_id AND fs.status='ACTIVE'
             WHERE fm.family_id=r.host_family_space_id
               AND fm.account_subject=?
               AND fm.status='ACTIVE'
           )
         )`
    ).bind(input.roomId, actor.subject, actor.subject).first();
  if (!room) throw new HttpError(404, 'TV room not found');
  if (room.status === 'CLOSED') throw new HttpError(409, 'Room is closed');
  const languageCode = textField(input.languageCode || 'en', 'Language code', {min: 2, max: 16}).toLowerCase();
  if (!LANG_PATTERN.test(languageCode)) invalid('Language code is invalid');
  const label = textField(input.label, 'Caption label', {min: 1, max: 120});
  const trackRef = textField(input.trackRef, 'Track reference', {min: 1, max: 200});
  if (input.mediaBytes === true) throw new HttpError(400, 'Caption media bytes are not stored');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-caption-track.v1',
    room_id: room.id,
    language_code: languageCode,
    label,
    track_ref: trackRef,
    status: 'PUBLISHED',
    media_bytes_stored: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-caption-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const trackId = `ftvcap-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ftvpvcmd-${(await sha256Hex(`${input.requestId}\ncaption`)).slice(0, 32)}`;
  const result = {
    caption_track_id: trackId,
    room_id: room.id,
    language_code: languageCode,
    label,
    track_ref: trackRef,
    status: 'PUBLISHED',
    media_bytes_stored: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO family_tv_room_caption_tracks(
          id,room_id,language_code,label,track_ref,status,content_hash
        ) VALUES(?,?,?,?,?,'PUBLISHED',?)`
      ).bind(trackId, room.id, languageCode, label, trackRef, contentHash),
      database.prepare(
        `INSERT INTO family_tv_privacy_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'PUBLISH_CAPTION',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Published caption already exists for this language');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function previewFamilyTvRoomRecording(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'FamilyTies TV recording preview is temporarily unavailable');
  }
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.roomId !== 'string' || !ID_PATTERN.test(input.roomId)) invalid('Room is invalid');
  const room = actor.subject === actor.ownerSubject
    ? await loadRoom(database, input.roomId)
    : await database.prepare(
      `SELECT r.id,r.host_family_space_id,r.host_subject,r.status
       FROM family_tv_rooms r
       WHERE r.id=?
         AND (
           r.host_subject=?
           OR EXISTS(
             SELECT 1
             FROM family_memberships fm
             JOIN family_spaces fs ON fs.id=fm.family_id AND fs.status='ACTIVE'
             WHERE fm.family_id=r.host_family_space_id
               AND fm.account_subject=?
               AND fm.status='ACTIVE'
           )
         )`
    ).bind(input.roomId, actor.subject, actor.subject).first();
  if (!room) throw new HttpError(404, 'TV room not found');
  if (room.status === 'CLOSED') throw new HttpError(409, 'Room is closed');
  if (input.executeLiveRecording === true) throw new HttpError(400, 'Live recording is not available');
  const privacy = await database.prepare(
    `SELECT recording_default_off,live_recording_executed FROM family_tv_room_privacy_settings WHERE room_id=?`
  ).bind(room.id).first();
  if (!privacy || Number(privacy.recording_default_off) !== 1) {
    throw new HttpError(409, 'Recording privacy defaults are not configured');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-recording-preview.v1',
    room_id: room.id,
    requested_by_subject: actor.subject,
    status: 'PREVIEW_ONLY',
    live_recording_executed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-tv-recording-preview-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const previewId = `ftvrec-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ftvpvcmd-${(await sha256Hex(`${input.requestId}\nrecord`)).slice(0, 32)}`;
  const result = {
    preview_id: previewId,
    room_id: room.id,
    status: 'PREVIEW_ONLY',
    recording_default_off: true,
    live_recording_executed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_tv_room_recording_previews(
        id,room_id,requested_by_subject,status,live_recording_executed,content_hash
      ) VALUES(?,?,?,'PREVIEW_ONLY',0,?)`
    ).bind(previewId, room.id, actor.subject, contentHash),
    database.prepare(
      `INSERT INTO family_tv_privacy_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORDING_PREVIEW',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getFamilyTvRoomPrivacy(database, roomId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'FamilyTies TV privacy is temporarily unavailable');
  if (!actor?.subject || !SUBJECT_PATTERN.test(actor.subject)) throw new HttpError(401, 'Authentication required');
  if (typeof roomId !== 'string' || !ID_PATTERN.test(roomId)) throw new HttpError(404, 'TV room not found');
  const room = await loadRoom(database, roomId);
  if (actor.subject !== actor.ownerSubject && actor.subject !== room.host_subject) {
    const membership = await database.prepare(
      `SELECT rm.id
       FROM family_tv_room_memberships rm
       JOIN family_memberships fm ON fm.family_id=rm.household_family_id
       JOIN family_spaces fs ON fs.id=fm.family_id
       WHERE rm.room_id=?
         AND rm.status IN ('ADMITTED','INVITED','WAITING')
         AND fm.account_subject=?
         AND fm.status='ACTIVE'
         AND fs.status='ACTIVE'
       LIMIT 1`
    ).bind(roomId, actor.subject).first();
    if (!membership) throw new HttpError(404, 'TV room not found');
  }
  const privacy = await database.prepare(
    `SELECT captions_enabled,recording_consent_required,recording_default_off,
            recording_active,live_recording_executed
     FROM family_tv_room_privacy_settings WHERE room_id=?`
  ).bind(roomId).first();
  const captions = await database.prepare(
    `SELECT id,language_code,label,track_ref,status
     FROM family_tv_room_caption_tracks
     WHERE room_id=? AND status='PUBLISHED'
     ORDER BY language_code`
  ).bind(roomId).all();
  return {
    room_id: roomId,
    privacy: privacy ? {
      captions_enabled: Boolean(Number(privacy.captions_enabled)),
      recording_consent_required: Boolean(Number(privacy.recording_consent_required)),
      recording_default_off: Boolean(Number(privacy.recording_default_off)),
      recording_active: Boolean(Number(privacy.recording_active)),
      live_recording_executed: Boolean(Number(privacy.live_recording_executed))
    } : {
      captions_enabled: true,
      recording_consent_required: true,
      recording_default_off: true,
      recording_active: false,
      live_recording_executed: false
    },
    captions: (captions?.results ?? captions ?? []).map((row) => ({
      caption_track_id: row.id,
      language_code: row.language_code,
      label: row.label,
      track_ref: row.track_ref,
      status: row.status
    }))
  };
}

export async function listFamilyTvRecordingPreviews(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'FamilyTies TV recording preview is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,room_id,requested_by_subject,status
     FROM family_tv_room_recording_previews
     WHERE requested_by_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_recording_executed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      preview_id: row.id,
      room_id: row.room_id,
      requested_by_subject: row.requested_by_subject,
      status: row.status,
      live_recording_executed: false
    }))
  };
}
