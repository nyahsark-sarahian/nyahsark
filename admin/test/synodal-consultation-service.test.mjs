import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  approveSynodSynthesis,
  createSynodSynthesis,
  grantSynodParticipation,
  listSynodMaterials,
  openSynodConsultation,
  publishSynodMaterial,
  recordSynodMaterialProgress,
  submitSynodResponse,
  withdrawSynodResponse
} from '../src/synodal-consultation-service.js';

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

test('synodal consultation submits responses, publishes materials only when approved, and requires human synthesis approval', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const consultation = await openSynodConsultation(DB, {
    requestId: 'syn-open-0001',
    publicSlug: 'demo-consultation',
    title: 'Demo synodal consultation',
    purposeSummary: 'Collect parish feedback on pastoral priorities.',
    participationMode: 'INVITED'
  }, owner);

  await grantSynodParticipation(DB, {
    requestId: 'syn-grn-0001',
    consultationId: consultation.consultation_id,
    participantSubject: 'participant-subject-0001'
  }, owner);

  const response = await submitSynodResponse(DB, {
    requestId: 'syn-rsp-0001',
    consultationId: consultation.consultation_id,
    participantSubject: 'participant-subject-0001',
    answerSummary: 'Prioritize family formation and accessibility.',
    privacyChoice: 'PSEUDONYMOUS'
  }, owner);
  assert.equal(response.status, 'SUBMITTED');
  assert.ok(response.acknowledgment_code);

  const replay = await submitSynodResponse(DB, {
    requestId: 'syn-rsp-0001',
    consultationId: consultation.consultation_id,
    participantSubject: 'participant-subject-0001',
    answerSummary: 'Prioritize family formation and accessibility.',
    privacyChoice: 'PSEUDONYMOUS'
  }, owner);
  assert.equal(replay.idempotent, true);

  const withdrawn = await withdrawSynodResponse(DB, {
    requestId: 'syn-wdr-0001',
    responseId: response.response_id
  }, owner);
  assert.equal(withdrawn.status, 'WITHDRAWN');

  await assert.rejects(() => publishSynodMaterial(DB, {
    requestId: 'syn-mat-bad',
    consultationId: consultation.consultation_id,
    publicSlug: 'working-paper',
    title: 'Draft only',
    sourceLabel: 'Diocese',
    languageTag: 'en',
    bodySummary: 'Should not publish',
    status: 'DRAFT'
  }, owner), /not published/);

  const material = await publishSynodMaterial(DB, {
    requestId: 'syn-mat-0001',
    consultationId: consultation.consultation_id,
    publicSlug: 'working-paper',
    title: 'Working paper',
    sourceLabel: 'Diocese demo',
    languageTag: 'en',
    bodySummary: 'Approved discussion text.'
  }, owner);
  const listed = await listSynodMaterials(DB, {consultationId: consultation.consultation_id});
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].status, 'APPROVED');

  const progress = await recordSynodMaterialProgress(DB, {
    requestId: 'syn-prg-0001',
    materialId: material.material_id,
    participantSubject: 'participant-subject-0001',
    progressPercent: 100
  }, owner);
  assert.equal(progress.progress_percent, 100);

  await assert.rejects(() => createSynodSynthesis(DB, {
    requestId: 'syn-syn-bad',
    consultationId: consultation.consultation_id,
    methodSummary: 'Theme coding',
    coverageSummary: 'All submitted responses',
    minorityThemesSummary: 'Accessibility concerns',
    aiFinalConclusion: true
  }, owner), /final consultation conclusion/);

  const synthesis = await createSynodSynthesis(DB, {
    requestId: 'syn-syn-0001',
    consultationId: consultation.consultation_id,
    methodSummary: 'Theme coding with minority retention',
    coverageSummary: 'All submitted responses in scope',
    minorityThemesSummary: 'Accessibility concerns retained',
    themeLabel: 'Accessibility',
    themeSummary: 'Participants asked for accessibility investment.',
    sourceLinkSummary: 'De-identified response cluster A'
  }, owner);
  assert.equal(synthesis.human_approved, false);
  assert.equal(synthesis.ai_final_conclusion, false);

  const approved = await approveSynodSynthesis(DB, {
    requestId: 'syn-apr-0001',
    synthesisRunId: synthesis.synthesis_run_id,
    humanApproved: true
  }, owner);
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.human_approved, true);
});
