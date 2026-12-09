import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  castFamilyBallotVote,
  openFamilyBallot,
  submitFamilyProposal
} from '../src/family-governance-service.js';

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

test('family proposals consolidate into six-month ballots with member votes', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-gov-space-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Governance Family'
  }, owner);
  const proposal = await submitFamilyProposal(DB, {
    requestId: 'family-gov-prop-0001',
    familyId: family.family_id,
    title: 'Adopt a shared cookbook',
    bodySummary: 'Collect recipes from each branch for a private family book.',
    submittedBySubject: 'family-admin-0001'
  }, owner);
  assert.equal(proposal.status, 'OPEN');
  const now = Math.floor(Date.now() / 1000);
  const ballot = await openFamilyBallot(DB, {
    requestId: 'family-gov-bal-0001',
    familyId: family.family_id,
    title: 'Midyear family ballot',
    proposalIds: [proposal.proposal_id],
    opensAt: now - 60,
    closesAt: now + 15552000
  }, owner);
  assert.equal(ballot.status, 'OPEN');
  assert.deepEqual(ballot.proposal_ids, [proposal.proposal_id]);
  const vote = await castFamilyBallotVote(DB, {
    requestId: 'family-gov-vote-0001',
    ballotId: ballot.ballot_id,
    proposalId: proposal.proposal_id,
    voteValue: 'FOR',
    voterSubject: 'family-admin-0001'
  }, owner);
  assert.equal(vote.vote_value, 'FOR');
});
