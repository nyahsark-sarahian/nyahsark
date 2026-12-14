import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  addPublicSupportCaseMessage,
  addSupportCaseMessage,
  approveOrderRefund,
  createOrderShipment,
  getCatholicOrderShipmentStatus,
  getPublicSupportCase,
  listCatholicOrderShipments,
  openPublicSupportCase,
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

  // F022: customer tracking requires both order_ref and tracking_reference; no carrier API.
  const status = await getCatholicOrderShipmentStatus(DB, {
    orderRef: 'NYA-SUPPORT-1',
    trackingReference: '1Z999AA10123456784'
  });
  assert.equal(status.shipment_id, shipment.shipment_id);
  assert.equal(status.carrier_api_called, false);
  assert.equal(status.live_carrier_tracking, false);
  assert.equal(status.faith_scope, 'CATHOLIC');
  assert.match(status.notice, /Live carrier tracking is not called/);
  await assert.rejects(() => getCatholicOrderShipmentStatus(DB, {
    orderRef: 'NYA-SUPPORT-1',
    trackingReference: 'WRONGTRACK'
  }), (error) => error.status === 404);
  await assert.rejects(() => getCatholicOrderShipmentStatus(DB, {
    orderRef: 'NYA-OTHER-9',
    trackingReference: '1Z999AA10123456784'
  }), (error) => error.status === 404);
  await assert.rejects(() => getCatholicOrderShipmentStatus(DB, {
    orderRef: 'NYA-SUPPORT-1'
  }), (error) => error.status === 400);
  await assert.rejects(() => listCatholicOrderShipments(DB, 'NYA-SUPPORT-1', {
    subject: 'not-owner-subject-0001', ownerSubject: OWNER.ownerSubject
  }), (error) => error.status === 403);
  const listed = await listCatholicOrderShipments(DB, 'NYA-SUPPORT-1', OWNER);
  assert.equal(listed.items.length, 1);
  assert.equal(listed.carrier_api_called, false);
  assert.equal(listed.items[0].tracking_reference, '1Z999AA10123456784');

  // F023: public customer service requires the same order_ref + tracking_reference proof.
  await assert.rejects(() => openPublicSupportCase(DB, {
    requestId: 'osup-public-case-bad-0001',
    orderRef: 'NYA-SUPPORT-1',
    trackingReference: 'WRONGTRACK',
    subjectSummary: 'Need help with delivery'
  }), (error) => error.status === 404);
  const publicCase = await openPublicSupportCase(DB, {
    requestId: 'osup-public-case-0001',
    orderRef: 'NYA-SUPPORT-1',
    trackingReference: '1Z999AA10123456784',
    subjectSummary: 'Need help with delivery'
  });
  assert.equal(publicCase.status, 'OPEN');
  assert.equal(publicCase.live_email_sent, false);
  const customerMessage = await addPublicSupportCaseMessage(DB, {
    requestId: 'osup-public-msg-0001',
    caseId: publicCase.case_id,
    orderRef: 'NYA-SUPPORT-1',
    trackingReference: '1Z999AA10123456784',
    bodySummary: 'Package still missing after three days'
  });
  assert.equal(customerMessage.author_role, 'CUSTOMER');
  const opened = await getPublicSupportCase(DB, {
    caseId: publicCase.case_id,
    orderRef: 'NYA-SUPPORT-1',
    trackingReference: '1Z999AA10123456784'
  });
  assert.equal(opened.messages.length, 1);
  assert.equal(opened.messages[0].body_summary, 'Package still missing after three days');
});
