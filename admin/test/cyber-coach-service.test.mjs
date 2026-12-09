import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  getCyberCheck,
  listCyberLearningModules,
  publishCyberGuidance,
  publishCyberLearningModule,
  submitCyberCheck
} from '../src/cyber-coach-service.js';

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

test('cyber coach assesses suspicious messages defensively without exploit or account actions', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  await publishCyberLearningModule(DB, {
    requestId: 'cyc-mod-0001',
    publicSlug: 'spot-phishing',
    title: 'Spot phishing messages',
    summary: 'Learn common signs of phishing without sharing passwords.',
    topic: 'PHISHING'
  }, owner);
  await publishCyberGuidance(DB, {
    requestId: 'cyc-gde-0001',
    publicSlug: 'high-risk-message',
    title: 'High-risk message guidance',
    riskLevel: 'HIGH',
    guidanceBody: 'Do not click links or send money. Report the message to a trusted contact and delete it after saving evidence.'
  }, owner);
  const modules = await listCyberLearningModules(DB);
  assert.equal(modules.items.length, 1);
  const check = await submitCyberCheck(DB, {
    requestId: 'cyc-chk-0001',
    requesterSubject: 'learner-subject-0001',
    channel: 'EMAIL',
    redactedExcerpt: 'Please click here immediately and verify your password or your account will be suspended.'
  }, owner);
  assert.equal(check.assessed_risk, 'HIGH');
  assert.equal(check.automated_account_action, false);
  assert.equal(check.exploit_payload, false);
  const fetched = await getCyberCheck(DB, check.check_id, owner);
  assert.equal(fetched.check_id, check.check_id);
  assert.equal(fetched.assessed_risk, 'HIGH');
});
