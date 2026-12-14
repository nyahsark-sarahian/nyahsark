import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {submitPastoralRequest} from '../src/offertory-pastoral-resource-service.js';
import {
  acknowledgeOffertoryPastoralAssignment,
  assignOffertoryPastoralRequest,
  closeOffertoryPastoralRequest,
  escalateOffertoryPastoralRequest,
  grantOffertoryPastoralRole,
  postOffertoryPastoralMessage,
  triageOffertoryPastoralRequest
} from '../src/offertory-pastoral-workflow-service.js';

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
        for (const item of statements) out.push(await item.run());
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

test('pastoral workflow denies finance roles, handles non-donor, escalates without dispatch', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const intake = {subject: 'intake-subject-0001', ownerSubject: 'owner-subject-0001'};
  const clergy = {subject: 'clergy-subject-0001', ownerSubject: 'owner-subject-0001'};
  const finance = {subject: 'finance-subject-0001', ownerSubject: 'owner-subject-0001', claimedRole: 'FINANCE'};

  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-workflow-0001',
    publicSlug: 'st-workflow',
    displayName: 'St Workflow',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Owner entry',
    sourceAsOf: 1_900_000_000
  }, owner);

  const submitted = await submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-anon-0001',
    parishId: parish.parish_id,
    requestKind: 'PASTORAL',
    summary: 'Non-donor needs pastoral conversation',
    preferredContact: 'IN_APP',
    requesterKind: 'ANONYMOUS_TOKEN',
    anonymousToken: 'NA-REQ-aaaaaaaaaaaaaaaaaaaaaaaa'
  });
  assert.equal(submitted.status, 'SUBMITTED');
  assert.equal(submitted.donation_required, undefined);

  await grantOffertoryPastoralRole(DB, {
    requestId: 'offertory-pastoral-grant-intake-0001',
    subject: intake.subject,
    role: 'PASTORAL_INTAKE',
    parishId: parish.parish_id
  }, owner);
  await grantOffertoryPastoralRole(DB, {
    requestId: 'offertory-pastoral-grant-clergy-0001',
    subject: clergy.subject,
    role: 'AUTHORIZED_CLERGY',
    parishId: parish.parish_id
  }, owner);

  await assert.rejects(() => triageOffertoryPastoralRequest(DB, {
    requestId: 'offertory-pastoral-triage-finance-0001',
    pastoralRequestId: submitted.pastoral_request_id
  }, finance), (error) => error.status === 403);

  const triaged = await triageOffertoryPastoralRequest(DB, {
    requestId: 'offertory-pastoral-triage-0001',
    pastoralRequestId: submitted.pastoral_request_id
  }, intake);
  assert.equal(triaged.status, 'TRIAGED');
  assert.equal(triaged.donation_required, false);

  const assigned = await assignOffertoryPastoralRequest(DB, {
    requestId: 'offertory-pastoral-assign-0001',
    pastoralRequestId: submitted.pastoral_request_id,
    assigneeSubject: clergy.subject
  }, intake);
  assert.equal(assigned.status, 'ASSIGNED');

  const acknowledged = await acknowledgeOffertoryPastoralAssignment(DB, {
    requestId: 'offertory-pastoral-ack-0001',
    assignmentId: assigned.assignment_id
  }, clergy);
  assert.equal(acknowledged.status, 'ACKNOWLEDGED');

  const escalated = await escalateOffertoryPastoralRequest(DB, {
    requestId: 'offertory-pastoral-escalate-0001',
    pastoralRequestId: submitted.pastoral_request_id,
    routeLabel: 'Parish on-call pastoral contact',
    urgency: 'URGENT'
  }, intake);
  assert.equal(escalated.emergency_dispatch, false);
  assert.equal(escalated.emergency_notice_shown, true);
  assert.match(escalated.emergency_notice, /emergency services/i);

  const message = await postOffertoryPastoralMessage(DB, {
    requestId: 'offertory-pastoral-message-0001',
    pastoralRequestId: submitted.pastoral_request_id,
    body: 'Secure acknowledgment recorded in-app only.'
  }, clergy);
  assert.equal(message.channel, 'IN_APP');

  const closed = await closeOffertoryPastoralRequest(DB, {
    requestId: 'offertory-pastoral-close-0001',
    pastoralRequestId: submitted.pastoral_request_id
  }, intake);
  assert.equal(closed.status, 'CLOSED');

  await assert.rejects(() => escalateOffertoryPastoralRequest(DB, {
    requestId: 'offertory-pastoral-escalate-closed-0001',
    pastoralRequestId: submitted.pastoral_request_id,
    routeLabel: 'Should fail',
    urgency: 'STANDARD'
  }, intake), (error) => error.status === 409);
});
