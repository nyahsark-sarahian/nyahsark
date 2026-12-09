import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {createArtisanAssignment} from '../src/artisan-assignment-service.js';
import {
  createArtisanInstructionPack,
  getArtisanInstructionPack,
  publishArtisanInstructionPack
} from '../src/artisan-instruction-service.js';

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

test('artisan instruction packs support paint-by-number and stepped formats', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-instruction-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const offered = await createArtisanAssignment(DB, {
    requestId: 'artisan-assignment-for-instruction-0001',
    participantId: person.participant_id,
    title: 'Paint-by-number panel',
    summary: 'Follow numbered regions with simplified steps.'
  }, actor);
  const pack = await createArtisanInstructionPack(DB, {
    requestId: 'artisan-instruction-create-0001',
    assignmentId: offered.assignment_id,
    format: 'PAINT_BY_NUMBER',
    title: 'Large-brush numbered panel',
    steps: [
      {body: 'Open the paint pots labeled 1 through 4.', visualHint: 'Color key at top'},
      {body: 'Fill all regions marked 1 with the largest brush.', visualHint: 'Region 1 is the sky'},
      {body: 'Fill regions marked 2, then rest.', visualHint: 'Rest card after region 2'}
    ]
  }, actor);
  assert.equal(pack.format, 'PAINT_BY_NUMBER');
  assert.equal(pack.step_count, 3);
  assert.equal(pack.status, 'DRAFT');
  const published = await publishArtisanInstructionPack(DB, {
    requestId: 'artisan-instruction-publish-0001',
    packId: pack.pack_id
  }, actor);
  assert.equal(published.status, 'PUBLISHED');
  const got = await getArtisanInstructionPack(DB, offered.assignment_id);
  assert.equal(got.steps.length, 3);
  assert.equal(got.steps[0].step_number, 1);
  const replay = await createArtisanInstructionPack(DB, {
    requestId: 'artisan-instruction-create-0001',
    assignmentId: offered.assignment_id,
    format: 'PAINT_BY_NUMBER',
    title: 'Large-brush numbered panel',
    steps: [
      {body: 'Open the paint pots labeled 1 through 4.', visualHint: 'Color key at top'},
      {body: 'Fill all regions marked 1 with the largest brush.', visualHint: 'Region 1 is the sky'},
      {body: 'Fill regions marked 2, then rest.', visualHint: 'Rest card after region 2'}
    ]
  }, actor);
  assert.equal(replay.idempotent, true);
});
