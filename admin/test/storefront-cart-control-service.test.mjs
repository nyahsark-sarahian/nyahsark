import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getCartControl,
  listCartControls,
  quoteCatholicConfiguration,
  recordCartControlEvent,
  recordCartControlRecovery,
  reserveCatholicSharedStock,
  runStorefrontReconciliation,
  seedCatholicSharedSku
} from '../src/storefront-cart-control-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL('../migrations/' + name, import.meta.url), 'utf8')
]));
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

test('COM-T30 Catholic shared stock, quotes, recovery, and per-store reconciliation stay sandbox-only', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  await assert.rejects(() => seedCatholicSharedSku(DB, {
    requestId: 'cctrl-seed-hebrew-0001',
    skuCode: 'ROSARY-SANDBOX-001',
    onHandUnits: 1,
    storefrontKey: 'HEBREW_JEWISH'
  }, buyer), (error) => error.status === 403);

  await assert.rejects(() => seedCatholicSharedSku(DB, {
    requestId: 'cctrl-seed-pay-0001',
    skuCode: 'ROSARY-SANDBOX-001',
    onHandUnits: 1,
    livePaymentExecuted: true
  }, buyer), (error) => error.status === 400);

  const seeded = await seedCatholicSharedSku(DB, {
    requestId: 'cctrl-seed-sku-0001',
    skuCode: 'ROSARY-SANDBOX-001',
    onHandUnits: 1
  }, buyer);
  assert.equal(seeded.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(seeded.on_hand_units, 1);
  assert.equal(seeded.available_units, 1);
  assert.equal(seeded.hebrew_goods_invented, false);
  assert.equal(seeded.merge_performed, false);
  assert.equal(seeded.hebrew_cart_preserved, true);

  const replaySeed = await seedCatholicSharedSku(DB, {
    requestId: 'cctrl-seed-sku-0001',
    skuCode: 'ROSARY-SANDBOX-001',
    onHandUnits: 1
  }, buyer);
  assert.equal(replaySeed.idempotent, true);
  assert.equal(replaySeed.sku_id, seeded.sku_id);

  const reserved = await reserveCatholicSharedStock(DB, {
    requestId: 'cctrl-reserve-0001',
    skuId: seeded.sku_id,
    quantity: 1
  }, buyer);
  assert.equal(reserved.status, 'ACTIVE');
  assert.equal(reserved.available_units, 0);
  assert.equal(reserved.live_payment_executed, false);

  await assert.rejects(() => reserveCatholicSharedStock(DB, {
    requestId: 'cctrl-reserve-oversell',
    skuId: seeded.sku_id,
    quantity: 1
  }, buyer), (error) => error.status === 409);

  await assert.rejects(() => reserveCatholicSharedStock(DB, {
    requestId: 'cctrl-reserve-hebrew',
    skuId: seeded.sku_id,
    quantity: 1,
    storefrontKey: 'HEBREW_JEWISH'
  }, buyer), (error) => error.status === 403);

  const quoted = await quoteCatholicConfiguration(DB, {
    requestId: 'cctrl-quote-0001',
    skuId: seeded.sku_id,
    configurationLabel: 'Unframed 8x10',
    merchandiseCents: 10000
  }, buyer);
  assert.equal(quoted.tax_cents, 800);
  assert.equal(quoted.shipping_cents, 1500);
  assert.equal(quoted.total_cents, 12300);
  assert.equal(quoted.live_payment_executed, false);

  const timeout = await recordCartControlEvent(DB, {
    requestId: 'cctrl-event-timeout',
    reservationId: reserved.reservation_id,
    kind: 'TIMEOUT',
    providerEventKey: 'prov-evt-timeout-0001'
  }, buyer);
  assert.equal(timeout.kind, 'TIMEOUT');
  assert.equal(timeout.reservation_status, 'ACTIVE');
  assert.equal(timeout.live_payment_executed, false);

  const duplicate = await recordCartControlEvent(DB, {
    requestId: 'cctrl-event-timeout',
    reservationId: reserved.reservation_id,
    kind: 'TIMEOUT',
    providerEventKey: 'prov-evt-timeout-0001'
  }, buyer);
  assert.equal(duplicate.idempotent, true);

  const cancelled = await recordCartControlRecovery(DB, {
    requestId: 'cctrl-recover-cancel',
    reservationId: reserved.reservation_id,
    kind: 'CANCELLATION',
    providerEventKey: 'prov-evt-cancel-0001'
  }, buyer);
  assert.equal(cancelled.kind, 'CANCELLATION');
  assert.equal(cancelled.reservation_status, 'RELEASED');

  await assert.rejects(() => recordCartControlEvent(DB, {
    requestId: 'cctrl-event-ooo',
    reservationId: reserved.reservation_id,
    kind: 'COMMIT',
    providerEventKey: 'prov-evt-commit-late-01'
  }, buyer), (error) => error.status === 409);

  const reservedAgain = await reserveCatholicSharedStock(DB, {
    requestId: 'cctrl-reserve-0002',
    skuId: seeded.sku_id,
    quantity: 1
  }, buyer);
  const failedShip = await recordCartControlRecovery(DB, {
    requestId: 'cctrl-recover-ship',
    reservationId: reservedAgain.reservation_id,
    kind: 'FAILED_SHIPMENT',
    providerEventKey: 'prov-evt-fail-ship-0001'
  }, buyer);
  assert.equal(failedShip.kind, 'FAILED_SHIPMENT');
  assert.equal(failedShip.live_carrier_tracking, false);
  assert.equal(failedShip.tracking_invented, false);
  assert.equal(failedShip.reservation_status, 'ACTIVE');

  const catholicRecon = await runStorefrontReconciliation(DB, {
    requestId: 'cctrl-recon-catholic',
    storefrontKey: 'CATHOLIC_CHRISTIAN'
  }, buyer);
  assert.equal(catholicRecon.status, 'BALANCED');
  assert.equal(catholicRecon.sku_count, 1);
  assert.equal(catholicRecon.reserved_units, 1);
  assert.equal(catholicRecon.live_refund_executed, false);
  assert.equal(catholicRecon.merge_performed, false);

  const hebrewRecon = await runStorefrontReconciliation(DB, {
    requestId: 'cctrl-recon-hebrew',
    storefrontKey: 'HEBREW_JEWISH'
  }, buyer);
  assert.equal(hebrewRecon.storefront_key, 'HEBREW_JEWISH');
  assert.equal(hebrewRecon.sku_count, 0);
  assert.equal(hebrewRecon.reserved_units, 0);
  assert.equal(hebrewRecon.hebrew_goods_invented, false);
  assert.equal(hebrewRecon.status, 'BALANCED');

  const listed = await listCartControls(DB, buyer);
  assert.equal(listed.catholic_cart_preserved, true);
  assert.equal(listed.hebrew_cart_preserved, true);
  assert.equal(listed.merge_performed, false);
  assert.equal(listed.skus.length, 1);
  assert.equal(listed.contexts.length, 2);

  const item = await getCartControl(DB, seeded.sku_id, buyer);
  assert.equal(item.sku_code, 'ROSARY-SANDBOX-001');
  await assert.rejects(() => getCartControl(DB, 'cstock-missing-control-0001', buyer), (error) => error.status === 404);
});
