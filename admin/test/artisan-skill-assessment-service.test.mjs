import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  createArtisanSkillAssessment,
  listArtisanSkillAssessments,
  submitArtisanSkillAssessment
} from '../src/artisan-skill-assessment-service.js';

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

test('artisan skill assessments stay draft until submitted and never auto-assign work', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-skill-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const draft = await createArtisanSkillAssessment(DB, {
    requestId: 'artisan-skill-create-0001',
    participantId: person.participant_id,
    motorLevel: 'GUIDED',
    attentionLevel: 'SUPPORT',
    communicationLevel: 'INDEPENDENT',
    fineMotorNotes: 'Prefers larger brushes',
    accommodations: ['large_controls', 'assisted_entry']
  }, actor);
  assert.equal(draft.status, 'DRAFT');
  assert.equal(draft.auto_assigned, false);
  const submitted = await submitArtisanSkillAssessment(DB, {
    requestId: 'artisan-skill-submit-0001',
    assessmentId: draft.assessment_id
  }, actor);
  assert.equal(submitted.status, 'SUBMITTED');
  assert.equal(submitted.auto_assigned, false);
  await assert.rejects(() => submitArtisanSkillAssessment(DB, {
    requestId: 'artisan-skill-submit-0002',
    assessmentId: draft.assessment_id
  }, actor), (error) => error.status === 409);
  const listed = await listArtisanSkillAssessments(DB, person.participant_id);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].status, 'SUBMITTED');
  assert.deepEqual(listed.items[0].accommodations, ['large_controls', 'assisted_entry']);
  const replay = await createArtisanSkillAssessment(DB, {
    requestId: 'artisan-skill-create-0001',
    participantId: person.participant_id,
    motorLevel: 'GUIDED',
    attentionLevel: 'SUPPORT',
    communicationLevel: 'INDEPENDENT',
    fineMotorNotes: 'Prefers larger brushes',
    accommodations: ['large_controls', 'assisted_entry']
  }, actor);
  assert.equal(replay.idempotent, true);
});
