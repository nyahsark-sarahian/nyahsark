import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  acceptClergyAppointmentOffer,
  createClergyCorrespondence,
  createClergyCorrespondenceDraft,
  createClergyOfficeTask,
  listClergyCorrespondence,
  offerClergyAppointmentTime,
  registerClergyOffice,
  requestClergyAppointment
} from '../src/clergy-administrative-assistant-service.js';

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

test('clergy administrative assistant blocks forbidden content, double-booking, and autonomous send', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const now = Math.floor(Date.now() / 1000);

  const office = await registerClergyOffice(DB, {
    requestId: 'caa-off-0001',
    publicSlug: 'demo-rectory',
    name: 'Demo Rectory Office',
    principalSubject: 'principal-subject-0001'
  }, owner);

  await assert.rejects(() => requestClergyAppointment(DB, {
    requestId: 'caa-apr-bad',
    officeId: office.office_id,
    requestType: 'Confession scheduling',
    preferredWindowSummary: 'Tomorrow morning'
  }, owner), /Confession and spiritual-direction/);

  const appointment = await requestClergyAppointment(DB, {
    requestId: 'caa-apr-0001',
    officeId: office.office_id,
    requesterSubject: 'requester-subject-0001',
    requestType: 'Parish meeting',
    preferredWindowSummary: 'Weekday afternoon'
  }, owner);
  assert.equal(appointment.eligibility_implied, false);

  const offer = await offerClergyAppointmentTime(DB, {
    requestId: 'caa-offr-0001',
    appointmentRequestId: appointment.appointment_request_id,
    startsAt: now + 3600,
    endsAt: now + 7200,
    expiresAt: now + 10_800
  }, owner);

  await assert.rejects(() => offerClergyAppointmentTime(DB, {
    requestId: 'caa-offr-conflict',
    appointmentRequestId: appointment.appointment_request_id,
    startsAt: now + 5400,
    endsAt: now + 9000,
    expiresAt: now + 10_800
  }, owner), /conflicts/);

  const confirmed = await acceptClergyAppointmentOffer(DB, {
    requestId: 'caa-acc-0001',
    offerId: offer.offer_id
  }, owner);
  assert.equal(confirmed.status, 'CONFIRMED');

  await createClergyCorrespondence(DB, {
    requestId: 'caa-cor-0001',
    officeId: office.office_id,
    subjectSummary: 'General parish bulletin note',
    confidentiality: 'GENERAL',
    assigneeSubject: 'assistant-subject-0001'
  }, owner);
  await createClergyCorrespondence(DB, {
    requestId: 'caa-cor-0002',
    officeId: office.office_id,
    subjectSummary: 'Clergy-only personnel note',
    confidentiality: 'CLERGY_ONLY'
  }, owner);
  const generalQueue = await listClergyCorrespondence(DB, {
    officeId: office.office_id,
    confidentialityGrant: 'GENERAL'
  });
  assert.equal(generalQueue.items.length, 1);
  assert.equal(generalQueue.items[0].confidentiality, 'GENERAL');

  await assert.rejects(() => createClergyCorrespondenceDraft(DB, {
    requestId: 'caa-dft-bad',
    correspondenceId: generalQueue.items[0].correspondence_id,
    templateVersion: 'v1',
    draftSummary: 'Auto-send this reply',
    autonomousSend: true
  }, owner), /cannot send autonomously/);

  const draft = await createClergyCorrespondenceDraft(DB, {
    requestId: 'caa-dft-0001',
    correspondenceId: generalQueue.items[0].correspondence_id,
    templateVersion: 'bulletin-v1',
    draftSummary: 'Thank you for writing. A staff member will follow up.'
  }, owner);
  assert.equal(draft.approval_state, 'REVIEW_REQUIRED');
  assert.equal(draft.autonomous_send, false);

  const task = await createClergyOfficeTask(DB, {
    requestId: 'caa-tsk-0001',
    officeId: office.office_id,
    title: 'Prepare weekly mail batch',
    recurrenceRule: 'WEEKLY',
    ownerSubject: 'assistant-subject-0001'
  }, owner);
  assert.equal(task.cancelable, true);
});
