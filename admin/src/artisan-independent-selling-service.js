import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) {
    invalid(`${label} is invalid`);
  }
  return text;
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
}

function refuseHebrew(storefrontKey) {
  if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian' && storefrontKey !== 'UNASSIGNED') {
    throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  }
}

function refuseLivePay(input) {
  if (input?.livePaymentExecuted === true || input?.live_payment_executed === true || input?.markPaid === true) {
    invalid('Live payment stays off');
  }
}

function arrangementRow(row) {
  return {
    arrangement_id: row.id,
    participant_id: row.participant_id,
    classification: row.classification,
    storefront_key: row.storefront_key,
    catalog_assigned: Number(row.catalog_assigned) === 1,
    label: row.label,
    status: row.status,
    live_payment_executed: false,
    employment_mixed: false,
    created_by_subject: row.created_by_subject,
    created_at: Number(row.created_at)
  };
}

async function requireParticipant(database, participantId) {
  const row = await database.prepare(
    'SELECT id,account_subject FROM artisan_participants WHERE id=?'
  ).bind(participantId).first();
  if (!row) throw new HttpError(404, 'Participant not found');
  return row;
}

export async function createArtisanIndependentArrangement(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Independent artisan selling is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.participantId !== 'string' || !ID_PATTERN.test(input.participantId)) invalid('Participant is invalid');
  if (input?.classification && input.classification !== 'INDEPENDENT') {
    invalid('Independent selling stays separate from employment');
  }
  const creator = subject(input.createdBySubject || actor.subject);
  const participant = await requireParticipant(database, input.participantId);
  const isOwner = actor.subject === actor.ownerSubject;
  if (!isOwner && (actor.subject !== creator || participant.account_subject !== actor.subject)) {
    throw new HttpError(403, 'Independent selling authorization required');
  }
  const label = textField(input.label, 'Arrangement label', {min: 1, max: 160});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-independent-arrangement.v1',
    participant_id: input.participantId,
    classification: 'INDEPENDENT',
    storefront_key: 'UNASSIGNED',
    catalog_assigned: 0,
    label,
    live_payment_executed: 0,
    employment_mixed: 0
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-independent-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_independent_arrangement_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Independent selling retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const arrangementId = `artisan-ind-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `artisan-indcmd-${(await sha256Hex(`${input.requestId}\ncreate`)).slice(0, 32)}`;
  const result = {
    arrangement_id: arrangementId,
    participant_id: input.participantId,
    classification: 'INDEPENDENT',
    storefront_key: 'UNASSIGNED',
    catalog_assigned: false,
    label,
    status: 'DRAFT',
    live_payment_executed: false,
    employment_mixed: false,
    created_by_subject: creator,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO artisan_independent_arrangements(
          id,participant_id,classification,storefront_key,catalog_assigned,label,status,
          live_payment_executed,employment_mixed,created_by_subject,content_hash
        ) VALUES(?,?, 'INDEPENDENT','UNASSIGNED',0,?, 'DRAFT',0,0,?,?)`
      ).bind(arrangementId, input.participantId, label, creator, contentHash),
      database.prepare(
        `INSERT INTO artisan_independent_arrangement_commands(
          id,arrangement_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,'CREATE_ARRANGEMENT',?)`
      ).bind(commandId, arrangementId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (!String(error).includes('UNIQUE')) throw error;
    const raced = await database.prepare(
      'SELECT request_hash,result_json FROM artisan_independent_arrangement_commands WHERE request_id=?'
    ).bind(input.requestId).first();
    if (!raced) throw new HttpError(409, 'Independent selling request conflicts with an existing record');
    if (raced.request_hash !== requestHash) {
      throw new HttpError(409, 'Independent selling retry conflicts with the original request');
    }
    return {...JSON.parse(raced.result_json), idempotent: true};
  }
  return {...result, idempotent: false};
}

export async function assignArtisanIndependentCatalog(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Independent artisan selling is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  refuseHebrew(input?.storefrontKey || input?.storefront_key);
  refuseLivePay(input);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.arrangementId !== 'string' || !ID_PATTERN.test(input.arrangementId)) invalid('Arrangement is invalid');
  if (input?.classification && input.classification !== 'INDEPENDENT') {
    invalid('Catalog assignment does not change independent classification');
  }
  const storefrontKey = input?.storefrontKey || input?.storefront_key || 'CATHOLIC_CHRISTIAN';
  if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'catholic-christian') {
    throw new HttpError(403, 'Hebrew/Jewish artisan goods are not available');
  }
  const row = await database.prepare(
    `SELECT a.id,a.participant_id,a.classification,a.storefront_key,a.catalog_assigned,a.label,a.status,
            a.created_by_subject,a.created_at,p.account_subject
     FROM artisan_independent_arrangements a
     JOIN artisan_participants p ON p.id=a.participant_id
     WHERE a.id=?`
  ).bind(input.arrangementId).first();
  if (!row) throw new HttpError(404, 'Independent arrangement not found');
  const isOwner = actor.subject === actor.ownerSubject;
  if (!isOwner && row.account_subject !== actor.subject) {
    throw new HttpError(403, 'Independent selling authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-independent-assign.v1',
    arrangement_id: row.id,
    classification: 'INDEPENDENT',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    catalog_assigned: 1,
    live_payment_executed: 0
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.artisan-independent-assign-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM artisan_independent_arrangement_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Independent catalog retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const commandId = `artisan-indacmd-${(await sha256Hex(`${input.requestId}\nassign`)).slice(0, 32)}`;
  const result = {
    arrangement_id: row.id,
    participant_id: row.participant_id,
    classification: 'INDEPENDENT',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    catalog_assigned: true,
    label: row.label,
    status: 'APPROVED_SANDBOX',
    live_payment_executed: false,
    employment_mixed: false,
    classification_changed: false,
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `UPDATE artisan_independent_arrangements
         SET storefront_key='CATHOLIC_CHRISTIAN', catalog_assigned=1, status='APPROVED_SANDBOX'
         WHERE id=? AND classification='INDEPENDENT'`
      ).bind(row.id),
      database.prepare(
        `INSERT INTO artisan_independent_arrangement_commands(
          id,arrangement_id,request_id,request_hash,action,result_json
        ) VALUES(?,?,?,?,'ASSIGN_CATALOG',?)`
      ).bind(commandId, row.id, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (!String(error).includes('UNIQUE')) throw error;
    const raced = await database.prepare(
      'SELECT request_hash,result_json FROM artisan_independent_arrangement_commands WHERE request_id=?'
    ).bind(input.requestId).first();
    if (!raced) throw new HttpError(409, 'Independent catalog request conflicts with an existing record');
    if (raced.request_hash !== requestHash) {
      throw new HttpError(409, 'Independent catalog retry conflicts with the original request');
    }
    return {...JSON.parse(raced.result_json), idempotent: true};
  }
  return {...result, idempotent: false};
}

export async function listArtisanIndependentArrangements(database, participantId, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Independent artisan selling is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof participantId !== 'string' || !ID_PATTERN.test(participantId)) invalid('Participant is invalid');
  const participant = await requireParticipant(database, participantId);
  const isOwner = actor.subject === actor.ownerSubject;
  if (!isOwner && participant.account_subject !== actor.subject) {
    throw new HttpError(403, 'Independent selling authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,participant_id,classification,storefront_key,catalog_assigned,label,status,
            created_by_subject,created_at
     FROM artisan_independent_arrangements WHERE participant_id=?
     ORDER BY created_at DESC,id ASC LIMIT 100`
  ).bind(participantId).all();
  return {
    participant_id: participantId,
    live_payment_executed: false,
    employment_mixed: false,
    items: (rows?.results || []).map(arrangementRow)
  };
}

export async function listArtisanIndependentArrangementsForOwner(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Independent artisan selling is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,participant_id,classification,storefront_key,catalog_assigned,label,status,created_by_subject
     FROM artisan_independent_arrangements
     WHERE created_by_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_payment_executed: false,
    employment_mixed: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      arrangement_id: row.id,
      participant_id: row.participant_id,
      classification: row.classification,
      storefront_key: row.storefront_key,
      catalog_assigned: Number(row.catalog_assigned) === 1,
      label: row.label,
      status: row.status,
      created_by_subject: row.created_by_subject,
      live_payment_executed: false,
      employment_mixed: false
    }))
  };
}
