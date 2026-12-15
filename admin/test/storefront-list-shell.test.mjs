import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getStorefrontListShell,
  publishStorefrontListShell,
  withdrawStorefrontListShell
} from '../src/storefront-list-shell-service.js';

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

test('list shells keep immutable storefront context and refuse cart merge or invented inventory', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const unpublished = await getStorefrontListShell(DB, 'hebrew-jewish');
  assert.equal(unpublished.published, false);
  assert.equal(unpublished.empty_catalog_allowed, true);
  assert.equal(unpublished.cart_merge_forbidden, true);
  assert.equal(unpublished.proposed_copy_production_approved, false);

  await assert.rejects(() => publishStorefrontListShell(DB, {
    requestId: 'shell-hebrew-bad-merge-0001',
    storefrontSlug: 'hebrew-jewish',
    cartMergeAllowed: true
  }, owner), (error) => error.status === 409);

  await assert.rejects(() => publishStorefrontListShell(DB, {
    requestId: 'shell-hebrew-bad-invent-0001',
    storefrontSlug: 'hebrew-jewish',
    inventInventory: true
  }, owner), (error) => error.status === 400);

  await assert.rejects(() => publishStorefrontListShell(DB, {
    requestId: 'shell-hebrew-bad-copy-0001',
    storefrontSlug: 'hebrew-jewish',
    proposedCopyProductionApproved: true
  }, owner), (error) => error.status === 400);

  const hebrew = await publishStorefrontListShell(DB, {
    requestId: 'shell-hebrew-publish-0001',
    storefrontSlug: 'hebrew-jewish'
  }, owner);
  assert.equal(hebrew.storefront_key, 'HEBREW_JEWISH');
  assert.equal(hebrew.status, 'PUBLISHED');
  assert.equal(hebrew.empty_catalog_allowed, true);
  assert.equal(hebrew.other_cart_preserved, true);
  assert.equal(hebrew.catalog_items_invented, false);
  assert.equal(hebrew.live_payment_executed, false);

  const catholic = await publishStorefrontListShell(DB, {
    requestId: 'shell-catholic-publish-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN'
  }, owner);
  assert.equal(catholic.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(catholic.cart_merge_forbidden, true);

  const listed = await getStorefrontListShell(DB, 'hebrew-jewish');
  assert.equal(listed.published, true);
  assert.equal(listed.invent_inventory_forbidden, true);

  const withdrawn = await withdrawStorefrontListShell(DB, {
    requestId: 'shell-hebrew-withdraw-0001',
    storefrontSlug: 'hebrew-jewish'
  }, owner);
  assert.equal(withdrawn.status, 'WITHDRAWN');
  const after = await getStorefrontListShell(DB, 'HEBREW_JEWISH');
  assert.equal(after.published, false);
});
