import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  listSafeguardingResources,
  publishSafeguardingResource,
  recordSafeguardingReferral,
  submitSafeguardingReport
} from '../src/safeguarding-service.js';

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

test('safeguarding intake records concerns without emergency response or AI triage', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const report = await submitSafeguardingReport(DB, {
    requestId: 'safe-rep-0001',
    jurisdictionCode: 'US-NY',
    concernCategory: 'OTHER',
    immediateDangerIndicated: false,
    anonymous: true,
    concernSummary: 'Request for reporting guidance about a historical concern.',
    safeContact: '',
    consentVersion: 'safe-consent-v1'
  }, owner);
  assert.equal(report.status, 'RECEIVED');
  assert.equal(report.emergency_response, false);
  assert.equal(report.ai_triage, false);
  assert.match(report.status_token, /^safe-tok-/);
  const resource = await publishSafeguardingResource(DB, {
    requestId: 'safe-res-0001',
    publicSlug: 'ny-reporting-overview',
    title: 'New York reporting overview',
    audience: 'PUBLIC',
    jurisdictionCode: 'US-NY',
    summary: 'Published overview of civil reporting contacts for New York.',
    resourceUrl: 'https://example.test/safeguarding/ny'
  }, owner);
  assert.equal(resource.status, 'PUBLISHED');
  const listed = await listSafeguardingResources(DB, {jurisdictionCode: 'US-NY'});
  assert.equal(listed.items.length, 1);
  const referral = await recordSafeguardingReferral(DB, {
    requestId: 'safe-ref-0001',
    reportId: report.report_id,
    partnerLabel: 'Independent intake partner',
    referralNote: 'Human-selected referral for civil reporting guidance.',
    referredBySubject: 'owner-subject-0001'
  }, owner);
  assert.equal(referral.status, 'SENT_QUEUED');
  assert.equal(referral.ai_triage, false);
});
