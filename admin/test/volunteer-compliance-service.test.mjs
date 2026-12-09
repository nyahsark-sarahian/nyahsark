import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  completeVolunteerTraining,
  publishVolunteerTraining,
  queueVolunteerRenewalNotification,
  registerVolunteer
} from '../src/volunteer-compliance-service.js';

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

test('volunteer compliance registers applicants, tracks training, and queues renewals without sending email', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const application = await registerVolunteer(DB, {
    requestId: 'vol-app-0001',
    applicantSubject: 'volunteer-subject-01',
    parishLabel: 'St. Mark Parish',
    roleInterest: 'Hospitality ministry'
  }, owner);
  assert.equal(application.status, 'SUBMITTED');
  const training = await publishVolunteerTraining(DB, {
    requestId: 'vol-trn-0001',
    publicSlug: 'safe-environment',
    title: 'Safe environment training',
    required: true,
    renewEveryDays: 365
  }, owner);
  const completion = await completeVolunteerTraining(DB, {
    requestId: 'vol-cmp-0001',
    trainingModuleId: training.training_module_id,
    applicantSubject: 'volunteer-subject-01'
  }, owner);
  assert.equal(completion.status, 'COMPLETE');
  assert.ok(completion.expires_at > completion.completed_at);
  const renewal = await queueVolunteerRenewalNotification(DB, {
    requestId: 'vol-ntf-0001',
    applicantSubject: 'volunteer-subject-01',
    trainingModuleId: training.training_module_id,
    channel: 'EMAIL'
  }, owner);
  assert.equal(renewal.status, 'QUEUED');
  assert.equal(renewal.email_sent, false);
});
