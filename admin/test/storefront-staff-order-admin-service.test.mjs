import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {seedCatholicCustomerOrder} from '../src/storefront-customer-order-service.js';
import {
  exportCatholicStaffOrders,
  listCatholicStaffOrderAudit,
  listCatholicStaffOrders,
  updateCatholicStaffFulfillment
} from '../src/storefront-staff-order-admin-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
const buyer = {subject: 'buyer-subject-0001'};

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
    requestId: 'staff-seed-0001',
    orderRef: 'STAFF-ORDER-0001',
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

test('T-COM-29 staff fulfills Catholic snapshots, cannot move storefront, and never refunds', async () => {
  const DB = await readyDatabase();
  await seedCatholicCustomerOrder(DB, orderInput(), owner);

  await assert.rejects(() => listCatholicStaffOrders(DB, {storefrontKey: 'HEBREW_JEWISH'}, owner), (error) => error.status === 403);

  const listed = await listCatholicStaffOrders(DB, {storefrontKey: 'CATHOLIC_CHRISTIAN'}, owner);
  assert.equal(listed.hebrew_orders_invented, false);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(listed.items[0].fulfillment_state, 'PROCESSING');
  assert.equal(listed.live_refund_executed, false);

  await assert.rejects(() => updateCatholicStaffFulfillment(DB, {
    requestId: 'staff-ops-refund-0001',
    orderRef: 'STAFF-ORDER-0001',
    expectedVersion: 1,
    fulfillmentState: 'SHIPPED',
    staffRole: 'OPERATIONS',
    executeRefund: true
  }, owner), (error) => error.status === 403);

  await assert.rejects(() => updateCatholicStaffFulfillment(DB, {
    requestId: 'staff-finance-refund-0001',
    orderRef: 'STAFF-ORDER-0001',
    expectedVersion: 1,
    fulfillmentState: 'SHIPPED',
    staffRole: 'FINANCE',
    executeRefund: true
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => updateCatholicStaffFulfillment(DB, {
    requestId: 'staff-move-0001',
    orderRef: 'STAFF-ORDER-0001',
    expectedVersion: 1,
    fulfillmentState: 'SHIPPED',
    targetStorefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 400);

  const shipped = await updateCatholicStaffFulfillment(DB, {
    requestId: 'staff-ship-0001',
    orderRef: 'STAFF-ORDER-0001',
    expectedVersion: 1,
    fulfillmentState: 'SHIPPED',
    staffRole: 'OPERATIONS',
    note: 'Carrier label recorded locally. Live email no.'
  }, owner);
  assert.equal(shipped.fulfillment_state, 'SHIPPED');
  assert.equal(shipped.storefront_moved, false);
  assert.equal(shipped.live_email_sent, false);
  assert.equal(shipped.version, 2);

  const replay = await updateCatholicStaffFulfillment(DB, {
    requestId: 'staff-ship-0001',
    orderRef: 'STAFF-ORDER-0001',
    expectedVersion: 1,
    fulfillmentState: 'SHIPPED',
    staffRole: 'OPERATIONS',
    note: 'Carrier label recorded locally. Live email no.'
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.fulfillment_state, 'SHIPPED');

  const audit = await listCatholicStaffOrderAudit(DB, 'STAFF-ORDER-0001', owner);
  assert.equal(audit.items.length, 1);
  assert.equal(audit.items[0].from_fulfillment, 'PROCESSING');
  assert.equal(audit.items[0].to_fulfillment, 'SHIPPED');
  assert.equal(audit.items[0].storefront_moved, false);

  const exported = await exportCatholicStaffOrders(DB, {
    requestId: 'staff-export-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN'
  }, owner);
  assert.equal(exported.item_count, 1);
  assert.equal(exported.items[0].fulfillment_state, 'SHIPPED');
  assert.equal(exported.hebrew_orders_invented, false);
  assert.equal(exported.live_email_sent, false);
  assert.doesNotMatch(JSON.stringify(exported), /buyer-subject-0001/);
});
