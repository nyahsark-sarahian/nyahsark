import {HttpError} from './http.js';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const MIN_BUDGET_CENTS = 100;
const MAX_BUDGET_CENTS = 100_000_000_000;

function invalid(message) {
  throw new HttpError(400, message);
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function subject(value) {
  if (typeof value !== 'string' || !SUBJECT_PATTERN.test(value) || UNSAFE.test(value)) invalid('Donor subject is invalid');
  return value;
}

function yearValue(value) {
  if (!Number.isInteger(value) || value < 2000 || value > 2100) invalid('Budget year is invalid');
  return value;
}

function budgetView(row) {
  return {
    budget_id: row.id,
    donor_subject: row.donor_subject,
    budget_year: Number(row.budget_year),
    annual_budget_cents: Number(row.annual_budget_cents),
    currency_code: 'USD',
    version: Number(row.version),
    charged: false,
    faith_scope: 'CATHOLIC'
  };
}

// Create (expectedVersion 0) or change (expectedVersion = current version) a donor's annual giving budget.
export async function setOffertoryGivingBudget(database, input, actor) {
  if (!database?.prepare || typeof database.batch !== 'function') throw new HttpError(503, 'Offertory giving is temporarily unavailable');
  if (!actor?.subject) throw new HttpError(401, 'Authentication required');
  if (typeof input?.requestId !== 'string' || !ID_PATTERN.test(input.requestId)) invalid('Request is invalid');
  const donorSubject = subject(input.donorSubject || actor.subject);
  if (actor.subject !== actor.ownerSubject && actor.subject !== donorSubject) throw new HttpError(403, 'Donor authorization required');
  const budgetYear = yearValue(input.budgetYear);
  if (!Number.isSafeInteger(input.annualBudgetCents) || input.annualBudgetCents < MIN_BUDGET_CENTS || input.annualBudgetCents > MAX_BUDGET_CENTS) {
    invalid('Budget amount is invalid');
  }
  if (!Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 0) invalid('Expected version is invalid');
  const requestHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-giving-budget-set.v1',
    request_id: input.requestId,
    donor_subject: donorSubject,
    budget_year: budgetYear,
    annual_budget_cents: input.annualBudgetCents,
    expected_version: input.expectedVersion,
    actor: actor.subject
  }));
  const prior = await database.prepare(
    'SELECT request_hash,result_json FROM offertory_giving_budget_events WHERE request_id=?'
  ).bind(input.requestId).first();
  if (prior) {
    if (prior.request_hash !== requestHash) throw new HttpError(409, 'Budget retry conflicts with the original request');
    return {...JSON.parse(prior.result_json), idempotent: true};
  }
  const existing = await database.prepare(
    'SELECT * FROM offertory_giving_budgets WHERE donor_subject=? AND budget_year=?'
  ).bind(donorSubject, budgetYear).first();
  const currentVersion = existing ? Number(existing.version) : 0;
  if (currentVersion !== input.expectedVersion) {
    throw new HttpError(409, 'Giving budget changed since it was read', {
      code: 'GIVING_BUDGET_VERSION_CONFLICT',
      current_version: currentVersion
    });
  }
  const version = currentVersion + 1;
  const id = existing ? existing.id : `offertory-budget-${(await sha256Hex(`${donorSubject}\n${budgetYear}`)).slice(0, 32)}`;
  const eventId = `offertory-bevt-${(await sha256Hex(`${input.requestId}\nbudget`)).slice(0, 32)}`;
  const contentHash = await sha256Hex(JSON.stringify({
    format: 'nyahsark.offertory-giving-budget.v1',
    donor_subject: donorSubject,
    budget_year: budgetYear,
    annual_budget_cents: input.annualBudgetCents,
    faith_scope: 'CATHOLIC'
  }));
  const result = budgetView({
    id, donor_subject: donorSubject, budget_year: budgetYear, annual_budget_cents: input.annualBudgetCents, version
  });
  result.action = existing ? 'CHANGE_AMOUNT' : 'CREATE';
  const write = existing
    ? database.prepare(
      `UPDATE offertory_giving_budgets SET annual_budget_cents=?,version=?,content_hash=?,updated_at=unixepoch()
       WHERE id=? AND version=?`
    ).bind(input.annualBudgetCents, version, contentHash, id, currentVersion)
    : database.prepare(
      `INSERT INTO offertory_giving_budgets(id,donor_subject,budget_year,annual_budget_cents,version,content_hash)
       VALUES(?,?,?,?,1,?)`
    ).bind(id, donorSubject, budgetYear, input.annualBudgetCents, contentHash);
  try {
    await database.batch([
      write,
      database.prepare(
        `INSERT INTO offertory_giving_budget_events(id,budget_id,version,action,actor_subject,request_id,request_hash,result_json)
         VALUES(?,?,?,?,?,?,?,?)`
      ).bind(eventId, id, version, result.action, actor.subject, input.requestId, requestHash, JSON.stringify(result))
    ]);
  } catch (error) {
    if (String(error).includes('UNIQUE')) {
      throw new HttpError(409, 'Giving budget changed since it was read', {code: 'GIVING_BUDGET_VERSION_CONFLICT'});
    }
    throw error;
  }
  return {...result, idempotent: false};
}

// The donor's budget compared with what they have recorded. Nothing here is a charge or a payment.
export async function getOffertoryGivingBudget(database, donorSubject, budgetYear, actor) {
  const donor = subject(donorSubject);
  const year = yearValue(budgetYear);
  if (actor && actor.subject !== actor.ownerSubject && actor.subject !== donor) throw new HttpError(403, 'Donor authorization required');
  const budget = await database.prepare(
    'SELECT * FROM offertory_giving_budgets WHERE donor_subject=? AND budget_year=?'
  ).bind(donor, year).first();
  if (!budget) throw new HttpError(404, 'Giving budget not found');
  const recurring = await database.prepare(
    `SELECT COALESCE(SUM(CASE cadence WHEN 'DAILY' THEN amount_cents*365 WHEN 'WEEKLY' THEN amount_cents*52 ELSE amount_cents*12 END),0) AS annualized,
            COUNT(*) AS plan_count
     FROM offertory_recurring_plans WHERE donor_subject=? AND status='ACTIVE'`
  ).bind(donor).first();
  const start = Math.floor(Date.UTC(year, 0, 1) / 1000);
  const end = Math.floor(Date.UTC(year + 1, 0, 1) / 1000);
  const oneTime = await database.prepare(
    `SELECT COALESCE(SUM(amount_cents),0) AS pledged,COUNT(*) AS intent_count
     FROM offertory_donation_intents
     WHERE donor_subject=? AND status='INTENT_RECORDED' AND created_at>=? AND created_at<?`
  ).bind(donor, start, end).first();
  const budgetCents = Number(budget.annual_budget_cents);
  const recurringAnnualized = Number(recurring?.annualized ?? 0);
  const oneTimePledged = Number(oneTime?.pledged ?? 0);
  const planned = recurringAnnualized + oneTimePledged;
  return {
    ...budgetView(budget),
    recurring_annualized_cents: recurringAnnualized,
    recurring_active_plan_count: Number(recurring?.plan_count ?? 0),
    one_time_pledged_cents: oneTimePledged,
    one_time_intent_count: Number(oneTime?.intent_count ?? 0),
    planned_total_cents: planned,
    remaining_cents: budgetCents - planned,
    over_budget: planned > budgetCents,
    percent_planned: Math.floor((planned * 100) / budgetCents),
    basis: 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS'
  };
}
