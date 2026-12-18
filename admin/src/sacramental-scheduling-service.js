import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const SACRAMENT_TYPES = new Set([
  'BAPTISM', 'CONFIRMATION', 'FIRST_COMMUNION', 'MARRIAGE', 'RECONCILIATION', 'ANOINTING', 'OTHER'
]);
const AUTHORITY = new Set(['SELF', 'PARENT_GUARDIAN', 'SPONSOR', 'LEGAL_REP', 'CLERGY', 'OTHER']);
const PREP_STATUS = new Set(['MISSING', 'SUBMITTED', 'REVIEWED', 'WAIVED']);
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Account subject is invalid');
  return value;
}

function textField(value, label, {min = 1, max}) {
  if (typeof value !== 'string') invalid(`${label} is invalid`);
  let text;
  try { text = value.normalize('NFKC').trim().replace(/\s+/g, ' '); } catch { invalid(`${label} is invalid`); }
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM sacramental_scheduling_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Sacramental scheduling retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function publishSacramentOffering(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacrament offerings are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Sacrament offering authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.parishId !== 'string' || !ID_PATTERN.test(input.parishId)) invalid('Parish is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug) || input.publicSlug.length < 3 || input.publicSlug.length > 80) {
    invalid('Public slug is invalid');
  }
  if (typeof input?.sacramentType !== 'string' || !SACRAMENT_TYPES.has(input.sacramentType)) invalid('Sacrament type is invalid');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const preparationVersion = textField(input.preparationVersion, 'Preparation version', {min: 1, max: 40});
  const preparationSummary = textField(input.preparationSummary, 'Preparation summary', {min: 1, max: 800});
  const capacity = Number(input.capacityPerSlot);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 200) invalid('Capacity is invalid');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacrament-offering.v1',
    parish_id: input.parishId,
    public_slug: input.publicSlug,
    sacrament_type: input.sacramentType,
    title,
    preparation_version: preparationVersion,
    preparation_summary: preparationSummary,
    capacity_per_slot: capacity,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacrament-offering-publish.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const offeringId = `sac-off-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sac-sch-cmd-${(await sha256Hex(`${input.requestId}\noffering`)).slice(0, 32)}`;
  const result = {
    offering_id: offeringId,
    parish_id: input.parishId,
    public_slug: input.publicSlug,
    sacrament_type: input.sacramentType,
    title,
    preparation_version: preparationVersion,
    preparation_summary: preparationSummary,
    capacity_per_slot: capacity,
    status: 'PUBLISHED',
    faith_scope: 'CATHOLIC',
    eligibility_implied: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacrament_offerings(
        id,parish_id,public_slug,sacrament_type,title,preparation_version,preparation_summary,
        capacity_per_slot,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,'PUBLISHED','CATHOLIC',?)`
    ).bind(
      offeringId, input.parishId, input.publicSlug, input.sacramentType, title,
      preparationVersion, preparationSummary, capacity, contentHash
    ),
    database.prepare(
      `INSERT INTO sacramental_scheduling_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'PUBLISH_OFFERING',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function submitSacramentalAppointmentRequest(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacramental appointment requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.offeringId !== 'string' || !ID_PATTERN.test(input.offeringId)) invalid('Offering is invalid');
  if (typeof input?.authorityBasis !== 'string' || !AUTHORITY.has(input.authorityBasis)) invalid('Authority basis is invalid');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Sacramental appointment authorization required');
  }
  const offering = await database.prepare(
    `SELECT id,parish_id,sacrament_type,title,preparation_version,preparation_summary,status
     FROM sacrament_offerings WHERE id=?`
  ).bind(input.offeringId).first();
  if (!offering || offering.status !== 'PUBLISHED') throw new HttpError(404, 'Sacrament offering not found');
  const given = textField(input.candidateGivenName, 'Candidate given name', {min: 1, max: 80});
  const family = textField(input.candidateFamilyName, 'Candidate family name', {min: 1, max: 80});
  const preferenceWindow = textField(input.preferenceWindow, 'Preference window', {min: 1, max: 200});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-appointment-request.v1',
    requester_subject: requester,
    offering_id: offering.id,
    candidate_given_name: given,
    candidate_family_name: family,
    preference_window: preferenceWindow,
    authority_basis: input.authorityBasis,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-appointment-submit.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const appointmentRequestId = `sac-req-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sac-sch-cmd-${(await sha256Hex(`${input.requestId}\nrequest`)).slice(0, 32)}`;
  const prepId = `sac-prep-${(await sha256Hex(`${input.requestId}\nprep`)).slice(0, 32)}`;
  const prepHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-prep-item.v1',
    request_id: appointmentRequestId,
    item_code: 'PARISH_PACKET',
    label: `Complete ${offering.preparation_version} preparation packet`,
    status: 'MISSING'
  }));
  const result = {
    request_id: appointmentRequestId,
    requester_subject: requester,
    offering_id: offering.id,
    parish_id: offering.parish_id,
    sacrament_type: offering.sacrament_type,
    candidate_given_name: given,
    candidate_family_name: family,
    preference_window: preferenceWindow,
    authority_basis: input.authorityBasis,
    status: 'SUBMITTED',
    faith_scope: 'CATHOLIC',
    appointment_implied: false,
    eligibility_implied: false,
    preparation_version: offering.preparation_version,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacramental_appointment_requests(
        id,requester_subject,offering_id,candidate_given_name,candidate_family_name,
        preference_window,authority_basis,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,?,'SUBMITTED','CATHOLIC',?)`
    ).bind(
      appointmentRequestId, requester, offering.id, given, family,
      preferenceWindow, input.authorityBasis, contentHash
    ),
    database.prepare(
      `INSERT INTO sacramental_preparation_items(
        id,request_id,item_code,label,status,evidence_private,faith_scope,content_hash
      ) VALUES(?,?,?,?, 'MISSING',1,'CATHOLIC',?)`
    ).bind(
      prepId, appointmentRequestId, 'PARISH_PACKET',
      `Complete ${offering.preparation_version} preparation packet`, prepHash
    ),
    database.prepare(
      `INSERT INTO sacramental_scheduling_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SUBMIT_REQUEST',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function recordPreparationItem(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Preparation items are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.appointmentRequestId !== 'string' || !ID_PATTERN.test(input.appointmentRequestId)) {
    invalid('Appointment request is invalid');
  }
  if (typeof input?.itemCode !== 'string' || Array.from(input.itemCode).length < 2 || Array.from(input.itemCode).length > 40 || UNSAFE.test(input.itemCode)) {
    invalid('Item code is invalid');
  }
  if (typeof input?.status !== 'string' || !PREP_STATUS.has(input.status)) invalid('Preparation status is invalid');
  const appointment = await database.prepare(
    `SELECT id,requester_subject,status FROM sacramental_appointment_requests WHERE id=?`
  ).bind(input.appointmentRequestId).first();
  if (!appointment || appointment.status === 'CANCELLED' || appointment.status === 'DECLINED') {
    throw new HttpError(404, 'Sacramental appointment request not found');
  }
  if (actor.subject !== actor.ownerSubject && actor.subject !== appointment.requester_subject) {
    throw new HttpError(403, 'Preparation update authorization required');
  }
  if (input.status === 'REVIEWED' || input.status === 'WAIVED') {
    if (actor.subject !== actor.ownerSubject) {
      throw new HttpError(403, 'Only parish staff may mark preparation reviewed or waived');
    }
  }
  const item = await database.prepare(
    `SELECT id,item_code,label,status FROM sacramental_preparation_items WHERE request_id=? AND item_code=?`
  ).bind(input.appointmentRequestId, input.itemCode).first();
  if (!item) throw new HttpError(404, 'Preparation item not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-prep-update.v1',
    appointment_request_id: appointment.id,
    item_code: item.item_code,
    status: input.status,
    evidence_private: 1
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-prep-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `sac-sch-cmd-${(await sha256Hex(`${input.requestId}\nprep`)).slice(0, 32)}`;
  const nextRequestStatus = input.status === 'SUBMITTED' ? 'PREPARING' : appointment.status;
  const result = {
    appointment_request_id: appointment.id,
    item_code: item.item_code,
    label: item.label,
    status: input.status,
    evidence_private: true,
    eligibility_implied: false,
    request_status: nextRequestStatus,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE sacramental_preparation_items SET status=?,content_hash=? WHERE id=?`
    ).bind(input.status, contentHash, item.id),
    database.prepare(
      `UPDATE sacramental_appointment_requests SET status=? WHERE id=? AND status IN ('SUBMITTED','PREPARING')`
    ).bind(nextRequestStatus, appointment.id),
    database.prepare(
      `INSERT INTO sacramental_scheduling_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RECORD_PREPARATION',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function offerSacramentalSlot(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacramental offers are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Sacramental offer authoring requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.appointmentRequestId !== 'string' || !ID_PATTERN.test(input.appointmentRequestId)) {
    invalid('Appointment request is invalid');
  }
  const slotStartAt = Number(input.slotStartAt);
  const expiresAt = Number(input.expiresAt);
  if (!Number.isInteger(slotStartAt) || slotStartAt <= 0) invalid('Slot start is invalid');
  if (!Number.isInteger(expiresAt) || expiresAt <= slotStartAt) invalid('Offer expiry is invalid');
  const appointment = await database.prepare(
    `SELECT id,offering_id,status FROM sacramental_appointment_requests WHERE id=?`
  ).bind(input.appointmentRequestId).first();
  if (!appointment || !['SUBMITTED', 'PREPARING', 'OFFERED'].includes(appointment.status)) {
    throw new HttpError(404, 'Sacramental appointment request not found');
  }
  const offering = await database.prepare(
    `SELECT id,capacity_per_slot,status FROM sacrament_offerings WHERE id=?`
  ).bind(appointment.offering_id).first();
  if (!offering || offering.status !== 'PUBLISHED') throw new HttpError(404, 'Sacrament offering not found');
  const booked = await database.prepare(
    `SELECT COUNT(*) AS count FROM sacramental_appointment_offers
     WHERE offering_id=? AND slot_start_at=? AND status IN ('OFFERED','ACCEPTED')`
  ).bind(offering.id, slotStartAt).first();
  if (Number(booked?.count || 0) >= offering.capacity_per_slot) {
    throw new HttpError(409, 'Sacramental slot is at capacity');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-offer.v1',
    appointment_request_id: appointment.id,
    offering_id: offering.id,
    slot_start_at: slotStartAt,
    expires_at: expiresAt,
    status: 'OFFERED',
    notification_status: 'QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-offer-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const offerId = `sac-slot-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `sac-sch-cmd-${(await sha256Hex(`${input.requestId}\noffer`)).slice(0, 32)}`;
  const result = {
    offer_id: offerId,
    appointment_request_id: appointment.id,
    offering_id: offering.id,
    slot_start_at: slotStartAt,
    expires_at: expiresAt,
    status: 'OFFERED',
    notification_status: 'QUEUED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO sacramental_appointment_offers(
        id,request_id,offering_id,slot_start_at,expires_at,status,notification_status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OFFERED','QUEUED','CATHOLIC',?)`
    ).bind(offerId, appointment.id, offering.id, slotStartAt, expiresAt, contentHash),
    database.prepare(
      `UPDATE sacramental_appointment_requests SET status='OFFERED' WHERE id=?`
    ).bind(appointment.id),
    database.prepare(
      `INSERT INTO sacramental_scheduling_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OFFER_SLOT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listSacramentalOffers(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Sacramental offers are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT o.id,o.request_id,o.offering_id,o.slot_start_at,o.status
     FROM sacramental_appointment_offers o
     JOIN sacramental_appointment_requests r ON r.id=o.request_id
     WHERE r.requester_subject=?
     ORDER BY o.created_at DESC,o.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      offer_id: row.id,
      request_id: row.request_id,
      offering_id: row.offering_id,
      slot_start_at: row.slot_start_at,
      status: row.status
    }))
  };
}

export async function acceptSacramentalOffer(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Sacramental confirmations are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.offerId !== 'string' || !ID_PATTERN.test(input.offerId)) invalid('Offer is invalid');
  const offer = await database.prepare(
    `SELECT id,request_id,offering_id,slot_start_at,expires_at,status
     FROM sacramental_appointment_offers WHERE id=?`
  ).bind(input.offerId).first();
  if (!offer) throw new HttpError(404, 'Sacramental offer not found');
  if (offer.status !== 'OFFERED') throw new HttpError(409, 'Sacramental offer is not open');
  const now = Math.floor(Date.now() / 1000);
  if (offer.expires_at <= now) throw new HttpError(409, 'Sacramental offer expired');
  const appointment = await database.prepare(
    `SELECT id,requester_subject,status FROM sacramental_appointment_requests WHERE id=?`
  ).bind(offer.request_id).first();
  if (!appointment) throw new HttpError(404, 'Sacramental appointment request not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== appointment.requester_subject) {
    throw new HttpError(403, 'Sacramental confirmation authorization required');
  }
  const offering = await database.prepare(
    `SELECT id,capacity_per_slot FROM sacrament_offerings WHERE id=?`
  ).bind(offer.offering_id).first();
  if (!offering) throw new HttpError(404, 'Sacrament offering not found');
  const booked = await database.prepare(
    `SELECT COUNT(*) AS count FROM sacramental_appointment_offers
     WHERE offering_id=? AND slot_start_at=? AND status='ACCEPTED'`
  ).bind(offering.id, offer.slot_start_at).first();
  if (Number(booked?.count || 0) >= offering.capacity_per_slot) {
    throw new HttpError(409, 'Sacramental slot is at capacity');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-accept.v1',
    offer_id: offer.id,
    appointment_request_id: appointment.id,
    status: 'ACCEPTED',
    notification_status: 'SENT_QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.sacramental-accept-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `sac-sch-cmd-${(await sha256Hex(`${input.requestId}\naccept`)).slice(0, 32)}`;
  const result = {
    offer_id: offer.id,
    appointment_request_id: appointment.id,
    slot_start_at: offer.slot_start_at,
    status: 'ACCEPTED',
    request_status: 'CONFIRMED',
    notification_status: 'SENT_QUEUED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE sacramental_appointment_offers
       SET status='ACCEPTED',notification_status='SENT_QUEUED',content_hash=? WHERE id=? AND status='OFFERED'`
    ).bind(contentHash, offer.id),
    database.prepare(
      `UPDATE sacramental_appointment_requests SET status='CONFIRMED' WHERE id=?`
    ).bind(appointment.id),
    database.prepare(
      `INSERT INTO sacramental_scheduling_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ACCEPT_OFFER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
