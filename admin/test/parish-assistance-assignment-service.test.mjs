import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createParishServiceCategory} from '../src/parish-assistance-category-service.js';
import {createParishAssistanceRequest} from '../src/parish-assistance-request-service.js';
import {
  assignParishAssistanceRequest,
  decideParishAssignment,
  listParishAssignmentsForRequest,
  registerParishVerifiedResponder
} from '../src/parish-assistance-assignment-service.js';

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

test('parish assistance routes only to verified Catholic responders', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const category = await createParishServiceCategory(DB, {
    requestId: 'parish-asg-cat-0001',
    publicCode: 'communion',
    displayName: 'Holy Communion',
    sortOrder: 3
  }, owner);
  const assistance = await createParishAssistanceRequest(DB, {
    requestId: 'parish-asg-req-0001',
    categoryId: category.category_id,
    requesterSubject: 'parish-user-0001',
    forSelf: true,
    summary: 'Request Communion visit'
  }, owner);
  const responder = await registerParishVerifiedResponder(DB, {
    requestId: 'parish-asg-resp-0001',
    accountSubject: 'parish-priest-0001',
    role: 'PRIEST',
    organizationLabel: 'St. Example Parish'
  }, owner);
  const assignment = await assignParishAssistanceRequest(DB, {
    requestId: 'parish-asg-assign-0001',
    assistanceRequestId: assistance.request_id,
    responderId: responder.responder_id,
    reason: 'Verified priest covering this service area'
  }, owner);
  assert.equal(assignment.responder_role, 'PRIEST');
  assert.equal(assignment.state, 'PROPOSED');
  const decided = await decideParishAssignment(DB, {
    requestId: 'parish-asg-decide-0001',
    assignmentId: assignment.assignment_id,
    decision: 'ACCEPTED'
  }, {subject: 'parish-priest-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(decided.state, 'ACCEPTED');
  const listed = await listParishAssignmentsForRequest(DB, assistance.request_id, owner);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].state, 'ACCEPTED');
});
