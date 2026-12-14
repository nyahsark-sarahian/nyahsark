import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createFamilySpace} from '../src/family-invitation-service.js';
import {
  approveFamilyTvPairChallenge,
  createFamilyTvPairChallenge,
  getFamilyTvPairChallengeStatus,
  revokeFamilyTvReceiverGrant
} from '../src/familyties-tv-pairing-service.js';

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

test('TV pairing challenges expire, approve once, and revoke without unrestricted admin', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-space-tv-0001',
    displayName: 'Grishaj Family'
  }, owner);

  const challenge = await createFamilyTvPairChallenge(DB, {
    requestId: 'family-tv-challenge-0001',
    familySpaceId: family.family_id || family.id,
    deviceLabel: 'Living room TV',
    displayCode: '123456',
    now: 1_900_000_000
  }, owner);
  assert.equal(challenge.status, 'OPEN');
  assert.equal(challenge.ttl_seconds, 120);

  const status = await getFamilyTvPairChallengeStatus(DB, challenge.challenge_id);
  assert.equal(status.status, 'OPEN');

  await assert.rejects(() => approveFamilyTvPairChallenge(DB, {
    requestId: 'family-tv-approve-expired-0001',
    displayCode: '123456',
    now: 1_900_000_200
  }, owner), (error) => error.status === 409);

  const fresh = await createFamilyTvPairChallenge(DB, {
    requestId: 'family-tv-challenge-0002',
    familySpaceId: family.family_id || family.id,
    deviceLabel: 'Kitchen TV',
    displayCode: '654321',
    now: 1_900_000_000
  }, owner);
  const approved = await approveFamilyTvPairChallenge(DB, {
    requestId: 'family-tv-approve-0001',
    displayCode: '654321',
    now: 1_900_000_010
  }, owner);
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.scope, 'TV_RECEIVER');
  assert.equal(approved.unrestricted_admin, false);

  await assert.rejects(() => approveFamilyTvPairChallenge(DB, {
    requestId: 'family-tv-approve-replay-0001',
    displayCode: '654321',
    now: 1_900_000_020
  }, owner), (error) => error.status === 409);

  const revoked = await revokeFamilyTvReceiverGrant(DB, {
    requestId: 'family-tv-revoke-0001',
    grantId: approved.grant_id
  }, owner);
  assert.equal(revoked.status, 'REVOKED');
});
