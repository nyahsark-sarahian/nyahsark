import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const OBJECT_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/-]{7,199}$/;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const OCCURS_ON = /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
const MEDIA_KINDS = new Set(['PHOTO', 'VIDEO', 'YOUTUBE_UNLISTED', 'YOUTUBE_PRIVATE']);
const OCCASION_KINDS = new Set(['BIRTHDAY', 'ANNIVERSARY']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const FILE_FIELDS = [
  'file', 'files', 'bytes', 'fileBytes', 'file_bytes', 'image', 'photo', 'video', 'videoFile', 'video_file',
  'upload', 'attachment'
];

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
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

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
    throw new HttpError(403, 'Hebrew/Jewish family media is not available');
  }
}

function refuseFilePayload(input) {
  for (const field of FILE_FIELDS) {
    if (input?.[field] != null && input[field] !== '') invalid('File bytes are not stored');
  }
  if (input?.liveStorage === true || input?.live_storage === true) invalid('Live storage stays off');
  if (input?.fileBytesStored === true || input?.file_bytes_stored === true) invalid('File bytes are not stored');
}

function youtubeVideoId(value) {
  if (typeof value !== 'string') invalid('YouTube video is invalid');
  const raw = value.normalize('NFKC').trim();
  if (YOUTUBE_ID.test(raw)) return raw;
  let parsed;
  try { parsed = new URL(raw); } catch { invalid('YouTube video is invalid'); }
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
    if (YOUTUBE_ID.test(id)) return id;
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'm.youtube.com') {
    const watch = parsed.searchParams.get('v');
    if (watch && YOUTUBE_ID.test(watch)) return watch;
    const parts = parsed.pathname.split('/').filter(Boolean);
    if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && YOUTUBE_ID.test(parts[1] || '')) {
      return parts[1];
    }
  }
  invalid('YouTube video is invalid');
}

async function requireActiveMembership(database, familyId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,role,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Family membership authorization required');
  return row;
}

async function requireActiveFamily(database, familyId) {
  const family = await database.prepare(
    `SELECT id,status FROM family_spaces WHERE id=?`
  ).bind(familyId).first();
  if (!family || family.status !== 'ACTIVE') throw new HttpError(404, 'Family space not found');
  return family;
}

async function optionalPerson(database, familyId, personId) {
  if (personId == null || personId === '') return null;
  if (typeof personId !== 'string' || !ID_PATTERN.test(personId)) invalid('Person is invalid');
  const person = await database.prepare(
    `SELECT id,family_id FROM family_people WHERE id=?`
  ).bind(personId).first();
  if (!person || person.family_id !== familyId) throw new HttpError(404, 'Family person not found');
  return personId;
}

export async function createFamilyMediaItem(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family media is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseFilePayload(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (typeof input?.mediaKind !== 'string' || !MEDIA_KINDS.has(input.mediaKind)) invalid('Media kind is invalid');
  const uploader = subject(input.uploadedBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== uploader) {
    throw new HttpError(403, 'Family media authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, input.familyId, uploader);
  await requireActiveFamily(database, input.familyId);
  const personId = await optionalPerson(database, input.familyId, input.personId);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const note = textField(input.note, 'Note', {min: 1, max: 400});
  const youtubeKind = input.mediaKind === 'YOUTUBE_UNLISTED' || input.mediaKind === 'YOUTUBE_PRIVATE';
  let objectKey = null;
  let youtubeId = null;
  let listingStatus = 'NONE';
  if (youtubeKind) {
    if (input.objectKey != null && input.objectKey !== '') invalid('YouTube records do not store object keys');
    if (input.listingStatus === 'PUBLIC' || input.listing_status === 'PUBLIC' || input.mediaKind === 'YOUTUBE_PUBLIC') {
      invalid('Public YouTube listing is not stored');
    }
    youtubeId = youtubeVideoId(input.youtubeVideoId || input.youtube_video_id || input.youtubeUrl || input.youtube_url);
    listingStatus = input.mediaKind === 'YOUTUBE_UNLISTED' ? 'UNLISTED' : 'PRIVATE';
  } else {
    if (input.youtubeVideoId || input.youtube_video_id || input.youtubeUrl || input.youtube_url) {
      invalid('Photo and video records do not store YouTube ids');
    }
    if (input.objectKey != null && input.objectKey !== '') {
      if (typeof input.objectKey !== 'string' || !OBJECT_KEY_PATTERN.test(input.objectKey)) {
        invalid('Object key is invalid');
      }
      objectKey = input.objectKey;
    }
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-media.v1',
    family_id: input.familyId,
    person_id: personId,
    media_kind: input.mediaKind,
    listing_status: listingStatus,
    title,
    object_key: objectKey,
    youtube_video_id: youtubeId,
    note,
    uploaded_by_subject: uploader,
    file_bytes_stored: 0,
    live_storage: 0,
    status: 'ACTIVE'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-media-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_media_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family media retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const mediaId = `fam-media-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-medcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    media_id: mediaId,
    family_id: input.familyId,
    person_id: personId,
    media_kind: input.mediaKind,
    listing_status: listingStatus,
    title,
    note,
    object_key: objectKey,
    youtube_video_id: youtubeId,
    embed_src: youtubeId ? `https://www.youtube-nocookie.com/embed/${youtubeId}` : null,
    uploaded_by_subject: uploader,
    status: 'ACTIVE',
    file_bytes_stored: false,
    live_storage: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO family_media(
          id,family_id,person_id,media_kind,listing_status,title,note,object_key,youtube_video_id,
          uploaded_by_subject,status,file_bytes_stored,live_storage,content_hash
        ) VALUES(?,?,?,?,?,?,?,?,?,?,'ACTIVE',0,0,?)`
      ).bind(
        mediaId, input.familyId, personId, input.mediaKind, listingStatus, title, note, objectKey, youtubeId,
        uploader, contentHash
      ),
      database.prepare(
        `INSERT INTO family_media_commands(id,family_id,media_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,?,'CREATE_MEDIA',?)`
      ).bind(commandId, input.familyId, mediaId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (!String(error).includes('UNIQUE')) throw error;
    const raced = await database.prepare(
      'SELECT request_hash,result_json FROM family_media_commands WHERE request_id=?'
    ).bind(input.requestId).first();
    if (!raced) throw new HttpError(409, 'Family media request conflicts with an existing record');
    if (raced.request_hash !== requestHash) {
      throw new HttpError(409, 'Family media retry conflicts with the original request');
    }
    return {...JSON.parse(raced.result_json), idempotent: true};
  }
  return {...result, idempotent: false};
}

export async function listFamilyMediaItems(database, familyId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family media is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof familyId !== 'string' || !ID_PATTERN.test(familyId)) throw new HttpError(404, 'Family space not found');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, familyId, actor.subject);
  const rows = await database.prepare(
    `SELECT id,person_id,media_kind,listing_status,title,note,object_key,youtube_video_id,
            uploaded_by_subject,status,created_at
     FROM family_media WHERE family_id=? AND status='ACTIVE'
     ORDER BY created_at DESC,id ASC LIMIT 100`
  ).bind(familyId).all();
  return {
    family_id: familyId,
    file_bytes_stored: false,
    live_storage: false,
    items: (rows?.results || []).map((row) => ({
      media_id: row.id,
      person_id: row.person_id || null,
      media_kind: row.media_kind,
      listing_status: row.listing_status,
      title: row.title,
      note: row.note,
      object_key: row.object_key || null,
      youtube_video_id: row.youtube_video_id || null,
      embed_src: row.youtube_video_id ? `https://www.youtube-nocookie.com/embed/${row.youtube_video_id}` : null,
      uploaded_by_subject: row.uploaded_by_subject,
      status: row.status,
      created_at: Number(row.created_at),
      file_bytes_stored: false,
      live_storage: false
    }))
  };
}

export async function enqueueFamilyOccasionNotice(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family occasion notices are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  if (input?.liveEmailSent === true || input?.live_email_sent === true) {
    invalid('Live email stays off');
  }
  if (input?.livePushSent === true || input?.live_push_sent === true) {
    invalid('Live push stays off');
  }
  if (input?.channel && input.channel !== 'IN_APP') invalid('Occasion notices stay in-app');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (typeof input?.occasionKind !== 'string' || !OCCASION_KINDS.has(input.occasionKind)) {
    invalid('Occasion kind is invalid');
  }
  if (typeof input?.occursOn !== 'string' || !OCCURS_ON.test(input.occursOn)) invalid('Occasion date is invalid');
  const creator = subject(input.createdBySubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== creator) {
    throw new HttpError(403, 'Family occasion authorization required');
  }
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, input.familyId, creator);
  await requireActiveFamily(database, input.familyId);
  const personId = await optionalPerson(database, input.familyId, input.personId);
  if (!personId) invalid('Person is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-occasion-notice.v1',
    family_id: input.familyId,
    person_id: personId,
    occasion_kind: input.occasionKind,
    occurs_on: input.occursOn,
    channel: 'IN_APP',
    live_email_sent: 0,
    live_push_sent: 0
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-occasion-enqueue.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_occasion_notice_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Family occasion retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const noticeId = `fam-occ-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `fam-occcmd-${(await sha256Hex(`${input.requestId}\nenqueue`)).slice(0, 32)}`;
  const result = {
    notice_id: noticeId,
    family_id: input.familyId,
    person_id: personId,
    occasion_kind: input.occasionKind,
    occurs_on: input.occursOn,
    channel: 'IN_APP',
    status: 'QUEUED',
    live_email_sent: false,
    live_push_sent: false,
    created_by_subject: creator,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO family_occasion_notices(
          id,family_id,person_id,occasion_kind,occurs_on,channel,status,live_email_sent,live_push_sent,
          created_by_subject,content_hash
        ) VALUES(?,?,?,?,?,'IN_APP','QUEUED',0,0,?,?)`
      ).bind(noticeId, input.familyId, personId, input.occasionKind, input.occursOn, creator, contentHash),
      database.prepare(
        `INSERT INTO family_occasion_notice_commands(
          id,family_id,notice_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,?,'ENQUEUE_NOTICE',?)`
      ).bind(commandId, input.familyId, noticeId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (!String(error).includes('UNIQUE')) throw error;
    const raced = await database.prepare(
      'SELECT request_hash,result_json FROM family_occasion_notice_commands WHERE request_id=?'
    ).bind(input.requestId).first();
    if (!raced) throw new HttpError(409, 'Family occasion request conflicts with an existing record');
    if (raced.request_hash !== requestHash) {
      throw new HttpError(409, 'Family occasion retry conflicts with the original request');
    }
    return {...JSON.parse(raced.result_json), idempotent: true};
  }
  return {...result, idempotent: false};
}

export async function listFamilyOccasionNotices(database, familyId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family occasion notices are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof familyId !== 'string' || !ID_PATTERN.test(familyId)) throw new HttpError(404, 'Family space not found');
  if (actor.subject !== actor.ownerSubject) await requireActiveMembership(database, familyId, actor.subject);
  const rows = await database.prepare(
    `SELECT id,person_id,occasion_kind,occurs_on,channel,status,created_by_subject,created_at
     FROM family_occasion_notices WHERE family_id=?
     ORDER BY occurs_on ASC,id ASC LIMIT 100`
  ).bind(familyId).all();
  return {
    family_id: familyId,
    live_email_sent: false,
    live_push_sent: false,
    items: (rows?.results || []).map((row) => ({
      notice_id: row.id,
      person_id: row.person_id,
      occasion_kind: row.occasion_kind,
      occurs_on: row.occurs_on,
      channel: row.channel,
      status: row.status,
      created_by_subject: row.created_by_subject,
      created_at: Number(row.created_at),
      live_email_sent: false,
      live_push_sent: false
    }))
  };
}
