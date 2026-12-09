import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createArchiveCollection,
  createArchiveRecord,
  getArchiveRecord,
  recordPreservationEvent,
  registerReligiousInstitute,
  searchInstituteKnowledge,
  submitKnowledgeContribution
} from '../src/religious-institute-knowledge-service.js';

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

test('religious institute knowledge hides restricted records and blocks self-publication', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const checksum = 'a'.repeat(64);

  const institute = await registerReligiousInstitute(DB, {
    requestId: 'rik-ins-0001',
    publicSlug: 'demo-sisters',
    name: 'Demo Sisters of Mercy',
    communityLabel: 'Religious institute demo'
  }, owner);
  const collection = await createArchiveCollection(DB, {
    requestId: 'rik-col-0001',
    instituteId: institute.institute_id,
    title: 'Founding papers',
    scopeNote: 'Approved public and restricted founding materials.',
    accessClass: 'MEMBER'
  }, owner);

  await assert.rejects(() => createArchiveRecord(DB, {
    requestId: 'rik-rec-bad',
    instituteId: institute.institute_id,
    collectionId: collection.collection_id,
    publicIdentifier: 'public-unapproved',
    title: 'Unapproved public note',
    provenanceSummary: 'Needs review',
    accessClass: 'PUBLIC',
    approved: false
  }, owner), /archival approval/);

  const publicRecord = await createArchiveRecord(DB, {
    requestId: 'rik-rec-0001',
    instituteId: institute.institute_id,
    collectionId: collection.collection_id,
    publicIdentifier: 'founding-charter',
    title: 'Founding charter excerpt',
    provenanceSummary: 'Archivist-approved public excerpt with citation.',
    accessClass: 'PUBLIC',
    approved: true
  }, owner);
  const restricted = await createArchiveRecord(DB, {
    requestId: 'rik-rec-0002',
    instituteId: institute.institute_id,
    collectionId: collection.collection_id,
    publicIdentifier: 'private-ledger',
    title: 'Restricted ledger note',
    provenanceSummary: 'Member-only provenance.',
    accessClass: 'RESTRICTED'
  }, owner);

  const publicSearch = await searchInstituteKnowledge(DB, {
    instituteId: institute.institute_id,
    q: 'founding'
  });
  assert.equal(publicSearch.items.length, 1);
  assert.equal(publicSearch.items[0].record_id, publicRecord.record_id);

  await assert.rejects(() => getArchiveRecord(DB, {
    instituteId: institute.institute_id,
    recordId: restricted.record_id
  }), /not found/);

  const authorized = await getArchiveRecord(DB, {
    instituteId: institute.institute_id,
    recordId: restricted.record_id,
    authorized: true
  });
  assert.equal(authorized.access_class, 'RESTRICTED');

  await assert.rejects(() => submitKnowledgeContribution(DB, {
    requestId: 'rik-dep-bad',
    instituteId: institute.institute_id,
    title: 'Self publish attempt',
    summary: 'I want this live now',
    consentVersion: 'v1',
    selfPublish: true
  }, owner), /cannot self-publish/);

  const deposit = await submitKnowledgeContribution(DB, {
    requestId: 'rik-dep-0001',
    instituteId: institute.institute_id,
    contributorSubject: 'contributor-subject-0001',
    title: 'Oral history note',
    summary: 'Quarantined contribution awaiting appraisal.',
    consentVersion: 'v1'
  }, owner);
  assert.equal(deposit.status, 'QUARANTINED');
  assert.equal(deposit.self_published, false);

  const fixity = await recordPreservationEvent(DB, {
    requestId: 'rik-pre-0001',
    contributionId: deposit.contribution_id,
    eventType: 'FIXITY_CHECK',
    beforeChecksum: checksum,
    afterChecksum: checksum
  }, owner);
  assert.equal(fixity.result, 'PASSED');
  assert.equal(fixity.contribution_status, 'PRESERVED');
});
