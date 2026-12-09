import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  assertCartSwitchPreservation,
  buildCheckoutContext,
  upsertCheckoutShippingOption,
  upsertCheckoutTaxProfile
} from '../src/storefront-checkout-context-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const OWNER = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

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

test('Catholic checkout context seals shipping/tax and cart switch never merges', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  await assert.rejects(() => upsertCheckoutShippingOption(DB, {
    requestId: 'cctx-ship-hebr-0001',
    storefrontKey: 'HEBREW_JEWISH',
    optionCode: 'ground',
    label: 'Ground',
    amountCents: 800
  }, OWNER), /Storefront commerce is not available/);

  const shipping = await upsertCheckoutShippingOption(DB, {
    requestId: 'cctx-ship-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    optionCode: 'ground',
    label: 'Ground',
    amountCents: 800
  }, OWNER);
  const tax = await upsertCheckoutTaxProfile(DB, {
    requestId: 'cctx-tax-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    regionCode: 'US-NJ',
    rateBps: 662
  }, OWNER);

  const context = await buildCheckoutContext(DB, {
    requestId: 'cctx-build-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    cartCapabilityDigest: 'a'.repeat(64),
    shippingOptionId: shipping.shipping_option_id,
    taxProfileId: tax.tax_profile_id,
    merchandiseCents: 10000
  }, OWNER);
  assert.equal(context.shipping_cents, 800);
  assert.equal(context.tax_cents, 662);
  assert.equal(context.grand_total_cents, 11462);
  assert.equal(context.storefront_key, 'CATHOLIC_CHRISTIAN');

  await assert.rejects(() => assertCartSwitchPreservation(DB, {
    requestId: 'cctx-switch-merge-0001',
    fromStorefrontKey: 'CATHOLIC_CHRISTIAN',
    toStorefrontKey: 'HEBREW_JEWISH',
    mergeRequested: true
  }, OWNER), /merge across storefronts is not allowed/);

  const switched = await assertCartSwitchPreservation(DB, {
    requestId: 'cctx-switch-0001',
    fromStorefrontKey: 'CATHOLIC_CHRISTIAN',
    toStorefrontKey: 'HEBREW_JEWISH'
  }, OWNER);
  assert.equal(switched.other_cart_preserved, true);
  assert.equal(switched.merge_performed, false);
  assert.equal(switched.discard_performed, false);
});
