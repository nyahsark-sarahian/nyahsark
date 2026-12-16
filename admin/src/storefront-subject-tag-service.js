import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_PATTERN = /^[a-f0-9]{64}$/;
const STOREFRONTS = Object.freeze({
  CATHOLIC_CHRISTIAN: CATHOLIC_STOREFRONT_ID,
  HEBREW_JEWISH: HEBREW_STOREFRONT_ID
});
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

function conflict(message) {
  throw new HttpError(409, message, {code: 'SUBJECT_TAG_CONFLICT'});
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function sqliteLower(value) {
  return value.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
}

function normalizeLabel(value) {
  if (typeof value !== 'string') invalid('Subject tag is invalid');
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid('Subject tag is invalid'); }
  const key = sqliteLower(text);
  if (!text || Array.from(text).length > 80 || key.length > 80 || UNSAFE.test(text)) invalid('Subject tag is invalid');
  return {tag_key: key, tag_label: text};
}

function normalizeTags(tags) {
  if (!Array.isArray(tags) || tags.length > 12) invalid('Subject tags are invalid');
  const seen = new Set();
  return tags.map((label, position) => {
    const tag = normalizeLabel(label);
    if (seen.has(tag.tag_key)) invalid('Subject tags are invalid');
    seen.add(tag.tag_key);
    return {position, ...tag};
  });
}

export async function executeStorefrontSubjectTags(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Catalog temporarily unavailable');
  if (!actor || actor.subject !== actor.ownerSubject || typeof actor.subject !== 'string' || !actor.subject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const storefrontId = STOREFRONTS[input?.storefrontKey];
  if (!storefrontId) invalid('Storefront is invalid');
  if (typeof input.membershipId !== 'string' || !ID_PATTERN.test(input.membershipId)) invalid('Membership is invalid');
  if (typeof input.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (!Number.isSafeInteger(input.expectedContentVersion) || input.expectedContentVersion < 1) invalid('Content version is invalid');
  if (typeof input.expectedContentHash !== 'string' || !HASH_PATTERN.test(input.expectedContentHash)) invalid('Content hash is invalid');
  const tags = normalizeTags(input.tags);
  const membership = await database.prepare(
    `SELECT id,artwork_id,storefront_id,content_version,content_hash
     FROM catalog_memberships WHERE id=? AND storefront_id=?`
  ).bind(input.membershipId, storefrontId).first();
  if (!membership) throw new HttpError(404, 'Membership not found');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.subject-tags.v1',
    membership_id: input.membershipId,
    storefront_id: storefrontId,
    expected_content_version: input.expectedContentVersion,
    expected_content_hash: input.expectedContentHash,
    tags: tags.map((tag) => tag.tag_label),
    actor: actor.subject
  }));
  const prior = await database.prepare(
    `SELECT request_hash,result_json FROM catalog_subject_tag_commands WHERE membership_id=? AND request_id=?`
  ).bind(input.membershipId, input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) conflict('Subject tag retry conflicts with the original request');
    const stored = JSON.parse(prior.result_json);
    return {...stored, idempotent: true};
  }
  if (Number(membership.content_version) !== input.expectedContentVersion || membership.content_hash !== input.expectedContentHash) {
    conflict('Subject tags do not match the current membership version');
  }
  const commandId = `subject-cmd-${(await sha256Hex(`${input.membershipId}\n${input.requestId}`)).slice(0, 32)}`;
  const storedTags = [];
  for (const tag of tags) {
    const id = `subject-tag-${(await sha256Hex(`${input.membershipId}\n${tag.tag_key}`)).slice(0, 32)}`;
    storedTags.push({id, ...tag});
  }
  const result = {
    membership_id: input.membershipId,
    storefront_key: input.storefrontKey,
    content_version: input.expectedContentVersion,
    content_hash: input.expectedContentHash,
    tags: storedTags.map((tag) => ({label: tag.tag_label, key: tag.tag_key, position: tag.position}))
  };
  const statements = [
    database.prepare('DELETE FROM catalog_membership_subject_tags WHERE membership_id=? AND storefront_id=?').bind(input.membershipId, storefrontId),
    ...storedTags.map((tag) => database.prepare(
      `INSERT INTO catalog_membership_subject_tags(
        id,membership_id,storefront_id,membership_content_version,membership_content_hash,tag_key,tag_label,position
      ) VALUES(?,?,?,?,?,?,?,?)`
    ).bind(tag.id, input.membershipId, storefrontId, input.expectedContentVersion, input.expectedContentHash, tag.tag_key, tag.tag_label, tag.position)),
    database.prepare(
      `INSERT INTO catalog_subject_tag_commands(
        id,membership_id,storefront_id,request_id,request_hash,expected_content_version,expected_content_hash,tag_count,result_json
      ) VALUES(?,?,?,?,?,?,?,?,?)`
    ).bind(commandId, input.membershipId, storefrontId, input.requestId, requestHash, input.expectedContentVersion, input.expectedContentHash, storedTags.length, JSON.stringify(result)),
    database.prepare(
      `INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json) VALUES(?,?,'subject_tags',?)`
    ).bind(membership.artwork_id, actor.subject, JSON.stringify({membership_id: input.membershipId, request_id: input.requestId, tag_count: storedTags.length}))
  ];
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function listStorefrontSubjectTags(database, membershipId) {
  if (!database?.prepare) throw new HttpError(503, 'Catalog temporarily unavailable');
  if (typeof membershipId !== 'string' || !ID_PATTERN.test(membershipId)) invalid('Membership is invalid');
  const membership = await database.prepare(
    `SELECT id FROM catalog_memberships WHERE id=? AND storefront_id=?`
  ).bind(membershipId, CATHOLIC_STOREFRONT_ID).first();
  if (!membership) throw new HttpError(404, 'Membership not found');
  const rows = await database.prepare(
    `SELECT tag_label,tag_key,position
     FROM catalog_membership_subject_tags
     WHERE membership_id=? AND storefront_id=?
     ORDER BY position`
  ).bind(membershipId, CATHOLIC_STOREFRONT_ID).all();
  return {
    membership_id: membershipId,
    storefront_key: 'CATHOLIC_CHRISTIAN',
    tags: (rows?.results || []).map((row) => ({
      label: row.tag_label,
      key: row.tag_key,
      position: row.position
    }))
  };
}
