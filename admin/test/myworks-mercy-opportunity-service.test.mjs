import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  createMyWorksMercyOpportunity,
  createMyWorksVolunteerSignup,
  listMyWorksMercyOpportunities
} from '../src/myworks-mercy-opportunity-service.js';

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

test('myworks mercy opportunities stay Catholic and capacity-safe for volunteer signups', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const opportunity = await createMyWorksMercyOpportunity(DB, {
    requestId: 'myworks-opp-0001',
    publicSlug: 'feed-the-hungry',
    title: 'Feed the hungry',
    workCategory: 'CORPORAL',
    summary: 'Synthetic parish pantry shift',
    capacity: 1
  }, owner);
  assert.equal(opportunity.faith_scope, 'CATHOLIC');
  const signup = await createMyWorksVolunteerSignup(DB, {
    requestId: 'myworks-signup-0001',
    opportunityId: opportunity.opportunity_id,
    volunteerSubject: 'volunteer-user-0001',
    accommodationNote: 'Quiet environment preferred'
  }, owner);
  assert.equal(signup.status, 'REQUESTED');
  await assert.rejects(() => createMyWorksVolunteerSignup(DB, {
    requestId: 'myworks-signup-0002',
    opportunityId: opportunity.opportunity_id,
    volunteerSubject: 'volunteer-user-0002'
  }, owner), /capacity/);
  const listed = await listMyWorksMercyOpportunities(DB, {workCategory: 'CORPORAL'});
  assert.equal(listed.items.length, 1);
  const replay = await createMyWorksMercyOpportunity(DB, {
    requestId: 'myworks-opp-0001',
    publicSlug: 'feed-the-hungry',
    title: 'Feed the hungry',
    workCategory: 'CORPORAL',
    summary: 'Synthetic parish pantry shift',
    capacity: 1
  }, owner);
  assert.equal(replay.idempotent, true);
});
