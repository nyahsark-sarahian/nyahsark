import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createArtisanParticipantProfile} from '../src/artisan-participant-service.js';
import {createArtisanAssignment, respondToArtisanAssignment} from '../src/artisan-assignment-service.js';
import {createArtisanSubmission, listArtisanSubmissions, reviewArtisanSubmission} from '../src/artisan-submission-service.js';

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

test('artisan submissions version per assignment and record immutable QC reviews', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const person = await createArtisanParticipantProfile(DB, {
    requestId: 'artisan-person-for-submission-0001',
    displayName: 'Alex',
    preferredLanguage: 'en',
    communicationPreference: 'assisted',
    accessibilityPreferences: {simple_view: true}
  }, actor);
  const offered = await createArtisanAssignment(DB, {
    requestId: 'artisan-assignment-for-submission-0001',
    participantId: person.participant_id,
    title: 'Practice panel submission',
    summary: 'Submit a photo of the completed practice panel.'
  }, actor);
  await respondToArtisanAssignment(DB, {
    requestId: 'artisan-assignment-accept-for-submission-0001',
    assignmentId: offered.assignment_id,
    action: 'ACCEPT'
  }, actor);
  const first = await createArtisanSubmission(DB, {
    requestId: 'artisan-submission-create-0001',
    assignmentId: offered.assignment_id,
    note: 'First attempt with coaching help',
    assisted: true
  }, actor);
  assert.equal(first.version, 1);
  assert.equal(first.status, 'RECEIVED');
  assert.equal(first.assisted, true);
  assert.equal(first.media_scan_state, 'UNAVAILABLE');
  const changes = await reviewArtisanSubmission(DB, {
    requestId: 'artisan-submission-review-0001',
    submissionId: first.submission_id,
    decision: 'CHANGES_REQUIRED',
    feedback: 'Please retake the photo with even lighting.',
    rubricVersion: 'qc-rubric-v1'
  }, actor);
  assert.equal(changes.status, 'CHANGES_REQUIRED');
  const second = await createArtisanSubmission(DB, {
    requestId: 'artisan-submission-create-0002',
    assignmentId: offered.assignment_id,
    note: 'Retake with better lighting',
    assisted: false,
    mediaObjectKey: 'media-object-key-submission-0002'
  }, actor);
  assert.equal(second.version, 2);
  assert.equal(second.media_scan_state, 'PENDING');
  const approved = await reviewArtisanSubmission(DB, {
    requestId: 'artisan-submission-review-0002',
    submissionId: second.submission_id,
    decision: 'APPROVE',
    feedback: 'Lighting and framing meet the rubric.',
    rubricVersion: 'qc-rubric-v1'
  }, actor);
  assert.equal(approved.status, 'APPROVED');
  await assert.rejects(() => reviewArtisanSubmission(DB, {
    requestId: 'artisan-submission-review-0003',
    submissionId: second.submission_id,
    decision: 'REJECT',
    feedback: 'Should already be closed'
  }, actor), (error) => error.status === 409);
  const queue = await listArtisanSubmissions(DB, {status: 'APPROVED'});
  assert.equal(queue.items.length, 1);
  assert.equal(queue.items[0].submission_id, second.submission_id);
  assert.equal(sqlite.prepare('SELECT count(*) AS n FROM artisan_qc_reviews').get().n, 2);
});
