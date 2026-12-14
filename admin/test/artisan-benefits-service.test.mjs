import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  createArtisanBenefitsReferral,
  createArtisanBenefitsResource,
  listArtisanBenefitsResources
} from '../src/artisan-benefits-service.js';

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

test('artisan benefits resources stay educational and referrals never decide eligibility', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-benefits-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {}
  }, actor);

  await assert.rejects(() => createArtisanBenefitsResource(DB, {
    requestId: 'artisan-benefits-certainty-0001',
    jurisdictionLabel: 'US-NY',
    title: 'Guaranteed outcome',
    summary: 'You will keep benefits',
    sourceLabel: 'Example',
    sourceDateUtc: '2026-01-15',
    counselorReferralLabel: 'Counselor',
    eligibilityCertainty: true
  }, actor), (error) => error.status === 400);

  const published = await createArtisanBenefitsResource(DB, {
    requestId: 'artisan-benefits-create-0001',
    jurisdictionLabel: 'US-NY',
    title: 'SSI work incentives overview',
    summary: 'General public information about work incentives. Not personal advice.',
    sourceLabel: 'Example SSA overview',
    sourceDateUtc: '2026-01-15',
    counselorReferralLabel: 'Community benefits counselor'
  }, actor);
  assert.equal(published.status, 'PUBLISHED');
  assert.equal(published.certainty_claim, false);

  const listed = await listArtisanBenefitsResources(DB, 'US-NY');
  assert.equal(listed.items.length, 1);
  assert.equal(listed.eligibility_certainty, false);

  await assert.rejects(() => createArtisanBenefitsReferral(DB, {
    requestId: 'artisan-benefits-referral-decide-0001',
    participantId: person.participant_id,
    resourceId: published.resource_id,
    eligibilityDecided: true
  }, actor), (error) => error.status === 409);

  const referral = await createArtisanBenefitsReferral(DB, {
    requestId: 'artisan-benefits-referral-0001',
    participantId: person.participant_id,
    resourceId: published.resource_id
  }, actor);
  assert.equal(referral.status, 'QUEUED');
  assert.equal(referral.live_email_sent, false);
  assert.equal(referral.eligibility_decided, false);

  const replay = await createArtisanBenefitsReferral(DB, {
    requestId: 'artisan-benefits-referral-0001',
    participantId: person.participant_id,
    resourceId: published.resource_id
  }, actor);
  assert.equal(replay.idempotent, true);
});
