import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HREF = /^\/[A-Za-z0-9][A-Za-z0-9/_-]{0,118}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const LIVE_CONCEPTS = new Set(['04', '05', '06', '07', '09', '10', '26']);
const GATED_CONCEPTS = new Set(['GATED-01', 'GATED-02', 'GATED-03', 'GATED-08']);
const BLOCKED_LIVE_PREFIXES = [
  '/offertory', '/rosary', '/parish-assistance', '/myworks',
  '/app/offertory', '/app/rosary', '/app/parish-assistance', '/app/myworks'
];

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
}

function textField(value, label, {min, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function refuseHebrew(input) {
  if (input?.storefrontKey && input.storefrontKey !== 'CATHOLIC_CHRISTIAN') {
    throw new HttpError(403, 'Hebrew/Jewish technology offerings are not available');
  }
}

function refuseLiveSideEffects(input) {
  if (input?.liveEmailSent === true || input?.livePaymentExecuted === true) {
    throw new HttpError(400, 'Live payment and email stay off');
  }
}

function canonicalHref(value) {
  if (typeof value !== 'string' || !HREF.test(value) || value.includes('//') || value.includes('..')) {
    invalid('Href is invalid');
  }
  return value;
}

function blockedLiveHref(href) {
  return BLOCKED_LIVE_PREFIXES.some((prefix) => href === prefix || href.startsWith(`${prefix}/`));
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM commerce_technology_offering_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Technology-offering retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function publicItem(row) {
  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    href: row.href,
    concept_code: row.concept_code,
    availability: row.availability,
    live_presented: Number(row.live_presented) === 1,
    native_app_listed: false
  };
}

export async function publishCatholicTechnologyOffering(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Technology offerings are temporarily unavailable');
  }
  requireOwner(actor);
  refuseHebrew(input);
  refuseLiveSideEffects(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.slug !== 'string' || !SLUG.test(input.slug) || input.slug.length < 4 || input.slug.length > 80) {
    invalid('Slug is invalid');
  }
  const title = textField(input.title, 'Title', {min: 4, max: 120});
  const summary = textField(input.summary, 'Summary', {min: 8, max: 240});
  const href = canonicalHref(input.href);
  const availability = typeof input.availability === 'string' ? input.availability : '';
  const concept = typeof input.conceptCode === 'string' ? input.conceptCode : '';
  if (availability === 'LIVE_LOCAL') {
    if (!LIVE_CONCEPTS.has(concept)) invalid('Live technology concept is invalid');
    if (blockedLiveHref(href)) invalid('Unreleased native apps cannot be presented as live');
  } else if (availability === 'DEPENDENCY_GATED') {
    if (!GATED_CONCEPTS.has(concept)) invalid('Gated technology concept is invalid');
  } else {
    invalid('Availability is invalid');
  }
  const livePresented = availability === 'LIVE_LOCAL' ? 1 : 0;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.technology-offering.v1',
    slug: input.slug,
    title,
    href,
    concept_code: concept,
    availability,
    live_presented: livePresented,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.technology-offering-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const offeringId = `ctech-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ctechcmd-${(await sha256Hex(`${input.requestId}\npublish`)).slice(0, 30)}`;
  const result = {
    offering_id: offeringId,
    slug: input.slug,
    availability,
    live_presented: livePresented === 1,
    native_app_listed: false,
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    live_payment_executed: false
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO commerce_technology_offerings(
          id,slug,title,summary,href,concept_code,availability,live_presented,native_app_listed,storefront_id,content_hash
        ) VALUES(?,?,?,?,?,?,?,?,0,?,?)`
      ).bind(
        offeringId, input.slug, title, summary, href, concept, availability, livePresented,
        CATHOLIC_STOREFRONT_ID, contentHash
      ),
      database.prepare(
        `INSERT INTO commerce_technology_offering_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'PUBLISH_TECHNOLOGY_OFFERING',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    let winner;
    try {
      winner = await priorCommand(database, input.requestId, requestHash);
    } catch (replayError) {
      if (replayError instanceof HttpError && replayError.status === 409) throw replayError;
      throw error;
    }
    if (winner) return winner;
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listCatholicTechnologyOfferings(database, {includeGated = false, storefrontKey} = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Technology offerings are temporarily unavailable');
  refuseHebrew({storefrontKey});
  const rows = await database.prepare(
    includeGated
      ? `SELECT slug,title,summary,href,concept_code,availability,live_presented
         FROM commerce_technology_offerings
         WHERE storefront_id=?
         ORDER BY live_presented DESC,slug ASC`
      : `SELECT slug,title,summary,href,concept_code,availability,live_presented
         FROM commerce_technology_offerings
         WHERE storefront_id=? AND availability='LIVE_LOCAL' AND live_presented=1
         ORDER BY slug ASC`
  ).bind(CATHOLIC_STOREFRONT_ID).all();
  const items = (rows?.results ?? rows ?? []).map(publicItem);
  if (items.some((item) => item.native_app_listed || (item.live_presented && item.concept_code.startsWith('GATED-')))) {
    throw new HttpError(502, 'Technology offerings are unavailable');
  }
  return {
    faith_scope: 'CATHOLIC',
    native_apps_listed: false,
    live_email_sent: false,
    live_payment_executed: false,
    items
  };
}
