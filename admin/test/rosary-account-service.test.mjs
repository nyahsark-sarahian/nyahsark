import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount, getRosaryAccount} from '../src/rosary-account-service.js';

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

test('rosary accounts stay Catholic-scoped and never infer storefront religion', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const created = await createRosaryAccount(DB, {
    requestId: 'rosary-account-create-0001',
    accountSubject: 'rosary-user-subject-0001',
    displayName: 'Maria',
    preferredLanguage: 'en'
  }, actor);
  assert.equal(created.faith_scope, 'CATHOLIC');
  assert.equal(created.storefront_inferred, false);
  assert.equal(created.status, 'ACTIVE');
  const replay = await createRosaryAccount(DB, {
    requestId: 'rosary-account-create-0001',
    accountSubject: 'rosary-user-subject-0001',
    displayName: 'Maria',
    preferredLanguage: 'en'
  }, actor);
  assert.equal(replay.idempotent, true);
  await assert.rejects(() => createRosaryAccount(DB, {
    requestId: 'rosary-account-create-0002',
    accountSubject: 'rosary-user-subject-0001',
    displayName: 'Maria Two',
    preferredLanguage: 'en'
  }, actor), (error) => error.status === 409);
  const got = await getRosaryAccount(DB, 'rosary-user-subject-0001');
  assert.equal(got.display_name, 'Maria');
  assert.equal(got.storefront_inferred, false);
});
