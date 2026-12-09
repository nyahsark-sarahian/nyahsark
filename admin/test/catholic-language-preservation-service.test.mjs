import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  preserveLanguageResource,
  publishLanguageResourceAccess,
  reviewLanguageContribution,
  submitLanguageContribution
} from '../src/catholic-language-preservation-service.js';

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

test('language preservation keeps non-public masters, honest access, and triple-reviewed contributions', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const contributor = {subject: 'contributor-sub-01', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => preserveLanguageResource(DB, {
    requestId: 'lan-res-bad',
    publicSlug: 'latin-chant-demo',
    title: 'Latin chant recording',
    languageCode: 'la',
    dialectLabel: 'Ecclesiastical Latin',
    provenanceLabel: 'Parish choir archive',
    rightsLabel: 'Community rights cleared',
    speakerConsent: true,
    classificationLabel: 'Liturgical audio',
    sensitivityLabel: 'Community',
    publicDefault: true
  }, owner), /not public by default/);

  const resource = await preserveLanguageResource(DB, {
    requestId: 'lan-res-0001',
    publicSlug: 'latin-chant-demo',
    title: 'Latin chant recording',
    languageCode: 'la',
    dialectLabel: 'Ecclesiastical Latin',
    provenanceLabel: 'Parish choir archive',
    rightsLabel: 'Community rights cleared',
    speakerConsent: true,
    classificationLabel: 'Liturgical audio',
    sensitivityLabel: 'Community'
  }, owner);
  assert.equal(resource.public_default, false);
  assert.equal(resource.source_altered, false);

  const publication = await publishLanguageResourceAccess(DB, {
    requestId: 'lan-pub-0001',
    resourceId: resource.resource_id,
    scriptLabel: 'Latin',
    transcriptOrCaptions: 'Sample caption set',
    coverageHonestyNote: 'Partial dialect coverage only',
    accessMode: 'PUBLIC_APPROVED'
  }, owner);
  assert.equal(publication.status, 'APPROVED');

  const contribution = await submitLanguageContribution(DB, {
    requestId: 'lan-ctr-0001',
    publicSlug: 'dialect-recording',
    materialSummary: 'Family oral history clip',
    authorityLabel: 'Family steward',
    provenanceLabel: 'Recorded 2024 with consent',
    consentGiven: true,
    desiredAccessLabel: 'Community restricted'
  }, contributor);
  assert.equal(contribution.status, 'SUBMITTED');

  await assert.rejects(() => reviewLanguageContribution(DB, {
    requestId: 'lan-rev-bad',
    contributionId: contribution.contribution_id,
    decision: 'APPROVE',
    rightsReviewed: true,
    fluentLanguageReviewed: true,
    communityReviewed: false,
    noteText: 'Missing community review'
  }, owner), /all required/);

  const review = await reviewLanguageContribution(DB, {
    requestId: 'lan-rev-0001',
    contributionId: contribution.contribution_id,
    decision: 'APPROVE',
    rightsReviewed: true,
    fluentLanguageReviewed: true,
    communityReviewed: true,
    noteText: 'Approved for preservation'
  }, owner);
  assert.equal(review.contribution_status, 'APPROVED');
});
