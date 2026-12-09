import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  acknowledgeVocationInquiry,
  publishVocationPath,
  registerReligiousCommunity,
  registerVocationDirector,
  submitVocationInquiry
} from '../src/catholic-vocation-resources-service.js';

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

test('vocation resources keep non-suitability paths, verified communities, and promisseless inquiries', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const inquirer = {subject: 'inquirer-subject-01', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => publishVocationPath(DB, {
    requestId: 'voc-pth-bad',
    publicSlug: 'diocesan-priesthood',
    title: 'Diocesan priesthood overview',
    sourceLabel: 'Diocese vocation office',
    datedLabel: '2026-02',
    languageLabel: 'English',
    accessibilityLabel: 'Screen-reader friendly PDF',
    humanReviewed: true,
    suitabilityRecommendation: true
  }, owner), /Suitability recommendations/);

  const path = await publishVocationPath(DB, {
    requestId: 'voc-pth-0001',
    publicSlug: 'diocesan-priesthood',
    title: 'Diocesan priesthood overview',
    sourceLabel: 'Diocese vocation office',
    datedLabel: '2026-02',
    languageLabel: 'English',
    accessibilityLabel: 'Screen-reader friendly PDF',
    humanReviewed: true
  }, owner);
  assert.equal(path.suitability_recommendation, false);

  await assert.rejects(() => registerReligiousCommunity(DB, {
    requestId: 'voc-com-bad',
    publicSlug: 'demo-community',
    identityLabel: 'Demo community',
    charismLabel: 'Education',
    locationLabel: 'Midwest',
    eligibilityInformation: 'Ages 21-40 as published',
    verificationStatus: 'PENDING',
    honestGapsLabel: 'No visit calendar published yet'
  }, owner), /Only verified communities/);

  const community = await registerReligiousCommunity(DB, {
    requestId: 'voc-com-0001',
    publicSlug: 'demo-community',
    identityLabel: 'Demo community',
    charismLabel: 'Education',
    locationLabel: 'Midwest',
    eligibilityInformation: 'Ages 21-40 as published',
    verificationStatus: 'VERIFIED',
    honestGapsLabel: 'No visit calendar published yet'
  }, owner);
  assert.equal(community.verification_status, 'VERIFIED');

  const director = await registerVocationDirector(DB, {
    requestId: 'voc-dir-0001',
    communityId: community.community_id,
    publicSlug: 'demo-director',
    displayName: 'Vocation director',
    contactChannel: 'vocations@example.invalid',
    verified: true
  }, owner);
  assert.equal(director.verified, true);

  await assert.rejects(() => submitVocationInquiry(DB, {
    requestId: 'voc-inq-bad',
    directorId: director.director_id,
    consentedSummary: 'I would like to learn more',
    consentGiven: true,
    promiseMade: true,
    safeguardingNote: 'Adult inquiry only'
  }, inquirer), /must not promise/);

  const inquiry = await submitVocationInquiry(DB, {
    requestId: 'voc-inq-0001',
    directorId: director.director_id,
    consentedSummary: 'I would like to learn more',
    consentGiven: true,
    safeguardingNote: 'Adult inquiry only'
  }, inquirer);
  assert.equal(inquiry.status, 'QUEUED');
  assert.equal(inquiry.promise_made, false);

  const acknowledged = await acknowledgeVocationInquiry(DB, {
    requestId: 'voc-ack-0001',
    inquiryId: inquiry.inquiry_id
  }, owner);
  assert.equal(acknowledged.status, 'ACKNOWLEDGED');
});
