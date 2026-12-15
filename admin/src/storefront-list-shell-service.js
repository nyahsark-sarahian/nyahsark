import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

const SLUG_TO_KEY = Object.freeze({
  'catholic-christian': 'CATHOLIC_CHRISTIAN',
  'hebrew-jewish': 'HEBREW_JEWISH'
});

const KEY_TO_ID = Object.freeze({
  CATHOLIC_CHRISTIAN: CATHOLIC_STOREFRONT_ID,
  HEBREW_JEWISH: HEBREW_STOREFRONT_ID
});

const DEFAULT_LOCALE_NOTE = Object.freeze({
  CATHOLIC_CHRISTIAN: 'Catholic/Christian catalog list shell. Storefront context is immutable.',
  HEBREW_JEWISH: 'Hebrew/Jewish catalog list shell. Proposed multilingual copy is not production-approved. Empty catalog is valid.'
});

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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

function resolveStorefrontKey(input) {
  if (typeof input?.storefrontKey === 'string' && KEY_TO_ID[input.storefrontKey]) {
    return input.storefrontKey;
  }
  if (typeof input?.storefrontSlug === 'string' && SLUG_TO_KEY[input.storefrontSlug]) {
    return SLUG_TO_KEY[input.storefrontSlug];
  }
  invalid('Storefront is invalid');
}

function publicShell(row) {
  return {
    storefront_key: row.storefront_key,
    storefront_id: row.storefront_id,
    status: row.status,
    empty_catalog_allowed: Number(row.empty_catalog_allowed) === 1,
    cart_merge_forbidden: true,
    other_cart_preserved: true,
    invent_inventory_forbidden: true,
    proposed_copy_production_approved: false,
    locale_note: row.locale_note,
    catalog_items_invented: false,
    live_payment_executed: false,
    content_hash: row.content_hash
  };
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM storefront_list_shell_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'List shell retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishStorefrontListShell(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Storefront list shells are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const storefrontKey = resolveStorefrontKey(input);
  if (input.cartMergeAllowed === true || input.mergeRequested === true) {
    throw new HttpError(409, 'Cart merge across storefronts is not allowed');
  }
  if (input.discardOtherCart === true) {
    throw new HttpError(409, 'Discarding the other storefront cart is not allowed');
  }
  if (input.inventInventory === true || input.catalogItemsInvented === true) {
    throw new HttpError(400, 'Inventing catalog inventory is not allowed');
  }
  if (input.proposedCopyProductionApproved === true) {
    throw new HttpError(400, 'Proposed multilingual copy is not production-approved');
  }
  const emptyCatalogAllowed = input.emptyCatalogAllowed === false ? 0 : 1;
  if (storefrontKey === 'HEBREW_JEWISH' && emptyCatalogAllowed !== 1) {
    throw new HttpError(400, 'Hebrew/Jewish empty catalog honesty cannot be disabled');
  }
  const localeNote = input.localeNote == null || input.localeNote === ''
    ? DEFAULT_LOCALE_NOTE[storefrontKey]
    : textField(input.localeNote, 'Locale note', {min: 1, max: 240});
  const storefrontId = KEY_TO_ID[storefrontKey];
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-list-shell.v1',
    storefront_key: storefrontKey,
    status: 'PUBLISHED',
    empty_catalog_allowed: emptyCatalogAllowed === 1,
    cart_merge_forbidden: true,
    other_cart_preserved: true,
    invent_inventory_forbidden: true,
    proposed_copy_production_approved: false,
    locale_note: localeNote
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-list-shell-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `shellcmd-${(await sha256Hex(`${input.requestId}\npublish`)).slice(0, 32)}`;
  const result = publicShell({
    storefront_id: storefrontId,
    storefront_key: storefrontKey,
    status: 'PUBLISHED',
    empty_catalog_allowed: emptyCatalogAllowed,
    locale_note: localeNote,
    content_hash: contentHash
  });
  await database.batch([
    database.prepare(
      `INSERT INTO storefront_list_shell_projections(
        storefront_id,storefront_key,status,empty_catalog_allowed,cart_merge_forbidden,
        other_cart_preserved,invent_inventory_forbidden,proposed_copy_production_approved,
        locale_note,content_hash,updated_at
      ) VALUES(?,?, 'PUBLISHED',?,1,1,1,0,?,?,unixepoch())
      ON CONFLICT(storefront_id) DO UPDATE SET
        status='PUBLISHED',
        empty_catalog_allowed=excluded.empty_catalog_allowed,
        locale_note=excluded.locale_note,
        content_hash=excluded.content_hash,
        updated_at=unixepoch()`
    ).bind(storefrontId, storefrontKey, emptyCatalogAllowed, localeNote, contentHash),
    database.prepare(
      `INSERT INTO storefront_list_shell_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_SHELL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function withdrawStorefrontListShell(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Storefront list shells are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const storefrontKey = resolveStorefrontKey(input);
  const storefrontId = KEY_TO_ID[storefrontKey];
  const existing = await database.prepare(
    'SELECT * FROM storefront_list_shell_projections WHERE storefront_id=?'
  ).bind(storefrontId).first();
  if (!existing) throw new HttpError(404, 'List shell not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-list-shell.v1',
    storefront_key: storefrontKey,
    status: 'WITHDRAWN',
    prior_content_hash: existing.content_hash
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.storefront-list-shell-withdraw.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `shellcmd-${(await sha256Hex(`${input.requestId}\nwithdraw`)).slice(0, 32)}`;
  const result = publicShell({...existing, status: 'WITHDRAWN', content_hash: contentHash});
  await database.batch([
    database.prepare(
      `UPDATE storefront_list_shell_projections
       SET status='WITHDRAWN',content_hash=?,updated_at=unixepoch()
       WHERE storefront_id=?`
    ).bind(contentHash, storefrontId),
    database.prepare(
      `INSERT INTO storefront_list_shell_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'WITHDRAW_SHELL',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function getStorefrontListShell(database, storefrontSlugOrKey) {
  if (!database?.prepare) {
    throw new HttpError(503, 'Storefront list shells are temporarily unavailable');
  }
  const storefrontKey = resolveStorefrontKey({
    storefrontSlug: storefrontSlugOrKey,
    storefrontKey: storefrontSlugOrKey
  });
  const row = await database.prepare(
    `SELECT storefront_id,storefront_key,status,empty_catalog_allowed,locale_note,content_hash
     FROM storefront_list_shell_projections
     WHERE storefront_key=? AND status='PUBLISHED'`
  ).bind(storefrontKey).first();
  if (!row) {
    return {
      storefront_key: storefrontKey,
      storefront_id: KEY_TO_ID[storefrontKey],
      status: 'UNPUBLISHED',
      empty_catalog_allowed: true,
      cart_merge_forbidden: true,
      other_cart_preserved: true,
      invent_inventory_forbidden: true,
      proposed_copy_production_approved: false,
      locale_note: DEFAULT_LOCALE_NOTE[storefrontKey],
      catalog_items_invented: false,
      live_payment_executed: false,
      published: false
    };
  }
  return {...publicShell(row), published: true};
}
