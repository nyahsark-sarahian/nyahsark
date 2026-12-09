import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUSES = new Set(['UNVERIFIED', 'DIRECTORY_VERIFIED', 'GIVING_PENDING', 'GIVING_ELIGIBLE', 'SUSPENDED']);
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

function publicParish(row) {
  return {
    parish_id: row.id,
    public_slug: row.public_slug,
    display_name: row.display_name,
    city: row.city,
    region: row.region,
    country_code: row.country_code,
    directory_status: row.directory_status,
    source_label: row.source_label,
    source_as_of: Number(row.source_as_of),
    giving_eligible: row.giving_eligible === 1,
    faith_scope: 'CATHOLIC'
  };
}

export async function createOffertoryParish(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory directory is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const publicSlug = textField(input.publicSlug, 'Parish slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Parish slug is invalid');
  const displayName = textField(input.displayName, 'Parish name', {min: 1, max: 200});
  const city = textField(input.city, 'City', {min: 1, max: 120});
  const region = textField(input.region, 'Region', {min: 1, max: 120});
  const countryCode = textField(input.countryCode || 'US', 'Country', {min: 2, max: 2}).toUpperCase();
  if (!/^[A-Z]{2}$/.test(countryCode)) invalid('Country is invalid');
  if (!STATUSES.has(input.directoryStatus || 'UNVERIFIED')) invalid('Directory status is invalid');
  const directoryStatus = input.directoryStatus || 'UNVERIFIED';
  const givingEligible = directoryStatus === 'GIVING_ELIGIBLE' ? 1 : 0;
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  if (!Number.isSafeInteger(input.sourceAsOf) || input.sourceAsOf < 0) invalid('Source date is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish.v1',
    public_slug: publicSlug,
    display_name: displayName,
    city,
    region,
    country_code: countryCode,
    directory_status: directoryStatus,
    source_label: sourceLabel,
    source_as_of: input.sourceAsOf,
    giving_eligible: givingEligible === 1
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-parish-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_parish_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Offertory parish retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `offertory-parish-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `offertory-pcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    parish_id: id,
    public_slug: publicSlug,
    display_name: displayName,
    city,
    region,
    country_code: countryCode,
    directory_status: directoryStatus,
    source_label: sourceLabel,
    source_as_of: input.sourceAsOf,
    giving_eligible: givingEligible === 1,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_parishes(
          id,public_slug,display_name,city,region,country_code,directory_status,source_label,source_as_of,giving_eligible,content_hash
        ) VALUES(?,?,?,?,?,?,?,?,?,?,?)`
      ).bind(
        id, publicSlug, displayName, city, region, countryCode, directoryStatus,
        sourceLabel, input.sourceAsOf, givingEligible, contentHash
      ),
      database.prepare(
        `INSERT INTO offertory_parish_commands(id,parish_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?, 'CREATE',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Parish slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listPublicOffertoryParishes(database, {query = '', countryCode = ''} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory directory is temporarily unavailable');
  let q = typeof query === 'string' ? query.normalize('NFKC').trim().replace(/\s+/g, ' ') : '';
  if (Array.from(q).length > 80) q = Array.from(q).slice(0, 80).join('');
  const country = typeof countryCode === 'string' ? countryCode.trim().toUpperCase() : '';
  if (country && !/^[A-Z]{2}$/.test(country)) invalid('Country is invalid');
  let rows;
  if (q && country) {
    rows = await database.prepare(
      `SELECT * FROM offertory_parishes
       WHERE country_code=? AND directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')
         AND (display_name LIKE ? OR city LIKE ? OR region LIKE ?)
       ORDER BY display_name,id LIMIT 50`
    ).bind(country, `%${q}%`, `%${q}%`, `%${q}%`).all();
  } else if (q) {
    rows = await database.prepare(
      `SELECT * FROM offertory_parishes
       WHERE directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')
         AND (display_name LIKE ? OR city LIKE ? OR region LIKE ?)
       ORDER BY display_name,id LIMIT 50`
    ).bind(`%${q}%`, `%${q}%`, `%${q}%`).all();
  } else if (country) {
    rows = await database.prepare(
      `SELECT * FROM offertory_parishes
       WHERE country_code=? AND directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')
       ORDER BY display_name,id LIMIT 50`
    ).bind(country).all();
  } else {
    rows = await database.prepare(
      `SELECT * FROM offertory_parishes
       WHERE directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')
       ORDER BY display_name,id LIMIT 50`
    ).all();
  }
  return {
    faith_scope: 'CATHOLIC',
    items: (rows?.results ?? rows ?? []).map(publicParish)
  };
}

export async function getPublicOffertoryParish(database, slug) {
  if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) throw new HttpError(404, 'Parish not found');
  const row = await database.prepare(
    `SELECT * FROM offertory_parishes
     WHERE public_slug=? AND directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE','UNVERIFIED','SUSPENDED')`
  ).bind(slug).first();
  if (!row) throw new HttpError(404, 'Parish not found');
  return publicParish(row);
}
