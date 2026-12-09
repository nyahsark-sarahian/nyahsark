import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  addArtisanSkillsModule,
  enrollArtisanSkillsParticipant,
  publishArtisanSkillsProgram,
  recordArtisanSkillsModuleProgress
} from '../src/artisan-skills-program-service.js';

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

test('artisan skills programs enroll modules without punitive grading', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-skills-0001',
    displayName: 'Jordan',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, owner);

  const program = await publishArtisanSkillsProgram(DB, {
    requestId: 'artisan-skp-0001',
    title: 'Brush control path',
    summary: 'Progressive modules for large-brush painting practice.',
    accessibilityNotes: 'Large text, one module per screen, no timed drills.'
  }, owner);
  assert.equal(program.punitive_grading, false);
  assert.equal(program.status, 'PUBLISHED');

  const moduleRow = await addArtisanSkillsModule(DB, {
    requestId: 'artisan-skm-0001',
    programId: program.program_id,
    title: 'Hold the brush',
    bodySummary: 'Practice a comfortable grip with assisted guidance.',
    stepOrder: 1,
    optionalMilestoneLabel: 'Comfortable grip'
  }, owner);
  assert.equal(moduleRow.step_order, 1);

  const enrollment = await enrollArtisanSkillsParticipant(DB, {
    requestId: 'artisan-ske-0001',
    programId: program.program_id,
    participantId: person.participant_id
  }, owner);
  assert.equal(enrollment.status, 'ENROLLED');

  await assert.rejects(() => recordArtisanSkillsModuleProgress(DB, {
    requestId: 'artisan-skg-bad-0001',
    enrollmentId: enrollment.enrollment_id,
    moduleId: moduleRow.module_id,
    status: 'COMPLETED',
    gradeScore: 95
  }, owner), /Punitive grading/);

  const progress = await recordArtisanSkillsModuleProgress(DB, {
    requestId: 'artisan-skg-0001',
    enrollmentId: enrollment.enrollment_id,
    moduleId: moduleRow.module_id,
    status: 'COMPLETED',
    reviewNote: 'Staff reviewed completion with participant consent.'
  }, owner);
  assert.equal(progress.status, 'COMPLETED');
  assert.equal(progress.reviewed_by_staff, true);
  assert.equal(progress.punitive_grading, false);

  const replay = await recordArtisanSkillsModuleProgress(DB, {
    requestId: 'artisan-skg-0001',
    enrollmentId: enrollment.enrollment_id,
    moduleId: moduleRow.module_id,
    status: 'COMPLETED',
    reviewNote: 'Staff reviewed completion with participant consent.'
  }, owner);
  assert.equal(replay.idempotent, true);
});
