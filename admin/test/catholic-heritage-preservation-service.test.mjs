import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addHeritageInventoryEntry,
  listHeritageSites,
  openHeritageInventoryRun,
  registerHeritageArtifact,
  registerHeritageSite,
  reportPreservationNeed,
  transitionPreservationNeed
} from '../src/catholic-heritage-preservation-service.js';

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

test('catholic heritage preservation hides drafts/restricted pins and blocks model treatment', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await registerHeritageSite(DB, {
    requestId: 'her-sit-draft',
    publicSlug: 'draft-chapel',
    title: 'Draft chapel',
    siteType: 'Chapel',
    provenanceSummary: 'Draft only',
    locationClass: 'PUBLIC_APPROXIMATE',
    publicLocationSummary: 'Town center area',
    status: 'DRAFT'
  }, owner);

  const site = await registerHeritageSite(DB, {
    requestId: 'her-sit-0001',
    publicSlug: 'verified-basilica',
    title: 'Verified basilica',
    siteType: 'Basilica',
    provenanceSummary: 'Verified custodian record',
    locationClass: 'RESTRICTED',
    restrictedLocationNote: 'Exact pin withheld',
    status: 'VERIFIED',
    verified: true
  }, owner);
  assert.equal(site.restricted_location_exposed, false);

  const publicList = await listHeritageSites(DB, {});
  assert.equal(publicList.items.length, 1);
  assert.equal(publicList.items[0].site_id, site.site_id);
  assert.equal(publicList.items[0].public_location_summary, null);

  const artifact = await registerHeritageArtifact(DB, {
    requestId: 'her-art-0001',
    siteId: site.site_id,
    publicSlug: 'altar-piece',
    title: 'Altar piece',
    custodySummary: 'On-site custody',
    status: 'VERIFIED',
    verified: true
  }, owner);

  await assert.rejects(() => reportPreservationNeed(DB, {
    requestId: 'her-need-bad',
    siteId: site.site_id,
    needSummary: 'Auto treat now',
    treatmentByModel: true
  }, owner), /Models cannot determine/);

  const need = await reportPreservationNeed(DB, {
    requestId: 'her-need-0001',
    siteId: site.site_id,
    artifactId: artifact.artifact_id,
    reporterSubject: 'custodian-subject-0001',
    needSummary: 'Moisture observed near base; request human assessment.'
  }, owner);
  const triaged = await transitionPreservationNeed(DB, {
    requestId: 'her-trn-0001',
    needId: need.need_id,
    toStatus: 'TRIAGED',
    rationale: 'Assigned to qualified conservator for assessment.'
  }, owner);
  assert.equal(triaged.to_status, 'TRIAGED');
  assert.equal(triaged.treatment_by_model, false);

  const run = await openHeritageInventoryRun(DB, {
    requestId: 'her-inv-0001',
    siteId: site.site_id,
    runLabel: '2026 annual count',
    snapshotAt: Math.floor(Date.now() / 1000)
  }, owner);
  assert.equal(run.rewritten, false);
  const entry = await addHeritageInventoryEntry(DB, {
    requestId: 'her-ent-0001',
    runId: run.run_id,
    artifactId: artifact.artifact_id,
    custodyState: 'PRESENT',
    noteSummary: 'Counted in place'
  }, owner);
  assert.equal(entry.custody_state, 'PRESENT');
});
