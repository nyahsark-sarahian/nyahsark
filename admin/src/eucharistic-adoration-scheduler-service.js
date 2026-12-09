import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,20}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) {
    invalid('Account subject is invalid');
  }
  return value;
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
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Adoration coordination requires owner authorization');
  }
  return subject(actor.subject);
}

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM adoration_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Adoration retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

export async function openAdorationSchedule(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Adoration schedules are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.publicSlug !== 'string' || !SLUG_PATTERN.test(input.publicSlug)) invalid('Public slug is invalid');
  if (input?.capacity != null && Number(input.capacity) !== 1) invalid('Adoration hours have capacity one to prevent overbooking');
  const title = textField(input.title, 'Title', {min: 1, max: 160});
  const hourLabel = textField(input.hourLabel, 'Hour label', {min: 1, max: 120});
  const timezoneLabel = textField(input.timezoneLabel, 'Timezone label', {min: 1, max: 80});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-schedule.v1',
    public_slug: input.publicSlug,
    title,
    hour_label: hourLabel,
    timezone_label: timezoneLabel,
    capacity: 1,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-schedule-open.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const scheduleId = `ado-sch-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ado-cmd-${(await sha256Hex(`${input.requestId}\nschedule`)).slice(0, 32)}`;
  const result = {
    schedule_id: scheduleId,
    public_slug: input.publicSlug,
    title,
    hour_label: hourLabel,
    timezone_label: timezoneLabel,
    capacity: 1,
    status: 'OPEN',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO adoration_schedules(
        id,public_slug,title,hour_label,timezone_label,capacity,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,1,'OPEN','CATHOLIC',?)`
    ).bind(scheduleId, input.publicSlug, title, hourLabel, timezoneLabel, contentHash),
    database.prepare(
      `INSERT INTO adoration_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'OPEN_SCHEDULE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function reserveAdorationHour(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Adoration reservations are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.scheduleId !== 'string' || !ID_PATTERN.test(input.scheduleId)) invalid('Schedule is invalid');
  const schedule = await database.prepare(
    `SELECT id,status,capacity FROM adoration_schedules WHERE id=?`
  ).bind(input.scheduleId).first();
  if (!schedule || schedule.status !== 'OPEN') throw new HttpError(404, 'Open adoration schedule not found');
  const existing = await database.prepare(
    `SELECT id,status FROM adoration_commitments WHERE schedule_id=?`
  ).bind(schedule.id).first();
  if (existing && existing.status === 'RESERVED') invalid('Adoration hour is already reserved');
  const holderSubject = subject(actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-commitment.v1',
    schedule_id: schedule.id,
    holder_subject: holderSubject,
    status: 'RESERVED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-hour-reserve.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: holderSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const commitmentId = `ado-cmt-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ado-cmd-${(await sha256Hex(`${input.requestId}\nreserve`)).slice(0, 32)}`;
  const result = {
    commitment_id: commitmentId,
    schedule_id: schedule.id,
    holder_subject: holderSubject,
    status: 'RESERVED',
    confirmation: true,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  try {
    await database.batch([
      database.prepare(
        `INSERT INTO adoration_commitments(
          id,schedule_id,holder_subject,status,faith_scope,content_hash
        ) VALUES(?,?,?,'RESERVED','CATHOLIC',?)`
      ).bind(commitmentId, schedule.id, holderSubject, contentHash),
      database.prepare(
        `INSERT INTO adoration_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'RESERVE_HOUR',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error?.message || error).includes('UNIQUE')) {
      invalid('Adoration hour is already reserved');
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function setAdorationReminderPreference(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Adoration reminder preferences are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (input?.consentGiven !== true) invalid('Reminder preferences require consent');
  const ownerSubject = subject(actor.subject);
  const channelLabel = textField(input.channelLabel, 'Channel label', {min: 1, max: 80});
  const timingLabel = textField(input.timingLabel, 'Timing label', {min: 1, max: 80});
  const timezoneLabel = textField(input.timezoneLabel, 'Timezone label', {min: 1, max: 80});
  const optedOut = input.optedOut === true;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-reminder-preference.v1',
    owner_subject: ownerSubject,
    channel_label: channelLabel,
    timing_label: timingLabel,
    timezone_label: timezoneLabel,
    consent_given: 1,
    opted_out: optedOut ? 1 : 0,
    status: optedOut ? 'OPTED_OUT' : 'ACTIVE',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-reminder-preference-set.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: ownerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const preferenceId = `ado-prf-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ado-cmd-${(await sha256Hex(`${input.requestId}\npreference`)).slice(0, 32)}`;
  const result = {
    preference_id: preferenceId,
    owner_subject: ownerSubject,
    channel_label: channelLabel,
    timing_label: timingLabel,
    timezone_label: timezoneLabel,
    consent_given: true,
    opted_out: optedOut,
    status: optedOut ? 'OPTED_OUT' : 'ACTIVE',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  const existing = await database.prepare(
    `SELECT id FROM adoration_reminder_preferences WHERE owner_subject=?`
  ).bind(ownerSubject).first();
  if (existing) {
    await database.batch([
      database.prepare(
        `UPDATE adoration_reminder_preferences
         SET channel_label=?, timing_label=?, timezone_label=?, consent_given=1, opted_out=?, status=?, content_hash=?
         WHERE owner_subject=?`
      ).bind(channelLabel, timingLabel, timezoneLabel, optedOut ? 1 : 0, optedOut ? 'OPTED_OUT' : 'ACTIVE', contentHash, ownerSubject),
      database.prepare(
        `INSERT INTO adoration_commands(id,request_id,request_hash,action,result_json)
         VALUES(?,?,?,'SET_REMINDER_PREFERENCE',?)`
      ).bind(commandId, input.requestId, requestHash, JSON.stringify({...result, preference_id: existing.id}))
    ]);
    return {...result, preference_id: existing.id, idempotent: false};
  }
  await database.batch([
    database.prepare(
      `INSERT INTO adoration_reminder_preferences(
        id,owner_subject,channel_label,timing_label,timezone_label,consent_given,opted_out,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,?,1,?,?,'CATHOLIC',?)`
    ).bind(preferenceId, ownerSubject, channelLabel, timingLabel, timezoneLabel, optedOut ? 1 : 0, optedOut ? 'OPTED_OUT' : 'ACTIVE', contentHash),
    database.prepare(
      `INSERT INTO adoration_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'SET_REMINDER_PREFERENCE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function queueAdorationReminder(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Adoration reminders are temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.commitmentId !== 'string' || !ID_PATTERN.test(input.commitmentId)) invalid('Commitment is invalid');
  if (typeof input?.preferenceId !== 'string' || !ID_PATTERN.test(input.preferenceId)) invalid('Preference is invalid');
  const commitment = await database.prepare(
    `SELECT id,status FROM adoration_commitments WHERE id=?`
  ).bind(input.commitmentId).first();
  if (!commitment || commitment.status !== 'RESERVED') throw new HttpError(404, 'Reserved commitment not found');
  const preference = await database.prepare(
    `SELECT id,status,opted_out FROM adoration_reminder_preferences WHERE id=?`
  ).bind(input.preferenceId).first();
  if (!preference) throw new HttpError(404, 'Reminder preference not found');
  if (preference.opted_out === 1 || preference.status === 'OPTED_OUT') invalid('Reminder preference is opted out');
  const genericMessage = textField(input.genericMessage || 'Upcoming adoration hour reminder', 'Generic message', {min: 1, max: 400});
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-reminder.v1',
    commitment_id: commitment.id,
    preference_id: preference.id,
    generic_message: genericMessage,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-reminder-queue.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const reminderId = `ado-rmd-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ado-cmd-${(await sha256Hex(`${input.requestId}\nreminder`)).slice(0, 32)}`;
  const result = {
    reminder_id: reminderId,
    commitment_id: commitment.id,
    preference_id: preference.id,
    status: 'QUEUED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO adoration_reminders(
        id,commitment_id,preference_id,generic_message,status,faith_scope,content_hash
      ) VALUES(?,?,?,?,'QUEUED','CATHOLIC',?)`
    ).bind(reminderId, commitment.id, preference.id, genericMessage, contentHash),
    database.prepare(
      `INSERT INTO adoration_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'QUEUE_REMINDER',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function requestAdorationSubstitute(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Adoration substitute requests are temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.commitmentId !== 'string' || !ID_PATTERN.test(input.commitmentId)) invalid('Commitment is invalid');
  if (input?.publicIdentityExposed === true) invalid('Substitute requests must not expose public identity');
  const commitment = await database.prepare(
    `SELECT id,holder_subject,status FROM adoration_commitments WHERE id=?`
  ).bind(input.commitmentId).first();
  if (!commitment || commitment.status !== 'RESERVED') throw new HttpError(404, 'Reserved commitment not found');
  if (commitment.holder_subject !== actor.subject && actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Only the commitment holder or coordinator may request a substitute');
  }
  const requesterSubject = subject(actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-substitute-request.v1',
    commitment_id: commitment.id,
    requester_subject: requesterSubject,
    public_identity_exposed: 0,
    status: 'OPEN',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-substitute-request.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: requesterSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const substituteRequestId = `ado-sub-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ado-cmd-${(await sha256Hex(`${input.requestId}\nsubstitute-request`)).slice(0, 32)}`;
  const result = {
    substitute_request_id: substituteRequestId,
    commitment_id: commitment.id,
    status: 'OPEN',
    public_identity_exposed: false,
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO adoration_substitute_requests(
        id,commitment_id,requester_subject,status,public_identity_exposed,faith_scope,content_hash
      ) VALUES(?,?,?,'OPEN',0,'CATHOLIC',?)`
    ).bind(substituteRequestId, commitment.id, requesterSubject, contentHash),
    database.prepare(
      `INSERT INTO adoration_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'REQUEST_SUBSTITUTE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function acceptAdorationSubstitute(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Adoration substitute acceptance is temporarily unavailable');
  }
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.substituteRequestId !== 'string' || !ID_PATTERN.test(input.substituteRequestId)) invalid('Substitute request is invalid');
  const request = await database.prepare(
    `SELECT id,commitment_id,status FROM adoration_substitute_requests WHERE id=?`
  ).bind(input.substituteRequestId).first();
  if (!request || request.status !== 'OPEN') throw new HttpError(404, 'Open substitute request not found');
  const accepted = await database.prepare(
    `SELECT id FROM adoration_substitute_offers WHERE request_id=? AND status='ACCEPTED'`
  ).bind(request.id).first();
  if (accepted) invalid('Substitute request already has an accepted offer');
  const volunteerSubject = subject(actor.subject);
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-substitute-offer.v1',
    request_id: request.id,
    volunteer_subject: volunteerSubject,
    status: 'ACCEPTED',
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.adoration-substitute-accept.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: volunteerSubject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const offerId = `ado-off-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `ado-cmd-${(await sha256Hex(`${input.requestId}\nsubstitute-accept`)).slice(0, 32)}`;
  const result = {
    offer_id: offerId,
    substitute_request_id: request.id,
    commitment_id: request.commitment_id,
    volunteer_subject: volunteerSubject,
    status: 'ACCEPTED',
    faith_scope: 'CATHOLIC',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO adoration_substitute_offers(
        id,request_id,volunteer_subject,status,faith_scope,content_hash
      ) VALUES(?,?,?,'ACCEPTED','CATHOLIC',?)`
    ).bind(offerId, request.id, volunteerSubject, contentHash),
    database.prepare(
      `UPDATE adoration_substitute_requests SET status='FILLED' WHERE id=? AND status='OPEN'`
    ).bind(request.id),
    database.prepare(
      `UPDATE adoration_commitments SET status='COVERED', holder_subject=? WHERE id=?`
    ).bind(volunteerSubject, request.commitment_id),
    database.prepare(
      `INSERT INTO adoration_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ACCEPT_SUBSTITUTE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}
