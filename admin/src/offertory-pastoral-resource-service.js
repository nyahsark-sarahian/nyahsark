import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DONOR_REFERENCE_PATTERN = /^NA-DON-[0-9a-f]{24}$/;
const ANON_TOKEN_PATTERN = /^NA-REQ-[0-9a-f]{24}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CATEGORIES = new Set(['FUNERAL_MEMORIAL', 'ESTATE_LEGACY', 'BEQUEST_PLANNED_GIVING', 'CEMETERY_STEWARDSHIP']);
const REQUEST_KINDS = new Set(['PASTORAL', 'SACRAMENTAL']);
const RESOURCE_NOTICE = 'These are Catholic educational resources only. They are not legal advice, not a product sale, and not a Jewish service. Confirm every parish or cemetery practice with the responsible Catholic authority.';
const REQUEST_NOTICE = 'Pastoral and sacramental requests are recorded for human review only. Emergency dispatch is off. No priest is dispatched automatically. Prefer IN_APP contact.';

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

function idField(value, label) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) invalid(`${label} is invalid`);
  return value;
}

function oneLine(value, label, max) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < 1 || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

function paragraphs(value, label, max) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').replace(/\r\n?/g, '\n').trim(); } catch { invalid(`${label} is invalid`); }
  text = text.split('\n').map((line) => line.trim().replace(/[ \t]+/g, ' ')).join('\n').replace(/\n{3,}/g, '\n\n');
  if (Array.from(text).length < 1 || Array.from(text).length > max || UNSAFE.test(text.replace(/\n/g, ' '))) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function assertDatabase(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory pastoral resources are temporarily unavailable');
  }
}

function requireOwner(actor) {
  if (!actor?.subject || actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Owner authorization required');
}

function categoryValue(value) {
  if (typeof value !== 'string' || !CATEGORIES.has(value)) invalid('Category is invalid');
  return value;
}

function requestKindValue(value) {
  if (typeof value !== 'string' || !REQUEST_KINDS.has(value)) invalid('Request kind is invalid');
  return value;
}

function slugValue(value) {
  if (typeof value !== 'string') invalid('Slug is invalid');
  const slug = value.trim().toLowerCase();
  if (!SLUG_PATTERN.test(slug) || slug.length < 2 || slug.length > 80) invalid('Slug is invalid');
  return slug;
}

async function replayOf(database, reqId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_pastoral_resource_events WHERE request_id=?'
  ).bind(reqId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Pastoral resource retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function resourceView(row) {
  return {
    resource_id: row.id,
    category: row.category,
    public_slug: row.public_slug,
    title: row.title,
    summary: row.summary,
    body: row.body,
    status: row.status,
    version: Number(row.version),
    legal_advice: false,
    product_sale: false,
    faith_scope: 'CATHOLIC',
    notice: RESOURCE_NOTICE
  };
}

function requestView(row) {
  return {
    pastoral_request_id: row.id,
    parish_id: row.parish_id ?? null,
    request_kind: row.request_kind,
    preferred_contact: row.preferred_contact,
    summary: row.summary,
    status: row.status,
    version: Number(row.version),
    dispatch_promised: false,
    emergency_dispatch: false,
    faith_scope: 'CATHOLIC',
    notice: REQUEST_NOTICE
  };
}

function memorialView(row) {
  return {
    memorial_gift_id: row.id,
    parish_id: row.parish_id,
    resource_id: row.resource_id ?? null,
    memorial_name: row.memorial_name,
    amount_cents: Number(row.amount_cents),
    status: row.status,
    payment_executed: false,
    tax_receipt: false,
    faith_scope: 'CATHOLIC',
    notice: 'Memorial contribution intents stay uncharged until a verified payment provider is bound. This is not a tax receipt.'
  };
}

function requesterFrom(input, actor) {
  if (input?.donorReference != null) {
    if (typeof input.donorReference !== 'string' || !DONOR_REFERENCE_PATTERN.test(input.donorReference)) {
      invalid('Donor reference is invalid');
    }
    return {requesterKey: input.donorReference, requesterKind: 'DONOR_REFERENCE', actorSubject: input.donorReference};
  }
  if (input?.anonymousToken != null) {
    if (typeof input.anonymousToken !== 'string' || !ANON_TOKEN_PATTERN.test(input.anonymousToken)) {
      invalid('Anonymous token is invalid');
    }
    return {requesterKey: input.anonymousToken, requesterKind: 'ANONYMOUS_TOKEN', actorSubject: input.anonymousToken};
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const account = typeof input?.accountSubject === 'string' ? input.accountSubject : actor.subject;
  if (!SUBJECT_PATTERN.test(account) || UNSAFE.test(account)) invalid('Account subject is invalid');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account) throw new HttpError(403, 'Requester authorization required');
  return {requesterKey: account, requesterKind: 'ACCOUNT', actorSubject: actor.subject};
}

export async function listPublicPastoralResources(database, {category = ''} = {}) {
  assertDatabase(database);
  let sql = `SELECT id,category,public_slug,title,summary,body,status,version
             FROM offertory_pastoral_resources WHERE status='PUBLISHED'`;
  const binds = [];
  if (category) {
    const value = categoryValue(category);
    sql += ' AND category=?';
    binds.push(value);
  }
  sql += ' ORDER BY category ASC, title ASC';
  const rows = await database.prepare(sql).bind(...binds).all();
  return {
    notice: RESOURCE_NOTICE,
    faith_scope: 'CATHOLIC',
    items: (rows?.results ?? rows ?? []).map(resourceView)
  };
}

export async function getPublicPastoralResource(database, slug) {
  assertDatabase(database);
  const value = slugValue(slug);
  const row = await database.prepare(
    `SELECT id,category,public_slug,title,summary,body,status,version
     FROM offertory_pastoral_resources WHERE public_slug=? AND status='PUBLISHED'`
  ).bind(value).first();
  if (!row) throw new HttpError(404, 'Resource not found');
  return resourceView(row);
}

export async function createPastoralResource(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  const category = categoryValue(input?.category);
  const publicSlug = slugValue(input?.publicSlug);
  const title = oneLine(input?.title, 'Title', 160);
  const summary = oneLine(input?.summary, 'Summary', 500);
  const body = paragraphs(input?.body, 'Body', 4000);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-resource.v1',
    category, public_slug: publicSlug, title, summary, body,
    status: 'DRAFT', legal_advice: false, product_sale: false, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-resource-create.v1',
    request_id: reqId, content_hash: contentHash, actor: actor.subject
  }));
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  const id = `opr-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  const eventId = `opre-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  const result = resourceView({
    id, category, public_slug: publicSlug, title, summary, body, status: 'DRAFT', version: 1
  });
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO offertory_pastoral_resources(
          id,category,public_slug,title,summary,body,status,version,legal_advice,product_sale,faith_scope,content_hash
        ) VALUES(?,?,?,?,?,?,?,?,0,0,'CATHOLIC',?)`
      ).bind(id, category, publicSlug, title, summary, body, 'DRAFT', 1, contentHash),
      database.prepare(
        `INSERT INTO offertory_pastoral_resource_events(
          id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json
        ) VALUES(?,?,?,?,?,?,?,?,?)`
      ).bind(eventId, 'RESOURCE', id, 1, 'CREATE', actor.subject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    const message = String(error?.message || error);
    if (message.includes('UNIQUE') && message.includes('public_slug')) {
      throw new HttpError(409, 'Resource slug already exists');
    }
    throw error;
  }
  return result;
}

export async function publishPastoralResource(database, input, actor) {
  assertDatabase(database);
  requireOwner(actor);
  const reqId = requestId(input?.requestId);
  const resourceId = idField(input?.resourceId, 'Resource');
  if (!Number.isInteger(input?.expectedVersion) || input.expectedVersion < 1) invalid('Expected version is invalid');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-resource-publish.v1',
    request_id: reqId, resource_id: resourceId, expected_version: input.expectedVersion, actor: actor.subject
  }));
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  const existing = await database.prepare(
    'SELECT * FROM offertory_pastoral_resources WHERE id=?'
  ).bind(resourceId).first();
  if (!existing) throw new HttpError(404, 'Resource not found');
  if (existing.status !== 'DRAFT') throw new HttpError(409, 'Only draft resources can be published');
  if (Number(existing.version) !== input.expectedVersion) throw new HttpError(409, 'Resource version conflict');
  const nextVersion = Number(existing.version) + 1;
  const result = resourceView({...existing, status: 'PUBLISHED', version: nextVersion});
  const eventId = `opre-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  await database.batch([
    database.prepare(
      `UPDATE offertory_pastoral_resources
       SET status='PUBLISHED', version=?, updated_at=unixepoch()
       WHERE id=? AND version=? AND status='DRAFT'`
    ).bind(nextVersion, resourceId, input.expectedVersion),
    database.prepare(
      `INSERT INTO offertory_pastoral_resource_events(
        id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json
      ) VALUES(?,?,?,?,?,?,?,?,?)`
    ).bind(eventId, 'RESOURCE', resourceId, nextVersion, 'PUBLISH', actor.subject, reqId, requestHash, JSON.stringify(result))
  ]);
  return result;
}

export async function submitPastoralRequest(database, input, actor = null) {
  assertDatabase(database);
  const reqId = requestId(input?.requestId);
  const requestKind = requestKindValue(input?.requestKind);
  const summary = oneLine(input?.summary, 'Summary', 500);
  if (input?.preferredContact != null && input.preferredContact !== 'IN_APP') {
    invalid('Preferred contact must be IN_APP');
  }
  const requester = requesterFrom(input, actor);
  let parishId = null;
  if (input?.parishId != null) {
    parishId = idField(input.parishId, 'Parish');
    const parish = await database.prepare(
      `SELECT id FROM offertory_parishes
       WHERE id=? AND directory_status IN ('DIRECTORY_VERIFIED','GIVING_PENDING','GIVING_ELIGIBLE')`
    ).bind(parishId).first();
    if (!parish) throw new HttpError(404, 'Parish not found');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-request.v1',
    parish_id: parishId, request_kind: requestKind, summary,
    preferred_contact: 'IN_APP', requester_kind: requester.requesterKind,
    dispatch_promised: false, emergency_dispatch: false, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-pastoral-request-submit.v1',
    request_id: reqId, content_hash: contentHash, actor: requester.actorSubject
  }));
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  const id = `opq-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  const eventId = `opre-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  const result = requestView({
    id, parish_id: parishId, request_kind: requestKind, preferred_contact: 'IN_APP',
    summary, status: 'SUBMITTED', version: 1
  });
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_pastoral_requests(
        id,parish_id,request_kind,requester_key,requester_kind,summary,preferred_contact,
        status,version,dispatch_promised,emergency_dispatch,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,0,0,'CATHOLIC',?)`
    ).bind(
      id, parishId, requestKind, requester.requesterKey, requester.requesterKind,
      summary, 'IN_APP', 'SUBMITTED', 1, contentHash
    ),
    database.prepare(
      `INSERT INTO offertory_pastoral_resource_events(
        id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json
      ) VALUES(?,?,?,?,?,?,?,?,?)`
    ).bind(eventId, 'REQUEST', id, 1, 'SUBMIT', requester.actorSubject, reqId, requestHash, JSON.stringify(result))
  ]);
  return result;
}

export async function listOwnerPastoralResources(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory pastoral resources are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,title,public_slug,summary,status
     FROM offertory_pastoral_resources
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      resource_id: row.id,
      title: row.title,
      public_slug: row.public_slug,
      summary: row.summary,
      status: row.status
    }))
  };
}

export async function listOwnerOffertoryPastoralRequests(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory pastoral requests are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,summary,status,requester_key
     FROM offertory_pastoral_requests
     WHERE requester_key=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      request_id: row.id,
      summary: row.summary,
      status: row.status,
      requester_key: row.requester_key
    }))
  };
}

export async function listPastoralRequests(database, input = {}, actor = null) {
  assertDatabase(database);
  const requester = requesterFrom(input, actor);
  const rows = await database.prepare(
    `SELECT id,parish_id,request_kind,summary,preferred_contact,status,version
     FROM offertory_pastoral_requests
     WHERE requester_key=?
     ORDER BY created_at DESC`
  ).bind(requester.requesterKey).all();
  return {
    notice: REQUEST_NOTICE,
    faith_scope: 'CATHOLIC',
    items: (rows?.results ?? rows ?? []).map(requestView)
  };
}

export async function queueUnchargedMemorialGift(database, input, actor = null) {
  assertDatabase(database);
  const reqId = requestId(input?.requestId);
  const parishId = idField(input?.parishId, 'Parish');
  const memorialName = oneLine(input?.memorialName, 'Memorial name', 160);
  if (!Number.isInteger(input?.amountCents) || input.amountCents < 100 || input.amountCents > 100_000_000) {
    invalid('Amount is invalid');
  }
  const parish = await database.prepare(
    `SELECT id,directory_status,giving_eligible FROM offertory_parishes WHERE id=?`
  ).bind(parishId).first();
  if (!parish) throw new HttpError(404, 'Parish not found');
  if (parish.directory_status !== 'GIVING_ELIGIBLE' || parish.giving_eligible !== 1) {
    throw new HttpError(409, 'Parish is not giving-eligible');
  }
  let resourceId = null;
  if (input?.resourceId != null) {
    resourceId = idField(input.resourceId, 'Resource');
    const resource = await database.prepare(
      `SELECT id,category,status FROM offertory_pastoral_resources WHERE id=?`
    ).bind(resourceId).first();
    if (!resource || resource.status !== 'PUBLISHED' || resource.category !== 'FUNERAL_MEMORIAL') {
      throw new HttpError(404, 'Memorial resource not found');
    }
  }
  let donorReference = null;
  if (input?.donorReference != null) {
    if (typeof input.donorReference !== 'string' || !DONOR_REFERENCE_PATTERN.test(input.donorReference)) {
      invalid('Donor reference is invalid');
    }
    donorReference = input.donorReference;
  } else if (actor?.subject) {
    donorReference = actor.subject;
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-memorial-gift.v1',
    parish_id: parishId, resource_id: resourceId, memorial_name: memorialName,
    amount_cents: input.amountCents, status: 'UNCHARGED_QUEUED',
    payment_executed: false, tax_receipt: false, faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-memorial-gift-queue.v1',
    request_id: reqId, content_hash: contentHash, actor: donorReference || 'public'
  }));
  const replay = await replayOf(database, reqId, requestHash);
  if (replay) return replay;
  const id = `omg-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  const eventId = `opre-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  const result = memorialView({
    id, parish_id: parishId, resource_id: resourceId, memorial_name: memorialName,
    amount_cents: input.amountCents, status: 'UNCHARGED_QUEUED'
  });
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_memorial_gift_intents(
        id,parish_id,resource_id,memorial_name,amount_cents,donor_reference,status,version,
        payment_executed,tax_receipt,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,0,0,'CATHOLIC',?)`
    ).bind(id, parishId, resourceId, memorialName, input.amountCents, donorReference, 'UNCHARGED_QUEUED', 1, contentHash),
    database.prepare(
      `INSERT INTO offertory_pastoral_resource_events(
        id,entity_type,entity_id,version,action,actor_subject,request_id,request_hash,result_json
      ) VALUES(?,?,?,?,?,?,?,?,?)`
    ).bind(eventId, 'MEMORIAL_GIFT', id, 1, 'MEMORIAL_QUEUE', donorReference || 'public', reqId, requestHash, JSON.stringify(result))
  ]);
  return result;
}

export async function listUnchargedMemorialGifts(database, donorReference) {
  if (!database?.prepare) throw new HttpError(503, 'Offertory memorial gifts are temporarily unavailable');
  if (typeof donorReference !== 'string' || donorReference.length < 8 || donorReference.length > 80) {
    throw new HttpError(401, 'Authentication required');
  }
  const rows = await database.prepare(
    `SELECT id,parish_id,resource_id,memorial_name,amount_cents,status,payment_executed,tax_receipt,faith_scope
     FROM offertory_memorial_gift_intents
     WHERE donor_reference=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(donorReference).all();
  return {
    faith_scope: 'CATHOLIC',
    payment_executed: false,
    tax_receipt: false,
    charged: false,
    items: (rows?.results ?? rows ?? []).map(memorialView)
  };
}

export async function getPastoralRequest(database, pastoralRequestId, actor = null) {
  assertDatabase(database);
  const requester = requesterFrom({}, actor);
  const id = idField(pastoralRequestId, 'Pastoral request');
  const row = await database.prepare(
    `SELECT id,parish_id,request_kind,summary,preferred_contact,status,version
     FROM offertory_pastoral_requests
     WHERE id=? AND requester_key=? AND requester_kind='ACCOUNT'
     LIMIT 1`
  ).bind(id, requester.requesterKey).first();
  if (!row) throw new HttpError(404, 'Pastoral request not found');
  return requestView(row);
}

export async function cancelPastoralRequest() {
  throw new HttpError(503, 'Offertory pastoral requests are temporarily unavailable');
}

export async function listOwnerPastoralResourceEvents(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Pastoral resource events are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT e.id,e.action
     FROM offertory_pastoral_resource_events e
     JOIN offertory_pastoral_resources r ON r.id=e.entity_id
     WHERE e.entity_type='RESOURCE' AND e.actor_subject=?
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

export async function listOwnerPastoralRequestEvents(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Pastoral request events are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT e.id,e.action
     FROM offertory_pastoral_resource_events e
     JOIN offertory_pastoral_requests r ON r.id=e.entity_id
     WHERE e.entity_type='REQUEST' AND r.requester_key=? AND r.requester_kind='ACCOUNT'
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
