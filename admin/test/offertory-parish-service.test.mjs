import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createOffertoryParish,
  getPublicOffertoryParish,
  listPublicOffertoryParishes
} from '../src/offertory-parish-service.js';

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

test('offertory directory lists verified Catholic parishes and keeps giving eligibility honest', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const verified = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-create-0001',
    publicSlug: 'st-mark-brooklyn',
    displayName: 'St. Mark Catholic Church',
    city: 'Brooklyn',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Diocesan directory fixture',
    sourceAsOf: 1_900_000_000
  }, actor);
  assert.equal(verified.faith_scope, 'CATHOLIC');
  assert.equal(verified.giving_eligible, false);
  await createOffertoryParish(DB, {
    requestId: 'offertory-parish-create-0002',
    publicSlug: 'unverified-chapel',
    displayName: 'Unverified Chapel',
    city: 'Queens',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'UNVERIFIED',
    sourceLabel: 'Pending verification',
    sourceAsOf: 1_900_000_000
  }, actor);
  const listed = await listPublicOffertoryParishes(DB, {query: 'Brooklyn', countryCode: 'US'});
  assert.equal(listed.faith_scope, 'CATHOLIC');
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].public_slug, 'st-mark-brooklyn');
  assert.equal(listed.items[0].giving_eligible, false);
  const detail = await getPublicOffertoryParish(DB, 'unverified-chapel');
  assert.equal(detail.directory_status, 'UNVERIFIED');
  assert.equal(detail.giving_eligible, false);
});
