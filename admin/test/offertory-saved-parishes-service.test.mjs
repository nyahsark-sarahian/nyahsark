import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  listOffertorySavedParishes,
  removeOffertorySavedParish,
  saveOffertoryParish,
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

test('offertory supports multiple saved Catholic parishes without staff grants', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const first = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-multi-0001',
    publicSlug: 'st-joseph-multi',
    displayName: 'St. Joseph Catholic Church',
    city: 'Buffalo',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Diocesan directory fixture',
    sourceAsOf: 1_900_000_000
  }, actor);
  const second = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-multi-0002',
    publicSlug: 'holy-family-multi',
    displayName: 'Holy Family Catholic Church',
    city: 'Rochester',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Diocesan directory fixture',
    sourceAsOf: 1_900_000_000
  }, actor);
  await setOffertoryHomeParish(DB, {
    requestId: 'offertory-home-multi-0001',
    accountSubject: 'donor-subject-multi-0001',
    parishId: first.parish_id
  }, actor);
  const saved = await saveOffertoryParish(DB, {
    requestId: 'offertory-save-multi-0001',
    accountSubject: 'donor-subject-multi-0001',
    parishId: second.parish_id
  }, actor);
  assert.equal(saved.saved, true);
  assert.equal(saved.is_home, false);
  assert.equal(saved.grants_staff_access, false);
  const listed = await listOffertorySavedParishes(DB, 'donor-subject-multi-0001');
  assert.equal(listed.faith_scope, 'CATHOLIC');
  assert.equal(listed.items.length, 2);
  assert.equal(listed.items[0].is_home, true);
  assert.equal(listed.items[1].parish_id, second.parish_id);
  const removed = await removeOffertorySavedParish(DB, {
    requestId: 'offertory-remove-multi-0001',
    accountSubject: 'donor-subject-multi-0001',
    parishId: second.parish_id
  }, actor);
  assert.equal(removed.saved, false);
  const after = await listOffertorySavedParishes(DB, 'donor-subject-multi-0001');
  assert.equal(after.items.length, 1);
  const replay = await saveOffertoryParish(DB, {
    requestId: 'offertory-save-multi-0001',
    accountSubject: 'donor-subject-multi-0001',
    parishId: second.parish_id
  }, actor);
  assert.equal(replay.idempotent, true);
});
