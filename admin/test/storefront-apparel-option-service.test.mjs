import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  listApparelOptions,
  resolveApparelOptionCompatibility,
  upsertApparelOption
} from '../src/storefront-apparel-option-service.js';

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

test('Catholic apparel size/color options resolve availability without payment', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  const created = await upsertApparelOption(DB, {
    requestId: 'apopt-create-0001',
    optionCode: 'tee-m-navy',
    sizeCode: 'M',
    colorCode: 'navy',
    label: 'Medium navy tee'
  }, OWNER);
  assert.equal(created.size_code, 'M');
  assert.equal(created.color_code, 'navy');
  assert.equal(created.payment_executed, false);

  await upsertApparelOption(DB, {
    requestId: 'apopt-off-0001',
    optionCode: 'tee-xl-gold',
    sizeCode: 'XL',
    colorCode: 'gold',
    label: 'XL gold tee',
    enabled: false
  }, OWNER);

  const listed = await listApparelOptions(DB);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].option_code, 'tee-m-navy');

  const resolved = await resolveApparelOptionCompatibility(DB, {sizeCode: 'M', colorCode: 'navy'});
  assert.equal(resolved.available, true);
  assert.equal(resolved.payment_executed, false);

  await assert.rejects(
    () => resolveApparelOptionCompatibility(DB, {sizeCode: 'XL', colorCode: 'gold'}),
    /unavailable/
  );
  await assert.rejects(
    () => resolveApparelOptionCompatibility(DB, {sizeCode: 'S', colorCode: 'navy'}),
    /unavailable/
  );

  const replay = await upsertApparelOption(DB, {
    requestId: 'apopt-create-0001',
    optionCode: 'tee-m-navy',
    sizeCode: 'M',
    colorCode: 'navy',
    label: 'Medium navy tee'
  }, OWNER);
  assert.equal(replay.idempotent, true);
});
