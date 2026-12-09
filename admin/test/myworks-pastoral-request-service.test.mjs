import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createMyWorksPastoralRequest,
  getMyWorksPastoralRequest,
  listMyWorksPastoralRequests
} from '../src/myworks-pastoral-request-service.js';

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

test('myworks pastoral requests stay Catholic, show emergency guidance, and never promise availability', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const created = await createMyWorksPastoralRequest(DB, {
    requestId: 'myworks-request-create-0001',
    requesterSubject: 'myworks-user-0001',
    category: 'URGENT_DISPATCH',
    forSelf: true,
    summary: 'Need pastoral visit guidance'
  }, actor);
  assert.equal(created.faith_scope, 'CATHOLIC');
  assert.equal(created.status, 'SUBMITTED');
  assert.equal(created.urgency, 'URGENT');
  assert.equal(created.emergency_guidance_shown, true);
  assert.equal(created.immediate_availability_promised, false);
  assert.match(created.emergency_guidance, /911/);
  const got = await getMyWorksPastoralRequest(DB, created.request_id, actor);
  assert.equal(got.category, 'URGENT_DISPATCH');
  const listed = await listMyWorksPastoralRequests(DB, 'myworks-user-0001', actor);
  assert.equal(listed.items.length, 1);
  const replay = await createMyWorksPastoralRequest(DB, {
    requestId: 'myworks-request-create-0001',
    requesterSubject: 'myworks-user-0001',
    category: 'URGENT_DISPATCH',
    forSelf: true,
    summary: 'Need pastoral visit guidance'
  }, actor);
  assert.equal(replay.idempotent, true);
  await assert.rejects(() => createMyWorksPastoralRequest(DB, {
    requestId: 'myworks-request-create-0002',
    requesterSubject: 'myworks-user-0001',
    category: 'PRIEST_ASSISTANCE',
    forSelf: false,
    summary: 'For another person'
  }, actor), /Authority note/);
  const forOther = await createMyWorksPastoralRequest(DB, {
    requestId: 'myworks-request-create-0003',
    requesterSubject: 'myworks-user-0001',
    category: 'HOMEBOUND_COMMUNION',
    forSelf: false,
    authorityNote: 'Adult child with recorded consent',
    summary: 'Communion request for homebound parent'
  }, actor);
  assert.equal(forOther.for_self, false);
  assert.equal(forOther.urgency, 'ROUTINE');
  assert.equal(forOther.emergency_guidance, null);
});
