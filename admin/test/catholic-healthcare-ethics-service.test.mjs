import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createHealthEthicsProject,
  listHealthcareDirectives,
  publishHealthcareDirective,
  recordHealthEthicsFinding
} from '../src/catholic-healthcare-ethics-service.js';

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

test('catholic healthcare ethics requires de-identified general research only', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => createHealthEthicsProject(DB, {
    requestId: 'hlth-bad-0001',
    title: 'Clinical ask',
    questionSummary: 'Please diagnose and prescribe dosage for my patient named Jane.'
  }, owner), /de-identified|clinical|Diagnosis/i);

  const project = await createHealthEthicsProject(DB, {
    requestId: 'hlth-prj-0001',
    ownerSubject: 'seeker-subject-0001',
    title: 'General end-of-life ethics',
    questionSummary: 'What general Catholic ethical principles apply to ordinary versus extraordinary means in healthcare?'
  }, owner);
  assert.equal(project.deidentified, true);
  assert.equal(project.clinical_advice, false);
  assert.equal(project.public, false);

  const now = Math.floor(Date.now() / 1000);
  const directive = await publishHealthcareDirective(DB, {
    requestId: 'hlth-dir-0001',
    publicSlug: 'erds-demo',
    title: 'Ethical and Religious Directives demo',
    issuerLabel: 'Demo issuer',
    jurisdictionCode: 'US',
    editionLabel: 'Demo edition',
    effectiveFrom: now - 1000,
    effectiveTo: null,
    contentChecksum: 'c'.repeat(64)
  }, owner);
  const listed = await listHealthcareDirectives(DB, {jurisdictionCode: 'US', asOf: now});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].applicable, true);

  const blocked = await recordHealthEthicsFinding(DB, {
    requestId: 'hlth-fnd-0001',
    projectId: project.project_id,
    directiveId: directive.directive_id,
    teachingCitation: 'ERDs demo §1',
    findingSummary: 'Ordinary and extraordinary means distinction requires contextual pastoral reading.',
    uncertaintyNote: 'Jurisdiction and case facts were not assessed.',
    unresolvedReview: true
  }, owner);
  assert.equal(blocked.publication_allowed, false);
  assert.equal(blocked.diagnosis_or_treatment, false);

  const recorded = await recordHealthEthicsFinding(DB, {
    requestId: 'hlth-fnd-0002',
    projectId: project.project_id,
    directiveId: directive.directive_id,
    teachingCitation: 'ERDs demo §2',
    findingSummary: 'Cited directive supports general education without a clinical verdict.',
    uncertaintyNote: 'Not a substitute for local ethics committee review.',
    unresolvedReview: false
  }, owner);
  assert.equal(recorded.status, 'RECORDED');
  assert.equal(recorded.publication_allowed, true);
});
