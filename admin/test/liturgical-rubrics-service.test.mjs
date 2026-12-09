import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addLiturgyPlanItem,
  addLiturgyRubricPassage,
  approveLiturgyCelebrationPlan,
  confirmLiturgyApplicability,
  createLiturgyCelebrationPlan,
  publishLiturgyNorm,
  runLiturgyApplicability,
  searchLiturgyNorms
} from '../src/liturgical-rubrics-service.js';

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

test('liturgical rubrics require explicit jurisdiction, human applicability confirmation, and non-guaranteed approval', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const norm = await publishLiturgyNorm(DB, {
    requestId: 'lit-nrm-0001',
    publicSlug: 'girm-demo',
    title: 'GIRM demo excerpt',
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States',
    editionLabel: '2011',
    authorityLabel: 'USCCB demo',
    effectiveStatus: 'EFFECTIVE'
  }, owner);
  await addLiturgyRubricPassage(DB, {
    requestId: 'lit-rbc-0001',
    normId: norm.norm_id,
    locatorLabel: 'n. 43',
    passageSummary: 'The faithful kneel after the Agnus Dei...',
    limitationsSummary: 'Local adaptations may apply'
  }, owner);

  const found = await searchLiturgyNorms(DB, {
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States'
  });
  assert.equal(found.items.length, 1);

  await assert.rejects(() => runLiturgyApplicability(DB, {
    requestId: 'lit-app-bad',
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States',
    dateLabel: '2026-12-06',
    silentJurisdiction: true
  }, owner), /silently/);

  const run = await runLiturgyApplicability(DB, {
    requestId: 'lit-app-0001',
    celebrationLabel: 'Sunday Mass',
    riteLabel: 'Roman Rite',
    jurisdictionLabel: 'United States',
    dateLabel: '2026-12-06'
  }, owner);
  assert.equal(run.status, 'CANDIDATE');
  assert.equal(run.human_confirmed, false);
  assert.equal(run.items.length, 1);

  const confirmed = await confirmLiturgyApplicability(DB, {
    requestId: 'lit-cnf-0001',
    applicabilityRunId: run.applicability_run_id,
    humanConfirmed: true
  }, owner);
  assert.equal(confirmed.status, 'CONFIRMED');

  const plan = await createLiturgyCelebrationPlan(DB, {
    requestId: 'lit-pln-0001',
    publicSlug: 'sunday-plan',
    title: 'Sunday Mass plan',
    celebrationLabel: 'Sunday Mass'
  }, owner);
  await addLiturgyPlanItem(DB, {
    requestId: 'lit-itm-0001',
    planId: plan.plan_id,
    itemSummary: 'Prepare altar books',
    assigneeSubject: 'sacristan-subject-0001'
  }, owner);

  await assert.rejects(() => approveLiturgyCelebrationPlan(DB, {
    requestId: 'lit-apr-bad',
    planId: plan.plan_id,
    validityGuaranteed: true
  }, owner), /validity guarantee/);

  const approved = await approveLiturgyCelebrationPlan(DB, {
    requestId: 'lit-apr-0001',
    planId: plan.plan_id
  }, owner);
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.validity_guaranteed, false);
});
