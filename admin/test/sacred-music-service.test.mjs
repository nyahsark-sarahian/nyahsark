import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  catalogSacredMusicWork,
  createSacredMusicPlan,
  createSacredMusicRehearsalResource,
  openSacredMusicEnsemble,
  scheduleSacredMusicRehearsal
} from '../src/sacred-music-service.js';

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

test('sacred music keeps rights-authorized rehearsal resources, private rosters, and unscored preparation', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const work = await catalogSacredMusicWork(DB, {
    requestId: 'mus-wrk-0001',
    publicSlug: 'ave-maria-demo',
    title: 'Ave Maria demo',
    composerLabel: 'Demo composer',
    editionLabel: 'Choir edition',
    rightsStatus: 'LICENSED',
    liturgicalApproval: 'APPROVED'
  }, owner);

  const plan = await createSacredMusicPlan(DB, {
    requestId: 'mus-pln-0001',
    publicSlug: 'sunday-music',
    title: 'Sunday communion plan',
    celebrationLabel: 'Sunday Mass',
    workId: work.work_id
  }, owner);

  await assert.rejects(() => createSacredMusicRehearsalResource(DB, {
    requestId: 'mus-res-bad',
    planId: plan.plan_id,
    resourceType: 'PART_PACKET',
    rightsAuthorized: false,
    accessibleAlternative: 'Large-print part PDF',
    watermarkOrExpiryNote: 'Expires after Sunday',
    humanReviewed: true
  }, owner), /rights authorization/);

  const resource = await createSacredMusicRehearsalResource(DB, {
    requestId: 'mus-res-0001',
    planId: plan.plan_id,
    resourceType: 'PART_PACKET',
    rightsAuthorized: true,
    accessibleAlternative: 'Large-print part PDF',
    watermarkOrExpiryNote: 'Expires after Sunday',
    humanReviewed: true
  }, owner);
  assert.equal(resource.status, 'READY');

  await assert.rejects(() => openSacredMusicEnsemble(DB, {
    requestId: 'mus-ens-bad',
    publicSlug: 'parish-choir',
    title: 'Parish choir',
    publicRoster: true
  }, owner), /never public/);

  const ensemble = await openSacredMusicEnsemble(DB, {
    requestId: 'mus-ens-0001',
    publicSlug: 'parish-choir',
    title: 'Parish choir'
  }, owner);
  assert.equal(ensemble.public_roster, false);

  await assert.rejects(() => scheduleSacredMusicRehearsal(DB, {
    requestId: 'mus-reh-bad',
    ensembleId: ensemble.ensemble_id,
    planId: plan.plan_id,
    scheduleLabel: 'Thursday 7pm',
    assignedPartLabel: 'Soprano',
    performanceScored: true
  }, owner), /performance scoring/);

  const rehearsal = await scheduleSacredMusicRehearsal(DB, {
    requestId: 'mus-reh-0001',
    ensembleId: ensemble.ensemble_id,
    planId: plan.plan_id,
    scheduleLabel: 'Thursday 7pm',
    assignedPartLabel: 'Soprano'
  }, owner);
  assert.equal(rehearsal.performance_scored, false);
  assert.equal(rehearsal.readiness_status, 'SCHEDULED');
});
