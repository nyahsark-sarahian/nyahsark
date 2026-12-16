import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const SIZE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,15}$/;
const COLOR_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
  return actor.subject;
}

export async function upsertApparelOption(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Apparel options are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.optionCode !== 'string' || !CODE_PATTERN.test(input.optionCode) || input.optionCode.length < 2) {
    invalid('Option code is invalid');
  }
  if (typeof input?.sizeCode !== 'string' || !SIZE_PATTERN.test(input.sizeCode)) invalid('Size code is invalid');
  if (typeof input?.colorCode !== 'string' || !COLOR_PATTERN.test(input.colorCode)) invalid('Color code is invalid');
  if (typeof input?.label !== 'string' || input.label.length < 1 || input.label.length > 120) {
    invalid('Label is invalid');
  }
  const enabled = input.enabled === false ? 0 : 1;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.apparel-option.v1',
    option_code: input.optionCode,
    size_code: input.sizeCode,
    color_code: input.colorCode,
    label: input.label,
    enabled,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.apparel-option-upsert.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_apparel_option_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Apparel option retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const optionId = `apopt-${(await sha256Hex(input.optionCode)).slice(0, 32)}`;
  const commandId = `apoptcmd-${(await sha256Hex(`${input.requestId}\nupsert`)).slice(0, 32)}`;
  const result = {
    option_id: optionId,
    option_code: input.optionCode,
    size_code: input.sizeCode,
    color_code: input.colorCode,
    label: input.label,
    enabled: enabled === 1,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO commerce_apparel_options(
        id,option_code,size_code,color_code,label,enabled,content_hash,faith_scope
      ) VALUES(?,?,?,?,?,?,?,'CATHOLIC')
      ON CONFLICT(option_code) DO UPDATE SET
        size_code=excluded.size_code,
        color_code=excluded.color_code,
        label=excluded.label,
        enabled=excluded.enabled,
        content_hash=excluded.content_hash`
    ).bind(optionId, input.optionCode, input.sizeCode, input.colorCode, input.label, enabled, contentHash),
    database.prepare(
      `INSERT INTO commerce_apparel_option_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'UPSERT_APPAREL_OPTION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listApparelOptions(database) {
  if (!database?.prepare) throw new HttpError(503, 'Apparel options are temporarily unavailable');
  const rows = await database.prepare(
    `SELECT id,option_code,size_code,color_code,label,enabled
     FROM commerce_apparel_options
     WHERE enabled=1 AND faith_scope='CATHOLIC'
     ORDER BY size_code COLLATE NOCASE, color_code COLLATE NOCASE, option_code`
  ).all();
  return {
    storefront_key: 'CATHOLIC_CHRISTIAN',
    faith_scope: 'CATHOLIC',
    items: (rows?.results || []).map((row) => ({
      option_id: row.id,
      option_code: row.option_code,
      size_code: row.size_code,
      color_code: row.color_code,
      label: row.label,
      enabled: row.enabled === 1
    }))
  };
}

export async function resolveApparelOptionCompatibility(database, input) {
  if (!database?.prepare) throw new HttpError(503, 'Apparel options are temporarily unavailable');
  if (typeof input?.sizeCode !== 'string' || !SIZE_PATTERN.test(input.sizeCode)) invalid('Size code is invalid');
  if (typeof input?.colorCode !== 'string' || !COLOR_PATTERN.test(input.colorCode)) invalid('Color code is invalid');
  const row = await database.prepare(
    `SELECT id,option_code,size_code,color_code,label,enabled
     FROM commerce_apparel_options
     WHERE size_code=? AND color_code=? AND faith_scope='CATHOLIC'`
  ).bind(input.sizeCode, input.colorCode).first();
  if (!row || row.enabled !== 1) {
    throw new HttpError(409, 'Apparel size/color combination is unavailable');
  }
  return {
    option_id: row.id,
    option_code: row.option_code,
    size_code: row.size_code,
    color_code: row.color_code,
    label: row.label,
    available: true,
    faith_scope: 'CATHOLIC',
    payment_executed: false
  };
}

function requireActor(actor) {
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
}

export async function getApparelOption(database, optionCode, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Apparel options are temporarily unavailable');
  requireActor(actor);
  if (typeof optionCode !== 'string' || !CODE_PATTERN.test(optionCode) || optionCode.length < 2) {
    invalid('Option code is invalid');
  }
  const row = await database.prepare(
    `SELECT id,option_code,size_code,color_code,label,enabled
     FROM commerce_apparel_options
     WHERE option_code=? AND faith_scope='CATHOLIC' AND enabled=1`
  ).bind(optionCode).first();
  if (!row) throw new HttpError(404, 'Apparel option not found');
  return {
    option_id: row.id,
    option_code: row.option_code,
    size_code: row.size_code,
    color_code: row.color_code,
    label: row.label,
    enabled: true,
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    photo_uploaded: false
  };
}
