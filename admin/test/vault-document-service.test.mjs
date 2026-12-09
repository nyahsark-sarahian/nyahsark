import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createVaultProject} from '../src/vault-project-service.js';
import {createVaultFolder} from '../src/vault-folder-service.js';
import {
  createVaultDocument,
  getVaultDocument,
  submitVaultDocumentVersion
} from '../src/vault-document-service.js';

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

test('vault documents stay membership-scoped with draft submit', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const project = await createVaultProject(DB, {
    requestId: 'vault-doc-proj-0001',
    ownerSubject: 'vault-owner-0001',
    publicSlug: 'document-project',
    displayName: 'Document project'
  }, owner);
  const folder = await createVaultFolder(DB, {
    requestId: 'vault-doc-folder-0001',
    projectId: project.project_id,
    actorSubject: 'vault-owner-0001',
    displayName: 'Specs'
  }, owner);
  const created = await createVaultDocument(DB, {
    requestId: 'vault-doc-create-0001',
    projectId: project.project_id,
    folderId: folder.folder_id,
    title: 'Board schematic',
    objectKey: 'projects/document-project/specs/board-v1.pdf',
    mimeType: 'application/pdf',
    byteSize: 4096,
    uploadedBySubject: 'vault-owner-0001'
  }, owner);
  assert.equal(created.approval_state, 'DRAFT');
  assert.equal(created.folder_id, folder.folder_id);
  const replay = await createVaultDocument(DB, {
    requestId: 'vault-doc-create-0001',
    projectId: project.project_id,
    folderId: folder.folder_id,
    title: 'Board schematic',
    objectKey: 'projects/document-project/specs/board-v1.pdf',
    mimeType: 'application/pdf',
    byteSize: 4096,
    uploadedBySubject: 'vault-owner-0001'
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.document_id, created.document_id);
  const submitted = await submitVaultDocumentVersion(DB, {
    requestId: 'vault-doc-submit-0001',
    documentId: created.document_id,
    actorSubject: 'vault-owner-0001'
  }, owner);
  assert.equal(submitted.approval_state, 'SUBMITTED');
  const fetched = await getVaultDocument(DB, created.document_id, {
    subject: 'vault-owner-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(fetched.approval_state, 'SUBMITTED');
  assert.equal(fetched.title, 'Board schematic');
});
