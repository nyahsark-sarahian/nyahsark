import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  closeOffertoryFund,
  createOffertoryDonationIntent,
  createOffertoryFund,
  getOffertoryParishFinanceReport
} from '../src/offertory-donation-intent-service.js';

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

test('closed fund blocks new intents and parish finance report stays anonymized', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const donor = {subject: 'donor-subject-0001', ownerSubject: 'owner-subject-0001'};

  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-finance-0001',
    publicSlug: 'st-finance',
    displayName: 'St Finance',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Owner entry',
    sourceAsOf: 1_900_000_000
  }, actor);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-finance-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, actor);
  const intent = await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-intent-finance-0001',
    fundId: fund.fund_id,
    donorSubject: donor.subject,
    amountCents: 2500
  }, donor);
  assert.equal(intent.status, 'INTENT_RECORDED');

  const report = await getOffertoryParishFinanceReport(DB, {
    requestId: 'offertory-finance-report-0001',
    parishId: parish.parish_id
  }, actor);
  assert.equal(report.pledged_cents, 2500);
  assert.equal(report.intent_count, 1);
  assert.equal(report.received_cents, 0);
  assert.equal(report.anonymized, true);
  assert.equal(report.donor_subjects_included, false);
  assert.equal(Object.hasOwn(report.funds[0], 'donor_subject'), false);
  assert.equal(report.funds[0].pledged_cents, 2500);

  await assert.rejects(() => getOffertoryParishFinanceReport(DB, {
    requestId: 'offertory-finance-report-named-0001',
    parishId: parish.parish_id,
    includeDonorSubjects: true
  }, actor), (error) => error.status === 409);

  const closed = await closeOffertoryFund(DB, {
    requestId: 'offertory-fund-close-0001',
    fundId: fund.fund_id
  }, actor);
  assert.equal(closed.status, 'RETIRED');
  assert.equal(closed.new_intents_blocked, true);

  await assert.rejects(() => createOffertoryDonationIntent(DB, {
    requestId: 'offertory-intent-after-close-0001',
    fundId: fund.fund_id,
    donorSubject: donor.subject,
    amountCents: 1000
  }, donor), (error) => error.status === 409);

  const closedReport = await getOffertoryParishFinanceReport(DB, {
    requestId: 'offertory-finance-report-0002',
    parishId: parish.parish_id
  }, actor);
  assert.equal(closedReport.funds[0].closed, true);
  assert.equal(closedReport.pledged_cents, 2500);
  assert.equal(closedReport.received_cents, 0);
});
