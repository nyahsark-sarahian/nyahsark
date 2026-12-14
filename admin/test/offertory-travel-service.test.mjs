import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  listTravelVisits,
  recordTravelVisit,
  removeTravelVisit,
  searchTravelParishes
} from '../src/offertory-travel-service.js';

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
        for (const item of statements) out.push(await item.run());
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

async function setup() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const us = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-travel-0001', publicSlug: 'st-patrick-nyc', displayName: 'St. Patrick Cathedral',
    city: 'New York', region: 'NY', countryCode: 'US', directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Diocesan directory fixture', sourceAsOf: 1_900_000_000
  }, owner);
  const ie = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-travel-0002', publicSlug: 'st-mary-dublin', displayName: "St. Mary's Pro-Cathedral",
    city: 'Dublin', region: 'Leinster', countryCode: 'IE', directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan directory fixture', sourceAsOf: 1_900_000_000
  }, owner);
  const hidden = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-travel-0003', publicSlug: 'hidden-rome', displayName: 'Hidden Rome Parish',
    city: 'Rome', region: 'Lazio', countryCode: 'IT', directoryStatus: 'UNVERIFIED',
    sourceLabel: 'Unverified fixture', sourceAsOf: 1_900_000_000
  }, owner);
  return {sqlite, DB, owner, us, ie, hidden};
}

test('travel search requires an exact country and never invents unverified parishes', async () => {
  const {DB, ie, hidden} = await setup();
  await assert.rejects(() => searchTravelParishes(DB, {}), (error) => error.status === 400);
  await assert.rejects(() => searchTravelParishes(DB, {countryCode: 'USA'}), (error) => error.status === 400);
  const ireland = await searchTravelParishes(DB, {countryCode: 'ie'});
  assert.equal(ireland.travel_mode, true);
  assert.equal(ireland.country_code, 'IE');
  assert.equal(ireland.faith_scope, 'CATHOLIC');
  assert.match(ireland.notice, /Confirm Mass times/);
  assert.deepEqual(ireland.available_countries, ['IE', 'US']);
  assert.equal(ireland.items.length, 1);
  assert.equal(ireland.items[0].parish_id, ie.parish_id);
  assert.equal(ireland.items.some((item) => item.parish_id === hidden.parish_id), false);
  const empty = await searchTravelParishes(DB, {countryCode: 'FR'});
  assert.equal(empty.items.length, 0);
  assert.deepEqual(empty.available_countries, ['IE', 'US']);
  const filtered = await searchTravelParishes(DB, {countryCode: 'IE', query: 'Pro-Cathedral'});
  assert.equal(filtered.items.length, 1);
});

test('travel visits record support for visited parishes without staff grants', async () => {
  const {sqlite, DB, owner, us, ie} = await setup();
  const donorRef = 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa';
  const traveler = {subject: 'traveler-subject-0001', ownerSubject: owner.ownerSubject};
  const stranger = {subject: 'traveler-subject-0002', ownerSubject: owner.ownerSubject};

  await assert.rejects(() => recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0001', parishId: ie.parish_id, visitedOn: '2026-12-10'
  }), (error) => error.status === 401);
  await assert.rejects(() => recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0002', parishId: ie.parish_id, visitedOn: '2026-13-40', donorReference: donorRef
  }), (error) => error.status === 400);
  await assert.rejects(() => recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0003', parishId: 'offertory-parish-missing-01', visitedOn: '2026-12-10', donorReference: donorRef
  }), (error) => error.status === 404);

  const anon = await recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0004',
    parishId: ie.parish_id,
    donorReference: donorRef,
    visitedOn: '2026-12-10',
    note: 'Christmas travel'
  });
  assert.equal(anon.visitor_kind, 'DONOR_REFERENCE');
  assert.equal(anon.visit_country_code, 'IE');
  assert.equal(anon.grants_staff_access, false);
  assert.equal(anon.faith_scope, 'CATHOLIC');
  const replay = await recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0004',
    parishId: ie.parish_id,
    donorReference: donorRef,
    visitedOn: '2026-12-10',
    note: 'Christmas travel'
  });
  assert.equal(replay.idempotent, true);
  await assert.rejects(() => recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0005',
    parishId: ie.parish_id,
    donorReference: donorRef,
    visitedOn: '2026-12-10',
    note: 'Changed'
  }), (error) => error.status === 409);
  // Same parish/day for the same visitor conflicts; a different day is allowed.
  await assert.rejects(() => recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0006',
    parishId: ie.parish_id,
    donorReference: donorRef,
    visitedOn: '2026-12-10'
  }), (error) => error.status === 409);
  const secondDay = await recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0007',
    parishId: ie.parish_id,
    donorReference: donorRef,
    visitedOn: '2026-12-11'
  });
  assert.equal(secondDay.visited_on, '2026-12-11');

  const listed = await listTravelVisits(DB, {donorReference: donorRef});
  assert.equal(listed.items.length, 2);
  assert.equal(listed.grants_staff_access, false);
  assert.equal(Object.hasOwn(listed.items[0], 'visitor_key'), false);

  const accountVisit = await recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0008',
    parishId: us.parish_id,
    visitedOn: '2026-11-01',
    visitCountryCode: 'US'
  }, traveler);
  assert.equal(accountVisit.visitor_kind, 'ACCOUNT');
  await assert.rejects(() => recordTravelVisit(DB, {
    requestId: 'offertory-travel-create-0009',
    parishId: us.parish_id,
    accountSubject: traveler.subject,
    visitedOn: '2026-11-02'
  }, stranger), (error) => error.status === 403);
  assert.equal((await listTravelVisits(DB, {}, traveler)).items.length, 1);

  const removed = await removeTravelVisit(DB, {
    requestId: 'offertory-travel-remove-0001',
    visitId: anon.visit_id,
    expectedVersion: 1,
    donorReference: donorRef
  });
  assert.equal(removed.status, 'REMOVED');
  assert.equal(removed.action, 'REMOVE');
  const removeReplay = await removeTravelVisit(DB, {
    requestId: 'offertory-travel-remove-0001',
    visitId: anon.visit_id,
    expectedVersion: 1,
    donorReference: donorRef
  });
  assert.equal(removeReplay.idempotent, true);
  await assert.rejects(() => removeTravelVisit(DB, {
    requestId: 'offertory-travel-remove-0002',
    visitId: anon.visit_id,
    expectedVersion: 1,
    donorReference: donorRef
  }), (error) => error.status === 409 && error.details.code === 'TRAVEL_VISIT_VERSION_CONFLICT');
  await assert.rejects(() => removeTravelVisit(DB, {
    requestId: 'offertory-travel-remove-0003',
    visitId: accountVisit.visit_id,
    expectedVersion: 1,
    accountSubject: traveler.subject
  }, stranger), (error) => error.status === 403);
  await assert.rejects(() => removeTravelVisit(DB, {
    requestId: 'offertory-travel-remove-0004',
    visitId: anon.visit_id,
    expectedVersion: 2,
    donorReference: donorRef
  }), (error) => error.status === 409);
  assert.equal((await listTravelVisits(DB, {donorReference: donorRef})).items.length, 1);

  assert.throws(() => sqlite.prepare('DELETE FROM offertory_travel_visits').run(), /OFFERTORY_TRAVEL_VISIT_RETAINED/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_travel_visit_events SET action='CREATE'").run(), /OFFERTORY_TRAVEL_VISIT_EVENT_IMMUTABLE/);
  assert.throws(() => sqlite.prepare("UPDATE offertory_travel_visits SET grants_staff_access=1,version=version+1").run(), /CHECK|constraint|REMOVED/i);
});
