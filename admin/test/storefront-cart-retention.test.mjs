import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {getOrCreateStorefrontGuestCart} from '../src/storefront-cart-service.js';
import {expireAbandonedStorefrontCarts} from '../src/storefront-cart-retention-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

const CAPABILITY = Buffer.alloc(32, 7).toString('base64url');
const OTHER_CAPABILITY = Buffer.alloc(32, 9).toString('base64url');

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

test('abandoned cart expiration is per-storefront and never deletes or touches the other cart', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const catholic = await getOrCreateStorefrontGuestCart(DB, 'CATHOLIC_CHRISTIAN', CAPABILITY, {
    now: 1_900_000_000,
    activeTtlSeconds: 100,
    expirationPolicyVersion: 'retention-test-v1',
    idempotencyKey: 'open-catholic-retention-0001'
  });
  const jewish = await getOrCreateStorefrontGuestCart(DB, 'HEBREW_JEWISH', OTHER_CAPABILITY, {
    now: 1_900_000_000,
    activeTtlSeconds: 100,
    expirationPolicyVersion: 'retention-test-v1',
    idempotencyKey: 'open-jewish-retention-0001'
  });
  const catholicFresh = await getOrCreateStorefrontGuestCart(DB, 'CATHOLIC_CHRISTIAN', OTHER_CAPABILITY, {
    now: 1_900_000_000,
    activeTtlSeconds: 10_000,
    expirationPolicyVersion: 'retention-test-v1',
    idempotencyKey: 'open-catholic-fresh-0001'
  });

  const expired = await expireAbandonedStorefrontCarts(DB, {
    requestId: 'cart-retention-expire-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    asOf: 1_900_000_150
  }, owner);
  assert.equal(expired.expired_count, 1);
  assert.deepEqual(expired.expired_cart_ids, [catholic.cart_id]);
  assert.equal(expired.other_storefront_touched, false);
  assert.equal(expired.rows_deleted, false);

  assert.equal(
    sqlite.prepare('SELECT status FROM commerce_storefront_carts WHERE id=?').get(catholic.cart_id).status,
    'active'
  );
  assert.ok(
    sqlite.prepare('SELECT cart_id FROM commerce_cart_retention_marks WHERE cart_id=?').get(catholic.cart_id)
  );
  assert.equal(
    sqlite.prepare('SELECT cart_id FROM commerce_cart_retention_marks WHERE cart_id=?').get(catholicFresh.cart_id),
    undefined
  );
  assert.equal(
    sqlite.prepare('SELECT cart_id FROM commerce_cart_retention_marks WHERE cart_id=?').get(jewish.cart_id),
    undefined
  );
  assert.equal(
    sqlite.prepare('SELECT status FROM commerce_storefront_carts WHERE id=?').get(jewish.cart_id).status,
    'active'
  );

  const replay = await expireAbandonedStorefrontCarts(DB, {
    requestId: 'cart-retention-expire-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN',
    asOf: 1_900_000_150
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.expired_count, 1);
});
