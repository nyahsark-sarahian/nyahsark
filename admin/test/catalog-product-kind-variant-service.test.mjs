import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  listCatalogProductKindVariants,
  upsertCatalogProductKindVariant
} from '../src/catalog-product-kind-variant-service.js';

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

test('Catholic product-kind variants define size/material/SKU descriptors without payment', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  await assert.rejects(() => upsertCatalogProductKindVariant(DB, {
    requestId: 'pkvar-original-0001',
    kindCode: 'ORIGINAL_PAINTING',
    variantCode: 'unique',
    label: 'Unique original',
    skuDescriptor: 'ORIG-UNIQUE'
  }, OWNER), /does not support variants/);

  const print = await upsertCatalogProductKindVariant(DB, {
    requestId: 'pkvar-print-0001',
    kindCode: 'REPRODUCTION_PRINT',
    variantCode: 'canvas-16x20',
    label: 'Canvas 16x20',
    sizeLabel: '16x20',
    materialLabel: 'canvas',
    skuDescriptor: 'PRINT-C-1620'
  }, OWNER);
  assert.equal(print.kind_code, 'REPRODUCTION_PRINT');
  assert.equal(print.enabled, true);
  assert.equal(print.payment_executed, false);

  const statue = await upsertCatalogProductKindVariant(DB, {
    requestId: 'pkvar-statue-0001',
    kindCode: 'STATUE_DEVOTIONAL',
    variantCode: 'resin-12in',
    label: 'Resin 12 inch',
    sizeLabel: '12 in',
    materialLabel: 'resin',
    skuDescriptor: 'STATUE-R-12'
  }, OWNER);
  assert.equal(statue.kind_code, 'STATUE_DEVOTIONAL');

  const rosary = await upsertCatalogProductKindVariant(DB, {
    requestId: 'pkvar-rosary-0001',
    kindCode: 'ROSARY',
    variantCode: 'oak-standard',
    label: 'Oak standard',
    materialLabel: 'oak',
    skuDescriptor: 'ROSARY-OAK-STD'
  }, OWNER);
  assert.equal(rosary.kind_code, 'ROSARY');

  const jewelry = await upsertCatalogProductKindVariant(DB, {
    requestId: 'pkvar-jewelry-0001',
    kindCode: 'JEWELRY',
    variantCode: 'medal-sterling-sm',
    label: 'Sterling medal small',
    sizeLabel: 'small',
    materialLabel: 'sterling',
    skuDescriptor: 'JEWEL-ST-SM'
  }, OWNER);
  assert.equal(jewelry.kind_code, 'JEWELRY');

  const disabled = await upsertCatalogProductKindVariant(DB, {
    requestId: 'pkvar-print-off-0001',
    kindCode: 'REPRODUCTION_PRINT',
    variantCode: 'paper-8x10',
    label: 'Paper 8x10',
    sizeLabel: '8x10',
    materialLabel: 'paper',
    skuDescriptor: 'PRINT-P-0810',
    enabled: false
  }, OWNER);
  assert.equal(disabled.enabled, false);

  const listed = await listCatalogProductKindVariants(DB, 'REPRODUCTION_PRINT');
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].variant_code, 'canvas-16x20');
  assert.equal(listed.items[0].sku_descriptor, 'PRINT-C-1620');

  const replay = await upsertCatalogProductKindVariant(DB, {
    requestId: 'pkvar-print-0001',
    kindCode: 'REPRODUCTION_PRINT',
    variantCode: 'canvas-16x20',
    label: 'Canvas 16x20',
    sizeLabel: '16x20',
    materialLabel: 'canvas',
    skuDescriptor: 'PRINT-C-1620'
  }, OWNER);
  assert.equal(replay.idempotent, true);
});
