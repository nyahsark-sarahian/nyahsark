import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  listEcumenicalSources,
  openEcumenicalProject,
  publishEcumenicalSource,
  recordEcumenicalReview
} from '../src/ecumenical-research-service.js';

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

test('ecumenical research preserves traditions and blocks unresolved objections', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => openEcumenicalProject(DB, {
    requestId: 'ecu-bad-0001',
    title: 'Ranked comparison',
    topicSummary: 'Prove which tradition is superior.',
    traditions: ['Catholic', 'Orthodox']
  }, owner), /ranking or merging/);

  const project = await openEcumenicalProject(DB, {
    requestId: 'ecu-prj-0001',
    ownerSubject: 'researcher-subject-0001',
    title: 'Baptism comparison',
    topicSummary: 'Compare baptismal teaching across selected traditions without ranking.',
    traditions: ['Catholic', 'Orthodox', 'Lutheran']
  }, owner);
  assert.equal(project.ranking_or_merge, false);
  assert.equal(project.traditions.length, 3);

  await assert.rejects(() => publishEcumenicalSource(DB, {
    requestId: 'ecu-src-bad',
    publicSlug: 'unverified-source',
    traditionLabel: 'Catholic',
    title: 'Unverified note',
    issuerLabel: 'Unknown',
    editionLabel: 'n/a',
    locator: 'n/a',
    verified: false
  }, owner), /Unverified sources/);

  const source = await publishEcumenicalSource(DB, {
    requestId: 'ecu-src-0001',
    publicSlug: 'ccc-baptism-demo',
    traditionLabel: 'Catholic',
    title: 'Catechism baptism excerpt',
    issuerLabel: 'Holy See',
    editionLabel: 'Demo edition',
    locator: 'CCC demo §1213',
    verified: true
  }, owner);
  const listed = await listEcumenicalSources(DB, {traditionLabel: 'Catholic', q: 'baptism'});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].source_id, source.source_id);

  const objection = await recordEcumenicalReview(DB, {
    requestId: 'ecu-rev-0001',
    projectId: project.project_id,
    reviewerSubject: 'reviewer-subject-0001',
    traditionScope: 'Orthodox',
    decision: 'OBJECT',
    rationale: 'Material difference on chrismation timing remains unresolved for publication.'
  }, owner);
  assert.equal(objection.project_status, 'BLOCKED');
  assert.equal(objection.publication_allowed, false);
});
