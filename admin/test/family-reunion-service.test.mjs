import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  createFamilyReunion,
  proposeFamilyReunionLocation,
  rsvpFamilyReunion,
  voteFamilyReunionLocation
} from '../src/family-reunion-service.js';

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

test('family reunions support propose, vote, and RSVP without faith inference', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-reu-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Reunion Family'
  }, owner);
  const reunion = await createFamilyReunion(DB, {
    requestId: 'family-reu-0001',
    familyId: family.family_id,
    title: 'Summer reunion 2026',
    createdBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(reunion.status, 'PLANNING');
  const proposal = await proposeFamilyReunionLocation(DB, {
    requestId: 'family-reu-loc-0001',
    reunionId: reunion.reunion_id,
    locationLabel: 'Lakeside pavilion',
    proposedBySubject: 'family-admin-0001'
  }, owner);
  const vote = await voteFamilyReunionLocation(DB, {
    requestId: 'family-reu-vote-0001',
    proposalId: proposal.proposal_id,
    voteValue: 'FOR',
    voterSubject: 'family-admin-0001'
  }, owner);
  assert.equal(vote.vote_value, 'FOR');
  const rsvp = await rsvpFamilyReunion(DB, {
    requestId: 'family-reu-rsvp-0001',
    reunionId: reunion.reunion_id,
    response: 'YES',
    guestCount: 3,
    accountSubject: 'family-admin-0001'
  }, owner);
  assert.equal(rsvp.response, 'YES');
  assert.equal(rsvp.guest_count, 3);
});
