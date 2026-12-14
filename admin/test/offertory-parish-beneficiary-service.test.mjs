import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  approveOffertoryParishBeneficiary,
  assertParishCanReceive,
  createOffertoryParishBeneficiary,
  markOffertoryParishGivingEligible
} from '../src/offertory-parish-beneficiary-service.js';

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

test('unverified parish cannot receive until beneficiary is approved', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const unverified = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-unverified-0001',
    publicSlug: 'st-unverified',
    displayName: 'St Unverified',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'UNVERIFIED',
    sourceLabel: 'Owner entry',
    sourceAsOf: 1_900_000_000
  }, actor);
  await assert.rejects(() => createOffertoryParishBeneficiary(DB, {
    requestId: 'offben-unverified-0001',
    parishId: unverified.parish_id,
    legalName: 'St Unverified Parish',
    providerAccountRef: 'prov-acct-unverified-0001'
  }, actor), (error) => error.status === 409);
  await assert.rejects(() => assertParishCanReceive(DB, unverified.parish_id), (error) => error.status === 409);

  const verified = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-verified-0001',
    publicSlug: 'st-verified',
    displayName: 'St Verified',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Owner entry',
    sourceAsOf: 1_900_000_000
  }, actor);

  await assert.rejects(() => createOffertoryParishBeneficiary(DB, {
    requestId: 'offben-hebrew-0001',
    parishId: verified.parish_id,
    legalName: 'St Verified Parish',
    providerAccountRef: 'prov-acct-hebrew-0001',
    storefrontKey: 'HEBREW_JEWISH'
  }, actor), (error) => error.status === 403);

  const pending = await createOffertoryParishBeneficiary(DB, {
    requestId: 'offben-create-0001',
    parishId: verified.parish_id,
    legalName: 'St Verified Parish',
    countryCode: 'US',
    currencyCode: 'USD',
    providerAccountRef: 'prov-acct-verified-0001'
  }, actor);
  assert.equal(pending.status, 'PENDING_APPROVAL');
  assert.equal(pending.live_provider_onboarded, false);
  assert.equal(pending.giving_eligible, false);

  await assert.rejects(() => markOffertoryParishGivingEligible(DB, {
    requestId: 'offben-eligible-too-soon-0001',
    parishId: verified.parish_id
  }, actor), (error) => error.status === 409);

  const approved = await approveOffertoryParishBeneficiary(DB, {
    requestId: 'offben-approve-0001',
    beneficiaryId: pending.beneficiary_id
  }, actor);
  assert.equal(approved.status, 'APPROVED');

  await assert.rejects(() => markOffertoryParishGivingEligible(DB, {
    requestId: 'offben-eligible-live-0001',
    parishId: verified.parish_id,
    liveProviderOnboarded: true
  }, actor), (error) => error.status === 409);

  const eligible = await markOffertoryParishGivingEligible(DB, {
    requestId: 'offben-eligible-0001',
    parishId: verified.parish_id
  }, actor);
  assert.equal(eligible.directory_status, 'GIVING_ELIGIBLE');
  assert.equal(eligible.giving_eligible, true);
  assert.equal(eligible.live_provider_onboarded, false);

  const canReceive = await assertParishCanReceive(DB, verified.parish_id);
  assert.equal(canReceive.can_receive, true);
});
