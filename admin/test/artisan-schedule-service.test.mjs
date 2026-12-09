import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  createArtisanScheduleEntry,
  listArtisanSchedules,
  requestArtisanScheduleChange
} from '../src/artisan-schedule-service.js';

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

test('artisan schedules reject overlaps and record change requests', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-schedule-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const first = await createArtisanScheduleEntry(DB, {
    requestId: 'artisan-schedule-create-0001',
    participantId: person.participant_id,
    timezone: 'America/New_York',
    startsAt: 1_900_000_000,
    endsAt: 1_900_003_600,
    category: 'WORK',
    note: 'Morning studio block'
  }, actor);
  assert.equal(first.status, 'SCHEDULED');
  await assert.rejects(() => createArtisanScheduleEntry(DB, {
    requestId: 'artisan-schedule-create-0002',
    participantId: person.participant_id,
    timezone: 'America/New_York',
    startsAt: 1_900_001_800,
    endsAt: 1_900_005_400,
    category: 'WORK'
  }, actor), (error) => error.status === 409 && error.details?.code === 'ARTISAN_SCHEDULE_CONFLICT');
  const change = await requestArtisanScheduleChange(DB, {
    requestId: 'artisan-schedule-change-0001',
    scheduleId: first.schedule_id,
    proposedStartsAt: 1_900_007_200,
    proposedEndsAt: 1_900_010_800,
    reason: 'Need later start after coaching'
  }, actor);
  assert.equal(change.status, 'REQUESTED');
  const listed = await listArtisanSchedules(DB, person.participant_id);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].status, 'CHANGE_REQUESTED');
  const replay = await createArtisanScheduleEntry(DB, {
    requestId: 'artisan-schedule-create-0001',
    participantId: person.participant_id,
    timezone: 'America/New_York',
    startsAt: 1_900_000_000,
    endsAt: 1_900_003_600,
    category: 'WORK',
    note: 'Morning studio block'
  }, actor);
  assert.equal(replay.idempotent, true);
});
