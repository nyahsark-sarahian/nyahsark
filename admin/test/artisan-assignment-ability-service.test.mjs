import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {
  createArtisanSkillAssessment,
  submitArtisanSkillAssessment
} from '../src/artisan-skill-assessment-service.js';
import {
  createArtisanAssignment,
  linkArtisanAssignmentAbility,
  listArtisanAssignments
} from '../src/artisan-assignment-service.js';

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

test('artisan assignment ability links require submitted assessments and never auto-assign', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-ability-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const draft = await createArtisanSkillAssessment(DB, {
    requestId: 'artisan-skill-for-ability-0001',
    participantId: person.participant_id,
    motorLevel: 'GUIDED',
    attentionLevel: 'SUPPORT',
    communicationLevel: 'INDEPENDENT'
  }, actor);
  const offered = await createArtisanAssignment(DB, {
    requestId: 'artisan-assignment-for-ability-0001',
    participantId: person.participant_id,
    title: 'Large-brush practice panel',
    summary: 'Owner-selected work matched to current abilities.'
  }, actor);
  await assert.rejects(() => linkArtisanAssignmentAbility(DB, {
    requestId: 'artisan-ability-link-0001',
    assignmentId: offered.assignment_id,
    assessmentId: draft.assessment_id,
    motorRequirement: 'GUIDED',
    attentionRequirement: 'SUPPORT',
    communicationRequirement: 'GUIDED'
  }, actor), (error) => error.status === 409);
  await submitArtisanSkillAssessment(DB, {
    requestId: 'artisan-skill-submit-for-ability-0001',
    assessmentId: draft.assessment_id
  }, actor);
  await assert.rejects(() => linkArtisanAssignmentAbility(DB, {
    requestId: 'artisan-ability-link-mismatch-0001',
    assignmentId: offered.assignment_id,
    assessmentId: draft.assessment_id,
    motorRequirement: 'INDEPENDENT',
    attentionRequirement: 'SUPPORT',
    communicationRequirement: 'GUIDED'
  }, actor), (error) => error.status === 409 && error.details?.code === 'ARTISAN_ABILITY_MISMATCH');
  const linked = await linkArtisanAssignmentAbility(DB, {
    requestId: 'artisan-ability-link-0001',
    assignmentId: offered.assignment_id,
    assessmentId: draft.assessment_id,
    motorRequirement: 'GUIDED',
    attentionRequirement: 'SUPPORT',
    communicationRequirement: 'GUIDED',
    selectionRationale: 'Matches guided motor and support attention levels'
  }, actor);
  assert.equal(linked.auto_assigned, false);
  assert.equal(linked.assessment_id, draft.assessment_id);
  const listed = await listArtisanAssignments(DB, person.participant_id);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].assessment_id, draft.assessment_id);
  assert.equal(listed.items[0].auto_assigned, false);
});
