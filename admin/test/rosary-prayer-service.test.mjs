import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {
  advanceRosaryPrayerSession,
  completeRosaryPrayerSession,
  startRosaryPrayerSession
} from '../src/rosary-prayer-service.js';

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

test('rosary prayer sessions track mystery choice and illuminated bead progress', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const account = await createRosaryAccount(DB, {
    requestId: 'rosary-account-for-prayer-0001',
    accountSubject: 'rosary-user-prayer-0001',
    displayName: 'Maria',
    preferredLanguage: 'en'
  }, actor);
  const started = await startRosaryPrayerSession(DB, {
    requestId: 'rosary-prayer-start-0001',
    accountId: account.account_id,
    mysterySet: 'JOYFUL',
    illuminated: true,
    offlineCheckpoint: true
  }, actor);
  assert.equal(started.status, 'ACTIVE');
  assert.equal(started.bead_index, 0);
  assert.equal(started.illuminated, true);
  assert.equal(started.offline_checkpoint, true);
  const advanced = await advanceRosaryPrayerSession(DB, {
    requestId: 'rosary-prayer-advance-0001',
    sessionId: started.session_id
  }, actor);
  assert.equal(advanced.bead_index, 1);
  await assert.rejects(() => completeRosaryPrayerSession(DB, {
    requestId: 'rosary-prayer-complete-early-0001',
    sessionId: started.session_id
  }, actor), (error) => error.status === 409);
  sqlite.prepare('UPDATE rosary_prayer_sessions SET bead_index=59 WHERE id=?').run(started.session_id);
  const completed = await completeRosaryPrayerSession(DB, {
    requestId: 'rosary-prayer-complete-0001',
    sessionId: started.session_id
  }, actor);
  assert.equal(completed.status, 'COMPLETED');
  assert.equal(completed.bead_index, 59);
  const replay = await startRosaryPrayerSession(DB, {
    requestId: 'rosary-prayer-start-0001',
    accountId: account.account_id,
    mysterySet: 'JOYFUL',
    illuminated: true,
    offlineCheckpoint: true
  }, actor);
  assert.equal(replay.idempotent, true);
});
