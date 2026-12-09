import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name,readFileSync(new URL(`../migrations/${name}`, import.meta.url),'utf8')
]));
const CART_MIGRATION = migrationSql['0015_storefront_server_carts.sql'];
const ENTRYPOINT_SOURCE = readFileSync(new URL('../src/entrypoint.js', import.meta.url),'utf8');
const SERVICE_SOURCE = readFileSync(new URL('../src/storefront-cart-service.js', import.meta.url),'utf8');
const CATHOLIC = '00000000-0000-5100-8000-000000000001';

function d1(sqlite) {
  const statement = (sql, values = []) => ({
    bind(...next) { return statement(sql,next); },
    run() {
      const meta = sqlite.prepare(sql).run(...values);
      return {meta: {changes: Number(meta.changes),last_row_id: Number(meta.lastInsertRowid)}};
    },
    first() { return sqlite.prepare(sql).get(...values) ?? null; },
    all() { return {results: sqlite.prepare(sql).all(...values)}; }
  });
  return {
    prepare(sql) { return statement(sql); },
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

function openDatabase(includeCart = true) {
  const sqlite = new DatabaseSync(':memory:');
  const names = includeCart ? migrationNames : migrationNames.filter((name) => !name.startsWith('0015_'));
  for (const name of names) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  return sqlite;
}

function seedLegacyLine(sqlite) {
  sqlite.prepare("INSERT INTO catalog_artworks(id,stable_id) VALUES('legacy-cart-artwork','legacy-cart-art')").run();
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,publication_state,
    offered_for_sale,content_version,content_hash
  ) VALUES('legacy-cart-member','legacy-cart-artwork',?,'legacy-cart-member','Legacy cart','DRAFT',0,1,?)`).run(
    CATHOLIC,'a'.repeat(64)
  );
  sqlite.prepare(`INSERT INTO commerce_storefront_carts(
    id,storefront_id,owner_key,status,created_at,expires_at
  ) VALUES('legacy-cart-header',?,'legacy-owner-0001','active',123,456)`).run(CATHOLIC);
  sqlite.prepare(`INSERT INTO commerce_storefront_cart_lines(
    id,cart_id,membership_id,quantity,created_at
  ) VALUES('legacy-cart-line-01','legacy-cart-header','legacy-cart-member',2,124)`).run();
}

function openRuntimeCart(sqlite, suffix = '01') {
  const cartId = `runtime-cart-${suffix}`;
  const commandId = `runtime-open-command-${suffix}`;
  const ownerHash = suffix[0].repeat(64);
  sqlite.prepare(`INSERT INTO commerce_server_cart_commands(
    id,storefront_id,cart_id,operation,idempotency_scope_hash,idempotency_key_hash,request_hash,owner_hash,
    expected_version,target_version,expiration_policy_version,expires_at,occurred_at
  ) VALUES(?,?,?,'OPEN_CART',?,?,?,?,0,1,'test-fixed-v1',2000,1000)`).run(
    commandId,CATHOLIC,cartId,ownerHash,'b'.repeat(64),'c'.repeat(64),ownerHash
  );
  return {cartId,commandId,ownerHash};
}

test('0015 is additive, reapplicable, and preserves every legacy cart byte', () => {
  const sqlite = openDatabase(false);
  seedLegacyLine(sqlite);
  const cartBefore = JSON.stringify(sqlite.prepare('SELECT * FROM commerce_storefront_carts ORDER BY id').all());
  const lineBefore = JSON.stringify(sqlite.prepare('SELECT * FROM commerce_storefront_cart_lines ORDER BY id').all());
  sqlite.exec(CART_MIGRATION);
  assert.equal(JSON.stringify(sqlite.prepare("SELECT * FROM commerce_storefront_carts WHERE id='legacy-cart-header'").all()),cartBefore);
  assert.equal(JSON.stringify(sqlite.prepare('SELECT * FROM commerce_storefront_cart_lines ORDER BY id').all()),lineBefore);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM commerce_server_cart_heads').get().n,0);
  assert.throws(() => sqlite.prepare(`INSERT INTO commerce_server_cart_heads(
    cart_id,storefront_id,owner_hash,version,expiration_policy_version,created_command_id,last_command_id,created_at,updated_at
  ) VALUES('legacy-cart-header',?, ?,1,'test-fixed-v1','missing-open-command','missing-open-command',123,123)`).run(
    CATHOLIC,'d'.repeat(64)
  ),/SERVER_CART_HEAD_CONTEXT|FOREIGN KEY/);
  sqlite.exec(CART_MIGRATION);
  assert.equal(JSON.stringify(sqlite.prepare("SELECT * FROM commerce_storefront_carts WHERE id='legacy-cart-header'").all()),cartBefore);
  assert.equal(JSON.stringify(sqlite.prepare('SELECT * FROM commerce_storefront_cart_lines ORDER BY id').all()),lineBefore);
});

test('one OPEN_CART insert atomically creates the canonical base, companion, and immutable event', () => {
  const sqlite = openDatabase();
  const runtime = openRuntimeCart(sqlite);
  assert.deepEqual(
    {...sqlite.prepare('SELECT id,storefront_id,owner_key,status,created_at,expires_at FROM commerce_storefront_carts WHERE id=?').get(runtime.cartId)},
    {id: runtime.cartId,storefront_id: CATHOLIC,owner_key: `g1:${runtime.ownerHash}`,status: 'active',created_at: 1000,expires_at: 2000}
  );
  assert.equal(sqlite.prepare('SELECT version FROM commerce_server_cart_heads WHERE cart_id=?').get(runtime.cartId).version,1);
  assert.equal(sqlite.prepare('SELECT to_version FROM commerce_server_cart_events WHERE cart_id=?').get(runtime.cartId).to_version,1);
  assert.throws(() => sqlite.prepare('UPDATE commerce_storefront_carts SET expires_at=3000 WHERE id=?').run(runtime.cartId),/SERVER_CART_BASE_IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM commerce_storefront_carts WHERE id=?').run(runtime.cartId),/SERVER_CART_BASE_IMMUTABLE/);
  assert.throws(() => sqlite.prepare(`INSERT INTO commerce_storefront_cart_lines(
    id,cart_id,membership_id,quantity
  ) VALUES('runtime-legacy-line',?,'missing-member',1)`).run(runtime.cartId),/SERVER_CART_LEGACY_LINE_FORBIDDEN/);
});

test('replacement and direct-write attacks cannot replace authoritative base, command, head, or event rows', () => {
  const sqlite = openDatabase();
  const runtime = openRuntimeCart(sqlite,'02');
  const command = sqlite.prepare('SELECT * FROM commerce_server_cart_commands WHERE id=?').get(runtime.commandId);
  const event = sqlite.prepare('SELECT * FROM commerce_server_cart_events WHERE command_id=?').get(runtime.commandId);
  const head = sqlite.prepare('SELECT * FROM commerce_server_cart_heads WHERE cart_id=?').get(runtime.cartId);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_storefront_carts(
    id,storefront_id,owner_key,status,created_at,expires_at
  ) VALUES(?,?,'not-runtime-owner','active',1000,2000)`).run(runtime.cartId,CATHOLIC),/SERVER_CART_OPEN_COMMAND_REQUIRED/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_server_cart_commands(
    id,storefront_id,cart_id,operation,idempotency_scope_hash,idempotency_key_hash,request_hash,owner_hash,
    expected_version,target_version,expiration_policy_version,expires_at,occurred_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    command.id,command.storefront_id,command.cart_id,command.operation,command.idempotency_scope_hash,
    command.idempotency_key_hash,command.request_hash,command.owner_hash,command.expected_version,
    command.target_version,command.expiration_policy_version,command.expires_at,command.occurred_at
  ),/SERVER_CART_(COMMAND_COLLISION|OPEN_CONFLICT)/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_server_cart_heads(
    cart_id,storefront_id,owner_hash,version,expiration_policy_version,created_command_id,last_command_id,created_at,updated_at
  ) VALUES(?,?,?,?,?,?,?,?,?)`).run(
    head.cart_id,head.storefront_id,head.owner_hash,head.version,head.expiration_policy_version,
    head.created_command_id,head.last_command_id,head.created_at,head.updated_at
  ),/SERVER_CART_HEAD_(COLLISION|CONTEXT)/);
  assert.throws(() => sqlite.prepare(`INSERT OR REPLACE INTO commerce_server_cart_events(
    command_id,storefront_id,cart_id,operation,request_hash,from_version,to_version,
    result_line_id,result_quantity,result_active,result_expires_at,created_at
  ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    event.command_id,event.storefront_id,event.cart_id,event.operation,event.request_hash,event.from_version,
    event.to_version,event.result_line_id,event.result_quantity,event.result_active,event.result_expires_at,event.created_at
  ),/SERVER_CART_EVENT_(COLLISION|INCOMPLETE)/);
  assert.throws(() => sqlite.prepare('UPDATE commerce_server_cart_commands SET occurred_at=occurred_at WHERE id=?').run(runtime.commandId),/IMMUTABLE/);
  assert.throws(() => sqlite.prepare('DELETE FROM commerce_server_cart_events WHERE command_id=?').run(runtime.commandId),/IMMUTABLE/);
});

test('level-13 readiness repairs missing guards last without rewriting cart data', async () => {
  const sqlite = openDatabase();
  const runtime = openRuntimeCart(sqlite,'03');
  const before = JSON.stringify({
    base: sqlite.prepare('SELECT * FROM commerce_storefront_carts WHERE id=?').get(runtime.cartId),
    command: sqlite.prepare('SELECT * FROM commerce_server_cart_commands WHERE id=?').get(runtime.commandId),
    head: sqlite.prepare('SELECT * FROM commerce_server_cart_heads WHERE cart_id=?').get(runtime.cartId),
    event: sqlite.prepare('SELECT * FROM commerce_server_cart_events WHERE command_id=?').get(runtime.commandId)
  });
  sqlite.exec('DROP TRIGGER commerce_server_cart_base_insert_guard; DROP INDEX commerce_server_cart_schema_v1;');
  resetSchemaReadinessForTest();
  await ensureSchema(d1(sqlite),...migrationNames.slice(2).map((name) => migrationSql[name]));
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='trigger' AND name='commerce_server_cart_base_insert_guard'").get().n,1);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='index' AND name='commerce_server_cart_schema_v1'").get().n,1);
  assert.equal(JSON.stringify({
    base: sqlite.prepare('SELECT * FROM commerce_storefront_carts WHERE id=?').get(runtime.cartId),
    command: sqlite.prepare('SELECT * FROM commerce_server_cart_commands WHERE id=?').get(runtime.commandId),
    head: sqlite.prepare('SELECT * FROM commerce_server_cart_heads WHERE cart_id=?').get(runtime.cartId),
    event: sqlite.prepare('SELECT * FROM commerce_server_cart_events WHERE command_id=?').get(runtime.commandId)
  }),before);
  resetSchemaReadinessForTest();
});

test('0015 remains additive; public cart transport is exact-store and quote conversion stays out of the cart service', () => {
  assert.match(ENTRYPOINT_SOURCE,/import storefrontServerCartSchema from '\.\.\/migrations\/0015_storefront_server_carts\.sql';/);
  assert.match(ENTRYPOINT_SOURCE,/storefrontCommerceAttributionSchema,\s*storefrontServerCartSchema/);
  assert.match(ENTRYPOINT_SOURCE,/from '\.\/storefront-cart-service\.js'/);
  assert.match(ENTRYPOINT_SOURCE,/getOrCreateStorefrontGuestCart|addStorefrontCartLine/);
  assert.doesNotMatch(ENTRYPOINT_SOURCE,/readStorefrontCartQuoteSnapshot/);
  assert.doesNotMatch(SERVICE_SOURCE,/from '\.\/commerce\.js'|createStorefrontQuote|beginStorefrontCheckout/);
  assert.doesNotMatch(SERVICE_SOURCE,/catalog_quotes|catalog_orders|catalog_inventory_reservations|catalog_payment/);
});
