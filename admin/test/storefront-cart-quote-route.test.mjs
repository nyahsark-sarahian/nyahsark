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
const CAPABILITY = Buffer.alloc(32, 11).toString('base64url');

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

test('Catholic cart-to-quote route is reachable and Hebrew commerce stays unavailable', async () => {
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
    body: JSON.stringify({idempotency_key: 'public-quote-open-0001'})
  }), env);
  assert.equal(open.status, 201);
  const cart = await open.json();
  const quoted = await entrypoint.default.fetch(new Request(
    origin + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(cart.cart_id)}/quote`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Nyahsark-Cart-Capability': CAPABILITY
      },
      body: JSON.stringify({
        idempotency_key: 'public-cart-quote-0001',
        expected_version: cart.version
      })
    }
  ), env);
  // Empty cart is a typed commerce refusal, not a missing route.
  assert.equal(quoted.status, 409);
  assert.match((await quoted.json()).error || '', /empty|Cart/i);

  const hebrewOpen = await entrypoint.default.fetch(new Request(origin + '/api/storefronts/hebrew-jewish/cart', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Nyahsark-Cart-Capability': CAPABILITY
    },
    body: JSON.stringify({idempotency_key: 'public-quote-hebrew-open-0001'})
  }), env);
  assert.equal(hebrewOpen.status, 201);
  const hebrewCart = await hebrewOpen.json();
  const hebrewQuoted = await entrypoint.default.fetch(new Request(
    origin + `/api/storefronts/hebrew-jewish/cart/${encodeURIComponent(hebrewCart.cart_id)}/quote`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Nyahsark-Cart-Capability': CAPABILITY
      },
      body: JSON.stringify({
        idempotency_key: 'public-hebrew-cart-quote-0001',
        expected_version: hebrewCart.version
      })
    }
  ), env);
  assert.equal(hebrewQuoted.status, 503);
});
