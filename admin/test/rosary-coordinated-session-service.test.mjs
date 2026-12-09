import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {
  createRosaryCoordinatedSession,
  joinRosaryCoordinatedSession,
  listLiveRosaryParticipation
} from '../src/rosary-coordinated-session-service.js';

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

test('rosary coordinated sessions expose counts without individual enumeration', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const account = await createRosaryAccount(DB, {
    requestId: 'rosary-live-acct-0001',
    accountSubject: 'rosary-user-live-0001',
    displayName: 'Live participant'
  }, owner);
  const session = await createRosaryCoordinatedSession(DB, {
    requestId: 'rosary-live-create-0001',
    publicSlug: 'worldwide-joyful',
    title: 'Worldwide Joyful Mysteries',
    mysterySet: 'JOYFUL',
    startsAt: 1_700_200_000
  }, owner);
  assert.equal(session.individual_enumeration, false);
  assert.equal(session.faith_scope, 'CATHOLIC');
  const joined = await joinRosaryCoordinatedSession(DB, {
    requestId: 'rosary-live-join-0001',
    sessionId: session.session_id,
    accountId: account.account_id
  }, owner);
  assert.equal(joined.participant_count, 1);
  assert.equal(joined.individual_enumeration, false);
  const listed = await listLiveRosaryParticipation(DB);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.individual_enumeration, false);
  assert.equal(listed.items[0].participant_count, 1);
  assert.equal(Object.prototype.hasOwnProperty.call(listed.items[0], 'participants'), false);
});
