import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  compareEthicsTeachings,
  createEthicsProject,
  listMagisterialDocuments,
  publishMagisterialDocument
} from '../src/catholic-ethics-research-service.js';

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

test('catholic ethics research rejects personalized advice and blocks unresolved publication', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => createEthicsProject(DB, {
    requestId: 'eth-prj-bad-0001',
    ownerSubject: 'seeker-subject-0001',
    title: 'Personal medical ethics',
    questionSummary: 'Should I leave my spouse after this diagnosis from my doctor?'
  }, owner), /Personalized clinical, legal, or individual judgment/);

  const project = await createEthicsProject(DB, {
    requestId: 'eth-prj-0001',
    ownerSubject: 'seeker-subject-0001',
    title: 'Dignity of work question',
    questionSummary: 'How do Catholic social teachings address dignity of work in general terms?'
  }, owner);
  assert.equal(project.status, 'OPEN');
  assert.equal(project.personalized_advice, false);
  assert.equal(project.faith_scope, 'CATHOLIC');

  const replay = await createEthicsProject(DB, {
    requestId: 'eth-prj-0001',
    ownerSubject: 'seeker-subject-0001',
    title: 'Dignity of work question',
    questionSummary: 'How do Catholic social teachings address dignity of work in general terms?'
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.project_id, project.project_id);

  const docA = await publishMagisterialDocument(DB, {
    requestId: 'eth-doc-0001',
    publicSlug: 'laborem-exercens-demo',
    title: 'Laborem Exercens excerpt',
    authorityLevel: 'PAPAL',
    editionLabel: 'Demo edition',
    locator: 'LE demo §1'
  }, owner);
  const docB = await publishMagisterialDocument(DB, {
    requestId: 'eth-doc-0002',
    publicSlug: 'centesimus-annus-demo',
    title: 'Centesimus Annus excerpt',
    authorityLevel: 'PAPAL',
    editionLabel: 'Demo edition',
    locator: 'CA demo §1'
  }, owner);
  const listed = await listMagisterialDocuments(DB, 'laborem');
  assert.equal(listed.items.length, 1);

  const blocked = await compareEthicsTeachings(DB, {
    requestId: 'eth-cmp-0001',
    projectId: project.project_id,
    createdBySubject: 'seeker-subject-0001',
    documentIds: [docA.document_id, docB.document_id],
    comparisonSummary: 'Apparent tension remains unresolved pending qualified review.',
    unresolvedConflict: true
  }, owner);
  assert.equal(blocked.status, 'BLOCKED');
  assert.equal(blocked.publication_allowed, false);

  const recorded = await compareEthicsTeachings(DB, {
    requestId: 'eth-cmp-0002',
    projectId: project.project_id,
    createdBySubject: 'seeker-subject-0001',
    documentIds: [docA.document_id, docB.document_id],
    comparisonSummary: 'Both texts affirm dignity of work without unresolved conflict for this brief.',
    unresolvedConflict: false
  }, owner);
  assert.equal(recorded.status, 'RECORDED');
  assert.equal(recorded.publication_allowed, true);
});
