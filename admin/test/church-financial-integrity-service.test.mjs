import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createFinancialReport,
  flagFinancialAnomaly,
  getDesignatedFundActivity,
  importFinancialBatch,
  registerDesignatedFund,
  resolveFinancialAnomaly
} from '../src/church-financial-integrity-service.js';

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

test('church financial integrity blocks imbalance and keeps anomalies nonconclusive', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const fund = await registerDesignatedFund(DB, {
    requestId: 'fin-fnd-0001',
    orgId: 'org-demo-0001',
    publicSlug: 'building-fund',
    title: 'Building fund',
    restrictionVersion: 'rest-v1',
    restrictionSummary: 'Capital improvements only.'
  }, owner);

  const batch = await importFinancialBatch(DB, {
    requestId: 'fin-bat-0001',
    orgId: 'org-demo-0001',
    periodLabel: '2026-Q1',
    sourceChecksum: 'd'.repeat(64),
    transactions: [
      {direction: 'INFLOW', amountCents: 5000, memo: 'Designated gift', fundId: fund.fund_id},
      {direction: 'OUTFLOW', amountCents: 2000, memo: 'Approved capital invoice', fundId: fund.fund_id}
    ]
  }, owner);
  assert.equal(batch.money_moved, false);

  await assert.rejects(() => createFinancialReport(DB, {
    requestId: 'fin-rpt-bad',
    batchId: batch.batch_id,
    expectedInflowCents: 4000,
    expectedOutflowCents: 2000
  }, owner), /Imbalance/);

  const report = await createFinancialReport(DB, {
    requestId: 'fin-rpt-0001',
    batchId: batch.batch_id,
    expectedInflowCents: 5000,
    expectedOutflowCents: 2000
  }, owner);
  assert.equal(report.review_status, 'APPROVED');
  assert.equal(report.money_moved, false);

  const anomaly = await flagFinancialAnomaly(DB, {
    requestId: 'fin-anm-0001',
    transactionId: batch.transactions[1].transaction_id,
    ruleVersion: 'rule-v1',
    rationale: 'Outflow near threshold for capital review.'
  }, owner);
  assert.equal(anomaly.conclusive, false);
  assert.equal(anomaly.automated_accusation, false);

  const resolved = await resolveFinancialAnomaly(DB, {
    requestId: 'fin-res-0001',
    anomalyId: anomaly.anomaly_id,
    decision: 'EXPLAINED',
    explanation: 'Invoice matched approved capital package.'
  }, owner);
  assert.equal(resolved.status, 'EXPLAINED');
  assert.equal(resolved.automated_action, false);

  const activity = await getDesignatedFundActivity(DB, fund.fund_id, owner);
  assert.equal(activity.balance_cents, 3000);
  assert.equal(activity.silent_move_allowed, false);
});
