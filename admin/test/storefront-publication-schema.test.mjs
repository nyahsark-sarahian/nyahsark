import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {
  WORKFLOW_EVENT_INDEX,
  WORKFLOW_OBJECTS,
  applyStorefrontPublicationWorkflow,
  dropWorkflowRepairSentinel
} from '../src/storefront-publication-schema.js';

const schemaSource = readFileSync(new URL('../src/schema.js', import.meta.url), 'utf8');
const workflowSource = readFileSync(new URL('../src/storefront-publication-schema.js', import.meta.url), 'utf8');
const workflowSql = readFileSync(new URL('../migrations/0008_storefront_publication_workflow.sql', import.meta.url), 'utf8');

test('0008 workflow object names live outside schema.js', () => {
  assert.match(schemaSource, /from '\.\/storefront-publication-schema\.js'/);
  assert.doesNotMatch(schemaSource, /catalog_membership_sale_elevation_guard/);
  assert.doesNotMatch(schemaSource, /catalog_membership_event_member/);
  assert.ok(WORKFLOW_OBJECTS.trigger.includes('catalog_membership_sale_elevation_guard'));
  assert.ok(WORKFLOW_OBJECTS.table.includes('catalog_membership_revision_bindings'));
  assert.equal(WORKFLOW_EVENT_INDEX, 'catalog_membership_event_member');
  assert.ok(WORKFLOW_OBJECTS.index.includes(WORKFLOW_EVENT_INDEX));
  assert.match(workflowSource, /catalog_membership_sale_elevation_guard/);
  assert.match(workflowSql, /CREATE TRIGGER IF NOT EXISTS catalog_membership_sale_elevation_guard/);
});

test('workflow repair sentinel drop removes the 0008 event index', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('CREATE TABLE catalog_membership_transition_events(id TEXT, membership_id TEXT, created_at INTEGER);');
  sqlite.exec(`CREATE INDEX ${WORKFLOW_EVENT_INDEX} ON catalog_membership_transition_events(membership_id, created_at, id);`);
  const database = {
    async exec(sql) { sqlite.exec(sql); }
  };
  await dropWorkflowRepairSentinel(database);
  assert.equal(sqlite.prepare(`SELECT count(*) AS n FROM sqlite_master
    WHERE type='index' AND name=?`).get(WORKFLOW_EVENT_INDEX).n, 0);
});

test('applyStorefrontPublicationWorkflow uses the isolated object list and force flag', async () => {
  const seen = [];
  const result = await applyStorefrontPublicationWorkflow({exec() {}}, 'CREATE TABLE x(id TEXT);', {
    storefrontRepaired: true,
    seoSchema: '',
    republishSchema: '',
    orderingSchema: '',
    async schemaReady(database, objects) {
      seen.push(['ready', objects]);
      return true;
    },
    async applyIfMissing(database, objects, sql, force) {
      seen.push(['apply', objects, sql, force]);
      return 'applied';
    }
  });
  assert.equal(result, 'applied');
  assert.equal(seen[0][0], 'ready');
  assert.equal(seen[0][1], WORKFLOW_OBJECTS);
  assert.deepEqual(seen[1], ['apply', WORKFLOW_OBJECTS, 'CREATE TABLE x(id TEXT);', true]);
});
