import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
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

export async function createParishServiceCategory(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Parish assistance categories are temporarily unavailable');
  }
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const publicCode = textField(input.publicCode, 'Category code', {min: 2, max: 40}).toLowerCase();
  if (!CODE_PATTERN.test(publicCode)) invalid('Category code is invalid');
  const displayName = textField(input.displayName, 'Category name', {min: 1, max: 160});
  if (!Number.isSafeInteger(input.sortOrder) || input.sortOrder < 1 || input.sortOrder > 1000) {
    invalid('Sort order is invalid');
  }
  let parentId = null;
  if (input.parentId != null && input.parentId !== '') {
    if (typeof input.parentId !== 'string' || !ID_PATTERN.test(input.parentId)) invalid('Parent category is invalid');
    const parent = await database.prepare(
      `SELECT id,status FROM parish_service_categories WHERE id=?`
    ).bind(input.parentId).first();
    if (!parent || parent.status !== 'ACTIVE') throw new HttpError(404, 'Parent category not found');
    parentId = input.parentId;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-service-category.v1',
    public_code: publicCode,
    display_name: displayName,
    parent_id: parentId,
    sort_order: input.sortOrder,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.parish-service-category-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM parish_service_category_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Parish category retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `parish-cat-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `parish-ccmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    category_id: id,
    public_code: publicCode,
    display_name: displayName,
    parent_id: parentId,
    sort_order: input.sortOrder,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO parish_service_categories(
          id,public_code,display_name,parent_id,sort_order,status,faith_scope,content_hash
        ) VALUES(?,?,?,?,?,'ACTIVE','CATHOLIC',?)`
      ).bind(id, publicCode, displayName, parentId, input.sortOrder, contentHash),
      database.prepare(
        `INSERT INTO parish_service_category_commands(id,category_id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,?,'CREATE',?)`
      ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) throw new HttpError(409, 'Category code already exists');
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listParishServiceCategories(database) {
  if (!database?.prepare) throw new HttpError(503, 'Parish assistance categories are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,public_code,display_name,parent_id,sort_order,status
     FROM parish_service_categories
     WHERE status='ACTIVE'
     ORDER BY CASE WHEN parent_id IS NULL THEN 0 ELSE 1 END, sort_order, display_name
     LIMIT 200`
  ).all();
  return {
    items: (rows.results || []).map((row) => ({
      category_id: row.id,
      public_code: row.public_code,
      display_name: row.display_name,
      parent_id: row.parent_id || null,
      sort_order: Number(row.sort_order),
      status: row.status,
      faith_scope: 'CATHOLIC'
    })),
    has_more: false,
    faith_scope: 'CATHOLIC'
  };
}
