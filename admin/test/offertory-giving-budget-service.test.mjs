import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {createOffertoryDonationIntent, createOffertoryFund} from '../src/offertory-donation-intent-service.js';
import {changeOffertoryRecurringPlan, createOffertoryRecurringPlan} from '../src/offertory-recurring-plan-service.js';
import {getOffertoryGivingBudget, setOffertoryGivingBudget} from '../src/offertory-giving-budget-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql, next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const out = [];
        for (const item of statements) out.push(await item.run());
        sqlite.exec('COMMIT');
        return out;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

test('a giving budget is versioned and compared honestly with recorded plans and pledges', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const donor = {subject: 'donor-subject-budget-01', ownerSubject: owner.ownerSubject};
  const other = {subject: 'donor-subject-budget-02', ownerSubject: owner.ownerSubject};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-budget-0001', publicSlug: 'st-rita-budget', displayName: 'St. Rita Catholic Church',
    city: 'Buffalo', region: 'NY', countryCode: 'US', directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan giving fixture', sourceAsOf: 1_900_000_000
  }, owner);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-budget-0001', parishId: parish.parish_id, publicCode: 'general', displayName: 'General'
  }, owner);

  await assert.rejects(() => getOffertoryGivingBudget(DB, donor.subject, 2026, donor), (error) => error.status === 404);
  const base = {requestId: 'offertory-budget-set-0001', budgetYear: 2026, annualBudgetCents: 120000, expectedVersion: 0};
  await assert.rejects(() => setOffertoryGivingBudget(DB, {...base, donorSubject: donor.subject}, other), (error) => error.status === 403);
  await assert.rejects(() => setOffertoryGivingBudget(DB, {...base, annualBudgetCents: 99}, donor), (error) => error.status === 400);
  await assert.rejects(() => setOffertoryGivingBudget(DB, {...base, budgetYear: 1999}, donor), (error) => error.status === 400);
  await assert.rejects(() => setOffertoryGivingBudget(DB, {...base, budgetYear: 2026.5}, donor), (error) => error.status === 400);
  await assert.rejects(() => setOffertoryGivingBudget(DB, {...base, expectedVersion: -1}, donor), (error) => error.status === 400);
  await assert.rejects(() => setOffertoryGivingBudget(DB, base, {subject: '', ownerSubject: owner.ownerSubject}), (error) => error.status === 401);

  const created = await setOffertoryGivingBudget(DB, base, donor);
  assert.equal(created.action, 'CREATE');
  assert.equal(created.version, 1);
  assert.equal(created.charged, false);
  const replay = await setOffertoryGivingBudget(DB, base, donor);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.budget_id, created.budget_id);
  await assert.rejects(() => setOffertoryGivingBudget(DB, {...base, annualBudgetCents: 130000}, donor), (error) => error.status === 409);
  // Creating again with expectedVersion 0 conflicts and reports the current version.
  await assert.rejects(() => setOffertoryGivingBudget(DB, {...base, requestId: 'offertory-budget-set-0002'}, donor),
    (error) => error.status === 409 && error.details.code === 'GIVING_BUDGET_VERSION_CONFLICT' && error.details.current_version === 1);

  // Recorded plans and pledges: monthly 5000 (x12) + weekly 1000 (x52) + paused daily (ignored) + two one-time pledges.
  const monthly = await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-budget-plan-0001', fundId: fund.fund_id, amountCents: 5000, cadence: 'MONTHLY', monthDay: 1, startDate: '2026-01-01'
  }, donor);
  await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-budget-plan-0002', fundId: fund.fund_id, amountCents: 1000, cadence: 'WEEKLY', weekday: 0, startDate: '2026-01-01'
  }, donor);
  const daily = await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-budget-plan-0003', fundId: fund.fund_id, amountCents: 25, cadence: 'DAILY', startDate: '2026-01-01'
  }, donor);
  await changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-budget-plan-0004', planId: daily.plan_id, expectedVersion: 1, action: 'PAUSE'
  }, donor);
  const inYear = await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-budget-intent-0001', fundId: fund.fund_id, donorSubject: donor.subject, amountCents: 10000
  }, owner);
  const lastYear = await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-budget-intent-0002', fundId: fund.fund_id, donorSubject: donor.subject, amountCents: 77777
  }, owner);
  sqlite.prepare('UPDATE offertory_donation_intents SET created_at=? WHERE id=?').run(Date.UTC(2026, 5, 1) / 1000, inYear.intent_id);
  sqlite.prepare('UPDATE offertory_donation_intents SET created_at=? WHERE id=?').run(Date.UTC(2025, 5, 1) / 1000, lastYear.intent_id);
  assert.ok(monthly.plan_id);

  const view = await getOffertoryGivingBudget(DB, donor.subject, 2026, donor);
  assert.equal(view.annual_budget_cents, 120000);
  assert.equal(view.recurring_annualized_cents, 5000 * 12 + 1000 * 52);
  assert.equal(view.recurring_active_plan_count, 2);
  assert.equal(view.one_time_pledged_cents, 10000);
  assert.equal(view.one_time_intent_count, 1);
  assert.equal(view.planned_total_cents, 122000);
  assert.equal(view.remaining_cents, -2000);
  assert.equal(view.over_budget, true);
  assert.equal(view.percent_planned, 101);
  assert.equal(view.basis, 'RECORDED_PLANS_AND_PLEDGES_NOT_PAYMENTS');
  assert.equal(view.charged, false);
  await assert.rejects(() => getOffertoryGivingBudget(DB, donor.subject, 2026, other), (error) => error.status === 403);
  await assert.rejects(() => getOffertoryGivingBudget(DB, donor.subject, 2027, donor), (error) => error.status === 404);
  await assert.rejects(() => getOffertoryGivingBudget(DB, donor.subject, Number.NaN, donor), (error) => error.status === 400);
  assert.equal((await getOffertoryGivingBudget(DB, donor.subject, 2026, owner)).budget_id, created.budget_id);

  const raised = await setOffertoryGivingBudget(DB, {
    requestId: 'offertory-budget-set-0003', budgetYear: 2026, annualBudgetCents: 200000, expectedVersion: 1
  }, donor);
  assert.equal(raised.action, 'CHANGE_AMOUNT');
  assert.equal(raised.version, 2);
  assert.equal(raised.budget_id, created.budget_id);
  await assert.rejects(() => setOffertoryGivingBudget(DB, {
    requestId: 'offertory-budget-set-0004', budgetYear: 2026, annualBudgetCents: 250000, expectedVersion: 1
  }, donor), (error) => error.status === 409 && error.details.current_version === 2);
  const roomy = await getOffertoryGivingBudget(DB, donor.subject, 2026, donor);
  assert.equal(roomy.over_budget, false);
  assert.equal(roomy.remaining_cents, 78000);

  // A different year is its own budget; each change left an immutable event.
  const next = await setOffertoryGivingBudget(DB, {
    requestId: 'offertory-budget-set-0005', budgetYear: 2027, annualBudgetCents: 50000, expectedVersion: 0
  }, donor);
  assert.notEqual(next.budget_id, created.budget_id);
  const events = sqlite.prepare('SELECT action FROM offertory_giving_budget_events WHERE budget_id=? ORDER BY version').all(created.budget_id);
  assert.deepEqual(events.map((event) => event.action), ['CREATE', 'CHANGE_AMOUNT']);
  assert.throws(() => sqlite.prepare("UPDATE offertory_giving_budget_events SET action='CREATE'").run(), /OFFERTORY_GIVING_BUDGET_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM offertory_giving_budgets').run(), /OFFERTORY_GIVING_BUDGET_RETAINED/);
  assert.throws(() => sqlite.prepare('UPDATE offertory_giving_budgets SET annual_budget_cents=annual_budget_cents+1').run(), /OFFERTORY_GIVING_BUDGET_VERSION/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_giving_budgets SET donor_subject='someone-else-0001',version=version+1").run(), /IMMUTABLE_FIELD/);
});
