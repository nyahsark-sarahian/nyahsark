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
  registerParishVerifiedResponder
} from '../src/parish-assistance-assignment-service.js';
import {
  confirmParishAppointment,
  getParishAppointment,
  proposeParishAppointment
} from '../src/parish-assistance-appointment-service.js';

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

test('parish appointments require accepted assignment and reject conflicts', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const category = await createParishServiceCategory(DB, {
    requestId: 'parish-apt-cat-0001',
    publicCode: 'confession',
    displayName: 'Confession',
    sortOrder: 4
  }, owner);
  const assistance = await createParishAssistanceRequest(DB, {
    requestId: 'parish-apt-req-0001',
    categoryId: category.category_id,
    requesterSubject: 'parish-user-0001',
    forSelf: true,
    summary: 'Request confession appointment'
  }, owner);
  const responder = await registerParishVerifiedResponder(DB, {
    requestId: 'parish-apt-resp-0001',
    accountSubject: 'parish-priest-0001',
    role: 'PRIEST',
    organizationLabel: 'St. Example Parish'
  }, owner);
  const assignment = await assignParishAssistanceRequest(DB, {
    requestId: 'parish-apt-asg-0001',
    assistanceRequestId: assistance.request_id,
    responderId: responder.responder_id,
    reason: 'Verified priest available'
  }, owner);
  await decideParishAssignment(DB, {
    requestId: 'parish-apt-decide-0001',
    assignmentId: assignment.assignment_id,
    decision: 'ACCEPTED'
  }, {subject: 'parish-priest-0001', ownerSubject: 'owner-subject-0001'});
  const startsAt = 1_765_000_000;
  const proposed = await proposeParishAppointment(DB, {
    requestId: 'parish-apt-propose-0001',
    assistanceRequestId: assistance.request_id,
    assignmentId: assignment.assignment_id,
    startsAt,
    endsAt: startsAt + 3600,
    timezone: 'America/New_York',
    contactMode: 'IN_PERSON',
    actorSubject: 'parish-user-0001'
  }, {subject: 'parish-user-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(proposed.state, 'PROPOSED');
  await assert.rejects(
    () => proposeParishAppointment(DB, {
      requestId: 'parish-apt-propose-0002',
      assistanceRequestId: assistance.request_id,
      assignmentId: assignment.assignment_id,
      startsAt: startsAt + 1800,
      endsAt: startsAt + 5400,
      timezone: 'America/New_York',
      contactMode: 'PHONE',
      actorSubject: 'parish-user-0001'
    }, {subject: 'parish-user-0001', ownerSubject: 'owner-subject-0001'}),
    (error) => error.status === 409
  );
  const confirmed = await confirmParishAppointment(DB, {
    requestId: 'parish-apt-confirm-0001',
    appointmentId: proposed.appointment_id
  }, {subject: 'parish-priest-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(confirmed.state, 'CONFIRMED');
  const got = await getParishAppointment(DB, proposed.appointment_id, {
    subject: 'parish-user-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(got.state, 'CONFIRMED');
});
