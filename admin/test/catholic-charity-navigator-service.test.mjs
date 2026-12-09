import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  compareCatholicCharities,
  listCatholicCharities,
  publishCatholicCharity,
  publishCharityProgram,
  submitCharityAssistanceInquiry
} from '../src/catholic-charity-navigator-service.js';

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

test('catholic charity navigator discovers, compares, and takes inquiries without eligibility guarantees', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const a = await publishCatholicCharity(DB, {
    requestId: 'chn-chr-a-0001',
    publicSlug: 'mercy-house',
    displayName: 'Mercy House',
    missionSummary: 'Temporary housing support for families.',
    focusArea: 'HOUSING',
    regionCode: 'US-NY'
  }, owner);
  const b = await publishCatholicCharity(DB, {
    requestId: 'chn-chr-b-0001',
    publicSlug: 'loaves-outreach',
    displayName: 'Loaves Outreach',
    missionSummary: 'Food pantry and meal programs.',
    focusArea: 'POVERTY',
    regionCode: 'US-NY'
  }, owner);
  const listed = await listCatholicCharities(DB, {regionCode: 'US-NY'});
  assert.equal(listed.items.length, 2);
  const program = await publishCharityProgram(DB, {
    requestId: 'chn-prg-0001',
    charityId: a.charity_id,
    publicSlug: 'mercy-shelter-intake',
    title: 'Shelter intake guidance',
    programKind: 'ASSISTANCE',
    summary: 'Guidance for requesting temporary shelter assistance.'
  }, owner);
  assert.equal(program.program_kind, 'ASSISTANCE');
  const comparison = await compareCatholicCharities(DB, {
    requestId: 'chn-cmp-0001',
    charityIds: [a.charity_id, b.charity_id],
    requesterSubject: 'visitor-subject-0001'
  }, owner);
  assert.equal(comparison.charities.length, 2);
  const inquiry = await submitCharityAssistanceInquiry(DB, {
    requestId: 'chn-inq-0001',
    requesterSubject: 'visitor-subject-0001',
    charityId: a.charity_id,
    programId: program.program_id,
    needSummary: 'Looking for short-term housing guidance.',
    preferredContact: 'visitor@example.test'
  }, owner);
  assert.equal(inquiry.status, 'SUBMITTED');
  assert.equal(inquiry.eligibility_guaranteed, false);
});
