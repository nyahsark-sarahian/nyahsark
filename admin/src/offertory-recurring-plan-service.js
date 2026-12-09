import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const CADENCES = new Set(['DAILY', 'WEEKLY', 'MONTHLY']);
const CHANGE_ACTIONS = new Set(['PAUSE', 'RESUME', 'CANCEL', 'CHANGE_AMOUNT', 'CHANGE_SCHEDULE']);
const MIN_AMOUNT_CENTS = 25;
const MAX_AMOUNT_CENTS = 100_000_000;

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

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Donor subject is invalid');
  return value;
}

function amount(value) {
  if (!Number.isSafeInteger(value) || value < MIN_AMOUNT_CENTS || value > MAX_AMOUNT_CENTS) {
    invalid('Recurring amount is invalid');
  }
  return value;
}

function parseDate(value, label) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) invalid(`${label} is invalid`);
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    invalid(`${label} is invalid`);
  }
  return date;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function weekdayValue(value) {
  if (!Number.isInteger(value) || value < 0 || value > 6) invalid('Weekday is invalid');
  return value;
}

function monthDayValue(value) {
  if (!Number.isInteger(value) || value < 1 || value > 28) invalid('Day of month is invalid');
  return value;
}

// Smallest scheduled date on or after `from`; no clock is read, so the result is deterministic.
export function computeNextDueDate(cadence, {weekday = null, monthDay = null}, from) {
  const start = parseDate(from, 'Start date');
  if (cadence === 'DAILY') return formatDate(start);
  if (cadence === 'WEEKLY') {
    const target = weekdayValue(weekday);
    const date = new Date(start.getTime());
    while (date.getUTCDay() !== target) date.setUTCDate(date.getUTCDate() + 1);
    return formatDate(date);
  }
  const target = monthDayValue(monthDay);
  const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), target));
  if (date.getTime() < start.getTime()) date.setUTCMonth(date.getUTCMonth() + 1);
  return formatDate(date);
}

function scheduleFields(cadence, input) {
  if (cadence === 'DAILY') {
    if (input.weekday != null || input.monthDay != null) invalid('Daily plans take no weekday or day of month');
    return {weekday: null, monthDay: null};
  }
  if (cadence === 'WEEKLY') {
    if (input.monthDay != null) invalid('Weekly plans take no day of month');
    return {weekday: weekdayValue(input.weekday), monthDay: null};
  }
  if (input.weekday != null) invalid('Monthly plans take no weekday');
  return {weekday: null, monthDay: monthDayValue(input.monthDay)};
}

function publicPlan(row) {
  return {
    plan_id: row.id,
    parish_id: row.parish_id,
    fund_id: row.fund_id,
    donor_subject: row.donor_subject,
    amount_cents: Number(row.amount_cents),
    currency_code: row.currency_code,
    cadence: row.cadence,
    weekday: row.weekday == null ? null : Number(row.weekday),
    month_day: row.month_day == null ? null : Number(row.month_day),
    next_due_date: row.next_due_date,
    status: row.status,
    version: Number(row.version),
    charged: false,
    payment_attempted: false,
    payment_method_attached: false,
    scheduled_charge_enabled: false,
    faith_scope: 'CATHOLIC'
  };
}

function assertDatabase(database) {
  if (!database?.prepare || typeof database.batch !== 'function') {
    throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  }
}

export async function createOffertoryRecurringPlan(database, input, actor) {
  assertDatabase(database);
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const reqId = requestId(input?.requestId);
  if (typeof input?.fundId !== 'string' || !ID_PATTERN.test(input.fundId)) invalid('Fund is invalid');
  const amountCents = amount(input.amountCents);
  if (typeof input.cadence !== 'string' || !CADENCES.has(input.cadence)) invalid('Cadence is invalid');
  const {weekday, monthDay} = scheduleFields(input.cadence, input);
  const nextDueDate = computeNextDueDate(input.cadence, {weekday, monthDay}, input.startDate);
  const donorSubject = subject(input.donorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== donorSubject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  const fund = await database.prepare(
    `SELECT f.id,f.parish_id,f.status,p.directory_status,p.giving_eligible
     FROM offertory_funds f
     JOIN offertory_parishes p ON p.id=f.parish_id
     WHERE f.id=?`
  ).bind(input.fundId).first();
  if (!fund) throw new HttpError(404, 'Fund not found');
  if (fund.status !== 'ACTIVE') throw new HttpError(409, 'Fund is not active');
  if (fund.directory_status !== 'GIVING_ELIGIBLE' || Number(fund.giving_eligible) !== 1) {
    throw new HttpError(409, 'Parish is not giving-eligible');
  }
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-recurring-plan.v1',
    parish_id: fund.parish_id,
    fund_id: input.fundId,
    donor_subject: donorSubject,
    amount_cents: amountCents,
    currency_code: 'USD',
    cadence: input.cadence,
    weekday,
    month_day: monthDay,
    next_due_date: nextDueDate,
    payment_attempted: false,
    scheduled_charge_enabled: false,
    faith_scope: 'CATHOLIC'
  }));
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-recurring-plan-create.v1',
    request_id: reqId,
    content_hash: contentHash,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_recurring_plan_events WHERE request_id=?'
  ).bind(reqId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Recurring plan retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const id = `offertory-plan-${(await sha256Hex(reqId)).slice(0, 32)}`;
  const eventId = `offertory-pevt-${(await sha256Hex(`${reqId}\nplan`)).slice(0, 32)}`;
  const result = publicPlan({
    id,
    parish_id: fund.parish_id,
    fund_id: input.fundId,
    donor_subject: donorSubject,
    amount_cents: amountCents,
    currency_code: 'USD',
    cadence: input.cadence,
    weekday,
    month_day: monthDay,
    next_due_date: nextDueDate,
    status: 'ACTIVE',
    version: 1
  });
  result.content_hash = contentHash;
  await database.batch([
    database.prepare(
      `INSERT INTO offertory_recurring_plans(
        id,parish_id,fund_id,donor_subject,amount_cents,currency_code,cadence,weekday,month_day,
        next_due_date,status,version,content_hash
      ) VALUES(?,?,?,?,?,'USD',?,?,?,?,'ACTIVE',1,?)`
    ).bind(id, fund.parish_id, input.fundId, donorSubject, amountCents, input.cadence, weekday, monthDay, nextDueDate, contentHash),
    database.prepare(
      `INSERT INTO offertory_recurring_plan_events(id,plan_id,version,action,actor_subject,request_id,request_hash,result_json)
       VALUES(?,?,1,'CREATE',?,?,?,?)`
    ).bind(eventId, id, actor.subject, reqId, requestHash, JSON.stringify(result))
  ]);
  return {...result, idempotent: false};
}

export async function changeOffertoryRecurringPlan(database, input, actor) {
  assertDatabase(database);
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  const reqId = requestId(input?.requestId);
  if (typeof input?.planId !== 'string' || !ID_PATTERN.test(input.planId)) invalid('Plan is invalid');
  if (!Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1) invalid('Expected version is invalid');
  if (typeof input.action !== 'string' || !CHANGE_ACTIONS.has(input.action)) invalid('Action is invalid');
  const plan = await database.prepare('SELECT * FROM offertory_recurring_plans WHERE id=?').bind(input.planId).first();
  if (!plan) throw new HttpError(404, 'Recurring plan not found');
  if (actor.subject !== actor.ownerSubject && actor.subject !== plan.donor_subject) {
    throw new HttpError(403, 'Donor authorization required');
  }
  // Validate the action's own inputs before touching state, so replay hashing is stable.
  let newAmount = null;
  let schedule = null;
  let effectiveFrom = null;
  if (input.action === 'CHANGE_AMOUNT') newAmount = amount(input.amountCents);
  if (input.action === 'RESUME' || input.action === 'CHANGE_SCHEDULE') {
    parseDate(input.effectiveFrom, 'Effective date');
    effectiveFrom = input.effectiveFrom;
  }
  if (input.action === 'CHANGE_SCHEDULE') schedule = scheduleFields(plan.cadence, input);
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-recurring-plan-change.v1',
    request_id: reqId,
    plan_id: input.planId,
    expected_version: input.expectedVersion,
    action: input.action,
    amount_cents: newAmount,
    weekday: schedule?.weekday ?? null,
    month_day: schedule?.monthDay ?? null,
    effective_from: effectiveFrom,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_recurring_plan_events WHERE request_id=?'
  ).bind(reqId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) {
      throw new HttpError(409, 'Recurring plan retry conflicts with the original request');
    }
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  if (Number(plan.version) !== input.expectedVersion) {
    throw new HttpError(409, 'Recurring plan changed since it was read', {
      code: 'RECURRING_PLAN_VERSION_CONFLICT',
      current_version: Number(plan.version)
    });
  }
  if (plan.status === 'CANCELLED') throw new HttpError(409, 'Recurring plan is cancelled');
  let status = plan.status;
  let amountCents = Number(plan.amount_cents);
  let weekday = plan.weekday == null ? null : Number(plan.weekday);
  let monthDay = plan.month_day == null ? null : Number(plan.month_day);
  let nextDueDate = plan.next_due_date;
  if (input.action === 'PAUSE') {
    if (plan.status !== 'ACTIVE') throw new HttpError(409, 'Only an active plan can be paused');
    status = 'PAUSED';
  } else if (input.action === 'RESUME') {
    if (plan.status !== 'PAUSED') throw new HttpError(409, 'Only a paused plan can be resumed');
    status = 'ACTIVE';
    nextDueDate = computeNextDueDate(plan.cadence, {weekday, monthDay}, effectiveFrom);
  } else if (input.action === 'CANCEL') {
    status = 'CANCELLED';
  } else if (input.action === 'CHANGE_AMOUNT') {
    amountCents = newAmount;
  } else {
    weekday = schedule.weekday;
    monthDay = schedule.monthDay;
    nextDueDate = computeNextDueDate(plan.cadence, {weekday, monthDay}, effectiveFrom);
  }
  const version = Number(plan.version) + 1;
  const eventId = `offertory-pevt-${(await sha256Hex(`${reqId}\nchange`)).slice(0, 32)}`;
  const result = publicPlan({
    ...plan,
    amount_cents: amountCents,
    weekday,
    month_day: monthDay,
    next_due_date: nextDueDate,
    status,
    version
  });
  result.action = input.action;
  try {
    await database.batch([
      database.prepare(
        `UPDATE offertory_recurring_plans
         SET amount_cents=?,weekday=?,month_day=?,next_due_date=?,status=?,version=?,updated_at=unixepoch()
         WHERE id=? AND version=?`
      ).bind(amountCents, weekday, monthDay, nextDueDate, status, version, input.planId, input.expectedVersion),
      database.prepare(
        `INSERT INTO offertory_recurring_plan_events(id,plan_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?,?,?,?,?,?,?)`
      ).bind(eventId, input.planId, version, input.action, actor.subject, reqId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      throw new HttpError(409, 'Recurring plan changed since it was read', {code: 'RECURRING_PLAN_VERSION_CONFLICT'});
    }
    throw error;
  }
  return {...result, idempotent: false};
}

export async function listOffertoryRecurringPlans(database, donorSubject) {
  const subjectValue = subject(donorSubject);
  const rows = await database.prepare(
    `SELECT id,parish_id,fund_id,donor_subject,amount_cents,currency_code,cadence,weekday,month_day,
            next_due_date,status,version
     FROM offertory_recurring_plans
     WHERE donor_subject=?
     ORDER BY created_at DESC,id ASC`
  ).bind(subjectValue).all();
  return {
    donor_subject: subjectValue,
    faith_scope: 'CATHOLIC',
    items: (rows?.results ?? rows ?? []).map(publicPlan)
  };
}
