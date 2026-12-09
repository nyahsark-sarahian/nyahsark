import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  clearFormationPlan,
  createFormationPlan,
  listFormationTopics,
  listOciaPrograms,
  publishFormationTopic,
  publishOciaProgram,
  submitOciaInquiry
} from '../src/catholic-seeker-ocia-service.js';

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

test('catholic seeker and ocia keep exploration anonymous and plans explicit', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const topic = await publishFormationTopic(DB, {
    requestId: 'ocia-top-0001',
    publicSlug: 'what-is-the-mass',
    title: 'What is the Mass?',
    summary: 'A reviewed introduction to the Mass for seekers.',
    sourcesSummary: 'Catechism excerpts for local testing.',
    accessibilityFormats: 'text, large-text'
  }, owner);
  const topics = await listFormationTopics(DB);
  assert.equal(topics.account_required, false);
  assert.equal(topics.faith_inference, false);
  assert.equal(topics.items.length, 1);

  const program = await publishOciaProgram(DB, {
    requestId: 'ocia-prg-0001',
    publicSlug: 'demo-parish-ocia',
    parishLabel: 'Demo Parish',
    regionCode: 'ny',
    scheduleSummary: 'Tuesday evenings',
    accessibilitySummary: 'Wheelchair accessible hall',
    contactSummary: 'Coordinator contact on file',
    verifiedAt: Math.floor(Date.now() / 1000)
  }, owner);
  const programs = await listOciaPrograms(DB, {regionCode: 'NY'});
  assert.equal(programs.location_retained, false);
  assert.equal(programs.items.length, 1);
  assert.equal(programs.items[0].program_id, program.program_id);

  const plan = await createFormationPlan(DB, {
    requestId: 'ocia-pln-0001',
    ownerSubject: 'seeker-subject-0001',
    title: 'My seeker plan',
    languagePreference: 'en',
    accessibilityNeeds: 'Large text preferred',
    interests: [topic.topic_id]
  }, owner);
  assert.equal(plan.automatic_enrollment, false);
  assert.equal(plan.interests[0].why, 'Explicitly selected');

  const cleared = await clearFormationPlan(DB, {
    requestId: 'ocia-clr-0001',
    planId: plan.plan_id
  }, {subject: 'seeker-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(cleared.status, 'CLEARED');
  assert.deepEqual(cleared.interests, []);

  await assert.rejects(() => submitOciaInquiry(DB, {
    requestId: 'ocia-inq-bad',
    programId: program.program_id,
    requesterSubject: 'seeker-subject-0001',
    consent: false,
    messageSummary: 'I would like to learn more.'
  }, owner), /Explicit consent/);

  const inquiry = await submitOciaInquiry(DB, {
    requestId: 'ocia-inq-0001',
    programId: program.program_id,
    requesterSubject: 'seeker-subject-0001',
    consent: true,
    consentVersion: 'consent-v1',
    messageSummary: 'I would like to learn more about OCIA at this parish.'
  }, owner);
  assert.equal(inquiry.automatic_enrollment, false);
  assert.equal(inquiry.status, 'SUBMITTED');
});
