import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {
  createRosaryGroup,
  joinRosaryGroup,
  listRosaryGroupsForAccount
} from '../src/rosary-group-service.js';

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

test('rosary groups stay Catholic-scoped for private and parish memberships', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const creator = await createRosaryAccount(DB, {
    requestId: 'rosary-group-acct-0001',
    accountSubject: 'rosary-user-0001',
    displayName: 'Creator'
  }, owner);
  const joiner = await createRosaryAccount(DB, {
    requestId: 'rosary-group-acct-0002',
    accountSubject: 'rosary-user-0002',
    displayName: 'Joiner'
  }, owner);
  const group = await createRosaryGroup(DB, {
    requestId: 'rosary-group-create-0001',
    creatorAccountId: creator.account_id,
    publicSlug: 'parish-morning-prayer',
    displayName: 'Parish morning prayer',
    groupKind: 'PARISH'
  }, owner);
  assert.equal(group.faith_scope, 'CATHOLIC');
  assert.equal(group.group_kind, 'PARISH');
  const joined = await joinRosaryGroup(DB, {
    requestId: 'rosary-group-join-0001',
    groupId: group.group_id,
    accountId: joiner.account_id
  }, owner);
  assert.equal(joined.role, 'MEMBER');
  const listed = await listRosaryGroupsForAccount(DB, joiner.account_id, owner);
  assert.equal(listed.items.length, 1);
  const replay = await createRosaryGroup(DB, {
    requestId: 'rosary-group-create-0001',
    creatorAccountId: creator.account_id,
    publicSlug: 'parish-morning-prayer',
    displayName: 'Parish morning prayer',
    groupKind: 'PARISH'
  }, owner);
  assert.equal(replay.idempotent, true);
});
