import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  assignCrisisTask,
  declareCrisisIncident,
  queueAuthorizedCrisisAlert,
  submitCrisisReport
} from '../src/church-crisis-coordination-service.js';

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

test('church crisis coordination requires human authority and isolates drills', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  const report = await submitCrisisReport(DB, {
    requestId: 'crs-rpt-0001',
    organizationLabel: 'Demo Parish',
    category: 'Facilities',
    factualSummary: 'Smoke observed near mechanical room; no confirmed fire.',
    imminentDanger: true
  }, owner);
  assert.equal(report.declares_incident, false);
  assert.match(report.emergency_guidance, /emergency services first/i);

  const drill = await declareCrisisIncident(DB, {
    requestId: 'crs-inc-0001',
    reportId: report.report_id,
    mode: 'DRILL',
    severity: 'MODERATE',
    commanderSubject: 'commander-subject-0001'
  }, owner);
  assert.equal(drill.mode, 'DRILL');
  assert.equal(drill.automation_dispatch, false);

  await assert.rejects(() => queueAuthorizedCrisisAlert(DB, {
    requestId: 'crs-alt-bad1',
    incidentId: drill.incident_id,
    messageSummary: 'Drill message',
    audienceSummary: 'Parish staff',
    approved: false
  }, owner), /Human approval/);

  await assert.rejects(() => queueAuthorizedCrisisAlert(DB, {
    requestId: 'crs-alt-bad2',
    incidentId: drill.incident_id,
    messageSummary: 'Drill message',
    audienceSummary: 'Parish staff',
    approved: true,
    forceRealAudience: true
  }, owner), /real audience/);

  const alert = await queueAuthorizedCrisisAlert(DB, {
    requestId: 'crs-alt-0001',
    incidentId: drill.incident_id,
    messageSummary: 'Drill: shelter-in-place practice only.',
    audienceSummary: 'Drill sandbox recipients',
    approved: true,
    approvedBySubject: 'comms-subject-0001'
  }, owner);
  assert.equal(alert.status, 'QUEUED');
  assert.equal(alert.delivery_mode, 'DRILL_SANDBOX');
  assert.equal(alert.live_send, false);

  const task = await assignCrisisTask(DB, {
    requestId: 'crs-tsk-0001',
    incidentId: drill.incident_id,
    assigneeSubject: 'responder-subject-0001',
    instructionSummary: 'Check mechanical room door and report back to command.'
  }, owner);
  assert.equal(task.status, 'ASSIGNED');
  assert.equal(task.capacity_fabricated, false);
});
