import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addSupportCaseMessage,
  approveOrderRefund,
  createOrderShipment,
  openSupportCase,
  queueOrderConfirmation,
  requestOrderRefund
} from '../src/storefront-order-support-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));
const OWNER = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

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

test('Catholic confirmation, support, refund cap, and shipment foundation stay non-live', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  const confirmation = await queueOrderConfirmation(DB, {
    requestId: 'osup-confirm-0001',
    orderRef: 'NYA-SUPPORT-1'
  }, OWNER);
  assert.equal(confirmation.status, 'QUEUED');
  assert.equal(confirmation.live_email_sent, false);

  const supportCase = await openSupportCase(DB, {
    requestId: 'osup-case-0001',
    orderRef: 'NYA-SUPPORT-1',
    subjectSummary: 'Where is my order'
  }, OWNER);
  assert.equal(supportCase.status, 'OPEN');

  const message = await addSupportCaseMessage(DB, {
    requestId: 'osup-msg-0001',
    caseId: supportCase.case_id,
    authorRole: 'STAFF',
    bodySummary: 'Shipment is being prepared'
  }, OWNER);
  assert.equal(message.author_role, 'STAFF');

  await assert.rejects(() => requestOrderRefund(DB, {
    requestId: 'osup-refund-bad-0001',
    orderRef: 'NYA-SUPPORT-1',
    capturedTotalCents: 5000,
    requestedCents: 6000,
    reasonSummary: 'Too much'
  }, OWNER), /cannot exceed captured total/);

  const refund = await requestOrderRefund(DB, {
    requestId: 'osup-refund-0001',
    orderRef: 'NYA-SUPPORT-1',
    capturedTotalCents: 5000,
    requestedCents: 2000,
    reasonSummary: 'Partial damage'
  }, OWNER);
  assert.equal(refund.status, 'REQUESTED');
  assert.equal(refund.live_refund_executed, false);

  const approved = await approveOrderRefund(DB, {
    requestId: 'osup-approve-0001',
    refundId: refund.refund_id,
    approvedCents: 1500
  }, OWNER);
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.provider_action, 'BLOCKED_LIVE');
  assert.equal(approved.live_refund_executed, false);

  const shipment = await createOrderShipment(DB, {
    requestId: 'osup-ship-0001',
    orderRef: 'NYA-SUPPORT-1',
    carrierCode: 'UPS',
    trackingReference: '1Z999AA10123456784'
  }, OWNER);
  assert.equal(shipment.status, 'CREATED');
});
