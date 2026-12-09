import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {getRosaryReminderPreferences, upsertRosaryReminderPreferences} from '../src/rosary-reminder-service.js';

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

test('rosary reminder preferences never claim guaranteed delivery', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const account = await createRosaryAccount(DB, {
    requestId: 'rosary-account-for-reminder-0001',
    accountSubject: 'rosary-user-reminder-0001',
    displayName: 'Maria',
    preferredLanguage: 'en'
  }, actor);
  const unset = await getRosaryReminderPreferences(DB, account.account_id);
  assert.equal(unset.enabled, false);
  assert.equal(unset.delivery_guaranteed, false);
  await assert.rejects(() => upsertRosaryReminderPreferences(DB, {
    requestId: 'rosary-reminder-bad-0001',
    accountId: account.account_id,
    enabled: true,
    cadence: 'DAILY',
    localHour: 7,
    timezone: 'America/New_York',
    channel: 'NONE'
  }, actor), (error) => error.status === 400);
  const saved = await upsertRosaryReminderPreferences(DB, {
    requestId: 'rosary-reminder-upsert-0001',
    accountId: account.account_id,
    enabled: true,
    cadence: 'DAILY',
    localHour: 7,
    timezone: 'America/New_York',
    channel: 'EMAIL',
    quietHoursStart: 22,
    quietHoursEnd: 6
  }, actor);
  assert.equal(saved.enabled, true);
  assert.equal(saved.delivery_guaranteed, false);
  const got = await getRosaryReminderPreferences(DB, account.account_id);
  assert.equal(got.channel, 'EMAIL');
  assert.equal(got.quiet_hours_start, 22);
  const replay = await upsertRosaryReminderPreferences(DB, {
    requestId: 'rosary-reminder-upsert-0001',
    accountId: account.account_id,
    enabled: true,
    cadence: 'DAILY',
    localHour: 7,
    timezone: 'America/New_York',
    channel: 'EMAIL',
    quietHoursStart: 22,
    quietHoursEnd: 6
  }, actor);
  assert.equal(replay.idempotent, true);
});
