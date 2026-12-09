import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createVaultProject} from '../src/vault-project-service.js';
import {createVaultDocument, getVaultDocument} from '../src/vault-document-service.js';
import {
  archiveVaultDocument,
  recordVaultBackupManifest,
  restoreVaultDocument,
  verifyVaultBackupManifest
} from '../src/vault-archive-service.js';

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

test('vault archive restore and backup verification stay membership-scoped', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const project = await createVaultProject(DB, {
    requestId: 'vault-arch-proj-0001',
    ownerSubject: 'vault-owner-0001',
    publicSlug: 'archive-project',
    displayName: 'Archive project'
  }, owner);
  const document = await createVaultDocument(DB, {
    requestId: 'vault-arch-doc-0001',
    projectId: project.project_id,
    title: 'Retention package',
    objectKey: 'projects/archive-project/retention.pdf',
    mimeType: 'application/pdf',
    byteSize: 512,
    uploadedBySubject: 'vault-owner-0001'
  }, owner);
  const archived = await archiveVaultDocument(DB, {
    requestId: 'vault-arch-0001',
    documentId: document.document_id,
    reason: 'Legal hold complete',
    authoritySubject: 'vault-owner-0001'
  }, owner);
  assert.equal(archived.state, 'ARCHIVED');
  const archivedDoc = await getVaultDocument(DB, document.document_id, {
    subject: 'vault-owner-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(archivedDoc.status, 'ARCHIVED');
  const restored = await restoreVaultDocument(DB, {
    requestId: 'vault-restore-0001',
    documentId: document.document_id,
    reason: 'Authorized recovery',
    authoritySubject: 'vault-owner-0001'
  }, owner);
  assert.equal(restored.state, 'RESTORED');
  const fetched = await getVaultDocument(DB, document.document_id, {
    subject: 'vault-owner-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(fetched.status, 'ACTIVE');
  const backup = await recordVaultBackupManifest(DB, {
    requestId: 'vault-bak-0001',
    projectId: project.project_id,
    manifestRef: 'backups/archive-project/2026-12-04.json',
    objectCount: 3,
    actorSubject: 'vault-owner-0001'
  }, owner);
  assert.equal(backup.verification_state, 'RECORDED');
  const verified = await verifyVaultBackupManifest(DB, {
    requestId: 'vault-bak-verify-0001',
    backupId: backup.backup_id,
    actorSubject: 'vault-owner-0001'
  }, owner);
  assert.equal(verified.verification_state, 'VERIFIED');
});
