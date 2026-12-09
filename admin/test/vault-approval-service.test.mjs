import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createVaultProject, addVaultMembership} from '../src/vault-project-service.js';
import {createVaultDocument, submitVaultDocumentVersion} from '../src/vault-document-service.js';
import {
  decideVaultApprovalRun,
  listVaultApprovalRuns,
  openVaultApprovalRun
} from '../src/vault-approval-service.js';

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

test('vault approval runs stay assigned-reviewer scoped', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const project = await createVaultProject(DB, {
    requestId: 'vault-apr-proj-0001',
    ownerSubject: 'vault-owner-0001',
    publicSlug: 'approval-project',
    displayName: 'Approval project'
  }, owner);
  await addVaultMembership(DB, {
    requestId: 'vault-apr-member-0001',
    projectId: project.project_id,
    accountSubject: 'vault-reviewer-0001',
    role: 'MEMBER',
    actorSubject: 'vault-owner-0001'
  }, owner);
  const document = await createVaultDocument(DB, {
    requestId: 'vault-apr-doc-0001',
    projectId: project.project_id,
    title: 'Change package',
    objectKey: 'projects/approval-project/change-package.pdf',
    mimeType: 'application/pdf',
    byteSize: 1024,
    uploadedBySubject: 'vault-owner-0001'
  }, owner);
  await submitVaultDocumentVersion(DB, {
    requestId: 'vault-apr-submit-0001',
    documentId: document.document_id,
    actorSubject: 'vault-owner-0001'
  }, owner);
  const run = await openVaultApprovalRun(DB, {
    requestId: 'vault-apr-open-0001',
    documentId: document.document_id,
    assignedReviewerSubject: 'vault-reviewer-0001',
    actorSubject: 'vault-owner-0001'
  }, owner);
  assert.equal(run.state, 'OPEN');
  const decided = await decideVaultApprovalRun(DB, {
    requestId: 'vault-apr-decide-0001',
    runId: run.run_id,
    decision: 'APPROVED',
    reason: 'Matches engineering checklist',
    decidedBySubject: 'vault-reviewer-0001'
  }, {subject: 'vault-reviewer-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(decided.decision, 'APPROVED');
  const listed = await listVaultApprovalRuns(DB, project.project_id, {
    subject: 'vault-owner-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].state, 'DECIDED');
});
