import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {CATHOLIC_STOREFRONT_ID} from '../src/storefront.js';
import {
  expireMtoReservation,
  getMembershipLeadTimeEstimate,
  listMtoProductionQueue,
  releaseMtoReservation,
  reserveMtoCapacity,
  setMembershipStockPolicy,
  upsertMtoCapacitySlot,
  upsertMtoMaterialPool
} from '../src/storefront-stock-mto-service.js';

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

function seedMembership(sqlite, id) {
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(`art-${id}`, `stable-${id}`);
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,source,title,description,category,base_price_cents,offered_for_sale,snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'admin','MTO Item','Custom','Devotional',9000,1,?,?,?)`).run(
    `rev-${id}`, `art-${id}`, JSON.stringify({title: 'MTO Item'}), 'c'.repeat(64), 'tester'
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,taxonomy_label,
    offered_for_sale,publication_state,content_version,content_hash,locale,direction
  ) VALUES(?,?,?,?,?,?,?,1,'PUBLISHED',1,?,?,?)`).run(
    id, `art-${id}`, CATHOLIC_STOREFRONT_ID, 'mto-item', 'MTO Item', 'Custom', 'Devotional',
    'd'.repeat(64), 'en', 'ltr'
  );
}

test('MTO material and capacity reservations cannot oversell and release restores availability', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  seedMembership(sqlite, 'membership-mto-0001');

  await assert.rejects(() => setMembershipStockPolicy(DB, {
    requestId: 'mto-policy-bad-0001',
    membershipId: 'membership-mto-0001',
    stockPolicy: 'MADE_TO_ORDER'
  }, OWNER), /Lead time estimate is required/);

  const policy = await setMembershipStockPolicy(DB, {
    requestId: 'mto-policy-0001',
    membershipId: 'membership-mto-0001',
    stockPolicy: 'MADE_TO_ORDER',
    leadTimeDaysEstimate: 21
  }, OWNER);
  assert.equal(policy.stock_policy, 'MADE_TO_ORDER');

  const lead = await getMembershipLeadTimeEstimate(DB, 'membership-mto-0001');
  assert.equal(lead.estimate_kind, 'MANUFACTURING_ESTIMATE');
  assert.equal(lead.guaranteed, false);
  assert.equal(lead.lead_time_days_estimate, 21);

  const material = await upsertMtoMaterialPool(DB, {
    requestId: 'mto-mat-0001',
    materialCode: 'bronze-sheet',
    onHandUnits: 2
  }, OWNER);
  const capacity = await upsertMtoCapacitySlot(DB, {
    requestId: 'mto-cap-0001',
    workDate: '2026-12-20',
    capacityUnits: 2
  }, OWNER);

  const first = await reserveMtoCapacity(DB, {
    requestId: 'mto-rsv-0001',
    membershipId: 'membership-mto-0001',
    materialPoolId: material.material_pool_id,
    capacitySlotId: capacity.capacity_slot_id,
    materialUnits: 2,
    capacityUnits: 2
  }, OWNER, {now: 1_901_000_000});
  assert.equal(first.status, 'ACTIVE');
  assert.equal(first.promise_date, '2026-12-20');

  await assert.rejects(() => reserveMtoCapacity(DB, {
    requestId: 'mto-rsv-0002',
    membershipId: 'membership-mto-0001',
    materialPoolId: material.material_pool_id,
    capacitySlotId: capacity.capacity_slot_id,
    materialUnits: 1,
    capacityUnits: 1
  }, OWNER, {now: 1_901_000_100}), /Insufficient/);

  const released = await releaseMtoReservation(DB, {
    requestId: 'mto-rel-0001',
    reservationId: first.reservation_id
  }, OWNER);
  assert.equal(released.status, 'RELEASED');

  const second = await reserveMtoCapacity(DB, {
    requestId: 'mto-rsv-0003',
    membershipId: 'membership-mto-0001',
    materialPoolId: material.material_pool_id,
    capacitySlotId: capacity.capacity_slot_id,
    materialUnits: 1,
    capacityUnits: 1
  }, OWNER, {now: 1_901_000_200});
  assert.equal(second.status, 'ACTIVE');
  assert.equal(second.material_units, 1);

  const queue = await listMtoProductionQueue(DB, {workDate: '2026-12-20'});
  assert.equal(queue.items.some((item) => item.reservation_id === second.reservation_id && item.status === 'ACTIVE'), true);

  await assert.rejects(() => expireMtoReservation(DB, {
    requestId: 'mto-exp-early-0001',
    reservationId: second.reservation_id
  }, OWNER, {now: 1_901_000_250}), /has not expired yet/);

  const expired = await expireMtoReservation(DB, {
    requestId: 'mto-exp-0001',
    reservationId: second.reservation_id
  }, OWNER, {now: second.expires_at + 1});
  assert.equal(expired.status, 'EXPIRED');
  assert.equal(expired.capacity_restored, true);

  const after = await listMtoProductionQueue(DB, {workDate: '2026-12-20'});
  assert.equal(after.items.find((item) => item.reservation_id === second.reservation_id)?.status, 'EXPIRED');
});
