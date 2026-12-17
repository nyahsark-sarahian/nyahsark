import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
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

const MEMBER_ORIGIN = 'https://nyahsark.com';
const MEMBER_BOOTSTRAP = 'local-member-bootstrap-secret-32chars';
const MEMBER_PEPPER = 'local-member-session-pepper-32chars!!';

function memberEnv(DB) {
  return {
    DB,
    STOREFRONT_ORIGIN: MEMBER_ORIGIN,
    MEMBER_BOOTSTRAP_SECRET: MEMBER_BOOTSTRAP,
    MEMBER_SESSION_PEPPER: MEMBER_PEPPER,
    MEMBER_ARGON2_MEMORY: '8192',
    MEMBER_ARGON2_PASSES: '1',
    STAGING_ENABLED: 'yes'
  };
}

async function memberCall(env, path, {method = 'GET', body, token, bootstrap} = {}) {
  const requestHeaders = {Origin: MEMBER_ORIGIN};
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  if (token) requestHeaders.Authorization = `Bearer ${token}`;
  if (bootstrap) requestHeaders['X-Nyahsark-Bootstrap'] = bootstrap;
  const request = new Request(MEMBER_ORIGIN + path, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const response = await handleMemberAppRequest(request, env, new URL(request.url));
  let payload = null;
  try { payload = await response.json(); } catch { payload = null; }
  return {response, payload};
}

async function createCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_travel_visit_events WHERE request_id=? AND action='CREATE'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded travel visit command is read after the public visit POST', async () => {
  const {register} = await import('node:module');
  register(new URL('./sql-text-loader.mjs', import.meta.url));
  const entrypoint = await import('../src/entrypoint.js');
  entrypoint.resetEntrypointReadinessForTest();
  const {DB, owner, ie} = await setup();
  const env = memberEnv(DB);
  const postVisit = async (body) => {
    const response = await entrypoint.default.fetch(new Request(MEMBER_ORIGIN + '/api/offertory/travel-visits', {
      method: 'POST',
      headers: {Origin: MEMBER_ORIGIN, Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }), env);
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
    return {response, payload};
  };
  const requestId = 'offertory-travel-http-0001';
  const donorReference = 'NA-DON-eeeeeeeeeeeeeeeeeeeeeeee';
  const hebrew = await postVisit({
    request_id: 'offertory-travel-hebrew-01',
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-12',
    storefront: 'HEBREW_JEWISH'
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await createCount(DB, 'offertory-travel-hebrew-01'), 0);
  const yiddish = await postVisit({
    request_id: 'offertory-travel-yiddish1',
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-12',
    storefront_key: 'yiddish'
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await createCount(DB, 'offertory-travel-yiddish1'), 0);
  const photo = await postVisit({
    request_id: 'offertory-travel-photo-001',
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-12',
    photo: 'visit.jpg'
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await createCount(DB, 'offertory-travel-photo-001'), 0);
  const created = await postVisit({
    request_id: requestId,
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-12',
    note: 'A private travel note'
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.response.headers.get('X-Offertory-Scope'), 'CATHOLIC');
  assert.equal(created.payload.status, 'ACTIVE');
  assert.equal(created.payload.grants_staff_access, false);
  assert.equal(await createCount(DB, requestId), 1);
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'travel-http-boot-000001', handle: 'travel-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'travel-http-login-00001', handle: 'travel-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'travel-http-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'travel-http-buyer-00001', handle: 'travel-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'travel-http-buyer-ln001', handle: 'travel-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'travel-http-buyer-pw001',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const denied = await memberCall(env, `/api/app/offertory/travel-visits/command?request_id=${requestId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/travel-visits/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'CREATE');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.visitor_kind, 'DONOR_REFERENCE');
  assert.equal(read.payload.grants_staff_access, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(created.payload.visit_id), false);
  assert.equal(shown.includes(ie.parish_id), false);
  assert.equal(shown.includes(created.payload.parish_name), false);
  assert.equal(shown.includes(created.payload.parish_slug), false);
  assert.equal(shown.includes('A private travel note'), false);
  assert.equal(shown.includes(donorReference), false);
  assert.equal(Object.hasOwn(read.payload, 'note'), false);
  assert.equal(Object.hasOwn(read.payload, 'visited_on'), false);
  const removed = await removeTravelVisit(DB, {
    requestId: 'offertory-travel-http-remove',
    visitId: created.payload.visit_id,
    expectedVersion: 1,
    donorReference
  });
  assert.equal(removed.status, 'REMOVED');
  const afterRemove = await memberCall(env, `/api/app/offertory/travel-visits/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(afterRemove.payload.status, 'ACTIVE');
  const removeRead = await memberCall(env, '/api/app/offertory/travel-visits/command?request_id=offertory-travel-http-remove', {
    token: login.payload.token
  });
  assert.equal(removeRead.response.status, 404);
  const replay = await postVisit({
    request_id: requestId,
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-12',
    note: 'A private travel note'
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await createCount(DB, requestId), 1);
  const changed = await postVisit({
    request_id: requestId,
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-12',
    note: 'A different travel note'
  });
  assert.equal(changed.response.status, 409);
  assert.equal(await createCount(DB, requestId), 1);
  const sameDay = await postVisit({
    request_id: 'offertory-travel-http-0002',
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-12'
  });
  assert.equal(sameDay.response.status, 409);
  assert.equal(await createCount(DB, 'offertory-travel-http-0002'), 0);
  const account = await recordTravelVisit(DB, {
    requestId: 'offertory-travel-account-01',
    parishId: ie.parish_id,
    visitedOn: '2026-12-13'
  }, {subject: 'traveler-subject-0001', ownerSubject: owner.ownerSubject});
  assert.equal(account.visitor_kind, 'ACCOUNT');
  const accountRead = await memberCall(env, '/api/app/offertory/travel-visits/command?request_id=offertory-travel-account-01', {
    token: login.payload.token
  });
  assert.equal(accountRead.response.status, 404);
  const flags = await memberCall(env, `/api/app/offertory/travel-visits/command?request_id=${requestId}&payment_executed=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/travel-visits/command?request_id=${requestId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
});

async function removeCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_travel_visit_events WHERE request_id=? AND action='REMOVE'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded travel removal command is read after the public removal POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch { /* already registered in this process */ }
  const entrypoint = await import('../src/entrypoint.js');
  entrypoint.resetEntrypointReadinessForTest();
  const {DB, ie} = await setup();
  const env = memberEnv(DB);
  const postJson = async (path, body) => {
    const response = await entrypoint.default.fetch(new Request(MEMBER_ORIGIN + path, {
      method: 'POST',
      headers: {Origin: MEMBER_ORIGIN, Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }), env);
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
    return {response, payload};
  };
  const donorReference = 'NA-DON-ffffffffffffffffffffffff';
  const created = await postJson('/api/offertory/travel-visits', {
    request_id: 'offertory-travel-rm-create',
    parish_id: ie.parish_id,
    donor_reference: donorReference,
    visited_on: '2026-12-14',
    note: 'A private removal note'
  });
  assert.equal(created.response.status, 201);
  const removeId = 'offertory-travel-rm-http01';
  const hebrew = await postJson('/api/offertory/travel-visits/remove', {
    request_id: 'offertory-travel-rm-hebrew',
    visit_id: created.payload.visit_id,
    expected_version: 1,
    donor_reference: donorReference,
    storefront: 'HEBREW_JEWISH'
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await removeCount(DB, 'offertory-travel-rm-hebrew'), 0);
  const yiddish = await postJson('/api/offertory/travel-visits/remove', {
    request_id: 'offertory-travel-rm-yiddish',
    visit_id: created.payload.visit_id,
    expected_version: 1,
    donor_reference: donorReference,
    storefront_key: 'yiddish'
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await removeCount(DB, 'offertory-travel-rm-yiddish'), 0);
  const photo = await postJson('/api/offertory/travel-visits/remove', {
    request_id: 'offertory-travel-rm-photo01',
    visit_id: created.payload.visit_id,
    expected_version: 1,
    donor_reference: donorReference,
    photo: 'visit.jpg'
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await removeCount(DB, 'offertory-travel-rm-photo01'), 0);
  const removed = await postJson('/api/offertory/travel-visits/remove', {
    request_id: removeId,
    visit_id: created.payload.visit_id,
    expected_version: 1,
    donor_reference: donorReference
  });
  assert.equal(removed.response.status, 201);
  assert.equal(removed.response.headers.get('X-Offertory-Scope'), 'CATHOLIC');
  assert.equal(removed.payload.status, 'REMOVED');
  assert.equal(removed.payload.action, 'REMOVE');
  assert.equal(await removeCount(DB, removeId), 1);
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'travel-rm-boot-0000001', handle: 'travel-rm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'travel-rm-login-000001', handle: 'travel-rm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'travel-rm-pw-000000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'travel-rm-buyer-000001', handle: 'travel-rm-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'travel-rm-buyer-ln0001', handle: 'travel-rm-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'travel-rm-buyer-pw0001',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const denied = await memberCall(env, `/api/app/offertory/travel-visits/remove/command?request_id=${removeId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/travel-visits/remove/command?request_id=${removeId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'REMOVE');
  assert.equal(read.payload.status, 'REMOVED');
  assert.equal(read.payload.visitor_kind, 'DONOR_REFERENCE');
  assert.equal(read.payload.grants_staff_access, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(created.payload.visit_id), false);
  assert.equal(shown.includes(ie.parish_id), false);
  assert.equal(shown.includes('A private removal note'), false);
  assert.equal(shown.includes(donorReference), false);
  assert.equal(shown.includes(created.payload.parish_name), false);
  assert.equal(Object.hasOwn(read.payload, 'note'), false);
  const createRead = await memberCall(env, '/api/app/offertory/travel-visits/command?request_id=offertory-travel-rm-create', {
    token: login.payload.token
  });
  assert.equal(createRead.payload.status, 'ACTIVE');
  assert.equal(createRead.payload.action, 'CREATE');
  const createOnRemove = await memberCall(env, `/api/app/offertory/travel-visits/remove/command?request_id=offertory-travel-rm-create`, {
    token: login.payload.token
  });
  assert.equal(createOnRemove.response.status, 404);
  const replay = await postJson('/api/offertory/travel-visits/remove', {
    request_id: removeId,
    visit_id: created.payload.visit_id,
    expected_version: 1,
    donor_reference: donorReference
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await removeCount(DB, removeId), 1);
  const changed = await postJson('/api/offertory/travel-visits/remove', {
    request_id: removeId,
    visit_id: created.payload.visit_id,
    expected_version: 2,
    donor_reference: donorReference
  });
  assert.equal(changed.response.status, 409);
  assert.equal(await removeCount(DB, removeId), 1);
  const later = await postJson('/api/offertory/travel-visits/remove', {
    request_id: 'offertory-travel-rm-later1',
    visit_id: created.payload.visit_id,
    expected_version: 2,
    donor_reference: donorReference
  });
  assert.equal(later.response.status, 409);
  assert.equal(await removeCount(DB, 'offertory-travel-rm-later1'), 0);
  const flags = await memberCall(env, `/api/app/offertory/travel-visits/remove/command?request_id=${removeId}&faith_inferred=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/travel-visits/remove/command?request_id=${removeId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
});
