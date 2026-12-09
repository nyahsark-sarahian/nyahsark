import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  acceptFamilyInvitation,
  createFamilyInvitation,
  createFamilySpace,
  listFamilySpacesForSubject
} from '../src/family-invitation-service.js';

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

test('family spaces stay invitation-only and never infer faith from membership', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const family = await createFamilySpace(DB, {
    requestId: 'family-create-0001',
    creatorSubject: 'family-admin-0001',
    displayName: 'Synthetic Family Space'
  }, owner);
  assert.equal(family.invitation_only, true);
  assert.equal(family.faith_inferred, false);
  const invite = await createFamilyInvitation(DB, {
    requestId: 'family-invite-0001',
    familyId: family.family_id,
    inviterSubject: 'family-admin-0001',
    inviteeSubject: 'family-member-0001',
    invitationToken: 'invtok-synthetic-accept-0001'
  }, owner, 1_700_000_000);
  assert.equal(invite.status, 'PENDING');
  const accepted = await acceptFamilyInvitation(DB, {
    requestId: 'family-accept-0001',
    invitationToken: 'invtok-synthetic-accept-0001',
    acceptorSubject: 'family-member-0001'
  }, owner, 1_700_000_100);
  assert.equal(accepted.status, 'ACCEPTED');
  const listed = await listFamilySpacesForSubject(DB, 'family-member-0001', owner);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].faith_inferred, false);
  const replay = await acceptFamilyInvitation(DB, {
    requestId: 'family-accept-0001',
    invitationToken: 'invtok-synthetic-accept-0001',
    acceptorSubject: 'family-member-0001'
  }, owner, 1_700_000_100);
  assert.equal(replay.idempotent, true);
});
