import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  createOffertoryDonationIntent,
  createOffertoryFund
} from '../src/offertory-donation-intent-service.js';
import {
  approveOffertoryDonationRefund,
  ingestOffertoryProviderEvent,
  reconcileOffertorySettlement,
  requestOffertoryDonationRefund
} from '../src/offertory-transaction-integrity-service.js';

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

test('provider events, settlement mismatch, and refunds stay local with live blocked', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const donor = {subject: 'donor-subject-0001', ownerSubject: 'owner-subject-0001'};

  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-tx-0001',
    publicSlug: 'st-tx-integrity',
    displayName: 'St Transaction',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Owner entry',
    sourceAsOf: 1_900_000_000
  }, actor);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-tx-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, actor);
  const intent = await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-intent-tx-0001',
    fundId: fund.fund_id,
    donorSubject: donor.subject,
    amountCents: 5000
  }, donor);

  await assert.rejects(() => ingestOffertoryProviderEvent(DB, {
    requestId: 'offertory-provider-event-other-0001',
    parishId: parish.parish_id,
    providerEventId: 'prov-evt-other-0001',
    eventType: 'CAPTURE',
    amountCents: 5000,
    currencyCode: 'USD',
    providerAccountRef: 'prov-acct-parish-1',
    occurredAt: 1_900_000_100
  }, {subject: 'other-subject-0001', ownerSubject: 'owner-subject-0001'}), (error) => error.status === 403);

  const rejectedCurrency = await ingestOffertoryProviderEvent(DB, {
    requestId: 'offertory-provider-event-eur-0001',
    parishId: parish.parish_id,
    providerEventId: 'prov-evt-eur-0001',
    eventType: 'CAPTURE',
    amountCents: 5000,
    currencyCode: 'EUR',
    providerAccountRef: 'prov-acct-parish-1',
    occurredAt: 1_900_000_100
  }, actor);
  assert.equal(rejectedCurrency.status, 'REJECTED_CURRENCY');
  assert.equal(rejectedCurrency.live_applied, false);

  const capture = await ingestOffertoryProviderEvent(DB, {
    requestId: 'offertory-provider-event-cap-0001',
    parishId: parish.parish_id,
    providerEventId: 'prov-evt-cap-0001',
    donationIntentId: intent.intent_id,
    eventType: 'CAPTURE',
    amountCents: 5000,
    currencyCode: 'USD',
    providerAccountRef: 'prov-acct-parish-1',
    occurredAt: 1_900_000_200
  }, actor);
  assert.equal(capture.status, 'ACCEPTED');
  assert.equal(capture.live_applied, false);
  assert.equal(capture.donation_intent_id, intent.intent_id);

  const captureReplay = await ingestOffertoryProviderEvent(DB, {
    requestId: 'offertory-provider-event-cap-0001',
    parishId: parish.parish_id,
    providerEventId: 'prov-evt-cap-0001',
    donationIntentId: intent.intent_id,
    eventType: 'CAPTURE',
    amountCents: 5000,
    currencyCode: 'USD',
    providerAccountRef: 'prov-acct-parish-1',
    occurredAt: 1_900_000_200
  }, actor);
  assert.equal(captureReplay.idempotent, true);
  assert.equal(captureReplay.event_id, capture.event_id);

  const duplicate = await ingestOffertoryProviderEvent(DB, {
    requestId: 'offertory-provider-event-dup-0001',
    parishId: parish.parish_id,
    providerEventId: 'prov-evt-cap-0001',
    eventType: 'CAPTURE',
    amountCents: 5000,
    currencyCode: 'USD',
    providerAccountRef: 'prov-acct-parish-1',
    occurredAt: 1_900_000_250
  }, actor);
  assert.equal(duplicate.status, 'REJECTED_DUPLICATE');
  assert.equal(duplicate.live_applied, false);

  const outOfOrder = await ingestOffertoryProviderEvent(DB, {
    requestId: 'offertory-provider-event-order-0001',
    parishId: parish.parish_id,
    providerEventId: 'prov-evt-settle-early-0001',
    eventType: 'SETTLEMENT',
    amountCents: 4900,
    currencyCode: 'USD',
    providerAccountRef: 'prov-acct-parish-1',
    occurredAt: 1_900_000_150
  }, actor);
  assert.equal(outOfOrder.status, 'REJECTED_ORDER');
  assert.equal(outOfOrder.live_applied, false);

  const matched = await reconcileOffertorySettlement(DB, {
    requestId: 'offertory-settle-match-0001',
    parishId: parish.parish_id,
    providerAccountRef: 'prov-acct-parish-1',
    expectedNetCents: 4900,
    actualNetCents: 4900
  }, actor);
  assert.equal(matched.status, 'MATCHED');
  assert.equal(matched.live_settled, false);
  assert.equal(matched.discrepancy_cents, 0);

  const mismatch = await reconcileOffertorySettlement(DB, {
    requestId: 'offertory-settle-mismatch-0001',
    parishId: parish.parish_id,
    providerAccountRef: 'prov-acct-parish-1',
    expectedNetCents: 4900,
    actualNetCents: 4800
  }, actor);
  assert.equal(mismatch.status, 'MISMATCH');
  assert.equal(mismatch.discrepancy_cents, -100);
  assert.equal(mismatch.live_settled, false);

  await assert.rejects(() => requestOffertoryDonationRefund(DB, {
    requestId: 'offertory-refund-over-0001',
    donationIntentId: intent.intent_id,
    requestedCents: 6000,
    reasonSummary: 'Over amount'
  }, actor), (error) => error.status === 409);

  const refund = await requestOffertoryDonationRefund(DB, {
    requestId: 'offertory-refund-req-0001',
    donationIntentId: intent.intent_id,
    requestedCents: 2500,
    reasonSummary: 'Donor request'
  }, actor);
  assert.equal(refund.status, 'REQUESTED');
  assert.equal(refund.live_refund_executed, false);

  const approved = await approveOffertoryDonationRefund(DB, {
    requestId: 'offertory-refund-approve-0001',
    refundId: refund.refund_id,
    approvedCents: 2500
  }, actor);
  assert.equal(approved.status, 'BLOCKED_LIVE');
  assert.equal(approved.live_refund_executed, false);
  assert.equal(approved.provider_action, 'BLOCKED_LIVE');

  const approvedReplay = await approveOffertoryDonationRefund(DB, {
    requestId: 'offertory-refund-approve-0001',
    refundId: refund.refund_id,
    approvedCents: 2500
  }, actor);
  assert.equal(approvedReplay.idempotent, true);
  assert.equal(approvedReplay.refund_id, refund.refund_id);
});
