import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  decideCatholicReturnReview,
  getCatholicCustomerOperation,
  getCatholicCustomerOrder,
  listCatholicReturnReviews,
  requestCatholicReturnReview,
  seedCatholicCustomerOrder
} from '../src/storefront-customer-order-service.js';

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

async function readyDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  return DB;
}

const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
const buyer = {subject: 'buyer-subject-0001'};
const other = {subject: 'buyer-subject-0002'};

function orderInput(overrides = {}) {
  return {
    requestId: 'cord-seed-0001',
    orderRef: 'DEMO-ORDER-0001',
    customerSubject: buyer.subject,
    currency: 'USD',
    financialState: 'PENDING',
    fulfillmentState: 'PROCESSING',
    merchandiseSubtotalCents: 10000,
    shippingCents: 1500,
    taxCents: 800,
    totalCents: 12300,
    lines: [{title: 'Sale-ready artwork', configuration_label: 'Unframed', seller_display_name: 'Synthetic Seller Studio', quantity: 1, line_total_cents: 10000}],
    recipientNameMasked: 'M•••• G••••',
    recipientEmailMasked: 'm••••@example.com',
    recipientLocality: 'New York',
    recipientRegion: 'NY',
    recipientCountry: 'US',
    sellerDisplayName: 'Synthetic Seller Studio',
    ...overrides
  };
}

test('T-WEB-04 customer orders stay Catholic, pending is not paid, and other buyers cannot enumerate', async () => {
  const DB = await readyDatabase();
  await assert.rejects(() => seedCatholicCustomerOrder(DB, orderInput({
    requestId: 'cord-seed-hebrew-0001',
    storefrontKey: 'HEBREW_JEWISH'
  }), owner), (error) => error.status === 403);
  await assert.rejects(() => seedCatholicCustomerOrder(DB, orderInput({
    requestId: 'cord-seed-live-0001',
    liveRefundExecuted: true
  }), owner), (error) => error.status === 400);

  const seeded = await seedCatholicCustomerOrder(DB, orderInput(), owner);
  assert.equal(seeded.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(seeded.paid, false);
  assert.equal(seeded.pending_not_paid, true);
  assert.equal(seeded.live_refund_executed, false);

  const replay = await seedCatholicCustomerOrder(DB, orderInput(), owner);
  assert.equal(replay.idempotent, true);

  const order = await getCatholicCustomerOrder(DB, 'DEMO-ORDER-0001', buyer);
  assert.equal(order.financial_state, 'PENDING');
  assert.equal(order.pending_not_paid, true);
  assert.equal(order.paid, false);
  assert.equal(order.return_review.state, 'NONE');
  assert.equal(JSON.stringify(order).includes('private@example.com'), false);
  await assert.rejects(() => getCatholicCustomerOrder(DB, 'DEMO-ORDER-0001', other), (error) => error.status === 404);
});

test('T-WEB-04 return review uses one identity, refuses refunds, and admin decide never executes money', async () => {
  const DB = await readyDatabase();
  await seedCatholicCustomerOrder(DB, orderInput(), owner);

  await assert.rejects(() => requestCatholicReturnReview(DB, {
    requestId: 'cord-review-refund-0001',
    orderRef: 'DEMO-ORDER-0001',
    expectedVersion: 1,
    resolution: 'REFUND',
    details: 'Please refund this immediately.'
  }, buyer), (error) => error.status === 400);

  await assert.rejects(() => requestCatholicReturnReview(DB, {
    requestId: 'cord-review-stale-0001',
    orderRef: 'DEMO-ORDER-0001',
    expectedVersion: 9,
    resolution: 'RETURN_REVIEW',
    details: 'Please review the current seller terms.'
  }, buyer), (error) => error.status === 409);

  const requested = await requestCatholicReturnReview(DB, {
    requestId: 'cord-review-0001',
    orderRef: 'DEMO-ORDER-0001',
    expectedVersion: 1,
    resolution: 'RETURN_REVIEW',
    details: 'Please review the current seller terms.'
  }, buyer);
  assert.equal(requested.status, 'received');
  assert.equal(requested.live_refund_executed, false);
  assert.match(requested.operation_reference, /^RETURN-OP-/);

  const replay = await requestCatholicReturnReview(DB, {
    requestId: 'cord-review-0001',
    orderRef: 'DEMO-ORDER-0001',
    expectedVersion: 1,
    resolution: 'RETURN_REVIEW',
    details: 'Please review the current seller terms.'
  }, buyer);
  assert.equal(replay.idempotent, true);

  await assert.rejects(() => requestCatholicReturnReview(DB, {
    requestId: 'cord-review-dup-0001',
    orderRef: 'DEMO-ORDER-0001',
    expectedVersion: 1,
    resolution: 'QUESTION',
    details: 'A second overlapping question should not open.'
  }, buyer), (error) => error.status === 409);

  const loaded = await getCatholicCustomerOrder(DB, 'DEMO-ORDER-0001', buyer);
  assert.equal(loaded.return_review.state, 'REQUESTED');
  const operation = await getCatholicCustomerOperation(DB, requested.operation_reference, buyer);
  assert.equal(operation.status, 'processing');
  await assert.rejects(
    () => getCatholicCustomerOperation(DB, requested.operation_reference, other),
    (error) => error.status === 404
  );

  const queue = await listCatholicReturnReviews(DB, owner);
  assert.equal(queue.items.length, 1);
  assert.equal(queue.items[0].pending_not_paid, true);
  assert.equal(queue.live_refund_executed, false);

  await assert.rejects(() => decideCatholicReturnReview(DB, {
    requestId: 'cord-decide-live-0001',
    reviewId: requested.review_id,
    decision: 'APPROVED',
    executeRefund: true
  }, owner), (error) => error.status === 400);

  const decided = await decideCatholicReturnReview(DB, {
    requestId: 'cord-decide-0001',
    reviewId: requested.review_id,
    decision: 'APPROVED',
    decisionNote: 'Human review recorded. No refund executed.'
  }, owner);
  assert.equal(decided.state, 'APPROVED');
  assert.equal(decided.live_refund_executed, false);
});
