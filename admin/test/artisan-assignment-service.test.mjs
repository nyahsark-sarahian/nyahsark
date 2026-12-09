import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {createArtisanAssignment, respondToArtisanAssignment} from '../src/artisan-assignment-service.js';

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

test('assignment offers can be accepted, declined, or marked for help without auto-assigning declines', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-assignment-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const offered = await createArtisanAssignment(DB, {
    requestId: 'artisan-assignment-create-0001',
    participantId: person.participant_id,
    title: 'Paint-by-number practice panel',
    summary: 'Complete the first three numbered sections with coaching available.'
  }, actor);
  assert.equal(offered.status, 'OFFERED');
  const help = await respondToArtisanAssignment(DB, {
    requestId: 'artisan-assignment-help-0001',
    assignmentId: offered.assignment_id,
    action: 'REQUEST_HELP'
  }, actor);
  assert.equal(help.support_needed, true);
  assert.equal(help.status, 'OFFERED');
  const accepted = await respondToArtisanAssignment(DB, {
    requestId: 'artisan-assignment-accept-0001',
    assignmentId: offered.assignment_id,
    action: 'ACCEPT'
  }, actor);
  assert.equal(accepted.status, 'ACCEPTED');
  const declinedOffer = await createArtisanAssignment(DB, {
    requestId: 'artisan-assignment-create-0002',
    participantId: person.participant_id,
    title: 'Alternate studio tidy task',
    summary: 'Optional alternate if the first offer is declined.'
  }, actor);
  const declined = await respondToArtisanAssignment(DB, {
    requestId: 'artisan-assignment-decline-0001',
    assignmentId: declinedOffer.assignment_id,
    action: 'DECLINE'
  }, actor);
  assert.equal(declined.status, 'DECLINED');
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM artisan_assignments WHERE status='OFFERED'").get().n, 0);
  assert.equal(sqlite.prepare("SELECT count(*) AS n FROM artisan_assignments WHERE status='DECLINED'").get().n, 1);
});
