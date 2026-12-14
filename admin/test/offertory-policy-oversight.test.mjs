import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  approveOffertoryPolicyRecord,
  createOffertoryPolicyRecord,
  listOffertoryPolicyRecords,
  retireOffertoryPolicyRecord
} from '../src/offertory-policy-oversight-service.js';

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
        for (const item of statements) out.push(await item.run());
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

test('policy oversight records stay unclaimed for live provider and accessibility suite', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const other = {subject: 'other-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => createOffertoryPolicyRecord(DB, {
    requestId: 'offertory-policy-other-0001',
    policyKind: 'FEE',
    publicCode: 'us-fee-v1',
    title: 'US fee disclosure',
    summary: 'Fee schedule for Catholic parish giving.'
  }, other), (error) => error.status === 403);

  const draft = await createOffertoryPolicyRecord(DB, {
    requestId: 'offertory-policy-fee-0001',
    policyKind: 'FEE',
    publicCode: 'us-fee-v1',
    title: 'US fee disclosure',
    summary: 'Fee schedule for Catholic parish giving.',
    jurisdictionCode: 'US-NY'
  }, owner);
  assert.equal(draft.status, 'DRAFT');
  assert.equal(draft.live_provider_bound, false);
  assert.equal(draft.accessibility_suite_claimed, false);

  const retention = await createOffertoryPolicyRecord(DB, {
    requestId: 'offertory-policy-retention-0001',
    policyKind: 'RETENTION',
    publicCode: 'donor-retention-v1',
    title: 'Donor record retention',
    summary: 'Retention periods for Catholic Offertory donor records.'
  }, owner);
  assert.equal(retention.policy_kind, 'RETENTION');

  const approved = await approveOffertoryPolicyRecord(DB, {
    requestId: 'offertory-policy-approve-0001',
    policyId: draft.policy_id
  }, owner);
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.live_provider_bound, false);
  assert.match(approved.notice, /accessibility suite is not claimed/i);

  const listed = await listOffertoryPolicyRecords(DB, {policyKind: 'FEE'});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.live_provider_bound, false);
  assert.equal(listed.accessibility_suite_claimed, false);

  const retired = await retireOffertoryPolicyRecord(DB, {
    requestId: 'offertory-policy-retire-0001',
    policyId: retention.policy_id
  }, owner);
  assert.equal(retired.status, 'RETIRED');
});
