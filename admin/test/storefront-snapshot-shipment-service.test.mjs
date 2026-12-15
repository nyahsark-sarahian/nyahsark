import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {seedCatholicCustomerOrder} from '../src/storefront-customer-order-service.js';
import {
  createCatholicSnapshotShipment,
  getCatholicMemberOrderShipment
} from '../src/storefront-snapshot-shipment-service.js';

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

test('T-COM-22 Catholic snapshot tracking denies strangers and refuses invented numbers', async () => {
  const DB = await readyDatabase();
  await seedCatholicCustomerOrder(DB, {
    requestId: 'sship-seed-0001',
    orderRef: 'SHIP-ORDER-0001',
    customerSubject: buyer.subject,
    currency: 'USD',
    financialState: 'PAID',
    fulfillmentState: 'PROCESSING',
    merchandiseSubtotalCents: 10000,
    shippingCents: 1500,
    taxCents: 800,
    totalCents: 12300,
    lines: [{title: 'Sale-ready artwork', quantity: 1, line_total_cents: 10000}],
    recipientNameMasked: 'M•••• G••••',
    recipientCountry: 'US'
  }, owner);

  const empty = await getCatholicMemberOrderShipment(DB, 'SHIP-ORDER-0001', buyer);
  assert.equal(empty.status, 'NONE');
  assert.equal(empty.tracking_reference_masked, '');
  assert.equal(empty.carrier_api_called, false);

  await assert.rejects(() => createCatholicSnapshotShipment(DB, {
    requestId: 'sship-invent-0001',
    orderRef: 'SHIP-ORDER-0001',
    carrierCode: 'UPS',
    trackingReference: 'UNKNOWN'
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => createCatholicSnapshotShipment(DB, {
    requestId: 'sship-hebrew-0001',
    orderRef: 'SHIP-ORDER-0001',
    carrierCode: 'UPS',
    trackingReference: '1Z999AA10123456784',
    storefrontKey: 'HEBREW_JEWISH'
  }, owner), (error) => error.status === 403);

  await assert.rejects(() => createCatholicSnapshotShipment(DB, {
    requestId: 'sship-live-0001',
    orderRef: 'SHIP-ORDER-0001',
    carrierCode: 'UPS',
    trackingReference: '1Z999AA10123456784',
    liveCarrierTracking: true
  }, owner), (error) => error.status === 400);

  const created = await createCatholicSnapshotShipment(DB, {
    requestId: 'sship-create-0001',
    orderRef: 'SHIP-ORDER-0001',
    carrierCode: 'UPS',
    trackingReference: '1Z999AA10123456784'
  }, owner);
  assert.equal(created.status, 'CREATED');
  assert.equal(created.tracking_reference_masked, '••••6784');
  assert.equal(created.carrier_api_called, false);
  assert.doesNotMatch(JSON.stringify(created), /1Z999AA10123456784/);

  const replay = await createCatholicSnapshotShipment(DB, {
    requestId: 'sship-create-0001',
    orderRef: 'SHIP-ORDER-0001',
    carrierCode: 'UPS',
    trackingReference: '1Z999AA10123456784'
  }, owner);
  assert.equal(replay.idempotent, true);

  const member = await getCatholicMemberOrderShipment(DB, 'SHIP-ORDER-0001', buyer);
  assert.equal(member.status, 'CREATED');
  assert.equal(member.tracking_reference_masked, '••••6784');
  assert.equal(member.live_carrier_tracking, false);
  assert.doesNotMatch(JSON.stringify(member), /1Z999AA10123456784/);

  await assert.rejects(
    () => getCatholicMemberOrderShipment(DB, 'SHIP-ORDER-0001', other),
    (error) => error.status === 404
  );
});
