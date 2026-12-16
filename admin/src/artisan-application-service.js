import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[a-f0-9]{64}$/;
const LANGUAGE_PATTERN = /^[a-z]{2}(?:-[A-Za-z0-9]{2,8}){0,3}$/;
const COMMUNICATION = new Set(['email', 'phone', 'assisted']);
const CONSENT_VERSION = 'artisan-inquiry-consent-v1';
const ALLOWED_FIELDS = new Set([
  'request_id', 'contact', 'preferred_language', 'communication_preference',
  'interests', 'accommodations_note', 'consent_version', 'website'
]);
const RATE_WINDOW_SECONDS = 15 * 60;
const RATE_MAX_ATTEMPTS = 5;
const RATE_TABLE = `CREATE TABLE IF NOT EXISTS artisan_application_rate_windows(
  client_hash TEXT PRIMARY KEY CHECK(length(client_hash)=64 AND client_hash NOT GLOB '*[^0-9a-f]*'),
  window_started_at INTEGER NOT NULL,
  attempt_count INTEGER NOT NULL CHECK(attempt_count BETWEEN 0 AND 1000000)
)`;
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

function optionalNote(value) {
  if (value == null || value === '') return '';
  return textField(value, 'Accommodation note', {min: 1, max: 2000});
}

function interests(value) {
  if (!Array.isArray(value) || value.length > 12) invalid('Interests are invalid');
  const cleaned = value.map((item) => textField(item, 'Interest', {min: 1, max: 80}));
  return [...new Set(cleaned)];
}

function clientAddress(request) {
  const value = String(request?.headers?.get('CF-Connecting-IP') || '').trim();
  if (/^[0-9a-fA-F.:]{3,45}$/.test(value) && !value.includes(' ')) return value;
  return 'missing';
}

function allowedBody(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid('Application body is invalid');
  if (Object.keys(input).some((key) => !ALLOWED_FIELDS.has(key))) invalid('Application body is invalid');
  return input;
}

async function ensureRateWindows(database) {
  if (typeof database?.exec !== 'function') throw new HttpError(503, 'Artisan inquiry is temporarily unavailable');
  await database.exec(RATE_TABLE);
}

export async function enforceArtisanApplicationAbuse(request, env, database, input) {
  const body = allowedBody(input);
  await ensureRateWindows(database);
  const now = Math.floor(Date.now() / 1000);
  const clientHash = await sha256Hex(`artisan-abuse-v1|${clientAddress(request)}`);
  const prior = await database.prepare(
    'SELECT window_started_at,attempt_count FROM artisan_application_rate_windows WHERE client_hash=?'
  ).bind(clientHash).first();
  const windowStart = Number(prior?.window_started_at) || 0;
  const count = Number(prior?.attempt_count) || 0;
  const fresh = !prior || now - windowStart >= RATE_WINDOW_SECONDS;
  if (!fresh && count >= RATE_MAX_ATTEMPTS) {
    const retryAfter = Math.max(1, RATE_WINDOW_SECONDS - (now - windowStart));
    throw new HttpError(429, 'Too many inquiries were sent. Wait before sending another.', {
      code: 'ARTISAN_APPLICATION_RATE_LIMITED',
      retry_after: retryAfter
    });
  }
  if (fresh) {
    await database.prepare(
      `INSERT INTO artisan_application_rate_windows(client_hash,window_started_at,attempt_count)
       VALUES(?,?,1)
       ON CONFLICT(client_hash) DO UPDATE SET window_started_at=excluded.window_started_at, attempt_count=1`
    ).bind(clientHash, now).run();
  } else {
    await database.prepare(
      'UPDATE artisan_application_rate_windows SET attempt_count=attempt_count+1 WHERE client_hash=?'
    ).bind(clientHash).run();
  }
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot) {
    const token = await sha256Hex(`artisan-honeypot|${body.request_id || 'none'}`);
    return {
      application_id: `artisan-app-${token.slice(0, 32)}`,
      status: 'RECEIVED',
      created_at: now,
      idempotent: true
    };
  }
  return null;
}

async function encryptContact(contact, secret) {
  if (typeof secret !== 'string' || secret.length < 32) throw new HttpError(503, 'Artisan inquiry is temporarily unavailable');
  const keyMaterial = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  const key = await crypto.subtle.importKey('raw', keyMaterial, {name: 'AES-GCM'}, false, ['encrypt']);
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, key, new TextEncoder().encode(contact)));
  return {ciphertext, nonce};
}

export async function submitArtisanApplication(database, input, env) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Artisan inquiry is temporarily unavailable');
  allowedBody(input);
  if (typeof input.request_id !== 'string' || !ID_PATTERN.test(input.request_id)) invalid('Request is invalid');
  const contact = textField(input.contact, 'Contact', {min: 3, max: 320});
  const preferredLanguage = textField(input.preferred_language || 'en', 'Preferred language', {min: 2, max: 16}).toLowerCase();
  if (!LANGUAGE_PATTERN.test(preferredLanguage)) invalid('Preferred language is invalid');
  const communication = input.communication_preference;
  if (!COMMUNICATION.has(communication)) invalid('Communication preference is invalid');
  const interestList = interests(input.interests || []);
  const accommodationsNote = optionalNote(input.accommodations_note);
  if (input.consent_version !== CONSENT_VERSION) invalid('Consent version is invalid');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-application.v1',
    request_id: input.request_id,
    contact,
    preferred_language: preferredLanguage,
    communication_preference: communication,
    interests: interestList,
    accommodations_note: accommodationsNote,
    consent_version: CONSENT_VERSION
  }));
  if (!HASH_PATTERN.test(requestHash)) throw new HttpError(503, 'Artisan inquiry is temporarily unavailable');
  const prior = await database.prepare(
    'SELECT id,request_hash,status,created_at FROM artisan_applications WHERE request_id=?'
  ).bind(input.request_id).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Artisan inquiry retry conflicts with the original request', {code: 'ARTISAN_APPLICATION_CONFLICT'});
    return {
      application_id: prior.id,
      status: prior.status,
      created_at: Number(prior.created_at),
      idempotent: true
    };
  }
  const id = `artisan-app-${(await sha256Hex(input.request_id)).slice(0, 32)}`;
  const {ciphertext, nonce} = await encryptContact(contact, env.ARTISAN_CONTACT_KEY);
  await database.batch([
    database.prepare(
      `INSERT INTO artisan_applications(
        id,request_id,request_hash,contact_ciphertext,contact_nonce,preferred_language,communication_preference,
        interests_json,accommodations_note,consent_version,status
      ) VALUES(?,?,?,?,?,?,?,?,?,?, 'RECEIVED')`
    ).bind(
      id, input.request_id, requestHash, ciphertext, nonce, preferredLanguage, communication,
      JSON.stringify(interestList), accommodationsNote, CONSENT_VERSION
    ),
    database.prepare(
      `INSERT INTO artisan_application_events(application_id,actor,action,details_json)
       VALUES(?,'public','RECEIVED',?)`
    ).bind(id, JSON.stringify({consent_version: CONSENT_VERSION, interest_count: interestList.length}))
  ]);
  const created = await database.prepare('SELECT created_at FROM artisan_applications WHERE id=?').bind(id).first();
  return {
    application_id: id,
    status: 'RECEIVED',
    created_at: Number(created?.created_at || 0),
    idempotent: false
  };
}

const APPLICATION_SELECT = `id,status,preferred_language,communication_preference,interests_json,accommodations_note,consent_version,created_at,updated_at`;
const REVIEW_STATUSES = new Set(['UNDER_REVIEW', 'NEEDS_INFO', 'ACCEPTED', 'DECLINED', 'WITHDRAWN']);

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian' && storefrontKey !== 'UNASSIGNED') {
    throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  }
}

function refuseLiveEmail(input) {
  if (input?.liveEmailSent === true || input?.live_email_sent === true || input?.sendEmail === true) {
    invalid('Live email stays off');
  }
}

function applicationId(value) {
  const text = String(value || '').trim();
  if (!ID_PATTERN.test(text)) invalid('Application is invalid');
  return text;
}

function mapStaffApplication(row) {
  return {
    application_id: row.id,
    status: row.status,
    preferred_language: row.preferred_language,
    communication_preference: row.communication_preference,
    interests: JSON.parse(row.interests_json || '[]'),
    accommodations_note: row.accommodations_note,
    consent_version: row.consent_version,
    recorded_at: Number(row.created_at),
    updated_at: Number(row.updated_at),
    contact_encrypted: true,
    contact_revealed: false,
    live_email_sent: false,
    faith_inferred: false
  };
}

export async function listArtisanApplications(database, actor, input = {}) {
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const rows = await database.prepare(
    `SELECT ${APPLICATION_SELECT} FROM artisan_applications ORDER BY created_at DESC,id ASC LIMIT 40`
  ).all();
  const items = (rows.results || []).map(mapStaffApplication);
  return {
    state: items.length ? 'ready' : 'empty',
    contact_revealed: false,
    live_email_sent: false,
    items
  };
}

export async function getArtisanApplication(database, applicationIdValue, actor, input = {}) {
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const wanted = applicationId(applicationIdValue);
  const row = await database.prepare(
    `SELECT ${APPLICATION_SELECT} FROM artisan_applications WHERE id=?`
  ).bind(wanted).first();
  if (!row) throw new HttpError(404, 'Artisan application not found');
  return mapStaffApplication(row);
}

export async function reviewArtisanApplication(database, input, actor) {
  requireOwner(actor);
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLiveEmail(input);
  const idValue = textField(input?.requestId || input?.request_id, 'Request id', {min: 8, max: 80});
  if (!ID_PATTERN.test(idValue)) invalid('Request id is invalid');
  const wanted = applicationId(input?.applicationId || input?.application_id);
  const status = String(input?.status || '').trim();
  if (!REVIEW_STATUSES.has(status)) invalid('Application status is invalid');
  const note = optionalNote(input?.note);
  const prior = await database.prepare(
    `SELECT details_json FROM artisan_application_events WHERE json_extract(details_json,'$.request_id')=? LIMIT 1`
  ).bind(idValue).first();
  if (prior) {
    const details = JSON.parse(prior.details_json || '{}');
    if (details.application_id !== wanted || details.status !== status) {
      throw new HttpError(409, 'Artisan application review retry conflicts with the original request');
    }
    const current = await getArtisanApplication(database, wanted, actor, input);
    return {...current, idempotent: true};
  }
  const row = await database.prepare(
    `SELECT ${APPLICATION_SELECT} FROM artisan_applications WHERE id=?`
  ).bind(wanted).first();
  if (!row) throw new HttpError(404, 'Artisan application not found');
  await database.batch([
    database.prepare(
      `UPDATE artisan_applications SET status=?,updated_at=unixepoch() WHERE id=?`
    ).bind(status, wanted),
    database.prepare(
      `INSERT INTO artisan_application_events(application_id,actor,action,details_json)
       VALUES(?,?, 'REVIEW', ?)`
    ).bind(wanted, actor.subject, JSON.stringify({
      request_id: idValue,
      application_id: wanted,
      status,
      note,
      live_email_sent: false,
      contact_revealed: false
    }))
  ]);
  return {...await getArtisanApplication(database, wanted, actor, input), idempotent: false};
}
