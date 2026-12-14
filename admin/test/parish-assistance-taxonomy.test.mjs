import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getPublishedParishAssistanceTaxonomy,
  publishParishAssistanceTaxonomy
} from '../src/parish-assistance-taxonomy-service.js';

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

test('parish assistance taxonomy publishes exactly ten synthetic categories without live routing', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const empty = await getPublishedParishAssistanceTaxonomy(DB);
  assert.equal(empty.category_count, 0);

  const published = await publishParishAssistanceTaxonomy(DB, {
    requestId: 'parish-taxonomy-publish-0001',
    versionLabel: 'synthetic-ten-v1'
  }, owner);
  assert.equal(published.category_count, 10);
  assert.equal(published.live_routing_enabled, false);
  assert.equal(published.synthetic_fixture, true);
  assert.equal(published.categories[0].stable_code, 'SACRAMENTAL_CARE');
  assert.equal(published.categories[9].sort_order, 10);

  const listed = await getPublishedParishAssistanceTaxonomy(DB);
  assert.equal(listed.category_count, 10);
  assert.equal(listed.live_routing_enabled, false);
  assert.equal(listed.categories[3].intake_schema.client_eligibility_authority, false);

  await assert.rejects(() => publishParishAssistanceTaxonomy(DB, {
    requestId: 'parish-taxonomy-publish-dup-0001',
    versionLabel: 'synthetic-ten-v1'
  }, owner), (error) => error.status === 409);
});
