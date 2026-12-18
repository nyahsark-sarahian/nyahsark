import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;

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

async function priorCommand(database, requestId, requestHash) {
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_reminder_delivery_commands WHERE request_id=?'
  ).bind(requestId).first();
  if (!prior) return null;
  if (prior.request_hash !== requestHash) {
    throw new HttpError(409, 'Reminder delivery retry conflicts with the original request');
  }
  return {...JSON.parse(prior.result_json), idempotent: true};
}

function inQuietHours(localHour, quietStart, quietEnd) {
  if (quietStart == null || quietEnd == null) return false;
  if (quietStart === quietEnd) return true;
  if (quietStart < quietEnd) return localHour >= quietStart && localHour < quietEnd;
  return localHour >= quietStart || localHour < quietEnd;
}

export async function enqueueRosaryReminderDelivery(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary reminder delivery is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.preferenceId !== 'string' || !ID_PATTERN.test(input.preferenceId)) {
    invalid('Preference is invalid');
  }
  if (!Number.isSafeInteger(input?.scheduledFor) || input.scheduledFor < 0) invalid('Schedule is invalid');
  if (!Number.isSafeInteger(input?.localHour) || input.localHour < 0 || input.localHour > 23) {
    invalid('Local hour is invalid');
  }
  const pref = await database.prepare(
    `SELECT id,account_id,enabled,channel,quiet_hours_start,quiet_hours_end
     FROM rosary_reminder_preferences WHERE id=?`
  ).bind(input.preferenceId).first();
  if (!pref) throw new HttpError(404, 'Reminder preference not found');
  if (Number(pref.enabled) !== 1 || pref.channel === 'NONE') {
    throw new HttpError(409, 'Reminder preference is not enabled for delivery');
  }
  const quiet = inQuietHours(
    input.localHour,
    pref.quiet_hours_start == null ? null : Number(pref.quiet_hours_start),
    pref.quiet_hours_end == null ? null : Number(pref.quiet_hours_end)
  );
  const status = quiet ? 'SUPPRESSED_QUIET_HOURS' : 'QUEUED';
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-reminder-delivery-job.v1',
    preference_id: pref.id,
    account_id: pref.account_id,
    channel: pref.channel,
    scheduled_for: input.scheduledFor,
    status,
    live_push_sent: false,
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-reminder-delivery-enqueue.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  const id = `rosary-rdj-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-rdcmd-${(await sha256Hex(`${input.requestId}\nenqueue`)).slice(0, 32)}`;
  const result = {
    job_id: id,
    preference_id: pref.id,
    account_id: pref.account_id,
    channel: pref.channel,
    scheduled_for: input.scheduledFor,
    status,
    live_push_sent: false,
    live_email_sent: false,
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `INSERT INTO rosary_reminder_delivery_jobs(
        id,preference_id,account_id,channel,scheduled_for,status,live_push_sent,live_email_sent,content_hash
      ) VALUES(?,?,?,?,?,?,0,0,?)`
    ).bind(id, pref.id, pref.account_id, pref.channel, input.scheduledFor, status, contentHash),
    database.prepare(
      `INSERT INTO rosary_reminder_delivery_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'ENQUEUE',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function runRosaryReminderDelivery(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Rosary reminder delivery is temporarily unavailable');
  }
  requireOwner(actor);
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.jobId !== 'string' || !ID_PATTERN.test(input.jobId)) invalid('Job is invalid');
  const job = await database.prepare(
    'SELECT id,status,channel FROM rosary_reminder_delivery_jobs WHERE id=?'
  ).bind(input.jobId).first();
  if (!job) throw new HttpError(404, 'Delivery job not found');
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-reminder-delivery-run.v1',
    job_id: job.id,
    status: 'BLOCKED_LIVE',
    live_push_sent: false,
    live_email_sent: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-reminder-delivery-run-cmd.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const replay = await priorCommand(database, input.requestId, requestHash);
  if (replay) return replay;
  if (job.status === 'SUPPRESSED_QUIET_HOURS') {
    throw new HttpError(409, 'Delivery job is suppressed for quiet hours');
  }
  if (job.status !== 'QUEUED' && job.status !== 'BLOCKED_LIVE') {
    throw new HttpError(409, 'Delivery job is not runnable');
  }
  const commandId = `rosary-rdcmd-${(await sha256Hex(`${input.requestId}\nrun`)).slice(0, 32)}`;
  const result = {
    job_id: job.id,
    channel: job.channel,
    status: 'BLOCKED_LIVE',
    live_push_sent: false,
    live_email_sent: false,
    notice: 'Reminder delivery recorded locally. Live push and email stay blocked.',
    content_hash: contentHash
  };
  await database.batch([
    database.prepare(
      `UPDATE rosary_reminder_delivery_jobs
       SET status='BLOCKED_LIVE',content_hash=?
       WHERE id=? AND status IN ('QUEUED','BLOCKED_LIVE')`
    ).bind(contentHash, job.id),
    database.prepare(
      `INSERT INTO rosary_reminder_delivery_commands(id,request_id,request_hash,action,result_json)
       VALUES(?,?,?,'RUN_DELIVERY',?)`
    ).bind(commandId, input.requestId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function listRosaryReminderDeliveryJobs(database, actor) {
  if (!database?.prepare) throw new HttpError(503, 'Rosary reminder delivery is temporarily unavailable');
  if (!actor?.subject || actor.subject !== actor.ownerSubject) {
    throw new HttpError(403, 'Owner authorization required');
  }
  const rows = await database.prepare(
    `SELECT j.id,j.preference_id,j.account_id,j.channel,j.scheduled_for,j.status
     FROM rosary_reminder_delivery_jobs j
     JOIN rosary_accounts a ON a.id=j.account_id
     WHERE a.account_subject=?
     ORDER BY j.created_at DESC,j.id ASC
     LIMIT 50`
  ).bind(actor.subject).all();
  return {
    live_email_sent: false,
    live_push_sent: false,
    items: (rows?.results ?? rows ?? []).map((row) => ({
      job_id: row.id,
      preference_id: row.preference_id,
      account_id: row.account_id,
      channel: row.channel,
      scheduled_for: Number(row.scheduled_for),
      status: row.status,
      live_email_sent: false,
      live_push_sent: false
    }))
  };
}
