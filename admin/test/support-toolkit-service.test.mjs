import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  listPctCommunicationGuides,
  listPctResources,
  publishPctCommunicationGuide,
  publishPctResource,
  submitPctSupportRequest
} from '../src/support-toolkit-service.js';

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

test('support toolkit publishes discreet resources and accepts support requests without safety guarantees', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  await publishPctResource(DB, {
    requestId: 'pct-res-0001',
    publicSlug: 'quiet-prayer-card',
    title: 'Quiet prayer card',
    summary: 'A discreet printable prayer card for private use.',
    resourceKind: 'PRAYER',
    discreetMode: true
  }, owner);
  const resources = await listPctResources(DB, {discreetOnly: true});
  assert.equal(resources.items.length, 1);
  await publishPctCommunicationGuide(DB, {
    requestId: 'pct-gde-0001',
    publicSlug: 'safer-messaging-basics',
    title: 'Safer messaging basics',
    summary: 'Privacy-preserving communication habits for high-risk settings.',
    guideBody: 'Prefer trusted contacts, avoid unexpected links, and review device privacy settings. This guide does not teach law evasion.'
  }, owner);
  const guides = await listPctCommunicationGuides(DB);
  assert.equal(guides.law_evasion, false);
  assert.equal(guides.items.length, 1);
  const support = await submitPctSupportRequest(DB, {
    requestId: 'pct-sup-0001',
    anonymous: true,
    regionCode: 'US-NY',
    needSummary: 'Looking for discreet pastoral support contacts.',
    preferredContact: ''
  }, owner);
  assert.equal(support.status, 'SUBMITTED');
  assert.equal(support.safety_guaranteed, false);
});
