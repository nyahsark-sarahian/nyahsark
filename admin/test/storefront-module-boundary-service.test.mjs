import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  assertArtisanPublicationTarget,
  assertCatholicMarketplaceGate,
  assertOffertoryBoundary,
  listModuleBoundaries
} from '../src/storefront-module-boundary-service.js';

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

test('Artisan targets stay explicit, marketplace stays gated, Offertory stays Catholic-only', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  const listed = await listModuleBoundaries(DB);
  assert.equal(listed.items.length, 3);

  await assert.rejects(() => assertArtisanPublicationTarget(DB, {
    requestId: 'bnd-artisan-bad-0001',
    artifactId: 'artifact-bridge-0001',
    catholicTarget: false,
    hebrewTarget: false
  }, OWNER), /At least one explicit catalog target/);

  await assert.rejects(() => assertArtisanPublicationTarget(DB, {
    requestId: 'bnd-artisan-infer-0001',
    artifactId: 'artifact-bridge-0001',
    catholicTarget: true,
    hebrewTarget: false,
    inferFaithFromArtisan: true
  }, OWNER), /must not be inferred/);

  const target = await assertArtisanPublicationTarget(DB, {
    requestId: 'bnd-artisan-0001',
    artifactId: 'artifact-bridge-0001',
    catholicTarget: true,
    hebrewTarget: true
  }, OWNER);
  assert.equal(target.separate_approvals_required, true);
  assert.equal(target.catholic_approval_state, 'PENDING');
  assert.equal(target.hebrew_approval_state, 'PENDING');
  assert.equal(target.faith_inferred, false);

  const market = await assertCatholicMarketplaceGate(DB, {
    requestId: 'bnd-market-0001'
  }, OWNER);
  assert.equal(market.status, 'DEPENDENCY_GATED');
  assert.equal(market.executable, false);
  assert.equal(market.seller_registration_allowed, false);

  await assert.rejects(() => assertOffertoryBoundary(DB, {
    requestId: 'bnd-off-bad-0001',
    includeDonorData: true
  }, OWNER), /donor data must not enter/);

  await assert.rejects(() => assertOffertoryBoundary(DB, {
    requestId: 'bnd-off-hebrew-0001',
    storefrontKey: 'HEBREW_JEWISH'
  }, OWNER), /Catholic-only/);

  const offertory = await assertOffertoryBoundary(DB, {
    requestId: 'bnd-off-0001',
    storefrontKey: 'CATHOLIC_CHRISTIAN'
  }, OWNER);
  assert.equal(offertory.status, 'CATHOLIC_ONLY');
  assert.equal(offertory.donor_data_exposed, false);
  assert.equal(offertory.hebrew_storefront_allowed, false);
});
