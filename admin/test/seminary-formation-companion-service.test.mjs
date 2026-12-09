import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  assignSeminaryFormationWork,
  enrollSeminaryLearner,
  publishSeminaryProgram,
  publishSeminaryResearchResource,
  publishSeminaryStudyModule,
  recordSeminaryFormationReview,
  searchSeminaryResearch,
  submitSeminaryAssignment
} from '../src/seminary-formation-companion-service.js';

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

test('seminary formation companion hides vocation scores, blocks AI review, and filters research', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => publishSeminaryProgram(DB, {
    requestId: 'sfc-prg-bad',
    publicSlug: 'bad-program',
    title: 'Program',
    curriculumSummary: 'Track a vocation score for each learner.',
    vocationScore: 87
  }, owner), /vocation scores|Confession/);

  const program = await publishSeminaryProgram(DB, {
    requestId: 'sfc-prg-0001',
    publicSlug: 'theology-year-1',
    title: 'Theology Year One',
    curriculumSummary: 'Authorized theological curriculum with readings and deadlines.'
  }, owner);
  assert.equal(program.vocation_score, null);

  const enrollment = await enrollSeminaryLearner(DB, {
    requestId: 'sfc-enr-0001',
    programId: program.program_id,
    learnerSubject: 'learner-subject-0001'
  }, owner);
  await publishSeminaryStudyModule(DB, {
    requestId: 'sfc-mod-0001',
    programId: program.program_id,
    moduleOrder: 1,
    title: 'Scripture foundations',
    readingsSummary: 'Assigned Gospel readings with citation practice.',
    dueAt: Math.floor(Date.now() / 1000) + 86_400
  }, owner);

  const assignment = await assignSeminaryFormationWork(DB, {
    requestId: 'sfc-asg-0001',
    enrollmentId: enrollment.enrollment_id,
    formatorSubject: 'formator-subject-0001',
    title: 'Pastoral reflection worksheet',
    instructionsSummary: 'Non-sacramental reflection with sources and uncertainty notes.'
  }, owner);
  await submitSeminaryAssignment(DB, {
    requestId: 'sfc-sub-0001',
    assignmentId: assignment.assignment_id,
    learnerSubject: 'learner-subject-0001',
    evidenceSummary: 'Completed worksheet with cited readings.'
  }, owner);

  await assert.rejects(() => recordSeminaryFormationReview(DB, {
    requestId: 'sfc-rev-bad',
    assignmentId: assignment.assignment_id,
    reviewerSubject: 'formator-subject-0001',
    feedbackSummary: 'Automated pass',
    aiCompleted: true
  }, owner), /AI cannot complete/);

  const review = await recordSeminaryFormationReview(DB, {
    requestId: 'sfc-rev-0001',
    assignmentId: assignment.assignment_id,
    reviewerSubject: 'formator-subject-0001',
    feedbackSummary: 'Human feedback recorded with correction path available.'
  }, owner);
  assert.equal(review.ai_completed, false);

  await publishSeminaryResearchResource(DB, {
    requestId: 'sfc-res-0001',
    publicSlug: 'ccc-excerpt',
    title: 'Catechism research excerpt',
    citation: 'CCC demo §1',
    licenseStatus: 'ACTIVE',
    accessClass: 'PUBLIC'
  }, owner);
  await publishSeminaryResearchResource(DB, {
    requestId: 'sfc-res-0002',
    publicSlug: 'restricted-archive',
    title: 'Restricted archive note',
    citation: 'Internal locator',
    licenseStatus: 'ACTIVE',
    accessClass: 'RESTRICTED'
  }, owner);
  const publicSearch = await searchSeminaryResearch(DB, {q: 'Catechism'});
  assert.equal(publicSearch.items.length, 1);
  assert.equal(publicSearch.items[0].public_slug, 'ccc-excerpt');
});
