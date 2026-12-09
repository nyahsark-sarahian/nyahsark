import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  acceptSacramentalOffer,
  offerSacramentalSlot,
  publishSacramentOffering,
  recordPreparationItem,
  submitSacramentalAppointmentRequest
} from '../src/sacramental-scheduling-service.js';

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

test('sacramental scheduling keeps requests private and capacity-checks offers', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const offering = await publishSacramentOffering(DB, {
    requestId: 'sac-off-0001',
    parishId: 'parish-demo-0001',
    publicSlug: 'baptism-prep-demo',
    sacramentType: 'BAPTISM',
    title: 'Parish baptism preparation',
    preparationVersion: 'prep-v1',
    preparationSummary: 'Attend orientation and submit parish packet. No eligibility judgment on submit.',
    capacityPerSlot: 1
  }, owner);
  assert.equal(offering.eligibility_implied, false);

  const request = await submitSacramentalAppointmentRequest(DB, {
    requestId: 'sac-req-0001',
    offeringId: offering.offering_id,
    requesterSubject: 'family-subject-0001',
    candidateGivenName: 'Anna',
    candidateFamilyName: 'Example',
    preferenceWindow: 'Spring weekday mornings',
    authorityBasis: 'PARENT_GUARDIAN'
  }, owner);
  assert.equal(request.appointment_implied, false);
  assert.equal(request.status, 'SUBMITTED');

  const prep = await recordPreparationItem(DB, {
    requestId: 'sac-prep-0001',
    appointmentRequestId: request.request_id,
    itemCode: 'PARISH_PACKET',
    status: 'SUBMITTED'
  }, {subject: 'family-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(prep.evidence_private, true);
  assert.equal(prep.eligibility_implied, false);

  const now = Math.floor(Date.now() / 1000);
  const offer = await offerSacramentalSlot(DB, {
    requestId: 'sac-slot-0001',
    appointmentRequestId: request.request_id,
    slotStartAt: now + 86400,
    expiresAt: now + 172800
  }, owner);
  assert.equal(offer.notification_status, 'QUEUED');

  const secondRequest = await submitSacramentalAppointmentRequest(DB, {
    requestId: 'sac-req-0002',
    offeringId: offering.offering_id,
    requesterSubject: 'family-subject-0002',
    candidateGivenName: 'Ben',
    candidateFamilyName: 'Example',
    preferenceWindow: 'Same spring window',
    authorityBasis: 'SELF'
  }, owner);
  await assert.rejects(() => offerSacramentalSlot(DB, {
    requestId: 'sac-slot-0002',
    appointmentRequestId: secondRequest.request_id,
    slotStartAt: now + 86400,
    expiresAt: now + 172800
  }, owner), /capacity/);

  const accepted = await acceptSacramentalOffer(DB, {
    requestId: 'sac-acc-0001',
    offerId: offer.offer_id
  }, {subject: 'family-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(accepted.status, 'ACCEPTED');
  assert.equal(accepted.request_status, 'CONFIRMED');
  assert.equal(accepted.notification_status, 'SENT_QUEUED');
});
