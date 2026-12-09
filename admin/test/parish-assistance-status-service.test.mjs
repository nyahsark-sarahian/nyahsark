import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createParishServiceCategory} from '../src/parish-assistance-category-service.js';
import {createParishAssistanceRequest} from '../src/parish-assistance-request-service.js';
import {
  listParishRequestStatusEvents,
  recordParishRequestStatus
} from '../src/parish-assistance-status-service.js';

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

test('parish request status events enforce allowed transitions', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const category = await createParishServiceCategory(DB, {
    requestId: 'parish-st-cat-0001',
    publicCode: 'counsel',
    displayName: 'Counseling',
    sortOrder: 6
  }, owner);
  const assistance = await createParishAssistanceRequest(DB, {
    requestId: 'parish-st-req-0001',
    categoryId: category.category_id,
    requesterSubject: 'parish-user-0001',
    forSelf: true,
    summary: 'Request counseling'
  }, owner);
  const assigned = await recordParishRequestStatus(DB, {
    requestId: 'parish-st-0001',
    assistanceRequestId: assistance.request_id,
    toStatus: 'ASSIGNED',
    note: 'Verified responder accepted'
  }, owner);
  assert.equal(assigned.to_status, 'ASSIGNED');
  await assert.rejects(
    () => recordParishRequestStatus(DB, {
      requestId: 'parish-st-0002',
      assistanceRequestId: assistance.request_id,
      toStatus: 'SUBMITTED',
      note: 'Invalid rollback'
    }, owner),
    (error) => error.status === 409
  );
  const completed = await recordParishRequestStatus(DB, {
    requestId: 'parish-st-0003',
    assistanceRequestId: assistance.request_id,
    toStatus: 'COMPLETED',
    note: 'Pastoral visit completed'
  }, owner);
  assert.equal(completed.to_status, 'COMPLETED');
  const listed = await listParishRequestStatusEvents(DB, assistance.request_id, {
    subject: 'parish-user-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(listed.current_status, 'COMPLETED');
  assert.equal(listed.items.length, 2);
});
