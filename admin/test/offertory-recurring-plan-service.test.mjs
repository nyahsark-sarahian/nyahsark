import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {createOffertoryFund} from '../src/offertory-donation-intent-service.js';
import {
  changeOffertoryRecurringPlan,
  computeNextDueDate,
  createOffertoryRecurringPlan,
  listOffertoryRecurringPlans
} from '../src/offertory-recurring-plan-service.js';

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

async function setup() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-recur-0001',
    publicSlug: 'st-luke-recurring',
    displayName: 'St. Luke Catholic Church',
    city: 'Queens',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan giving fixture',
    sourceAsOf: 1_900_000_000
  }, owner);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-recur-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, owner);
  return {sqlite, DB, owner, parish, fund};
}

test('next due date is deterministic for daily, weekly, and monthly cadence', () => {
  assert.equal(computeNextDueDate('DAILY', {}, '2026-12-10'), '2026-12-10');
  assert.equal(computeNextDueDate('WEEKLY', {weekday: 1}, '2026-12-10'), '2026-12-14');
  assert.equal(computeNextDueDate('WEEKLY', {weekday: 4}, '2026-12-10'), '2026-12-10');
  assert.equal(computeNextDueDate('MONTHLY', {monthDay: 15}, '2026-12-10'), '2026-12-15');
  assert.equal(computeNextDueDate('MONTHLY', {monthDay: 5}, '2026-12-10'), '2027-01-05');
  assert.equal(computeNextDueDate('MONTHLY', {monthDay: 5}, '2026-12-31'), '2027-01-05');
  assert.throws(() => computeNextDueDate('DAILY', {}, '2026-02-30'), (error) => error.status === 400);
  assert.throws(() => computeNextDueDate('MONTHLY', {monthDay: 29}, '2026-12-10'), (error) => error.status === 400);
});

test('offertory recurring plans record schedules without any payment', async () => {
  const {sqlite, DB, owner, fund} = await setup();
  const donor = {subject: 'donor-subject-recur-0001', ownerSubject: owner.ownerSubject};
  const other = {subject: 'donor-subject-recur-0002', ownerSubject: owner.ownerSubject};

  const monthly = await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-create-0001',
    fundId: fund.fund_id,
    amountCents: 5000,
    cadence: 'MONTHLY',
    monthDay: 5,
    startDate: '2026-12-10'
  }, donor);
  assert.equal(monthly.status, 'ACTIVE');
  assert.equal(monthly.version, 1);
  assert.equal(monthly.next_due_date, '2027-01-05');
  assert.equal(monthly.charged, false);
  assert.equal(monthly.payment_attempted, false);
  assert.equal(monthly.payment_method_attached, false);
  assert.equal(monthly.scheduled_charge_enabled, false);
  assert.equal(monthly.faith_scope, 'CATHOLIC');
  assert.equal(monthly.idempotent, false);

  const daily = await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-create-0002',
    fundId: fund.fund_id,
    amountCents: 25,
    cadence: 'DAILY',
    startDate: '2026-12-10'
  }, donor);
  assert.equal(daily.cadence, 'DAILY');
  assert.equal(daily.amount_cents, 25);
  const weekly = await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-create-0003',
    fundId: fund.fund_id,
    amountCents: 1000,
    cadence: 'WEEKLY',
    weekday: 1,
    startDate: '2026-12-10'
  }, donor);
  assert.equal(weekly.next_due_date, '2026-12-14');

  // Replay returns the original result; a changed retry conflicts.
  const replay = await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-create-0001',
    fundId: fund.fund_id,
    amountCents: 5000,
    cadence: 'MONTHLY',
    monthDay: 5,
    startDate: '2026-12-10'
  }, donor);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.plan_id, monthly.plan_id);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-create-0001',
    fundId: fund.fund_id,
    amountCents: 6000,
    cadence: 'MONTHLY',
    monthDay: 5,
    startDate: '2026-12-10'
  }, donor), (error) => error.status === 409);

  // Validation, authorization, and eligibility fail closed.
  const base = {requestId: 'offertory-plan-bad-0001', fundId: fund.fund_id, amountCents: 5000, cadence: 'MONTHLY', monthDay: 5, startDate: '2026-12-10'};
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, amountCents: 24}, donor), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, amountCents: 12.5}, donor), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, cadence: 'YEARLY'}, donor), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, weekday: 2}, donor), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, monthDay: 31}, donor), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, startDate: '12/10/2026'}, donor), (error) => error.status === 400);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, fundId: 'offertory-fund-missing-0001'}, donor), (error) => error.status === 404);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, {...base, donorSubject: 'donor-subject-recur-0001'}, other), (error) => error.status === 403);
  await assert.rejects(() => createOffertoryRecurringPlan(DB, base, {subject: '', ownerSubject: owner.ownerSubject}), (error) => error.status === 401);

  const listed = await listOffertoryRecurringPlans(DB, 'donor-subject-recur-0001');
  assert.equal(listed.items.length, 3);
  assert.ok(listed.items.every((item) => item.charged === false && item.scheduled_charge_enabled === false));
  assert.equal((await listOffertoryRecurringPlans(DB, 'donor-subject-recur-0002')).items.length, 0);

  // The database itself refuses any payment flag.
  assert.throws(() => sqlite.prepare('UPDATE offertory_recurring_plans SET payment_attempted=1,version=version+1').run(), /CHECK|constraint/i);
  assert.throws(() => sqlite.prepare('UPDATE offertory_recurring_plans SET scheduled_charge_enabled=1,version=version+1').run(), /CHECK|constraint/i);
  assert.throws(() => sqlite.prepare('UPDATE offertory_recurring_plans SET payment_method_attached=1,version=version+1').run(), /CHECK|constraint/i);
  assert.throws(() => sqlite.prepare('UPDATE offertory_recurring_plans SET amount_cents=amount_cents+1').run(), /OFFERTORY_RECURRING_PLAN_VERSION/);
  assert.throws(() => sqlite.prepare('DELETE FROM offertory_recurring_plans').run(), /OFFERTORY_RECURRING_PLAN_RETAINED/);
});

test('offertory recurring plan changes compare the expected version and keep an audit trail', async () => {
  const {sqlite, DB, owner, fund} = await setup();
  const donor = {subject: 'donor-subject-recur-0001', ownerSubject: owner.ownerSubject};
  const stranger = {subject: 'donor-subject-recur-0009', ownerSubject: owner.ownerSubject};
  const plan = await createOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-create-1001',
    fundId: fund.fund_id,
    amountCents: 5000,
    cadence: 'MONTHLY',
    monthDay: 5,
    startDate: '2026-12-10'
  }, donor);

  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-deny-1', planId: plan.plan_id, expectedVersion: 1, action: 'PAUSE'
  }, stranger), (error) => error.status === 403);

  const paused = await changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1001', planId: plan.plan_id, expectedVersion: 1, action: 'PAUSE'
  }, donor);
  assert.equal(paused.status, 'PAUSED');
  assert.equal(paused.version, 2);
  assert.equal(paused.action, 'PAUSE');
  assert.equal(paused.charged, false);

  // Replay after success returns the original result rather than a version conflict.
  const replay = await changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1001', planId: plan.plan_id, expectedVersion: 1, action: 'PAUSE'
  }, donor);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.version, 2);
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1001', planId: plan.plan_id, expectedVersion: 1, action: 'CANCEL'
  }, donor), (error) => error.status === 409);

  // A stale expected version conflicts and reports the current version.
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1002', planId: plan.plan_id, expectedVersion: 1, action: 'CHANGE_AMOUNT', amountCents: 7500
  }, donor), (error) => error.status === 409 && error.details.code === 'RECURRING_PLAN_VERSION_CONFLICT' && error.details.current_version === 2);

  // State machine: cannot pause a paused plan; resume needs an effective date.
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1003', planId: plan.plan_id, expectedVersion: 2, action: 'PAUSE'
  }, donor), (error) => error.status === 409);
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1004', planId: plan.plan_id, expectedVersion: 2, action: 'RESUME'
  }, donor), (error) => error.status === 400);
  const resumed = await changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1005', planId: plan.plan_id, expectedVersion: 2, action: 'RESUME', effectiveFrom: '2027-02-01'
  }, donor);
  assert.equal(resumed.status, 'ACTIVE');
  assert.equal(resumed.version, 3);
  assert.equal(resumed.next_due_date, '2027-02-05');

  const amountChanged = await changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1006', planId: plan.plan_id, expectedVersion: 3, action: 'CHANGE_AMOUNT', amountCents: 7500
  }, donor);
  assert.equal(amountChanged.amount_cents, 7500);
  assert.equal(amountChanged.version, 4);
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1007', planId: plan.plan_id, expectedVersion: 4, action: 'CHANGE_AMOUNT', amountCents: 10
  }, donor), (error) => error.status === 400);

  const rescheduled = await changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1008', planId: plan.plan_id, expectedVersion: 4, action: 'CHANGE_SCHEDULE', monthDay: 20, effectiveFrom: '2027-02-10'
  }, donor);
  assert.equal(rescheduled.month_day, 20);
  assert.equal(rescheduled.next_due_date, '2027-02-20');
  assert.equal(rescheduled.version, 5);
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1009', planId: plan.plan_id, expectedVersion: 5, action: 'CHANGE_SCHEDULE', weekday: 2, effectiveFrom: '2027-02-10'
  }, donor), (error) => error.status === 400);

  const cancelled = await changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1010', planId: plan.plan_id, expectedVersion: 5, action: 'CANCEL'
  }, owner);
  assert.equal(cancelled.status, 'CANCELLED');
  assert.equal(cancelled.version, 6);
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1011', planId: plan.plan_id, expectedVersion: 6, action: 'RESUME', effectiveFrom: '2027-03-01'
  }, donor), (error) => error.status === 409);
  await assert.rejects(() => changeOffertoryRecurringPlan(DB, {
    requestId: 'offertory-plan-change-1012', planId: 'offertory-plan-missing-0001', expectedVersion: 1, action: 'PAUSE'
  }, donor), (error) => error.status === 404);

  // Every accepted command left an immutable event, in version order.
  const events = sqlite.prepare('SELECT version,action,actor_subject FROM offertory_recurring_plan_events WHERE plan_id=? ORDER BY version').all(plan.plan_id);
  assert.deepEqual(events.map((event) => event.action), ['CREATE', 'PAUSE', 'RESUME', 'CHANGE_AMOUNT', 'CHANGE_SCHEDULE', 'CANCEL']);
  assert.deepEqual(events.map((event) => event.version), [1, 2, 3, 4, 5, 6]);
  assert.equal(events[5].actor_subject, owner.subject);
  assert.throws(() => sqlite.prepare("UPDATE offertory_recurring_plan_events SET action='PAUSE'").run(), /OFFERTORY_RECURRING_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM offertory_recurring_plan_events').run(), /OFFERTORY_RECURRING_EVENT_IMMUTABLE/);
  // Cancelled plans, immutable fields, and version skips are refused by the database.
  assert.throws(() => sqlite.prepare("UPDATE offertory_recurring_plans SET status='ACTIVE',version=version+1").run(), /OFFERTORY_RECURRING_PLAN_CANCELLED/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_recurring_plans SET cadence='DAILY',weekday=NULL,month_day=NULL,version=version+1").run(), /OFFERTORY_RECURRING_PLAN_IMMUTABLE_FIELD/);
});
