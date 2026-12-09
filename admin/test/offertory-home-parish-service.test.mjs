import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  clearOffertoryHomeParish,
  getOffertoryHomeParish,
  setOffertoryHomeParish
} from '../src/offertory-home-parish-service.js';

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

test('offertory home parish is preference-only and never grants staff access', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-home-0001',
    publicSlug: 'st-anne-home',
    displayName: 'St. Anne Catholic Church',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Diocesan directory fixture',
    sourceAsOf: 1_900_000_000
  }, actor);
  const set = await setOffertoryHomeParish(DB, {
    requestId: 'offertory-home-set-0001',
    accountSubject: 'donor-subject-0001',
    parishId: parish.parish_id,
    privacyVisibility: 'PRIVATE'
  }, actor);
  assert.equal(set.home_parish_id, parish.parish_id);
  assert.equal(set.grants_staff_access, false);
  assert.equal(set.canonical_registration, false);
  const replay = await setOffertoryHomeParish(DB, {
    requestId: 'offertory-home-set-0001',
    accountSubject: 'donor-subject-0001',
    parishId: parish.parish_id,
    privacyVisibility: 'PRIVATE'
  }, actor);
  assert.equal(replay.idempotent, true);
  const got = await getOffertoryHomeParish(DB, 'donor-subject-0001');
  assert.equal(got.parish_slug, 'st-anne-home');
  assert.equal(got.grants_staff_access, false);
  const cleared = await clearOffertoryHomeParish(DB, {
    requestId: 'offertory-home-clear-0001',
    accountSubject: 'donor-subject-0001'
  }, actor);
  assert.equal(cleared.home_parish_id, null);
  assert.equal(cleared.grants_staff_access, false);
  assert.equal(
    sqlite.prepare('SELECT home_parish_id FROM offertory_donor_preferences WHERE account_subject=?')
      .get('donor-subject-0001').home_parish_id,
    null
  );
});
