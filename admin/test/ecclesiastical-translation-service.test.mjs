import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  compareTranslationTerminology,
  flagTranslationIssue,
  openTranslationProject,
  registerTranslationSource,
  resolveTranslationIssue
} from '../src/ecclesiastical-translation-service.js';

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

test('ecclesiastical translation preserves source hashes and blocks machine approval', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const checksum = 'b'.repeat(64);
  const source = await registerTranslationSource(DB, {
    requestId: 'trn-src-0001',
    publicSlug: 'demo-encyclical',
    title: 'Demo encyclical excerpt',
    sourceLanguage: 'la',
    rightsStatus: 'CLEARED',
    contentChecksum: checksum
  }, owner);

  await assert.rejects(() => registerTranslationSource(DB, {
    requestId: 'trn-src-bad',
    publicSlug: 'restricted-source',
    title: 'Restricted source',
    sourceLanguage: 'la',
    rightsStatus: 'RESTRICTED',
    contentChecksum: checksum
  }, owner), /Unsupported rights/);

  const project = await openTranslationProject(DB, {
    requestId: 'trn-prj-0001',
    sourceDocumentId: source.source_document_id,
    ownerSubject: 'translator-subject-0001',
    targetLanguage: 'en',
    expectedSourceChecksum: checksum,
    machineDraft: true,
    segments: [
      {sourceText: 'Caritas Christi urget nos.', targetText: 'The love of Christ urges us.'}
    ]
  }, owner);
  assert.equal(project.machine_approved, false);
  assert.equal(project.segments[0].source_hash.length, 64);

  await assert.rejects(() => compareTranslationTerminology(DB, {
    requestId: 'trn-trm-bad',
    sourceTerm: 'caritas',
    targetTerm: 'charity',
    termbaseVersion: 'tb-v1',
    contextNote: 'High-risk unresolved term conflict.',
    riskLevel: 'HIGH',
    resolved: false
  }, owner), /high-risk terminology/);

  const term = await compareTranslationTerminology(DB, {
    requestId: 'trn-trm-0001',
    sourceTerm: 'caritas',
    targetTerm: 'charity',
    termbaseVersion: 'tb-v1',
    contextNote: 'Approved termbase context for local testing.',
    riskLevel: 'LOW',
    resolved: true
  }, owner);
  assert.equal(term.status, 'APPROVED');

  const issue = await flagTranslationIssue(DB, {
    requestId: 'trn-iss-0001',
    projectId: project.project_id,
    segmentId: project.segments[0].segment_id,
    issueType: 'THEOLOGICAL_RISK',
    summary: 'Machine phrasing needs human review before any approval.',
    riskLevel: 'HIGH'
  }, owner);
  assert.equal(issue.project_status, 'BLOCKED');
  assert.equal(issue.machine_approved, false);

  await assert.rejects(() => resolveTranslationIssue(DB, {
    requestId: 'trn-res-bad',
    issueId: issue.issue_id,
    approveProject: true
  }, owner), /Machine draft cannot be approved/);

  const resolved = await resolveTranslationIssue(DB, {
    requestId: 'trn-res-0001',
    issueId: issue.issue_id,
    approveProject: false
  }, owner);
  assert.equal(resolved.status, 'RESOLVED');
  assert.equal(resolved.machine_approved, false);
});
