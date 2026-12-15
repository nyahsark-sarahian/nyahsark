import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  approveArtisanEarningsEntry,
  createArtisanAgreement,
  createArtisanEarningsEntry,
  getArtisanEarningsEntry,
  listArtisanEarnings,
  markArtisanEarningsPaid,
  reviewArtisanEarnings
} from '../src/artisan-earnings-service.js';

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

test('artisan earnings keep pending separate from verified paid and replay safely', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-earnings-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'email',
    accessibilityPreferences: {}
  }, actor);
  const agreement = await createArtisanAgreement(DB, {
    requestId: 'artisan-agreement-create-0001',
    participantId: person.participant_id,
    agreementType: 'EMPLOYMENT',
    label: 'Studio assistant rate',
    currency: 'USD',
    rateCents: 2500,
    effectiveFrom: 1_900_000_000
  }, actor);
  assert.equal(agreement.agreement_type, 'EMPLOYMENT');
  assert.equal(agreement.rate_cents, 2500);
  const replayAgreement = await createArtisanAgreement(DB, {
    requestId: 'artisan-agreement-create-0001',
    participantId: person.participant_id,
    agreementType: 'EMPLOYMENT',
    label: 'Studio assistant rate',
    currency: 'USD',
    rateCents: 2500,
    effectiveFrom: 1_900_000_000
  }, actor);
  assert.equal(replayAgreement.idempotent, true);
  assert.equal(replayAgreement.agreement_id, agreement.agreement_id);
  const pending = await createArtisanEarningsEntry(DB, {
    requestId: 'artisan-earnings-create-0001',
    participantId: person.participant_id,
    agreementId: agreement.agreement_id,
    sourceType: 'TIME',
    sourceId: 'artisan-time-source-0001',
    amountCents: 5000,
    plainStatus: 'Pending review. Not paid yet.'
  }, actor);
  assert.equal(pending.status, 'PENDING');
  assert.equal(pending.verified_paid, false);
  assert.equal(pending.amount_cents, 5000);
  const listed = await listArtisanEarnings(DB, person.participant_id);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].verified_paid, false);
  assert.equal(listed.items[0].plain_status.includes('Not paid'), true);
  await assert.rejects(() => createArtisanEarningsEntry(DB, {
    requestId: 'artisan-earnings-create-0002',
    participantId: person.participant_id,
    agreementId: agreement.agreement_id,
    sourceType: 'TIME',
    sourceId: 'artisan-time-source-0001',
    amountCents: 5000
  }, actor), (error) => error.status === 409 && error.details?.code === 'ARTISAN_EARNINGS_DUPLICATE');

  // SRC-06-F015: period review never marks unconfirmed amounts paid; evidence required.
  const pendingReview = await reviewArtisanEarnings(DB, {
    participantId: person.participant_id
  }, actor);
  assert.equal(pendingReview.estimated_minor, 5000);
  assert.equal(pendingReview.approved_gross_minor, 0);
  assert.equal(pendingReview.verified_paid_minor, 0);
  assert.equal(pendingReview.unconfirmed_never_marked_paid, true);
  assert.equal(pendingReview.live_payroll_executed, false);
  assert.equal(pendingReview.status, 'ESTIMATED_PENDING');

  await assert.rejects(() => markArtisanEarningsPaid(DB, {
    requestId: 'artisan-earnings-paid-too-soon-0001',
    earningsId: pending.earnings_id,
    paymentEvidenceDate: 1_900_000_100
  }, actor), (error) => error.status === 409);

  const approved = await approveArtisanEarningsEntry(DB, {
    requestId: 'artisan-earnings-approve-0001',
    earningsId: pending.earnings_id
  }, actor);
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.verified_paid, false);
  assert.equal(approved.live_payroll_executed, false);

  const approvedReview = await reviewArtisanEarnings(DB, {
    participantId: person.participant_id
  }, actor);
  assert.equal(approvedReview.estimated_minor, 0);
  assert.equal(approvedReview.approved_gross_minor, 5000);
  assert.equal(approvedReview.verified_paid_minor, 0);
  assert.equal(approvedReview.status, 'APPROVED_PENDING_PAYMENT');

  await assert.rejects(() => markArtisanEarningsPaid(DB, {
    requestId: 'artisan-earnings-paid-no-date-0001',
    earningsId: pending.earnings_id
  }, actor), (error) => error.status === 400);

  const paid = await markArtisanEarningsPaid(DB, {
    requestId: 'artisan-earnings-paid-0001',
    earningsId: pending.earnings_id,
    paymentEvidenceDate: 1_900_000_100
  }, actor);
  assert.equal(paid.status, 'PAID');
  assert.equal(paid.verified_paid, true);
  assert.equal(paid.live_payroll_executed, false);
  assert.equal(paid.payment_evidence_date, 1_900_000_100);

  const paidReview = await reviewArtisanEarnings(DB, {
    participantId: person.participant_id
  }, actor);
  assert.equal(paidReview.estimated_minor, 0);
  assert.equal(paidReview.approved_gross_minor, 0);
  assert.equal(paidReview.verified_paid_minor, 5000);
  assert.equal(paidReview.status, 'VERIFIED_PAID');
  assert.equal(paidReview.items[0].verified_paid, true);

  await assert.rejects(() => reviewArtisanEarnings(DB, {
    participantId: person.participant_id
  }, {subject: 'other-subject-0001', ownerSubject: 'owner-subject-9999'}), (error) => error.status === 403);

  const opened = await getArtisanEarningsEntry(DB, paid.earnings_id, actor);
  assert.equal(opened.status, 'PAID');
  assert.equal(opened.live_payroll_executed, false);
  await assert.rejects(() => getArtisanEarningsEntry(DB, paid.earnings_id, {
    subject: 'other-subject-0001',
    ownerSubject: 'owner-subject-9999'
  }), (error) => error.status === 403);
  await assert.rejects(() => getArtisanEarningsEntry(DB, 'artisan-earn-missing-00000001', actor), (error) => error.status === 404);
});
