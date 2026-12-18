import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const FORBIDDEN = /\b(confession|spiritual direction|internal forum)\b/i;
const CONFIDENTIALITY = new Set(['GENERAL', 'RESTRICTED', 'CLERGY_ONLY']);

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
  if (FORBIDDEN.test(text)) invalid('Confession and spiritual-direction content is not collected by the clergy administrative assistant');
  return text;
}

function epoch(value, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) invalid(`${label} is invalid`);
  return number;
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM clergy_admin_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Clergy administrative assistant retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function registerClergyOffice(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Clergy offices are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Clergy office registration requires owner authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  const name = textField(input.name, 'Name', {min: 1, max: 160});
  const principal = subject(input.principalSubject || actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-office.v1',
    public_slug: input.publicSlug,
    name,
    principal_subject: principal,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-office-register.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const officeId = `caa-off-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `caa-cmd-${(await sha256Hex(`${input.requestId}\noffice`)).slice(0, 32)}`;
  const result = {
    office_id: officeId,
    public_slug: input.publicSlug,
    name,
    principal_subject: principal,
    status: 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO clergy_offices(
        id,public_slug,name,principal_subject,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'ACTIVE','CATHOLIC',?)`
    ).bind(officeId, input.publicSlug, name, principal, contentHash),
    database.prepare(
      `INSERT INTO clergy_admin_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REGISTER_OFFICE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function requestClergyAppointment(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Clergy appointments are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.officeId !== 'string' || !ID_PATTERN.test(input.officeId)) invalid('Office is invalid');
  const office = await database.prepare(
    `SELECT id,status FROM clergy_offices WHERE id=?`
  ).bind(input.officeId).first();
  if (!office || office.status !== 'ACTIVE') throw new HttpError(404, 'Clergy office not found');
  const requester = subject(input.requesterSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== requester) {
    throw new HttpError(403, 'Appointment request authorization required');
  }
  const requestType = textField(input.requestType, 'Request type', {min: 1, max: 80});
  const preferredWindowSummary = textField(input.preferredWindowSummary, 'Preferred window summary', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-appointment-request.v1',
    office_id: office.id,
    requester_subject: requester,
    request_type: requestType,
    preferred_window_summary: preferredWindowSummary,
    status: 'REQUESTED',
    version: 1,
    eligibility_implied: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-appointment-request-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const appointmentId = `caa-apr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `caa-cmd-${(await sha256Hex(`${input.requestId}\nappointment`)).slice(0, 32)}`;
  const result = {
    appointment_request_id: appointmentId,
    office_id: office.id,
    requester_subject: requester,
    request_type: requestType,
    preferred_window_summary: preferredWindowSummary,
    status: 'REQUESTED',
    version: 1,
    eligibility_implied: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO clergy_appointment_requests(
        id,office_id,requester_subject,request_type,preferred_window_summary,status,version,eligibility_implied,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'REQUESTED',1,0,'CATHOLIC',?)`
    ).bind(appointmentId, office.id, requester, requestType, preferredWindowSummary, contentHash),
    database.prepare(
      `INSERT INTO clergy_admin_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REQUEST_APPOINTMENT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function offerClergyAppointmentTime(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Clergy calendar offers are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Calendar offer authoring requires office authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.appointmentRequestId !== 'string' || !ID_PATTERN.test(input.appointmentRequestId)) invalid('Appointment request is invalid');
  const appointment = await database.prepare(
    `SELECT id,office_id,status FROM clergy_appointment_requests WHERE id=?`
  ).bind(input.appointmentRequestId).first();
  if (!appointment || !['REQUESTED', 'SCREENING', 'TIME_OFFERED', 'RESCHEDULED'].includes(appointment.status)) {
    throw new HttpError(404, 'Appointment request not found');
  }
  const startsAt = epoch(input.startsAt, 'Start time');
  const endsAt = epoch(input.endsAt, 'End time');
  const expiresAt = epoch(input.expiresAt, 'Expiry time');
  if (endsAt <= startsAt) invalid('End time must be after start time');
  if (expiresAt < endsAt) invalid('Offer expiry must be at or after the end time');
  const conflict = await database.prepare(
    `SELECT o.id
     FROM clergy_calendar_offers o
     JOIN clergy_appointment_requests r ON r.id=o.request_id
     WHERE r.office_id=?
       AND o.status IN ('OFFERED','ACCEPTED')
       AND o.starts_at < ?
       AND o.ends_at > ?
     LIMIT 1`
  ).bind(appointment.office_id, endsAt, startsAt).first();
  if (conflict) throw new HttpError(409, 'Calendar offer conflicts with an existing office booking');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-calendar-offer.v1',
    request_id: appointment.id,
    starts_at: startsAt,
    ends_at: endsAt,
    expires_at: expiresAt,
    status: 'OFFERED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-calendar-offer-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const offerId = `caa-offr-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `caa-cmd-${(await sha256Hex(`${input.requestId}\noffer`)).slice(0, 32)}`;
  const result = {
    offer_id: offerId,
    appointment_request_id: appointment.id,
    starts_at: startsAt,
    ends_at: endsAt,
    expires_at: expiresAt,
    status: 'OFFERED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO clergy_calendar_offers(
        id,request_id,starts_at,ends_at,expires_at,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OFFERED','CATHOLIC',?)`
    ).bind(offerId, appointment.id, startsAt, endsAt, expiresAt, contentHash),
    database.prepare(
      `UPDATE clergy_appointment_requests SET status='TIME_OFFERED',version=version+1 WHERE id=?`
    ).bind(appointment.id),
    database.prepare(
      `INSERT INTO clergy_admin_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OFFER_TIME',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listClergyCalendarOffers(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Clergy calendar offers are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT o.id,o.request_id,o.starts_at,o.ends_at,o.status
     FROM clergy_calendar_offers o
     JOIN clergy_appointment_requests r ON r.id=o.request_id
     WHERE r.requester_subject=?
     ORDER BY o.created_at DESC,o.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      offer_id: row.id,
      request_id: row.request_id,
      starts_at: row.starts_at,
      ends_at: row.ends_at,
      status: row.status
    }))
  };
}

export async function acceptClergyAppointmentOffer(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Clergy appointment acceptance is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.offerId !== 'string' || !ID_PATTERN.test(input.offerId)) invalid('Offer is invalid');
  const offer = await database.prepare(
    `SELECT o.id,o.request_id,o.starts_at,o.ends_at,o.expires_at,o.status,r.requester_subject,r.office_id
     FROM clergy_calendar_offers o
     JOIN clergy_appointment_requests r ON r.id=o.request_id
     WHERE o.id=?`
  ).bind(input.offerId).first();
  if (!offer || offer.status !== 'OFFERED') throw new HttpError(404, 'Calendar offer not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== offer.requester_subject) {
    throw new HttpError(403, 'Appointment acceptance authorization required');
  }
  const now = Math.floor(Date.now() / 1000);
  if (offer.expires_at < now) invalid('Only an unexpired office offer can confirm an appointment');
  const conflict = await database.prepare(
    `SELECT o.id
     FROM clergy_calendar_offers o
     JOIN clergy_appointment_requests r ON r.id=o.request_id
     WHERE r.office_id=?
       AND o.status='ACCEPTED'
       AND o.id<>?
       AND o.starts_at < ?
       AND o.ends_at > ?
     LIMIT 1`
  ).bind(offer.office_id, offer.id, offer.ends_at, offer.starts_at).first();
  if (conflict) throw new HttpError(409, 'Appointment would double-book the office calendar');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-appointment-accept.v1',
    offer_id: offer.id,
    request_id: offer.request_id,
    status: 'ACCEPTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-appointment-accept-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commandId = `caa-cmd-${(await sha256Hex(`${input.requestId}\naccept`)).slice(0, 32)}`;
  const result = {
    offer_id: offer.id,
    appointment_request_id: offer.request_id,
    status: 'CONFIRMED',
    offer_status: 'ACCEPTED',
    eligibility_implied: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE clergy_calendar_offers SET status='ACCEPTED' WHERE id=?`
    ).bind(offer.id),
    database.prepare(
      `UPDATE clergy_appointment_requests SET status='CONFIRMED',version=version+1 WHERE id=?`
    ).bind(offer.request_id),
    database.prepare(
      `INSERT INTO clergy_admin_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ACCEPT_OFFER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createClergyCorrespondence(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Clergy correspondence is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Correspondence authoring requires office authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.officeId !== 'string' || !ID_PATTERN.test(input.officeId)) invalid('Office is invalid');
  if (!CONFIDENTIALITY.has(input.confidentiality)) invalid('Confidentiality is invalid');
  const office = await database.prepare(
    `SELECT id,status FROM clergy_offices WHERE id=?`
  ).bind(input.officeId).first();
  if (!office || office.status !== 'ACTIVE') throw new HttpError(404, 'Clergy office not found');
  const subjectSummary = textField(input.subjectSummary, 'Subject summary', {min: 1, max: 160});
  const assignee = input.assigneeSubject ? subject(input.assigneeSubject) : null;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-correspondence.v1',
    office_id: office.id,
    subject_summary: subjectSummary,
    confidentiality: input.confidentiality,
    assignee_subject: assignee,
    status: assignee ? 'ASSIGNED' : 'CLASSIFIED',
    version: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-correspondence-create.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const itemId = `caa-cor-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `caa-cmd-${(await sha256Hex(`${input.requestId}\ncorrespondence`)).slice(0, 32)}`;
  const result = {
    correspondence_id: itemId,
    office_id: office.id,
    subject_summary: subjectSummary,
    confidentiality: input.confidentiality,
    assignee_subject: assignee,
    status: assignee ? 'ASSIGNED' : 'CLASSIFIED',
    version: 1,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO clergy_correspondence_items(
        id,office_id,subject_summary,confidentiality,assignee_subject,status,version,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,?,1,'CATHOLIC',?)`
    ).bind(
      itemId, office.id, subjectSummary, input.confidentiality, assignee,
      assignee ? 'ASSIGNED' : 'CLASSIFIED', contentHash
    ),
    database.prepare(
      `INSERT INTO clergy_admin_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_CORRESPONDENCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listClergyCorrespondence(database, input = {}) {
  if (!database?.prepare) throw new HttpError(503, 'Clergy correspondence is temporarily unavailable');
  if (typeof input?.officeId !== 'string' || !ID_PATTERN.test(input.officeId)) invalid('Office is invalid');
  const grant = input.confidentialityGrant || 'GENERAL';
  if (!CONFIDENTIALITY.has(grant)) invalid('Confidentiality grant is invalid');
  const allowed = grant === 'CLERGY_ONLY'
    ? ['GENERAL', 'RESTRICTED', 'CLERGY_ONLY']
    : grant === 'RESTRICTED'
      ? ['GENERAL', 'RESTRICTED']
      : ['GENERAL'];
  const placeholders = allowed.map(() => '?').join(',');
  const rows = await database.prepare(
    `SELECT id,subject_summary,confidentiality,assignee_subject,status
     FROM clergy_correspondence_items
     WHERE office_id=? AND confidentiality IN (${placeholders})
     ORDER BY created_at DESC
     LIMIT 50`
  ).bind(input.officeId, ...allowed).all();
  return {
    office_id: input.officeId,
    items: (rows.results || []).map((row) => ({
      correspondence_id: row.id,
      subject_summary: row.subject_summary,
      confidentiality: row.confidentiality,
      assignee_subject: row.assignee_subject,
      status: row.status
    }))
  };
}

export async function createClergyCorrespondenceDraft(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Clergy drafts are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Draft authoring requires office authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.correspondenceId !== 'string' || !ID_PATTERN.test(input.correspondenceId)) invalid('Correspondence is invalid');
  if (input.autonomousSend === true) invalid('Drafts cannot send autonomously; human approval is required');
  const item = await database.prepare(
    `SELECT id,status FROM clergy_correspondence_items WHERE id=?`
  ).bind(input.correspondenceId).first();
  if (!item) throw new HttpError(404, 'Correspondence item not found');
  const author = subject(input.authorSubject || actor.subject);
  const templateVersion = textField(input.templateVersion, 'Template version', {min: 1, max: 40});
  const draftSummary = textField(input.draftSummary, 'Draft summary', {min: 1, max: 800});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-correspondence-draft.v1',
    item_id: item.id,
    author_subject: author,
    template_version: templateVersion,
    draft_summary: draftSummary,
    approval_state: 'REVIEW_REQUIRED',
    autonomous_send: 0,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-correspondence-draft-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const draftId = `caa-dft-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `caa-cmd-${(await sha256Hex(`${input.requestId}\ndraft`)).slice(0, 32)}`;
  const result = {
    draft_id: draftId,
    correspondence_id: item.id,
    author_subject: author,
    template_version: templateVersion,
    draft_summary: draftSummary,
    approval_state: 'REVIEW_REQUIRED',
    autonomous_send: false,
    delivery_status: null,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO clergy_correspondence_drafts(
        id,item_id,author_subject,template_version,draft_summary,approval_state,autonomous_send,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'REVIEW_REQUIRED',0,'CATHOLIC',?)`
    ).bind(draftId, item.id, author, templateVersion, draftSummary, contentHash),
    database.prepare(
      `UPDATE clergy_correspondence_items SET status='REVIEW_REQUIRED',version=version+1 WHERE id=?`
    ).bind(item.id),
    database.prepare(
      `INSERT INTO clergy_admin_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_DRAFT',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function createClergyOfficeTask(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Clergy office tasks are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) throw new HttpError(403, 'Office task authoring requires office authorization');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.officeId !== 'string' || !ID_PATTERN.test(input.officeId)) invalid('Office is invalid');
  const office = await database.prepare(
    `SELECT id,status FROM clergy_offices WHERE id=?`
  ).bind(input.officeId).first();
  if (!office || office.status !== 'ACTIVE') throw new HttpError(404, 'Clergy office not found');
  const owner = subject(input.ownerSubject || actor.subject);
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const recurrenceRule = textField(input.recurrenceRule, 'Recurrence rule', {min: 1, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-office-task.v1',
    office_id: office.id,
    owner_subject: owner,
    title,
    recurrence_rule: recurrenceRule,
    status: 'OPEN',
    version: 1,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.clergy-office-task-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const taskId = `caa-tsk-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `caa-cmd-${(await sha256Hex(`${input.requestId}\ntask`)).slice(0, 32)}`;
  const result = {
    task_id: taskId,
    office_id: office.id,
    owner_subject: owner,
    title,
    recurrence_rule: recurrenceRule,
    status: 'OPEN',
    version: 1,
    cancelable: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO clergy_office_tasks(
        id,office_id,owner_subject,title,recurrence_rule,status,version,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,'OPEN',1,'CATHOLIC',?)`
    ).bind(taskId, office.id, owner, title, recurrenceRule, contentHash),
    database.prepare(
      `INSERT INTO clergy_admin_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'CREATE_TASK',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listClergyCorrespondenceDrafts(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Clergy drafts are temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT id,item_id,author_subject,template_version,draft_summary,approval_state
     FROM clergy_correspondence_drafts
     WHERE author_subject=?
     ORDER BY created_at DESC,id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    items: (rows?.results ?? rows ?? []).map((row) => ({
      draft_id: row.id,
      item_id: row.item_id,
      author_subject: row.author_subject,
      template_version: row.template_version,
      draft_summary: row.draft_summary,
      status: row.approval_state
    }))
  };
}
