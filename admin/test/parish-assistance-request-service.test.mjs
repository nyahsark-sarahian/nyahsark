import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createParishServiceCategory} from '../src/parish-assistance-category-service.js';
import {
  createParishAssistanceRequest,
  getParishAssistanceRequest
} from '../src/parish-assistance-request-service.js';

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

test('parish assistance requests require authority notes when for another person', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const category = await createParishServiceCategory(DB, {
    requestId: 'parish-req-cat-0001',
    publicCode: 'anointing',
    displayName: 'Anointing',
    sortOrder: 2
  }, owner);
  const created = await createParishAssistanceRequest(DB, {
    requestId: 'parish-req-0001',
    categoryId: category.category_id,
    requesterSubject: 'parish-user-0001',
    forSelf: true,
    summary: 'Request anointing visit'
  }, owner);
  assert.equal(created.status, 'SUBMITTED');
  assert.equal(created.faith_scope, 'CATHOLIC');
  await assert.rejects(() => createParishAssistanceRequest(DB, {
    requestId: 'parish-req-0002',
    categoryId: category.category_id,
    requesterSubject: 'parish-user-0001',
    forSelf: false,
    summary: 'For parent'
  }, owner), /Authority note/);
  const forOther = await createParishAssistanceRequest(DB, {
    requestId: 'parish-req-0003',
    categoryId: category.category_id,
    requesterSubject: 'parish-user-0001',
    forSelf: false,
    authorityNote: 'Adult child with recorded consent',
    summary: 'For homebound parent'
  }, owner);
  assert.equal(forOther.for_self, false);
  const got = await getParishAssistanceRequest(DB, created.request_id, owner);
  assert.equal(got.summary, 'Request anointing visit');
});
