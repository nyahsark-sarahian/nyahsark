import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {upsertRosaryReminderPreferences} from '../src/rosary-reminder-service.js';
import {
  enqueueRosaryReminderDelivery,
  runRosaryReminderDelivery
} from '../src/rosary-reminder-delivery-service.js';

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

test('rosary reminder delivery queues locally and blocks live push/email', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const account = await createRosaryAccount(DB, {
    requestId: 'rosary-account-delivery-0001',
    accountSubject: 'rosary-user-delivery-0001',
    displayName: 'Anna',
    preferredLanguage: 'en'
  }, owner);
  const pref = await upsertRosaryReminderPreferences(DB, {
    requestId: 'rosary-reminder-delivery-pref-0001',
    accountId: account.account_id,
    enabled: true,
    cadence: 'DAILY',
    localHour: 7,
    timezone: 'America/New_York',
    channel: 'PUSH',
    quietHoursStart: 22,
    quietHoursEnd: 6
  }, owner);

  const quiet = await enqueueRosaryReminderDelivery(DB, {
    requestId: 'rosary-delivery-enqueue-quiet-0001',
    preferenceId: pref.preference_id,
    scheduledFor: 1_900_000_000,
    localHour: 23
  }, owner);
  assert.equal(quiet.status, 'SUPPRESSED_QUIET_HOURS');
  assert.equal(quiet.live_push_sent, false);

  const queued = await enqueueRosaryReminderDelivery(DB, {
    requestId: 'rosary-delivery-enqueue-0001',
    preferenceId: pref.preference_id,
    scheduledFor: 1_900_000_100,
    localHour: 7
  }, owner);
  assert.equal(queued.status, 'QUEUED');

  const blocked = await runRosaryReminderDelivery(DB, {
    requestId: 'rosary-delivery-run-0001',
    jobId: queued.job_id
  }, owner);
  assert.equal(blocked.status, 'BLOCKED_LIVE');
  assert.equal(blocked.live_push_sent, false);
  assert.equal(blocked.live_email_sent, false);
});
