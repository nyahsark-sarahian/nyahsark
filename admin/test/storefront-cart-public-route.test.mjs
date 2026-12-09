import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {register} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import {resetSchemaReadinessForTest} from '../src/schema.js';

register(new URL('./sql-text-loader.mjs', import.meta.url));
const entrypoint = await import('../src/entrypoint.js');
const {resetEntrypointReadinessForTest} = entrypoint;

const origin = 'https://nyahsark.com';
const CAPABILITY = Buffer.alloc(32, 7).toString('base64url');

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
  const wrap = (sql, values = []) => ({
    bind(...next) { return wrap(sql, next.map((value) => value instanceof ArrayBuffer ? new Uint8Array(value) : value)); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes), last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    sqlite,
    DB: {
      prepare(sql) { return wrap(sql); },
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
    }
  };
}

function environment(DB) {
  return {
    STAGING_ENABLED: 'yes',
    STOREFRONT_ORIGIN: origin,
    ADMIN_ORIGIN: 'https://thearkadmin.nyahsark.com',
    SARAH_AUTH_SUB: 'owner-subject-0001',
    DB
  };
}

test('exact-store guest cart open stays store-scoped and capability-bound', async () => {
  resetSchemaReadinessForTest();
  resetEntrypointReadinessForTest();
  const {DB} = database();
  const env = environment(DB);
  const open = await entrypoint.default.fetch(new Request(origin + '/api/storefronts/catholic-christian/cart', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Nyahsark-Cart-Capability': CAPABILITY
    },
    body: JSON.stringify({idempotency_key: 'public-open-cart-0001'})
  }), env);
  assert.equal(open.status, 201);
  const body = await open.json();
  assert.equal(body.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(open.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(typeof body.cart_id, 'string');
  assert.equal(Array.isArray(body.lines), true);

  const replay = await entrypoint.default.fetch(new Request(origin + '/api/storefronts/catholic-christian/cart', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Nyahsark-Cart-Capability': CAPABILITY
    },
    body: JSON.stringify({idempotency_key: 'public-open-cart-0001'})
  }), env);
  assert.equal(replay.status, 200);
  assert.equal((await replay.json()).cart_id, body.cart_id);

  const hebrew = await entrypoint.default.fetch(new Request(origin + '/api/storefronts/hebrew-jewish/cart', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Nyahsark-Cart-Capability': CAPABILITY
    },
    body: JSON.stringify({idempotency_key: 'public-open-cart-0001'})
  }), env);
  assert.equal(hebrew.status, 201);
  const hebrewBody = await hebrew.json();
  assert.equal(hebrewBody.storefront_key, 'HEBREW_JEWISH');
  assert.notEqual(hebrewBody.cart_id, body.cart_id);

  const read = await entrypoint.default.fetch(new Request(origin + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(body.cart_id)}`, {
    headers: {'X-Nyahsark-Cart-Capability': CAPABILITY}
  }), env);
  assert.equal(read.status, 200);
  assert.equal((await read.json()).cart_id, body.cart_id);

  const missingCapability = await entrypoint.default.fetch(new Request(origin + '/api/storefronts/catholic-christian/cart', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: JSON.stringify({idempotency_key: 'public-open-cart-0002'})
  }), env);
  assert.equal(missingCapability.status, 404);
});
