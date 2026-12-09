import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  classifyArchiveInconsistency,
  createArchiveInconsistency,
  createTranscriptionSegment,
  publishArchiveDocument,
  registerEcclesiasticalArchive,
  searchArchiveDocuments,
  verifyTranscriptionSegment
} from '../src/ecclesiastical-archive-verification-service.js';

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

test('ecclesiastical archive verification hides restricted docs and requires human review', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const imageHash = 'b'.repeat(64);

  const archive = await registerEcclesiasticalArchive(DB, {
    requestId: 'eav-arc-0001',
    publicSlug: 'demo-diocesan-archive',
    title: 'Demo diocesan archive',
    holdingSummary: 'Verified historical holdings with provenance.'
  }, owner);

  await assert.rejects(() => publishArchiveDocument(DB, {
    requestId: 'eav-doc-bad',
    archiveId: archive.archive_id,
    publicReference: 'unverified-public',
    title: 'Unverified public note',
    provenanceSummary: 'Needs review',
    accessClass: 'PUBLIC',
    sourceImageHash: imageHash,
    verified: false
  }, owner), /verification/);

  const publicDoc = await publishArchiveDocument(DB, {
    requestId: 'eav-doc-0001',
    archiveId: archive.archive_id,
    publicReference: 'charter-excerpt',
    title: 'Charter excerpt',
    provenanceSummary: 'Verified public excerpt with citation.',
    accessClass: 'PUBLIC',
    sourceImageHash: imageHash,
    verified: true
  }, owner);
  await publishArchiveDocument(DB, {
    requestId: 'eav-doc-0002',
    archiveId: archive.archive_id,
    publicReference: 'restricted-ledger',
    title: 'Restricted ledger page',
    provenanceSummary: 'Restricted provenance.',
    accessClass: 'RESTRICTED',
    sourceImageHash: imageHash
  }, owner);

  const search = await searchArchiveDocuments(DB, {
    archiveId: archive.archive_id,
    q: 'Charter'
  });
  assert.equal(search.items.length, 1);
  assert.equal(search.items[0].document_id, publicDoc.document_id);

  await assert.rejects(() => createTranscriptionSegment(DB, {
    requestId: 'eav-seg-bad',
    documentId: publicDoc.document_id,
    regionLabel: 'page-1',
    methodLabel: 'OCR',
    textSummary: 'Draft text',
    uncertaintyNote: 'Low confidence',
    sourceImageHash: 'c'.repeat(64)
  }, owner), /immutable source image hash/);

  const segment = await createTranscriptionSegment(DB, {
    requestId: 'eav-seg-0001',
    documentId: publicDoc.document_id,
    regionLabel: 'page-1',
    methodLabel: 'OCR',
    textSummary: 'Draft OCR text awaiting human verification.',
    uncertaintyNote: 'Characters may be uncertain.',
    sourceImageHash: imageHash
  }, owner);
  assert.equal(segment.publishable, false);

  const verified = await verifyTranscriptionSegment(DB, {
    requestId: 'eav-ver-0001',
    segmentId: segment.segment_id,
    humanVerified: true,
    reviewerSubject: 'reviewer-subject-0001',
    rationale: 'Human verified against source image.'
  }, owner);
  assert.equal(verified.publishable, true);

  await assert.rejects(() => createArchiveInconsistency(DB, {
    requestId: 'eav-inc-bad',
    documentId: publicDoc.document_id,
    leftAssertionSummary: 'Date is 1901',
    rightAssertionSummary: 'Date is 1910',
    uncertaintyNote: 'Dates conflict',
    presentedAsFact: true
  }, owner), /presented as fact/);

  const candidate = await createArchiveInconsistency(DB, {
    requestId: 'eav-inc-0001',
    documentId: publicDoc.document_id,
    leftAssertionSummary: 'Date is 1901',
    rightAssertionSummary: 'Date is 1910',
    uncertaintyNote: 'Possible dating conflict requiring human classification.'
  }, owner);
  assert.equal(candidate.presented_as_fact, false);

  const classified = await classifyArchiveInconsistency(DB, {
    requestId: 'eav-cls-0001',
    inconsistencyId: candidate.inconsistency_id,
    decision: 'CLASSIFY',
    reviewerSubject: 'reviewer-subject-0001',
    rationale: 'Material dating conflict remains unresolved pending further sources.'
  }, owner);
  assert.equal(classified.status, 'CLASSIFIED');
  assert.equal(classified.presented_as_fact, false);
});
