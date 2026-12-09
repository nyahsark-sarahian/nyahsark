import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  ingestFacilitiesMeterReading,
  openFacilitiesWorkOrder,
  registerFacilitiesMeter,
  submitFacilitiesMaintenanceReport,
  transitionFacilitiesWorkOrder
} from '../src/church-facilities-management-service.js';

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

test('facilities keep human-triaged reports, authorized work orders, and non-surveillance meters', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const reporter = {subject: 'reporter-subject-01', ownerSubject: 'owner-subject-0001'};

  const report = await submitFacilitiesMaintenanceReport(DB, {
    requestId: 'fac-rpt-0001',
    publicSlug: 'boiler-leak',
    siteLabel: 'Parish hall',
    assetLabel: 'Boiler',
    categoryLabel: 'Plumbing',
    descriptionText: 'Visible drip near valve',
    urgencyLabel: 'High'
  }, reporter);
  assert.equal(report.status, 'SUBMITTED');
  assert.equal(report.human_triage_required, true);

  await assert.rejects(() => openFacilitiesWorkOrder(DB, {
    requestId: 'fac-wo-bad',
    reportId: report.report_id,
    assigneeLabel: 'Vendor A',
    estimateLabel: '2 hours',
    partsLabel: 'Gasket kit',
    authorizationApproved: false
  }, owner), /authorization approval/);

  const workOrder = await openFacilitiesWorkOrder(DB, {
    requestId: 'fac-wo-0001',
    reportId: report.report_id,
    assigneeLabel: 'Vendor A',
    estimateLabel: '2 hours',
    partsLabel: 'Gasket kit',
    authorizationApproved: true
  }, owner);
  assert.equal(workOrder.status, 'OPEN');

  const transition = await transitionFacilitiesWorkOrder(DB, {
    requestId: 'fac-trn-0001',
    workOrderId: workOrder.work_order_id,
    toStatus: 'IN_PROGRESS',
    noteText: 'Vendor on site'
  }, owner);
  assert.equal(transition.to_status, 'IN_PROGRESS');

  await assert.rejects(() => registerFacilitiesMeter(DB, {
    requestId: 'fac-mtr-bad',
    publicSlug: 'hall-electric',
    meterLabel: 'Hall electric',
    sourceLabel: 'Utility feed',
    intervalLabel: 'hourly',
    baselineLabel: '2025 average',
    surveillanceOrControl: true
  }, owner), /surveillance or control/);

  const meter = await registerFacilitiesMeter(DB, {
    requestId: 'fac-mtr-0001',
    publicSlug: 'hall-electric',
    meterLabel: 'Hall electric',
    sourceLabel: 'Utility feed',
    intervalLabel: 'hourly',
    baselineLabel: '2025 average'
  }, owner);
  assert.equal(meter.surveillance_or_control, false);

  await assert.rejects(() => ingestFacilitiesMeterReading(DB, {
    requestId: 'fac-rdg-bad',
    meterId: meter.meter_id,
    readingValue: '9999',
    qualityLabel: 'valid',
    anomalyFlagged: true,
    humanReviewed: false
  }, owner), /human review/);

  const reading = await ingestFacilitiesMeterReading(DB, {
    requestId: 'fac-rdg-0001',
    meterId: meter.meter_id,
    readingValue: '120',
    qualityLabel: 'valid'
  }, owner);
  assert.equal(reading.status, 'RECORDED');
});
