import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const CADENCES = new Set(['DAILY', 'WEEKLY', 'CUSTOM_OFF']);
const CHANNELS = new Set(['NONE', 'EMAIL', 'PUSH']);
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
  if (Array.from(text).length < min || Array.from(text).length > max || UNSAFE.test(text)) invalid(`${label} is invalid`);
  return text;
}

export async function upsertRosaryReminderPreferences(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Rosary reminders are temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  if (typeof input?.accountId !== 'string' || !ID_PATTERN.test(input.accountId)) invalid('Account is invalid');
  if (!CADENCES.has(input.cadence || 'CUSTOM_OFF')) invalid('Cadence is invalid');
  if (!CHANNELS.has(input.channel || 'NONE')) invalid('Channel is invalid');
  if (!Number.isSafeInteger(input.localHour) || input.localHour < 0 || input.localHour > 23) invalid('Local hour is invalid');
  const timezone = textField(input.timezone || 'America/New_York', 'Timezone', {min: 1, max: 64});
  const enabled = input.enabled === true;
  if (enabled && (input.channel || 'NONE') === 'NONE') invalid('Enabled reminders require a channel');
  if (enabled && (input.cadence || 'CUSTOM_OFF') === 'CUSTOM_OFF') invalid('Enabled reminders require a cadence');
  let quietStart = null;
  let quietEnd = null;
  if (input.quietHoursStart != null || input.quietHoursEnd != null) {
    if (!Number.isSafeInteger(input.quietHoursStart) || input.quietHoursStart < 0 || input.quietHoursStart > 23) {
      invalid('Quiet hours start is invalid');
    }
    if (!Number.isSafeInteger(input.quietHoursEnd) || input.quietHoursEnd < 0 || input.quietHoursEnd > 23) {
      invalid('Quiet hours end is invalid');
    }
    quietStart = input.quietHoursStart;
    quietEnd = input.quietHoursEnd;
  }
  const account = await database.prepare(
    'SELECT id,account_subject,status FROM rosary_accounts WHERE id=?'
  ).bind(input.accountId).first();
  if (!account) throw new HttpError(404, 'Rosary account not found');
  if (account.status !== 'ACTIVE') throw new HttpError(409, 'Rosary account is not active');
  if (actor.subject !== actor.ownerSubject && actor.subject !== account.account_subject) {
    throw new HttpError(403, 'Rosary reminder self authorization required');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-reminder-preferences.v1',
    account_id: input.accountId,
    enabled,
    cadence: input.cadence || 'CUSTOM_OFF',
    local_hour: input.localHour,
    timezone,
    channel: input.channel || 'NONE',
    quiet_hours_start: quietStart,
    quiet_hours_end: quietEnd,
    delivery_guaranteed: false
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.rosary-reminder-upsert.v1',
    request_id: input.requestId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM rosary_reminder_commands WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Reminder preference retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const existing = await database.prepare(
    'SELECT id,content_version FROM rosary_reminder_preferences WHERE account_id=?'
  ).bind(input.accountId).first();
  const id = existing?.id || `rosary-rem-${(await sha256Hex(input.requestId)).slice(0, 32)}`;
  const commandId = `rosary-rcmd-${(await sha256Hex(`${input.requestId}\nupsert`)).slice(0, 32)}`;
  const result = {
    preference_id: id,
    account_id: input.accountId,
    enabled,
    cadence: input.cadence || 'CUSTOM_OFF',
    local_hour: input.localHour,
    timezone,
    channel: input.channel || 'NONE',
    quiet_hours_start: quietStart,
    quiet_hours_end: quietEnd,
    delivery_guaranteed: false,
    content_version: existing ? Number(existing.content_version) + 1 : 1,
    content_hash: contentHash
  };
  const statements = [];
  if (existing) {
    statements.push(database.prepare(
      `UPDATE rosary_reminder_preferences
       SET enabled=?,cadence=?,local_hour=?,timezone=?,channel=?,quiet_hours_start=?,quiet_hours_end=?,
           content_version=content_version+1,content_hash=?,updated_at=unixepoch()
       WHERE id=?`
    ).bind(
      enabled ? 1 : 0, input.cadence || 'CUSTOM_OFF', input.localHour, timezone, input.channel || 'NONE',
      quietStart, quietEnd, contentHash, id
    ));
  } else {
    statements.push(database.prepare(
      `INSERT INTO rosary_reminder_preferences(
        id,account_id,enabled,cadence,local_hour,timezone,channel,quiet_hours_start,quiet_hours_end,content_version,content_hash
      ) VALUES(?,?,?,?,?,?,?,?,?,1,?)`
    ).bind(
      id, input.accountId, enabled ? 1 : 0, input.cadence || 'CUSTOM_OFF', input.localHour, timezone,
      input.channel || 'NONE', quietStart, quietEnd, contentHash
    ));
  }
  statements.push(database.prepare(
    `INSERT INTO rosary_reminder_commands(id,preference_id,request_id,request_hash,action,result_json)
     VALUES(?,?,?,?, 'UPSERT',?)`
  ).bind(commandId, id, input.requestId, requestHash, JSON.stringify(result)));
  await database.batch(statements);
  return {...result, idempotent: false};
}

export async function getRosaryReminderPreferences(database, accountId) {
  if (typeof accountId !== 'string' || !ID_PATTERN.test(accountId)) invalid('Account is invalid');
  const row = await database.prepare(
    `SELECT id,account_id,enabled,cadence,local_hour,timezone,channel,quiet_hours_start,quiet_hours_end,content_version,updated_at
     FROM rosary_reminder_preferences WHERE account_id=?`
  ).bind(accountId).first();
  if (!row) {
    return {
      account_id: accountId,
      enabled: false,
      cadence: 'CUSTOM_OFF',
      local_hour: 8,
      timezone: 'America/New_York',
      channel: 'NONE',
      quiet_hours_start: null,
      quiet_hours_end: null,
      delivery_guaranteed: false,
      content_version: 0
    };
  }
  return {
    preference_id: row.id,
    account_id: row.account_id,
    enabled: Number(row.enabled) === 1,
    cadence: row.cadence,
    local_hour: Number(row.local_hour),
    timezone: row.timezone,
    channel: row.channel,
    quiet_hours_start: row.quiet_hours_start == null ? null : Number(row.quiet_hours_start),
    quiet_hours_end: row.quiet_hours_end == null ? null : Number(row.quiet_hours_end),
    delivery_guaranteed: false,
    content_version: Number(row.content_version),
    updated_at: Number(row.updated_at)
  };
}
