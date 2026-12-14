import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  confirmRosaryMemorialSandboxDonation,
  createRosaryMemorialCampaign,
  getRosaryMemorialDonationStatus,
  publishRosaryMemorialCampaign,
  requestRosaryMemorialRefundReview,
  startRosaryMemorialSandboxCheckout
} from '../src/rosary-memorial-donation-service.js';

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

test('rosary memorial sandbox checkout never charges prayer or live payment', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const campaign = await createRosaryMemorialCampaign(DB, {
    requestId: 'rosary-camp-0001',
    organizationId: 'rosary-org-0001',
    publicSlug: 'anna-memorial',
    title: 'Anna Memorial Lights',
    beneficiaryLabel: 'Parish memorial fund',
    purpose: 'Support parish memorial candles'
  }, owner);
  assert.equal(campaign.status, 'DRAFT');
  assert.equal(campaign.live_eligible, false);

  const published = await publishRosaryMemorialCampaign(DB, {
    requestId: 'rosary-camp-publish-0001',
    campaignId: campaign.campaign_id
  }, owner);
  assert.equal(published.status, 'PUBLISHED');

  await assert.rejects(() => startRosaryMemorialSandboxCheckout(DB, {
    requestId: 'rosary-don-prayer-0001',
    campaignId: campaign.campaign_id,
    amountMinor: 2500,
    currency: 'USD',
    chargeForPrayer: true
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => startRosaryMemorialSandboxCheckout(DB, {
    requestId: 'rosary-don-wrong-org-0001',
    campaignId: campaign.campaign_id,
    organizationId: 'other-org-0001',
    amountMinor: 2500,
    currency: 'USD'
  }, owner), (error) => error.status === 403);

  const pending = await startRosaryMemorialSandboxCheckout(DB, {
    requestId: 'rosary-don-0001',
    campaignId: campaign.campaign_id,
    amountMinor: 2500,
    currency: 'USD'
  }, owner);
  assert.equal(pending.status, 'PENDING');
  assert.equal(pending.live_payment_executed, false);
  assert.equal(pending.prayer_charged, false);

  const replay = await startRosaryMemorialSandboxCheckout(DB, {
    requestId: 'rosary-don-0001',
    campaignId: campaign.campaign_id,
    amountMinor: 2500,
    currency: 'USD'
  }, owner);
  assert.equal(replay.idempotent, true);

  const confirmed = await confirmRosaryMemorialSandboxDonation(DB, {
    requestId: 'rosary-don-confirm-0001',
    donationId: pending.donation_id,
    providerRef: pending.provider_ref
  }, owner);
  assert.equal(confirmed.status, 'CONFIRMED');
  assert.equal(confirmed.live_payment_executed, false);

  const status = await getRosaryMemorialDonationStatus(DB, pending.donation_id);
  assert.equal(status.status, 'CONFIRMED');

  const refund = await requestRosaryMemorialRefundReview(DB, {
    requestId: 'rosary-don-refund-0001',
    donationId: pending.donation_id
  }, owner);
  assert.equal(refund.status, 'REFUND_REVIEW');
  assert.equal(refund.live_refund_executed, false);
  assert.equal(refund.automatic_refund, false);
});
