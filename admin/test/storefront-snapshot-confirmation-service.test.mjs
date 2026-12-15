import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {seedCatholicCustomerOrder} from '../src/storefront-customer-order-service.js';
import {
  getCatholicMemberOrderConfirmation,
  queueCatholicSnapshotConfirmation,
  retryCatholicSnapshotConfirmation
} from '../src/storefront-snapshot-confirmation-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
const buyer = {subject: 'buyer-subject-0001'};
const other = {subject: 'buyer-subject-0002'};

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

async function readyDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  return DB;
}

function orderInput(overrides = {}) {
  return {
    requestId: 'sconf-seed-0001',
    orderRef: 'CONF-ORDER-0001',
    customerSubject: buyer.subject,
    currency: 'USD',
    financialState: 'PAID',
    fulfillmentState: 'PROCESSING',
    merchandiseSubtotalCents: 10000,
    shippingCents: 1500,
    taxCents: 800,
    totalCents: 12300,
    lines: [{
      title: 'Sale-ready artwork',
      configuration_label: 'Unframed',
      seller_display_name: 'Synthetic Seller Studio',
      quantity: 1,
      line_total_cents: 10000
    }],
    recipientNameMasked: 'M•••• G••••',
    recipientEmailMasked: 'm••••@example.com',
    recipientLocality: 'New York',
    recipientRegion: 'NY',
    recipientCountry: 'US',
    sellerDisplayName: 'Synthetic Seller Studio',
    ...overrides
  };
}

test('T-COM-21 one Catholic confirmation per paid snapshot and retry does not duplicate or email', async () => {
  const DB = await readyDatabase();
  await seedCatholicCustomerOrder(DB, orderInput({
    requestId: 'sconf-pending-seed',
    orderRef: 'CONF-PENDING-0001',
    financialState: 'PENDING'
  }), owner);
  await seedCatholicCustomerOrder(DB, orderInput(), owner);

  await assert.rejects(() => queueCatholicSnapshotConfirmation(DB, {
    requestId: 'sconf-hebrew-0001',
    orderRef: 'CONF-ORDER-0001',
    storefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 403);

  await assert.rejects(() => queueCatholicSnapshotConfirmation(DB, {
    requestId: 'sconf-email-0001',
    orderRef: 'CONF-ORDER-0001',
    liveEmailSent: true
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => queueCatholicSnapshotConfirmation(DB, {
    requestId: 'sconf-pending-0001',
    orderRef: 'CONF-PENDING-0001'
  }, owner), (error) => error.status === 400);

  const queued = await queueCatholicSnapshotConfirmation(DB, {
    requestId: 'sconf-queue-0001',
    orderRef: 'CONF-ORDER-0001'
  }, owner);
  assert.equal(queued.status, 'QUEUED');
  assert.equal(queued.live_email_sent, false);

  const replay = await queueCatholicSnapshotConfirmation(DB, {
    requestId: 'sconf-queue-0001',
    orderRef: 'CONF-ORDER-0001'
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.confirmation_id, queued.confirmation_id);

  const retried = await retryCatholicSnapshotConfirmation(DB, {
    requestId: 'sconf-retry-0001',
    orderRef: 'CONF-ORDER-0001'
  }, owner);
  assert.equal(retried.status, 'RETRY_QUEUED');
  assert.equal(retried.duplicated, false);
  assert.equal(retried.live_email_sent, false);
  assert.equal(retried.confirmation_id, queued.confirmation_id);

  const member = await getCatholicMemberOrderConfirmation(DB, 'CONF-ORDER-0001', buyer);
  assert.equal(member.status, 'RETRY_QUEUED');
  assert.equal(member.live_email_sent, false);
  assert.equal(member.total_cents, 12300);
  assert.match(member.payload_summary, /no payment instrument data included/i);
  assert.doesNotMatch(JSON.stringify(member), /\b(?:cvv|cvc|pan)\b|card number/i);

  await assert.rejects(
    () => getCatholicMemberOrderConfirmation(DB, 'CONF-ORDER-0001', other),
    (error) => error.status === 404
  );

  const none = await getCatholicMemberOrderConfirmation(DB, 'CONF-PENDING-0001', buyer);
  assert.equal(none.status, 'NONE');
  assert.equal(none.live_email_sent, false);
});
