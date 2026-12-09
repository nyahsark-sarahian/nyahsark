import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';

const migrationNames = [
  '0003_revisioned_catalog.sql',
  '0004_settings_commands.sql',
  '0005_listing_compliance.sql',
  '0006_ai_governance.sql',
  '0007_storefront_attribution.sql',
  '0008_storefront_publication_workflow.sql'
];
const migrationSql = migrationNames.map((name) => readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));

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
    async exec(sql) { sqlite.exec(sql); return {count: 0}; }
  };
}

test('a forced workflow repair propagates an exec failure before its first statement and retries cleanly', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_legacy_inventory.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/0002_private_image_objects.sql', import.meta.url), 'utf8'));
  const base = d1(sqlite);

  resetSchemaReadinessForTest();
  await ensureSchema(base, ...migrationSql);
  sqlite.exec('DROP TRIGGER commerce_hebrew_membership_requires_approval');

  let rejectedBeforeExecution = false;
  const failing = {
    ...base,
    async exec(sql) {
      if (
        !rejectedBeforeExecution &&
        sql.trimStart().startsWith('DROP INDEX IF EXISTS catalog_membership_event_member;') &&
        sql.includes('CREATE TABLE IF NOT EXISTS catalog_membership_revision_bindings')
      ) {
        rejectedBeforeExecution = true;
        throw new Error('PRE_EXEC_WORKFLOW_FAILURE');
      }
      return base.exec(sql);
    }
  };

  resetSchemaReadinessForTest();
  await assert.rejects(() => ensureSchema(failing, ...migrationSql), /PRE_EXEC_WORKFLOW_FAILURE/);
  assert.equal(rejectedBeforeExecution, true);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM sqlite_master
    WHERE type='index' AND name='catalog_membership_event_member'`).get().n, 0);
  const staleDefinition = sqlite.prepare(`SELECT sql FROM sqlite_master
    WHERE type='trigger' AND name='commerce_hebrew_membership_requires_approval'`).get().sql;
  assert.doesNotMatch(staleDefinition, /publication_state IN \('APPROVED','CATALOG_APPROVED','PUBLISHED'\)/);

  // The rejection clears the cached readiness promise. A clean call must rerun
  // 0008 and replace the stale level-5 definition without a manual reset.
  await ensureSchema(base, ...migrationSql);
  const repairedDefinition = sqlite.prepare(`SELECT sql FROM sqlite_master
    WHERE type='trigger' AND name='commerce_hebrew_membership_requires_approval'`).get().sql;
  assert.match(repairedDefinition, /publication_state IN \('APPROVED','CATALOG_APPROVED','PUBLISHED'\)/);
  resetSchemaReadinessForTest();
});
