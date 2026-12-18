import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LANG_PATTERN = /^[a-z]{2,3}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const KINDS = new Set(['MASS', 'CONFESSION']);
const POST_TYPES = new Set(['ANNOUNCEMENT', 'EVENT']);
const TIME_ACTIONS = new Set(['CHANGE_TIME', 'RETIRE']);
const POST_ACTIONS = new Set(['EDIT', 'PUBLISH', 'WITHDRAW']);
const PUBLIC_PARISH_STATUSES = ['DIRECTORY_VERIFIED', 'GIVING_PENDING', 'GIVING_ELIGIBLE'];
const SOURCE_NOTE = {source: 'OWNER_ENTERED', parish_confirmed: false, faith_scope: 'CATHOLIC'};

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requestId(value) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid('Request is invalid');
  return value;
}

function idField(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function oneLine(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

// Paragraph breaks are kept; every other control character is refused.
function paragraphs(value, label, max) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').replace(/\r\n?/g, '\n').trim(); } catch { invalid(`${label} is invalid`); }
  text = text.split('\n').map((line) => line.trim().replace(/[ \t]+/g, ' ')).join('\n').replace(/\n{3,}/g, '\n\n');
  if (Array.from(text).length < 1 || Array.from(text).length > max || UNSAFE.test(text.replace(/\n/g, ' '))) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function weekdayValue(value) {
  if (!Number.isInteger(value) || value < 0 || value > 6) invalid('Weekday is invalid');
  return value;
}

function minuteValue(value) {
  if (!Number.isInteger(value) || value < 0 || value > 1439) invalid('Start time is invalid');
  return value;
}

function durationValue(value) {
  if (value == null) return null;
  if (!Number.isInteger(value) || value < 5 || value > 240) invalid('Duration is invalid');
  return value;
}

function dateValue(value, label) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) invalid(`${label} is invalid`);
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    invalid(`${label} is invalid`);
  }
  return value;
}

function assertDatabase(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory parish content is temporarily unavailable');
  }
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
}

async function publicParishById(database, parishId) {
  const placeholders = PUBLIC_PARISH_STATUSES.map(() => '?').join(',');
  const parish = await database.prepare(
    `SELECT id,public_slug FROM offertory_parishes WHERE id=? AND directory_status IN (${placeholders})`
  ).bind(parishId, ...PUBLIC_PARISH_STATUSES).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  return parish;
}

async function publicParishBySlug(database, slug) {
  if (typeof slug !== 'string' || slug.length < 2 || slug.length > 80 || !SLUG_PATTERN.test(slug)) {
    throw new HttpError(404, 'Parish not found');
  }
  const placeholders = PUBLIC_PARISH_STATUSES.map(() => '?').join(',');
  const parish = await database.prepare(
    `SELECT id,public_slug,display_name FROM offertory_parishes WHERE public_slug=? AND directory_status IN (${placeholders})`
  ).bind(slug, ...PUBLIC_PARISH_STATUSES).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  return parish;
}

async function replayOf(database, reqId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_parish_content_events WHERE request_id=?'
  ).bind(reqId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Parish content retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function versionConflict(current) {
  return new HttpError(409, 'Parish content changed since it was read', {
    code: 'PARISH_CONTENT_VERSION_CONFLICT',
    current_version: current
  });
}

function serviceTimeView(row) {
  return {
    service_time_id: row.id,
    parish_id: row.parish_id,
    kind: row.kind,
    weekday: Number(row.weekday),
    start_minute: Number(row.start_minute),
    duration_minutes: row.duration_minutes == null ? null : Number(row.duration_minutes),
    language_code: row.language_code,
    location_note: row.location_note ?? null,
    status: row.status,
    version: Number(row.version),
    ...SOURCE_NOTE
  };
}

function postView(row) {
  return {
    post_id: row.id,
    parish_id: row.parish_id,
    post_type: row.post_type,
    title: row.title,
    body: row.body,
    event_date: row.event_date ?? null,
    start_minute: row.start_minute == null ? null : Number(row.start_minute),
    status: row.status,
    version: Number(row.version),
    ...SOURCE_NOTE
  };
}

export async function createParishServiceTime(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  const parish = await publicParishById(database, idField(input.parishId, 'Parish'));
  if (typeof input.kind !== 'string' || !KINDS.has(input.kind)) invalid('Kind is invalid');
  const weekday = weekdayValue(input.weekday);
  const startMinute = minuteValue(input.startMinute);
  const duration = durationValue(input.durationMinutes);
  const languageCode = typeof input.languageCode === 'string' && LANG_PATTERN.test(input.languageCode)
    ? input.languageCode : invalid('Language is invalid');
  const locationNote = input.locationNote == null ? null : oneLine(input.locationNote, 'Location note', {max: 120});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-service-time.v1',
    parish_id: parish.id, kind: input.kind, weekday, start_minute: startMinute, duration_minutes: duration,
    language_code: languageCode, location_note: locationNote, parish_confirmed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-service-time-create.v1', request_id: reqId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  const id = `offertory-svc-${(await sha256Hex(reqId)).slice(0, 32)}`;
  const eventId = `offertory-pcev-${(await sha256Hex(`${reqId}\nsvc`)).slice(0, 32)}`;
  const result = serviceTimeView({
    id, parish_id: parish.id, kind: input.kind, weekday, start_minute: startMinute, duration_minutes: duration,
    language_code: languageCode, location_note: locationNote, status: 'ACTIVE', version: 1
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_parish_service_times(
          id,parish_id,kind,weekday,start_minute,duration_minutes,language_code,location_note,status,version,content_hash
        ) VALUES(?,?,?,?,?,?,?,?,'ACTIVE',1,?)`
      ).bind(id, parish.id, input.kind, weekday, startMinute, duration, languageCode, locationNote, contentHash),
      database.prepare(
        `INSERT INTO offertory_parish_content_events(id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,'SERVICE_TIME',?,1,'CREATE',?,?,?,?)`
      ).bind(eventId, id, actor.subject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'That service time already exists for this parish');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listParishServiceTimes(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory parish content is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,parish_id,kind,weekday,start_minute,duration_minutes,language_code,location_note,status
     FROM offertory_parish_service_times
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      service_time_id: row.id,
      parish_id: row.parish_id,
      kind: row.kind,
      weekday: Number(row.weekday),
      start_minute: Number(row.start_minute),
      duration_minutes: row.duration_minutes == null ? null : Number(row.duration_minutes),
      language_code: row.language_code,
      location_note: row.location_note ?? null,
      status: row.status
    }))
  };
}

export async function changeParishServiceTime(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  const serviceTimeId = idField(input.serviceTimeId, 'Service time');
  if (!Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1) invalid('Expected version is invalid');
  if (typeof input.action !== 'string' || !TIME_ACTIONS.has(input.action)) invalid('Action is invalid');
  let weekday = null;
  let startMinute = null;
  let duration;
  let locationNote;
  if (input.action === 'CHANGE_TIME') {
    weekday = weekdayValue(input.weekday);
    startMinute = minuteValue(input.startMinute);
    duration = input.durationMinutes === undefined ? undefined : durationValue(input.durationMinutes);
    locationNote = input.locationNote === undefined ? undefined
      : input.locationNote === null ? null : oneLine(input.locationNote, 'Location note', {max: 120});
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-service-time-change.v1', request_id: reqId, service_time_id: serviceTimeId,
    expected_version: input.expectedVersion, action: input.action, weekday, start_minute: startMinute,
    duration_minutes: duration ?? 'KEEP', location_note: locationNote ?? 'KEEP', actor: actor.subject
  }));
  const row = await database.prepare('SELECT * FROM offertory_parish_service_times WHERE id=?').bind(serviceTimeId).first();
  if (!row) throw new HttpError(404, 'Service time not found');
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  if (Number(row.version) !== input.expectedVersion) throw versionConflict(Number(row.version));
  if (row.status === 'RETIRED') throw new HttpError(409, 'Service time is retired');
  const next = {
    weekday: Number(row.weekday), startMinute: Number(row.start_minute),
    duration: row.duration_minutes == null ? null : Number(row.duration_minutes),
    locationNote: row.location_note ?? null, status: row.status
  };
  if (input.action === 'RETIRE') {
    next.status = 'RETIRED';
  } else {
    next.weekday = weekday;
    next.startMinute = startMinute;
    if (duration !== undefined) next.duration = duration;
    if (locationNote !== undefined) next.locationNote = locationNote;
  }
  const version = Number(row.version) + 1;
  const eventId = `offertory-pcev-${(await sha256Hex(`${reqId}\nsvc-change`)).slice(0, 32)}`;
  const result = {
    ...serviceTimeView({
      ...row, weekday: next.weekday, start_minute: next.startMinute, duration_minutes: next.duration,
      location_note: next.locationNote, status: next.status, version
    }),
    action: input.action
  };
  try {
    await database.batch([
      database.prepare(
        `UPDATE offertory_parish_service_times
         SET weekday=?,start_minute=?,duration_minutes=?,location_note=?,status=?,version=?,updated_at=unixepoch()
         WHERE id=? AND version=?`
      ).bind(next.weekday, next.startMinute, next.duration, next.locationNote, next.status, version, serviceTimeId, input.expectedVersion),
      database.prepare(
        `INSERT INTO offertory_parish_content_events(id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,'SERVICE_TIME',?,?,?,?,?,?,?)`
      ).bind(eventId, serviceTimeId, version, input.action, actor.subject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      // Either a concurrent change took this version or the new time duplicates an active one.
      const current = await database.prepare('SELECT version FROM offertory_parish_service_times WHERE id=?').bind(serviceTimeId).first();
      if (current && Number(current.version) !== input.expectedVersion) throw versionConflict(Number(current.version));
      throw new HttpError(409, 'That service time already exists for this parish');
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function createParishPost(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  const parish = await publicParishById(database, idField(input.parishId, 'Parish'));
  if (typeof input.postType !== 'string' || !POST_TYPES.has(input.postType)) invalid('Post type is invalid');
  const title = oneLine(input.title, 'Title', {max: 160});
  const body = paragraphs(input.body, 'Body', 2000);
  let eventDate = null;
  let startMinute = null;
  if (input.postType === 'EVENT') {
    eventDate = dateValue(input.eventDate, 'Event date');
    if (input.startMinute != null) startMinute = minuteValue(input.startMinute);
  } else if (input.eventDate != null || input.startMinute != null) {
    invalid('Announcements take no event date or time');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-post.v1', parish_id: parish.id, post_type: input.postType, title, body,
    event_date: eventDate, start_minute: startMinute, status: 'DRAFT', parish_confirmed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-post-create.v1', request_id: reqId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  const id = `offertory-post-${(await sha256Hex(reqId)).slice(0, 32)}`;
  const eventId = `offertory-pcev-${(await sha256Hex(`${reqId}\npost`)).slice(0, 32)}`;
  const result = postView({
    id, parish_id: parish.id, post_type: input.postType, title, body, event_date: eventDate,
    start_minute: startMinute, status: 'DRAFT', version: 1
  });
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_parish_posts(id,parish_id,post_type,title,body,event_date,start_minute,status,version,content_hash)
       VALUES(?,?,?,?,?,?,?,'DRAFT',1,?)`
    ).bind(id, parish.id, input.postType, title, body, eventDate, startMinute, contentHash),
    database.prepare(
      `INSERT INTO offertory_parish_content_events(id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json)
       VALUES(?,'POST',?,1,'CREATE',?,?,?,?)`
    ).bind(eventId, id, actor.subject, reqId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listParishPosts(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory parish content is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,parish_id,post_type,title,body,event_date,start_minute,status
     FROM offertory_parish_posts
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      post_id: row.id,
      parish_id: row.parish_id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute),
      status: row.status
    }))
  };
}

export async function changeParishPost(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  const postId = idField(input.postId, 'Post');
  if (!Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1) invalid('Expected version is invalid');
  if (typeof input.action !== 'string' || !POST_ACTIONS.has(input.action)) invalid('Action is invalid');
  let title;
  let body;
  let eventDate;
  let startMinute;
  if (input.action === 'EDIT') {
    if (input.title === undefined && input.body === undefined && input.eventDate === undefined && input.startMinute === undefined) {
      invalid('Nothing to change');
    }
    if (input.title !== undefined) title = oneLine(input.title, 'Title', {max: 160});
    if (input.body !== undefined) body = paragraphs(input.body, 'Body', 2000);
    if (input.eventDate !== undefined) eventDate = dateValue(input.eventDate, 'Event date');
    if (input.startMinute !== undefined) startMinute = input.startMinute === null ? null : minuteValue(input.startMinute);
  }
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-post-change.v1', request_id: reqId, post_id: postId,
    expected_version: input.expectedVersion, action: input.action, title: title ?? 'KEEP', body: body ?? 'KEEP',
    event_date: eventDate ?? 'KEEP', start_minute: startMinute === undefined ? 'KEEP' : startMinute, actor: actor.subject
  }));
  const row = await database.prepare('SELECT * FROM offertory_parish_posts WHERE id=?').bind(postId).first();
  if (!row) throw new HttpError(404, 'Post not found');
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  if (Number(row.version) !== input.expectedVersion) throw versionConflict(Number(row.version));
  if (row.status === 'WITHDRAWN') throw new HttpError(409, 'Post is withdrawn');
  const next = {
    title: row.title, body: row.body, eventDate: row.event_date ?? null,
    startMinute: row.start_minute == null ? null : Number(row.start_minute), status: row.status
  };
  if (input.action === 'PUBLISH') {
    if (row.status !== 'DRAFT') throw new HttpError(409, 'Only a draft post can be published');
    next.status = 'PUBLISHED';
  } else if (input.action === 'WITHDRAW') {
    next.status = 'WITHDRAWN';
  } else {
    if (title !== undefined) next.title = title;
    if (body !== undefined) next.body = body;
    if (row.post_type === 'ANNOUNCEMENT' && (eventDate !== undefined || startMinute !== undefined)) {
      invalid('Announcements take no event date or time');
    }
    if (eventDate !== undefined) next.eventDate = eventDate;
    if (startMinute !== undefined) next.startMinute = startMinute;
  }
  const version = Number(row.version) + 1;
  const eventId = `offertory-pcev-${(await sha256Hex(`${reqId}\npost-change`)).slice(0, 32)}`;
  const result = {
    ...postView({
      ...row, title: next.title, body: next.body, event_date: next.eventDate, start_minute: next.startMinute,
      status: next.status, version
    }),
    action: input.action
  };
  try {
    await database.batch([
      database.prepare(
        `UPDATE offertory_parish_posts
         SET title=?,body=?,event_date=?,start_minute=?,status=?,version=?,updated_at=unixepoch()
         WHERE id=? AND version=?`
      ).bind(next.title, next.body, next.eventDate, next.startMinute, next.status, version, postId, input.expectedVersion),
      database.prepare(
        `INSERT INTO offertory_parish_content_events(id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,'POST',?,?,?,?,?,?,?)`
      ).bind(eventId, postId, version, input.action, actor.subject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw versionConflict(Number(row.version) + 1);
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listParishContent(database, parishId) {
  const id = idField(parishId, 'Parish');
  const times = await database.prepare(
    'SELECT * FROM offertory_parish_service_times WHERE parish_id=? ORDER BY kind,weekday,start_minute,id'
  ).bind(id).all();
  const posts = await database.prepare(
    'SELECT * FROM offertory_parish_posts WHERE parish_id=? ORDER BY created_at DESC,id'
  ).bind(id).all();
  return {
    parish_id: id,
    faith_scope: 'CATHOLIC',
    service_times: (times?.results ?? times ?? []).map(serviceTimeView),
    posts: (posts?.results ?? posts ?? []).map(postView)
  };
}

// Public Mass and confession times. Owner-entered, and honestly marked as not parish-confirmed.
export async function getPublicParishSchedule(database, slug) {
  const parish = await publicParishBySlug(database, slug);
  const rows = await database.prepare(
    `SELECT * FROM offertory_parish_service_times WHERE parish_id=? AND status='ACTIVE'
     ORDER BY kind,weekday,start_minute,language_code`
  ).bind(parish.id).all();
  return {
    parish_slug: parish.public_slug,
    parish_name: parish.display_name,
    ...SOURCE_NOTE,
    notice: 'Times are entered by Nyah\'s Ark and are not yet confirmed by the parish. Please confirm with the parish office.',
    items: (rows?.results ?? rows ?? []).map((row) => ({
      service_time_id: row.id,
      kind: row.kind,
      weekday: Number(row.weekday),
      start_minute: Number(row.start_minute),
      duration_minutes: row.duration_minutes == null ? null : Number(row.duration_minutes),
      language_code: row.language_code,
      location_note: row.location_note ?? null
    }))
  };
}

// Public announcements and calendar events. `from` (YYYY-MM-DD) hides events before that date; no clock is read.
export async function getPublicParishPosts(database, slug, {from} = {}) {
  const parish = await publicParishBySlug(database, slug);
  const fromDate = from == null || from === '' ? null : dateValue(from, 'From date');
  const rows = await database.prepare(
    `SELECT * FROM offertory_parish_posts
     WHERE parish_id=? AND status='PUBLISHED' AND (post_type='ANNOUNCEMENT' OR ? IS NULL OR event_date>=?)
     ORDER BY post_type,event_date,start_minute,created_at DESC,id`
  ).bind(parish.id, fromDate, fromDate).all();
  return {
    parish_slug: parish.public_slug,
    parish_name: parish.display_name,
    ...SOURCE_NOTE,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      post_id: row.id,
      post_type: row.post_type,
      title: row.title,
      body: row.body,
      event_date: row.event_date ?? null,
      start_minute: row.start_minute == null ? null : Number(row.start_minute)
    }))
  };
}
