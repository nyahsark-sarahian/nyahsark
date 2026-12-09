import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {
  setMembershipStockPolicy,
  upsertMtoCapacitySlot,
  upsertMtoMaterialPool,
  reserveMtoCapacity
} from '../src/storefront-stock-mto-service.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';
import {
  acknowledgeMtoDelayNotice,
  listOpenMtoDelayTasks,
  recordMtoPromiseDelay
} from '../src/storefront-mto-delay-service.js';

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

test('MTO promise delays open one staff task, never shorten promises, and move no money', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));

  sqlite.prepare(`INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)`).run('art-mto-delay-0001', 'stable-mto-delay-0001');
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,category,base_price_cents,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin','Delay item','Desc','Cat',5000,1,?,?,?)`).run(
    'rev-mto-delay-0001', 'art-mto-delay-0001', JSON.stringify({title: 'Delay item'}), 'a'.repeat(64), 'tester'
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    offered_for_sale,publication_state,content_version,content_hash,locale,direction
  ) VALUES(?,?,?,?,?,?,?,1,'PUBLISHED',1,?,?,?)`).run(
    'membership-mto-delay-0001', 'art-mto-delay-0001', CATHOLIC_STOREFRONT_ID, 'delay-item',
    'Delay item', 'Desc', 'Cat', 'c'.repeat(64), 'en', 'ltr'
  );

  await setMembershipStockPolicy(DB, {
    requestId: 'mto-delay-policy-0001',
    membershipId: 'membership-mto-delay-0001',
    stockPolicy: 'MADE_TO_ORDER',
    leadTimeDaysEstimate: 21
  }, OWNER);
  const material = await upsertMtoMaterialPool(DB, {
    requestId: 'mto-delay-mat-0001', materialCode: 'oak-delay', onHandUnits: 10
  }, OWNER);
  const capacity = await upsertMtoCapacitySlot(DB, {
    requestId: 'mto-delay-cap-0001', workDate: '2026-12-20', capacityUnits: 5
  }, OWNER);
  const reservation = await reserveMtoCapacity(DB, {
    requestId: 'mto-delay-rsv-0001',
    membershipId: 'membership-mto-delay-0001',
    materialPoolId: material.material_pool_id,
    capacitySlotId: capacity.capacity_slot_id,
    materialUnits: 1,
    capacityUnits: 1
  }, OWNER, {now: 1_903_000_000});
  assert.equal(reservation.promise_date, '2026-12-20');

  await assert.rejects(() => recordMtoPromiseDelay(DB, {
    requestId: 'mto-delay-early-0001',
    reservationId: reservation.reservation_id,
    newPromiseDate: '2026-12-19',
    reasonCode: 'MATERIAL_DELAY'
  }, OWNER), /move the promise date later/);

  const notice = await recordMtoPromiseDelay(DB, {
    requestId: 'mto-delay-notice-0001',
    reservationId: reservation.reservation_id,
    newPromiseDate: '2027-01-08',
    reasonCode: 'MATERIAL_DELAY'
  }, OWNER);
  assert.equal(notice.staff_task_status, 'OPEN');
  assert.equal(notice.customer_notified, false);
  assert.equal(notice.money_moved, false);
  assert.equal(notice.previous_promise_date, '2026-12-20');

  const replay = await recordMtoPromiseDelay(DB, {
    requestId: 'mto-delay-notice-0001',
    reservationId: reservation.reservation_id,
    newPromiseDate: '2027-01-08',
    reasonCode: 'MATERIAL_DELAY'
  }, OWNER);
  assert.equal(replay.idempotent, true);

  const open = await listOpenMtoDelayTasks(DB);
  assert.equal(open.items.length, 1);
  assert.equal(open.items[0].new_promise_date, '2027-01-08');

  const acked = await acknowledgeMtoDelayNotice(DB, {
    requestId: 'mto-delay-ack-0001',
    noticeId: notice.notice_id
  }, OWNER);
  assert.equal(acked.staff_task_status, 'ACKNOWLEDGED');
  assert.equal(acked.customer_notified, false);
  assert.equal(acked.money_moved, false);

  const ackReplay = await acknowledgeMtoDelayNotice(DB, {
    requestId: 'mto-delay-ack-0001',
    noticeId: notice.notice_id
  }, OWNER);
  assert.equal(ackReplay.idempotent, true);

  await assert.rejects(() => acknowledgeMtoDelayNotice(DB, {
    requestId: 'mto-delay-ack-0002',
    noticeId: notice.notice_id
  }, OWNER), /already acknowledged/);

  const afterAck = await listOpenMtoDelayTasks(DB);
  assert.equal(afterAck.items.length, 0);

  const stillOriginal = sqlite.prepare('SELECT promise_date FROM commerce_mto_reservations WHERE id=?')
    .get(reservation.reservation_id);
  assert.equal(stillOriginal.promise_date, '2026-12-20');
});
