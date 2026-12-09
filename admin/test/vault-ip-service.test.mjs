import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createVaultProject} from '../src/vault-project-service.js';
import {createVaultDocument} from '../src/vault-document-service.js';
import {createVaultIpRecord, listVaultIpRecords} from '../src/vault-ip-service.js';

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

test('vault IP records stay restricted and membership-scoped', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const project = await createVaultProject(DB, {
    requestId: 'vault-ip-proj-0001',
    ownerSubject: 'vault-owner-0001',
    publicSlug: 'ip-project',
    displayName: 'IP project'
  }, owner);
  const document = await createVaultDocument(DB, {
    requestId: 'vault-ip-doc-0001',
    projectId: project.project_id,
    title: 'Board layout',
    objectKey: 'projects/ip-project/board-layout.pdf',
    mimeType: 'application/pdf',
    byteSize: 8192,
    uploadedBySubject: 'vault-owner-0001'
  }, owner);
  const design = await createVaultIpRecord(DB, {
    requestId: 'vault-ip-create-0001',
    documentId: document.document_id,
    ipType: 'ENGINEERING_DESIGN',
    custodianSubject: 'vault-owner-0001',
    jurisdiction: 'US',
    evidenceRef: 'vault-ip/board-layout/v1'
  }, owner);
  assert.equal(design.status, 'RESTRICTED');
  const firmware = await createVaultIpRecord(DB, {
    requestId: 'vault-ip-create-0002',
    documentId: document.document_id,
    ipType: 'FIRMWARE',
    custodianSubject: 'vault-owner-0001',
    jurisdiction: 'US',
    evidenceRef: 'vault-ip/board-layout/firmware-v1'
  }, owner);
  assert.equal(firmware.ip_type, 'FIRMWARE');
  const listed = await listVaultIpRecords(DB, project.project_id, {
    subject: 'vault-owner-0001',
    ownerSubject: 'owner-subject-0001'
  }, {ipType: 'ENGINEERING_DESIGN'});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].record_id, design.record_id);
});
