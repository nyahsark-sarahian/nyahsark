import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  createOffertoryDonationIntent,
  createOffertoryFund,
  listOffertoryDonationIntents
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

test('offertory donation intents stay uncharged and outside commerce checkout', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-giving-0001',
    publicSlug: 'st-mark-giving',
    displayName: 'St. Mark Catholic Church',
    city: 'Brooklyn',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan giving fixture',
    sourceAsOf: 1_900_000_000
  }, actor);
  assert.equal(parish.giving_eligible, true);
  await assert.rejects(() => createOffertoryFund(DB, {
    requestId: 'offertory-fund-reject-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, {subject: 'not-owner-subject-0001', ownerSubject: 'owner-subject-0001'}), (error) => error.status === 403);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-create-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, actor);
  const intent = await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-intent-create-0001',
    fundId: fund.fund_id,
    donorSubject: 'donor-subject-giving-0001',
    amountCents: 2500
  }, actor);
  assert.equal(intent.status, 'INTENT_RECORDED');
  assert.equal(intent.charged, false);
  assert.equal(intent.payment_attempted, false);
  assert.equal(intent.commerce_checkout, false);
  assert.equal(intent.faith_scope, 'CATHOLIC');
  assert.equal(intent.visibility, 'NAMED');
  assert.match(intent.donor_reference, /^NA-DON-[0-9a-f]{24}$/);
  const listed = await listOffertoryDonationIntents(DB, 'donor-subject-giving-0001');
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].charged, false);
  const replay = await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-intent-create-0001',
    fundId: fund.fund_id,
    donorSubject: 'donor-subject-giving-0001',
    amountCents: 2500
  }, actor);
  assert.equal(replay.idempotent, true);
  assert.equal(sqlite.prepare('SELECT payment_attempted,commerce_checkout FROM offertory_donation_intents').get().payment_attempted, 0);
});
