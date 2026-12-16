import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const RSVP = new Set(['YES', 'NO', 'MAYBE']);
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

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

async function requireActiveMember(database, familyId, accountSubject) {
  const row = await database.prepare(
    `SELECT id,status FROM family_memberships WHERE family_id=? AND account_subject=?`
  ).bind(familyId, accountSubject).first();
  if (!row || row.status !== 'ACTIVE') throw new HttpError(403, 'Family membership authorization required');
  return row;
}

function changes(result) {
  return Number(result?.meta?.changes ?? result?.changes ?? 0);
}

function calendarIntegrityFailure() {
  throw new HttpError(503, 'Family calendar is temporarily unavailable');
}

function parseCommandResult(value) {
  let result;
  try {
    result = JSON.parse(value);
  } catch {
    calendarIntegrityFailure();
  }
  if (!result || typeof result !== 'object' || Array.isArray(result)) calendarIntegrityFailure();
  return result;
}

function exactResult(actual, expected) {
  const expectedKeys = Object.keys(expected);
  const actualKeys = Object.keys(actual);
  return actualKeys.length === expectedKeys.length
    && expectedKeys.every((key) => Object.hasOwn(actual, key) && actual[key] === expected[key]);
}

async function priorRsvp(database, expected) {
  const command = await database.prepare(
    `SELECT family_id,event_id,rsvp_id,request_hash,action,result_json
     FROM family_calendar_commands WHERE request_id=?`
  ).bind(expected.requestId).first();
  if (!command) return null;
  if (
    command.request_hash !== expected.requestHash
    || command.family_id !== expected.familyId
    || command.event_id !== expected.eventId
    || command.rsvp_id !== expected.rsvpId
    || command.action !== 'CREATE_RSVP'
  ) {
    throw new HttpError(409, 'Family RSVP retry conflicts with the original request');
  }
  const row = await database.prepare(
    `SELECT id,event_id,family_id,account_subject,response,content_hash
     FROM family_event_rsvps WHERE id=? AND family_id=? AND account_subject=?`
  ).bind(expected.rsvpId, expected.familyId, expected.accountSubject).first();
  if (
    !row
    || row.event_id !== expected.eventId
    || row.response !== expected.response
    || row.content_hash !== expected.contentHash
  ) {
    calendarIntegrityFailure();
  }
  const result = parseCommandResult(command.result_json);
  if (!exactResult(result, expected.result)) calendarIntegrityFailure();
  return {...result, idempotent: true};
}

export async function createFamilyCalendarEvent(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family calendar is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  const actorSubject = subject(input.actorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== actorSubject) {
    throw new HttpError(403, 'Family calendar authorization required');
  }
  await requireActiveMember(database, input.familyId, actorSubject);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  if (!Number.isSafeInteger(input.startsAt) || input.startsAt < 0) invalid('Start time is invalid');
  const timezone = textField(input.timezone || 'America/New_York', 'Timezone', {min: 1, max: 64});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-calendar-event.v1',
    family_id: input.familyId,
    title,
    starts_at: input.startsAt,
    timezone,
    visibility: 'FAMILY_ONLY',
    status: 'SCHEDULED',
    faith_inferred: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-calendar-event-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM family_calendar_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Family calendar event retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const eventId = `family-evt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `family-ccmd-${(await sha256Hex(`${input.requestId}\nevent`)).slice(0, 32)}`;
  const result = {
    event_id: eventId,
    family_id: input.familyId,
    title,
    starts_at: input.startsAt,
    timezone,
    visibility: 'FAMILY_ONLY',
    status: 'SCHEDULED',
    faith_inferred: false,
    ...(input.scopeKind === 'HOUSEHOLD' ? {scope_kind: 'HOUSEHOLD'} : {}),
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO family_calendar_events(
        id,family_id,title,starts_at,timezone,visibility,status,content_hash
      ) VALUES(?,?,?,?,?,'FAMILY_ONLY','SCHEDULED',?)`
    ).bind(eventId, input.familyId, title, input.startsAt, timezone, contentHash),
    database.prepare(
      `INSERT INTO family_calendar_commands(id,family_id,event_id,rsvp_id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,NULL,?,?,'CREATE_EVENT',?)`
    ).bind(commandId, input.familyId, eventId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createFamilyEventRsvp(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Family calendar is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.familyId !== 'string' || !ID_PATTERN.test(input.familyId)) invalid('Family is invalid');
  if (typeof input?.eventId !== 'string' || !ID_PATTERN.test(input.eventId)) invalid('Event is invalid');
  if (!RSVP.has(input.response)) invalid('RSVP response is invalid');
  const accountSubject = subject(input.accountSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== accountSubject) {
    throw new HttpError(403, 'Family RSVP authorization required');
  }
  await requireActiveMember(database, input.familyId, accountSubject);
  const event = await database.prepare(
    `SELECT id,family_id,status FROM family_calendar_events WHERE id=? AND family_id=?`
  ).bind(input.eventId, input.familyId).first();
  if (!event) throw new HttpError(404, 'Family event not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-event-rsvp.v1',
    family_id: input.familyId,
    event_id: input.eventId,
    account_subject: accountSubject,
    response: input.response
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.family-event-rsvp-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const rsvpId = `family-rsvp-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `family-ccmd-${(await sha256Hex(`${input.requestId}\nrsvp`)).slice(0, 32)}`;
  const result = {
    rsvp_id: rsvpId,
    event_id: input.eventId,
    family_id: input.familyId,
    account_subject: accountSubject,
    response: input.response,
    content_hash: contentHash
  };
  const replayInput = {
    requestId: input.requestId,
    requestHash,
    familyId: input.familyId,
    eventId: input.eventId,
    rsvpId,
    accountSubject,
    response: input.response,
    contentHash,
    result
  };
  const prior = await priorRsvp(database, replayInput);
  if (prior) return prior;
  if (event.status !== 'SCHEDULED') throw new HttpError(409, 'Family event is not open for RSVP');
  let batch;
  try {
    batch = await database.batch([
      database.prepare(
        `INSERT INTO family_event_rsvps(id,event_id,family_id,account_subject,response,content_hash)
         SELECT ?,?,?,?,?,?
         FROM family_calendar_events e
         WHERE e.id=? AND e.family_id=? AND e.status='SCHEDULED'
           AND EXISTS (
             SELECT 1 FROM family_memberships m
             WHERE m.family_id=e.family_id AND m.account_subject=? AND m.status='ACTIVE'
           )`
      ).bind(
        rsvpId, input.eventId, input.familyId, accountSubject, input.response, contentHash,
        input.eventId, input.familyId, accountSubject
      ),
      database.prepare(
        `INSERT INTO family_calendar_commands(id,family_id,event_id,rsvp_id,request_id,request_hash,action,result_json)
         SELECT ?,?,?,?,?,?,'CREATE_RSVP',? WHERE changes()=1`
      ).bind(commandId, input.familyId, input.eventId, rsvpId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      const concurrent = await priorRsvp(database, replayInput);
      if (concurrent) return concurrent;
      throw new HttpError(409, 'RSVP already recorded for this account');
    }
    throw error;
  }
  if (batch.length !== 2 || batch.some((entry) => changes(entry) !== 1)) {
    const concurrent = await priorRsvp(database, replayInput);
    if (concurrent) return concurrent;
    const current = await database.prepare(
      'SELECT status FROM family_calendar_events WHERE id=? AND family_id=?'
    ).bind(input.eventId, input.familyId).first();
    if (!current) throw new HttpError(404, 'Family event not found');
    if (current.status !== 'SCHEDULED') throw new HttpError(409, 'Family event is not open for RSVP');
    await requireActiveMember(database, input.familyId, accountSubject);
    throw new HttpError(409, 'Family RSVP changed before it could be recorded');
  }
  return {...result, idempotent: false};
}

export async function listFamilyCalendarEvents(database, familyId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Family calendar is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof familyId !== 'string' || !ID_PATTERN.test(familyId)) throw new HttpError(404, 'Family not found');
  if (actor.subject !== actor.ownerSubject) {
    await requireActiveMember(database, familyId, actor.subject);
  }
  const rows = await database.prepare(
    `SELECT id,family_id,title,starts_at,timezone,visibility,status
     FROM family_calendar_events
     WHERE family_id=? AND status='SCHEDULED'
     ORDER BY starts_at ASC
     LIMIT 100`
  ).bind(familyId).all();
  return {
    family_id: familyId,
    items: (rows.results || []).map((row) => ({
      event_id: row.id,
      title: row.title,
      starts_at: Number(row.starts_at),
      timezone: row.timezone,
      visibility: row.visibility,
      status: row.status,
      faith_inferred: false
    })),
    has_more: false,
    faith_inferred: false
  };
}
