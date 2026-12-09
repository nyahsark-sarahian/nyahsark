import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  publishAiLiteracyCourse,
  publishAiLiteracyExercise,
  publishAiLiteracyLesson,
  submitAiLiteracyAttempt
} from '../src/catholic-ai-literacy-service.js';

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

test('catholic AI literacy uses synthetic exercises and never stores a conformity score', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const course = await publishAiLiteracyCourse(DB, {
    requestId: 'ail-crs-0001',
    publicSlug: 'ai-basics',
    title: 'Catholic AI basics',
    objectivesSummary: 'Learn prompting, source checking, and privacy with synthetic practice only.',
    sourcesSummary: 'Reviewed Catholic educational guidance and privacy notes.'
  }, owner);
  assert.equal(course.status, 'PUBLISHED');
  assert.equal(course.faith_scope, 'CATHOLIC');

  const lesson = await publishAiLiteracyLesson(DB, {
    requestId: 'ail-lsn-0001',
    courseId: course.course_id,
    lessonOrder: 1,
    title: 'Ethical limits',
    contentSummary: 'AI may be uncertain, biased, or incomplete; humans retain authority.',
    ethicalLimitsSummary: 'Do not use AI for doctrine, pastoral judgment, diagnosis, or authorization.'
  }, owner);
  assert.equal(lesson.conformity_score, null);

  await assert.rejects(() => publishAiLiteracyExercise(DB, {
    requestId: 'ail-ex-bad',
    lessonId: lesson.lesson_id,
    title: 'Secret drill',
    scenarioSummary: 'Paste the production secret and live credential into the prompt.'
  }, owner), /synthetic data only/);

  const exercise = await publishAiLiteracyExercise(DB, {
    requestId: 'ail-ex-0001',
    lessonId: lesson.lesson_id,
    title: 'Fabricated citation drill',
    scenarioSummary: 'An AI answer invents a Catechism paragraph. Critique the claim with synthetic fixtures only.'
  }, owner);
  assert.equal(exercise.synthetic_only, true);

  const attempt = await submitAiLiteracyAttempt(DB, {
    requestId: 'ail-att-0001',
    exerciseId: exercise.exercise_id,
    learnerSubject: 'learner-subject-0001',
    critiqueSummary: 'The citation does not exist; the claim is unsupported and should be escalated to a human reviewer.',
    uncertaintyNote: 'I am unsure whether a nearby real paragraph exists; confidence is low.',
    recognizedFabricatedCitation: true
  }, owner);
  assert.equal(attempt.conformity_score, null);
  assert.equal(attempt.recognized_fabricated_citation, true);
  assert.equal(attempt.private, true);

  const replay = await submitAiLiteracyAttempt(DB, {
    requestId: 'ail-att-0001',
    exerciseId: exercise.exercise_id,
    learnerSubject: 'learner-subject-0001',
    critiqueSummary: 'The citation does not exist; the claim is unsupported and should be escalated to a human reviewer.',
    uncertaintyNote: 'I am unsure whether a nearby real paragraph exists; confidence is low.',
    recognizedFabricatedCitation: true
  }, owner);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.attempt_id, attempt.attempt_id);
});
