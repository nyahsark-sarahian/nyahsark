import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  acceptAdorationSubstitute,
  openAdorationSchedule,
  queueAdorationReminder,
  requestAdorationSubstitute,
  reserveAdorationHour,
  setAdorationReminderPreference
} from '../src/eucharistic-adoration-scheduler-service.js';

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
        for (const statement of statements) out.push(await statement.run());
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

test('adoration scheduler prevents overbooking, queues consented reminders, and fills substitutes privately', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const holder = {subject: 'holder-subject-0001', ownerSubject: 'owner-subject-0001'};
  const volunteer = {subject: 'volunteer-subject-01', ownerSubject: 'owner-subject-0001'};
  const rival = {subject: 'rival-subject-00001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => openAdorationSchedule(DB, {
    requestId: 'ado-sch-bad',
    publicSlug: 'friday-noon',
    title: 'Friday noon hour',
    hourLabel: 'Friday 12:00',
    timezoneLabel: 'America/New_York',
    capacity: 2
  }, owner), /capacity one/);

  const schedule = await openAdorationSchedule(DB, {
    requestId: 'ado-sch-0001',
    publicSlug: 'friday-noon',
    title: 'Friday noon hour',
    hourLabel: 'Friday 12:00',
    timezoneLabel: 'America/New_York'
  }, owner);
  assert.equal(schedule.capacity, 1);

  const reserved = await reserveAdorationHour(DB, {
    requestId: 'ado-rsv-0001',
    scheduleId: schedule.schedule_id
  }, holder);
  assert.equal(reserved.status, 'RESERVED');

  await assert.rejects(() => reserveAdorationHour(DB, {
    requestId: 'ado-rsv-0002',
    scheduleId: schedule.schedule_id
  }, rival), /already reserved/);

  const preference = await setAdorationReminderPreference(DB, {
    requestId: 'ado-prf-0001',
    channelLabel: 'email',
    timingLabel: '24h-before',
    timezoneLabel: 'America/New_York',
    consentGiven: true
  }, holder);
  assert.equal(preference.status, 'ACTIVE');

  const reminder = await queueAdorationReminder(DB, {
    requestId: 'ado-rmd-0001',
    commitmentId: reserved.commitment_id,
    preferenceId: preference.preference_id,
    genericMessage: 'Upcoming adoration hour reminder'
  }, owner);
  assert.equal(reminder.status, 'QUEUED');

  await assert.rejects(() => requestAdorationSubstitute(DB, {
    requestId: 'ado-sub-bad',
    commitmentId: reserved.commitment_id,
    publicIdentityExposed: true
  }, holder), /public identity/);

  const substitute = await requestAdorationSubstitute(DB, {
    requestId: 'ado-sub-0001',
    commitmentId: reserved.commitment_id
  }, holder);
  assert.equal(substitute.public_identity_exposed, false);
  assert.equal(substitute.status, 'OPEN');

  const accepted = await acceptAdorationSubstitute(DB, {
    requestId: 'ado-acc-0001',
    substituteRequestId: substitute.substitute_request_id
  }, volunteer);
  assert.equal(accepted.status, 'ACCEPTED');
});
