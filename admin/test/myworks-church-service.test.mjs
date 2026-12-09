import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createMyWorksParticipatingChurch,
  getPublicMyWorksChurch,
  listPublicMyWorksChurches
} from '../src/myworks-church-service.js';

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

test('myworks participating churches stay Catholic-scoped and hide unverified rows from public list', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const unverified = await createMyWorksParticipatingChurch(DB, {
    requestId: 'myworks-church-create-0001',
    publicSlug: 'st-mark-unverified',
    displayName: 'St Mark Unverified',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'UNVERIFIED',
    sourceLabel: 'synthetic fixture',
    sourceAsOf: 1_700_000_000
  }, actor);
  assert.equal(unverified.faith_scope, 'CATHOLIC');
  const verified = await createMyWorksParticipatingChurch(DB, {
    requestId: 'myworks-church-create-0002',
    publicSlug: 'st-joseph-verified',
    displayName: 'St Joseph Verified',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'synthetic fixture',
    sourceAsOf: 1_700_000_000
  }, actor);
  const listed = await listPublicMyWorksChurches(DB, {city: 'Albany'});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].church_id, verified.church_id);
  const got = await getPublicMyWorksChurch(DB, 'st-joseph-verified');
  assert.equal(got.display_name, 'St Joseph Verified');
  await assert.rejects(() => getPublicMyWorksChurch(DB, 'st-mark-unverified'), /not found/);
  const replay = await createMyWorksParticipatingChurch(DB, {
    requestId: 'myworks-church-create-0002',
    publicSlug: 'st-joseph-verified',
    displayName: 'St Joseph Verified',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'synthetic fixture',
    sourceAsOf: 1_700_000_000
  }, actor);
  assert.equal(replay.idempotent, true);
});
