import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {acknowledgeArtisanHelpRequest, createArtisanHelpRequest} from '../src/artisan-coaching-service.js';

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

test('artisan help requests acknowledge without claiming emergency coverage', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-help-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const help = await createArtisanHelpRequest(DB, {
    requestId: 'artisan-help-create-0001',
    participantId: person.participant_id,
    channel: 'IN_APP',
    summary: 'Need help starting the next numbered section.'
  }, actor);
  assert.equal(help.status, 'REQUESTED');
  assert.equal(help.emergency_guarantee, false);
  const replay = await createArtisanHelpRequest(DB, {
    requestId: 'artisan-help-create-0001',
    participantId: person.participant_id,
    channel: 'IN_APP',
    summary: 'Need help starting the next numbered section.'
  }, actor);
  assert.equal(replay.idempotent, true);
  const ack = await acknowledgeArtisanHelpRequest(DB, {
    requestId: 'artisan-help-ack-0001',
    helpId: help.help_id
  }, actor);
  assert.equal(ack.status, 'ACKNOWLEDGED');
  assert.equal(ack.emergency_guarantee, false);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM artisan_help_requests WHERE status='ACKNOWLEDGED'").get().n, 1);
});
