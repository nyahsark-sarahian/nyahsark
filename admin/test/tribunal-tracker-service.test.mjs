import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getTribunalCaseStatus,
  grantTribunalCaseAccess,
  openTribunalCase,
  recordTribunalStatus,
  submitTribunalDocument
} from '../src/tribunal-tracker-service.js';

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

test('tribunal tracker keeps filings private and denies strangers without enumeration', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const opened = await openTribunalCase(DB, {
    requestId: 'tri-case-0001',
    tribunalId: 'tribunal-demo-0001',
    publicRef: 'CASE-DEMO-0001',
    caseType: 'NULLITY',
    disclosureLabel: 'Intake received'
  }, owner);
  assert.equal(opened.public, false);

  await grantTribunalCaseAccess(DB, {
    requestId: 'tri-grn-0001',
    caseId: opened.case_id,
    subject: 'party-subject-0001',
    role: 'PARTY'
  }, owner);

  const checksum = 'a'.repeat(64);
  const document = await submitTribunalDocument(DB, {
    requestId: 'tri-doc-0001',
    caseId: opened.case_id,
    uploadedBySubject: 'party-subject-0001',
    documentType: 'PETITION',
    fileName: 'petition.pdf',
    contentChecksum: checksum,
    versionLabel: 'v1'
  }, {subject: 'party-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(document.receipt_issued, true);
  assert.equal(document.public, false);
  assert.equal(document.scan_status, 'QUEUED');

  const status = await recordTribunalStatus(DB, {
    requestId: 'tri-evt-0001',
    caseId: opened.case_id,
    proceduralStatus: 'PENDING',
    disclosureLabel: 'Case pending tribunal review'
  }, owner);
  assert.equal(status.notification_status, 'QUEUED');

  const partyView = await getTribunalCaseStatus(DB, opened.case_id, {
    subject: 'party-subject-0001',
    ownerSubject: 'owner-subject-0001'
  });
  assert.equal(partyView.procedural_status, 'PENDING');
  assert.equal(partyView.internal_notes_exposed, false);
  assert.equal(partyView.events.length, 1);

  await assert.rejects(() => getTribunalCaseStatus(DB, opened.case_id, {
    subject: 'stranger-subject-0001',
    ownerSubject: 'owner-subject-0001'
  }), /not found/);
});
