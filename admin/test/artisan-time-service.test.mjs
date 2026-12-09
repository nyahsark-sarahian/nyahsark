import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {createArtisanTimeEntry} from '../src/artisan-time-service.js';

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

test('artisan time entries preserve drafts and flag overlapping times', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-time-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'email',
    accessibilityPreferences: {}
  }, actor);
  const first = await createArtisanTimeEntry(DB, {
    requestId: 'artisan-time-create-0001',
    participantId: person.participant_id,
    startedAt: 1_900_000_000,
    endedAt: 1_900_003_600,
    breakSeconds: 600,
    note: 'Morning studio block'
  }, actor);
  assert.equal(first.status, 'DRAFT');
  assert.equal(first.break_seconds, 600);
  await assert.rejects(() => createArtisanTimeEntry(DB, {
    requestId: 'artisan-time-create-0002',
    participantId: person.participant_id,
    startedAt: 1_900_001_800,
    endedAt: 1_900_005_000,
    breakSeconds: 0
  }, actor), (error) => error.status === 409 && error.details?.code === 'ARTISAN_TIME_OVERLAP');
  const later = await createArtisanTimeEntry(DB, {
    requestId: 'artisan-time-create-0003',
    participantId: person.participant_id,
    startedAt: 1_900_003_600,
    endedAt: 1_900_007_200,
    breakSeconds: 0
  }, actor);
  assert.equal(later.idempotent, false);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_time_entries').get().n, 2);
});
