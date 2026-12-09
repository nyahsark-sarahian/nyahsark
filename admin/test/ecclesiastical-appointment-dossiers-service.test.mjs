import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addAppointmentDossierDocument,
  approveAppointmentRequirementSet,
  grantAppointmentDossierAccess,
  listAppointmentReviewQueue,
  openAppointmentDossier,
  openAppointmentReviewStage,
  recordAppointmentRequirementFinding,
  transitionAppointmentReviewStage
} from '../src/ecclesiastical-appointment-dossiers-service.js';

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

test('appointment dossiers organize docs, find missing records without suitability, and track review progress', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => openAppointmentDossier(DB, {
    requestId: 'dos-open-bad',
    opaqueReference: 'opaque-ref-0001',
    purposeSummary: 'Canonical appointment file',
    processTypeLabel: 'Diocesan appointment',
    classificationLabel: 'Restricted',
    competentAuthorityLabel: 'Demo diocese',
    suitabilityScored: true
  }, owner), /suitability/);

  const dossier = await openAppointmentDossier(DB, {
    requestId: 'dos-open-0001',
    opaqueReference: 'opaque-ref-0001',
    purposeSummary: 'Canonical appointment file',
    processTypeLabel: 'Diocesan appointment',
    classificationLabel: 'Restricted',
    competentAuthorityLabel: 'Demo diocese'
  }, owner);
  assert.equal(dossier.suitability_scored, false);

  const document = await addAppointmentDossierDocument(DB, {
    requestId: 'dos-doc-0001',
    dossierId: dossier.dossier_id,
    documentClass: 'curriculum-vitae',
    provenanceSummary: 'Uploaded by coordinator',
    objectKey: 'private/dossiers/demo/cv-v1.pdf',
    status: 'RECEIVED'
  }, owner);
  assert.equal(document.status, 'RECEIVED');

  const grant = await grantAppointmentDossierAccess(DB, {
    requestId: 'dos-grn-0001',
    dossierId: dossier.dossier_id,
    granteeSubject: 'reviewer-subject-0001',
    grantScope: 'REVIEWER'
  }, owner);
  assert.equal(grant.status, 'ACTIVE');

  await assert.rejects(() => approveAppointmentRequirementSet(DB, {
    requestId: 'dos-req-bad',
    publicSlug: 'demo-set',
    title: 'Demo requirement set',
    processTypeLabel: 'Diocesan appointment',
    humanApproved: false
  }, owner), /human approval/);

  const set = await approveAppointmentRequirementSet(DB, {
    requestId: 'dos-req-0001',
    publicSlug: 'demo-set',
    title: 'Demo requirement set',
    processTypeLabel: 'Diocesan appointment',
    humanApproved: true
  }, owner);

  await assert.rejects(() => recordAppointmentRequirementFinding(DB, {
    requestId: 'dos-fnd-bad',
    dossierId: dossier.dossier_id,
    requirementSetId: set.requirement_set_id,
    documentClass: 'medical-clearance',
    findingStatus: 'MISSING',
    evidenceSummary: 'Not on file',
    suitabilityInferred: true
  }, owner), /suitability/);

  const finding = await recordAppointmentRequirementFinding(DB, {
    requestId: 'dos-fnd-0001',
    dossierId: dossier.dossier_id,
    requirementSetId: set.requirement_set_id,
    documentClass: 'medical-clearance',
    findingStatus: 'MISSING',
    evidenceSummary: 'Not on file'
  }, owner);
  assert.equal(finding.finding_status, 'MISSING');
  assert.equal(finding.suitability_inferred, false);

  await assert.rejects(() => openAppointmentReviewStage(DB, {
    requestId: 'dos-stg-bad',
    dossierId: dossier.dossier_id,
    stageLabel: 'Canonical review',
    dueAtLabel: '2026-12-20',
    assigneeSubject: 'reviewer-subject-0001',
    conclusionExposed: true
  }, owner), /substantive conclusions/);

  const stage = await openAppointmentReviewStage(DB, {
    requestId: 'dos-stg-0001',
    dossierId: dossier.dossier_id,
    stageLabel: 'Canonical review',
    dueAtLabel: '2026-12-20',
    assigneeSubject: 'reviewer-subject-0001'
  }, owner);
  assert.equal(stage.status, 'ASSIGNED');
  assert.equal(stage.conclusion_exposed, false);

  const transition = await transitionAppointmentReviewStage(DB, {
    requestId: 'dos-trn-0001',
    stageId: stage.stage_id,
    toStatus: 'IN_REVIEW',
    actorSubject: 'reviewer-subject-0001',
    reasonSummary: 'Reviewer opened the assigned packet'
  }, owner);
  assert.equal(transition.to_status, 'IN_REVIEW');

  const queue = await listAppointmentReviewQueue(DB, {assigneeSubject: 'reviewer-subject-0001'});
  assert.equal(queue.items.length, 1);
  assert.equal(queue.items[0].conclusion_exposed, false);
});
