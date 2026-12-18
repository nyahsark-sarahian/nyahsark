import {HttpError} from './http.js';
import {listPublicOffertoryParishes} from './offertory-parish-service.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const DONOR_REFERENCE_PATTERN = /^NA-DON-[0-9a-f]{24}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const TRAVEL_NOTICE = 'Travel search shows verified Catholic directory entries only. Confirm Mass times and sacraments with the parish. This is not a Jewish service and does not infer religion from shopping history.';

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

function oneLine(value, label, max) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < 1 || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function countryCode(value) {
  if (typeof value !== 'string' || !/^[A-Za-z]{2}$/.test(value.trim())) invalid('Country is invalid');
  return value.trim().toUpperCase();
}

function visitDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) invalid('Visit date is invalid');
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    invalid('Visit date is invalid');
  }
  return value;
}

function visitorFrom(input, actor) {
  if (input?.donorReference != null) {
    if (typeof input.donorReference !== 'string' || !DONOR_REFERENCE_PATTERN.test(input.donorReference)) {
      invalid('Donor reference is invalid');
    }
    return {visitorKey: input.donorReference, visitorKind: 'DONOR_REFERENCE', actorSubject: input.donorReference};
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const account = typeof input?.accountSubject === 'string' ? input.accountSubject : actor.subject;
  if (!SUBJECT_PATTERN.test(account) || UNSAFE.test(account)) invalid('Account subject is invalid');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account) throw new HttpError(403, 'Visitor authorization required');
  return {visitorKey: account, visitorKind: 'ACCOUNT', actorSubject: actor.subject};
}

function visitView(row, parish = null) {
  return {
    visit_id: row.id,
    parish_id: row.parish_id,
    parish_slug: parish?.public_slug || null,
    parish_name: parish?.display_name || null,
    visitor_kind: row.visitor_kind,
    visit_country_code: row.visit_country_code,
    visited_on: row.visited_on,
    note: row.note ?? null,
    status: row.status,
    version: Number(row.version),
    grants_staff_access: false,
    faith_scope: 'CATHOLIC'
  };
}

// Public international travel locator: exact country required, Catholic directory only.
export async function searchTravelParishes(database, {countryCode: country, query = ''} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory directory is temporarily unavailable');
  const code = countryCode(country);
  const listed = await listPublicOffertoryParishes(database, {query, countryCode: code});
  const countries = await database.prepare(
    `SELECT DISTINCT country_code FROM offertory_parishes
     WHERE directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')
     ORDER BY country_code ASC`
  ).all();
  return {
    travel_mode: true,
    country_code: code,
    notice: TRAVEL_NOTICE,
    faith_scope: 'CATHOLIC',
    available_countries: (countries?.results ?? countries ?? []).map((row) => row.country_code),
    items: listed.items
  };
}

export async function recordTravelVisit(database, input, actor = null) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory travel visits are temporarily unavailable');
  }
  const reqId = requestId(input?.requestId);
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  const visitedOn = visitDate(input.visitedOn);
  const note = input.note == null ? null : oneLine(input.note, 'Note', 160);
  const {visitorKey, visitorKind, actorSubject} = visitorFrom(input, actor);
  const parish = await database.prepare(
    `SELECT id,public_slug,display_name,country_code,directory_status FROM offertory_parishes
     WHERE id=? AND directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')`
  ).bind(input.parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  const visitCountry = input.visitCountryCode == null ? parish.country_code : countryCode(input.visitCountryCode);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-travel-visit.v1',
    parish_id: parish.id,
    visitor_key: visitorKey,
    visitor_kind: visitorKind,
    visit_country_code: visitCountry,
    visited_on: visitedOn,
    note,
    grants_staff_access: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-travel-visit-create.v1',
    request_id: reqId,
    content_hash: contentHash,
    actor: actorSubject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_travel_visit_events WHERE request_id=?'
  ).bind(reqId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Travel visit retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `offertory-tvisit-${(await sha256Hex(reqId)).slice(0, 32)}`;
  const eventId = `offertory-tvevt-${(await sha256Hex(`${reqId}\nvisit`)).slice(0, 32)}`;
  const result = visitView({
    id, parish_id: parish.id, visitor_kind: visitorKind, visit_country_code: visitCountry,
    visited_on: visitedOn, note, status: 'ACTIVE', version: 1
  }, parish);
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_travel_visits(
          id,parish_id,visitor_key,visitor_kind,visit_country_code,visited_on,note,status,version,content_hash
        ) VALUES(?,?,?,?,?,?,?,'ACTIVE',1,?)`
      ).bind(id, parish.id, visitorKey, visitorKind, visitCountry, visitedOn, note, contentHash),
      database.prepare(
        `INSERT INTO offertory_travel_visit_events(id,visit_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?,1,'CREATE',?,?,?,?)`
      ).bind(eventId, id, actorSubject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'That travel visit already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function removeTravelVisit(database, input, actor = null) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory travel visits are temporarily unavailable');
  }
  const reqId = requestId(input?.requestId);
  if (typeof input?.visitId !== 'string' || !ID_PATTERN.test(input.visitId)) invalid('Visit is invalid');
  if (!Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1) invalid('Expected version is invalid');
  const {visitorKey, actorSubject} = visitorFrom(input, actor);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-travel-visit-remove.v1',
    request_id: reqId,
    visit_id: input.visitId,
    expected_version: input.expectedVersion,
    actor: actorSubject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_travel_visit_events WHERE request_id=?'
  ).bind(reqId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Travel visit retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const row = await database.prepare('SELECT * FROM offertory_travel_visits WHERE id=?').bind(input.visitId).first();
  if (!row) throw new HttpError(404, 'Travel visit not found');
  if (row.visitor_key !== visitorKey && actor?.subject !== actor?.ownerSubject) {
    throw new HttpError(403, 'Visitor authorization required');
  }
  if (Number(row.version) !== input.expectedVersion) {
    throw new HttpError(409, 'Travel visit changed since it was read', {
      code: 'TRAVEL_VISIT_VERSION_CONFLICT',
      current_version: Number(row.version)
    });
  }
  if (row.status === 'REMOVED') throw new HttpError(409, 'Travel visit is removed');
  const version = Number(row.version) + 1;
  const eventId = `offertory-tvevt-${(await sha256Hex(`${reqId}\nremove`)).slice(0, 32)}`;
  const parish = await database.prepare(
    'SELECT public_slug,display_name FROM offertory_parishes WHERE id=?'
  ).bind(row.parish_id).first();
  const result = {...visitView({...row, status: 'REMOVED', version}, parish), action: 'REMOVE'};
  try {
    await database.batch([
      database.prepare(
        `UPDATE offertory_travel_visits SET status='REMOVED',version=?,updated_at=unixepoch()
         WHERE id=? AND version=?`
      ).bind(version, input.visitId, input.expectedVersion),
      database.prepare(
        `INSERT INTO offertory_travel_visit_events(id,visit_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?,?,'REMOVE',?,?,?,?)`
      ).bind(eventId, input.visitId, version, actorSubject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      throw new HttpError(409, 'Travel visit changed since it was read', {code: 'TRAVEL_VISIT_VERSION_CONFLICT'});
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listTravelVisits(database, input, actor = null) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory travel visits are temporarily unavailable');
  const {visitorKey, visitorKind} = visitorFrom(input, actor);
  const rows = await database.prepare(
    `SELECT v.*,p.public_slug,p.display_name
     FROM offertory_travel_visits v
     JOIN offertory_parishes p ON p.id=v.parish_id
     WHERE v.visitor_key=? AND v.status='ACTIVE'
     ORDER BY v.visited_on DESC,v.id ASC`
  ).bind(visitorKey).all();
  return {
    visitor_kind: visitorKind,
    faith_scope: 'CATHOLIC',
    grants_staff_access: false,
    items: (rows?.results ?? rows ?? []).map((row) => visitView(row, row))
  };
}

export async function listOwnerTravelVisitEvents(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Travel visit events are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT e.id,e.action
     FROM offertory_travel_visit_events e
     JOIN offertory_travel_visits v ON v.id=e.visit_id
     WHERE v.visitor_key=? AND v.visitor_kind='ACCOUNT'
     ORDER BY e.created_at DESC,e.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      event_id: row.id,
      status: row.action
    }))
  };
}
