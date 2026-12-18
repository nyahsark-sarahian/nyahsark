import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STATUSES = new Set(['UNVERIFIED', 'DIRECTORY_VERIFIED', 'SUSPENDED']);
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

function publicChurch(row) {
  return {
    church_id: row.id,
    public_slug: row.public_slug,
    display_name: row.display_name,
    city: row.city,
    region: row.region,
    country_code: row.country_code,
    directory_status: row.directory_status,
    source_label: row.source_label,
    source_as_of: Number(row.source_as_of),
    faith_scope: 'CATHOLIC'
  };
}

export async function createMyWorksParticipatingChurch(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'MyWorks church directory is temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const publicSlug = textField(input.publicSlug, 'Church slug', {min: 2, max: 80}).toLowerCase();
  if (!SLUG_PATTERN.test(publicSlug)) invalid('Church slug is invalid');
  const displayName = textField(input.displayName, 'Church name', {min: 1, max: 200});
  const city = textField(input.city, 'City', {min: 1, max: 120});
  const region = textField(input.region, 'Region', {min: 1, max: 120});
  const countryCode = textField(input.countryCode || 'US', 'Country', {min: 2, max: 2}).toUpperCase();
  if (!/^[A-Z]{2}$/.test(countryCode)) invalid('Country is invalid');
  if (!STATUSES.has(input.directoryStatus || 'UNVERIFIED')) invalid('Directory status is invalid');
  const directoryStatus = input.directoryStatus || 'UNVERIFIED';
  const sourceLabel = textField(input.sourceLabel, 'Source label', {min: 1, max: 160});
  if (!Number.isSafeInteger(input.sourceAsOf) || input.sourceAsOf < 0) invalid('Source date is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-participating-church.v1',
    public_slug: publicSlug,
    display_name: displayName,
    city,
    region,
    country_code: countryCode,
    directory_status: directoryStatus,
    source_label: sourceLabel,
    source_as_of: input.sourceAsOf,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.myworks-participating-church-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM myworks_participating_church_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'MyWorks church retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `myworks-church-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `myworks-ccmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    church_id: id,
    public_slug: publicSlug,
    display_name: displayName,
    city,
    region,
    country_code: countryCode,
    directory_status: directoryStatus,
    source_label: sourceLabel,
    source_as_of: input.sourceAsOf,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO myworks_participating_churches(
          id,public_slug,display_name,city,region,country_code,directory_status,source_label,source_as_of,faith_scope,content_hash
        ) VALUES(?,?,?,?,?,?,?,?,?,'CATHOLIC',?)`
      ).bind(
        id, publicSlug, displayName, city, region, countryCode, directoryStatus, sourceLabel, input.sourceAsOf, contentHash
      ),
      database.prepare(
        `INSERT INTO myworks_participating_church_commands(
          id,church_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,'CREATE',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Church slug already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listMyWorksParticipatingChurches(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks church directory is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,public_slug,display_name,city,region,country_code,directory_status,source_label,source_as_of
     FROM myworks_participating_churches
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      church_id: row.id,
      public_slug: row.public_slug,
      display_name: row.display_name,
      city: row.city,
      region: row.region,
      country_code: row.country_code,
      source_label: row.source_label,
      source_as_of: row.source_as_of,
      status: row.directory_status
    }))
  };
}

export async function listPublicMyWorksChurches(database, {city, region, countryCode, limit = 25} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks church directory is temporarily unavailable');
  const safeLimit = Number.isSafeInteger(limit) && limit > 0 && limit <= 100 ? limit : 25;
  let sql = `SELECT id,public_slug,display_name,city,region,country_code,directory_status,source_label,source_as_of
             FROM myworks_participating_churches
             WHERE directory_status='DIRECTORY_VERIFIED'`;
  const binds = [];
  if (countryCode) {
    const code = textField(countryCode, 'Country', {min: 2, max: 2}).toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) invalid('Country is invalid');
    sql += ' AND country_code=?';
    binds.push(code);
  }
  if (region) {
    sql += ' AND region=?';
    binds.push(textField(region, 'Region', {min: 1, max: 120}));
  }
  if (city) {
    sql += ' AND city=?';
    binds.push(textField(city, 'City', {min: 1, max: 120}));
  }
  sql += ' ORDER BY country_code,city,display_name LIMIT ?';
  binds.push(safeLimit);
  const statement = database.prepare(sql);
  const rows = await statement.bind(...binds).all();
  return {
    items: (rows.results || []).map(publicChurch),
    has_more: false,
    faith_scope: 'CATHOLIC'
  };
}

export async function getPublicMyWorksChurch(database, churchIdOrSlug) {
  if (!database?.prepare) throw new HttpError(503, 'MyWorks church directory is temporarily unavailable');
  if (typeof churchIdOrSlug !== 'string' || churchIdOrSlug.length < 2) {
    throw new HttpError(404, 'Participating church not found');
  }
  const byId = ID_PATTERN.test(churchIdOrSlug)
    ? await database.prepare(
      `SELECT id,public_slug,display_name,city,region,country_code,directory_status,source_label,source_as_of
       FROM myworks_participating_churches WHERE id=? AND directory_status='DIRECTORY_VERIFIED'`
    ).bind(churchIdOrSlug).first()
    : null;
  const row = byId || await database.prepare(
    `SELECT id,public_slug,display_name,city,region,country_code,directory_status,source_label,source_as_of
     FROM myworks_participating_churches WHERE public_slug=? AND directory_status='DIRECTORY_VERIFIED'`
  ).bind(textField(churchIdOrSlug, 'Church slug', {min: 2, max: 80}).toLowerCase()).first();
  if (!row) throw new HttpError(404, 'Participating church not found');
  return publicChurch(row);
}
