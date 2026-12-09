import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';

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

test('owner can create a private artisan participant profile once', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  await ensureSchema(d1(sqlite), ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const DB = d1(sqlite);
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const created = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-profile-request-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {large_controls: true, simple_view: true}
  }, actor);
  assert.equal(created.privacy_level, 'PRIVATE');
  assert.equal(created.idempotent, false);
  assert.equal(created.accessibility_preferences.large_controls, true);
  const replay = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-profile-request-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {large_controls: true, simple_view: true}
  }, actor);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.participant_id, created.participant_id);
  await assert.rejects(() => createArtisanParticipantProfile(DB, {
    requestId: 'artisan-profile-request-0001',
    displayName: 'Jordan',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {large_controls: true, simple_view: true}
  }, actor), (error) => error.status === 409);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_participants').get().n, 1);
});
