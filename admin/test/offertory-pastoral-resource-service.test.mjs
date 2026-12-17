import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {
  createPastoralResource,
  getPublicPastoralResource,
  listPastoralRequests,
  listPublicPastoralResources,
  publishPastoralResource,
  queueUnchargedMemorialGift,
  submitPastoralRequest
} from '../src/offertory-pastoral-resource-service.js';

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
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-pastoral-0001', publicSlug: 'holy-family-nyc', displayName: 'Holy Family Parish',
    city: 'New York', region: 'NY', countryCode: 'US', directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan directory fixture', sourceAsOf: 1_900_000_000
  }, owner);
  return {DB, owner, parish};
}

test('pastoral resources publish funeral estate cemetery and bequest material without legal or product claims', async () => {
  const {DB, owner} = await setup();
  const draft = await createPastoralResource(DB, {
    requestId: 'offertory-resource-0001',
    category: 'FUNERAL_MEMORIAL',
    publicSlug: 'funeral-planning-overview',
    title: 'Funeral and memorial planning overview',
    summary: 'Catholic funeral planning topics for families.',
    body: 'Speak with your parish about funeral Mass options. This is not legal advice.'
  }, owner);
  assert.equal(draft.status, 'DRAFT');
  assert.equal(draft.legal_advice, false);
  assert.equal(draft.product_sale, false);
  const published = await publishPastoralResource(DB, {
    requestId: 'offertory-resource-publish-0001',
    resourceId: draft.resource_id,
    expectedVersion: 1
  }, owner);
  assert.equal(published.status, 'PUBLISHED');
  const listed = await listPublicPastoralResources(DB, {category: 'FUNERAL_MEMORIAL'});
  assert.equal(listed.items.length, 1);
  assert.match(listed.notice, /not legal advice/i);
  const opened = await getPublicPastoralResource(DB, 'funeral-planning-overview');
  assert.equal(opened.resource_id, draft.resource_id);
  await assert.rejects(() => createPastoralResource(DB, {
    requestId: 'offertory-resource-0002',
    category: 'NOT_A_CATEGORY',
    publicSlug: 'bad',
    title: 'Bad',
    summary: 'Bad',
    body: 'Bad'
  }, owner), (error) => error.status === 400);
});

test('pastoral and sacramental requests stay human-routed without dispatch or email channels', async () => {
  const {DB, parish} = await setup();
  await assert.rejects(() => submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-req-0001',
    requestKind: 'PASTORAL',
    summary: 'Need a conversation with a priest',
    preferredContact: 'EMAIL',
    anonymousToken: 'NA-REQ-aaaaaaaaaaaaaaaaaaaaaaaa'
  }), (error) => error.status === 400);
  const submitted = await submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-req-0002',
    requestKind: 'SACRAMENTAL',
    parishId: parish.parish_id || parish.id,
    summary: 'Request Confession appointment guidance',
    anonymousToken: 'NA-REQ-bbbbbbbbbbbbbbbbbbbbbbbb'
  });
  assert.equal(submitted.request_kind, 'SACRAMENTAL');
  assert.equal(submitted.dispatch_promised, false);
  assert.equal(submitted.emergency_dispatch, false);
  assert.equal(submitted.preferred_contact, 'IN_APP');
  const listed = await listPastoralRequests(DB, {
    anonymousToken: 'NA-REQ-bbbbbbbbbbbbbbbbbbbbbbbb'
  });
  assert.equal(listed.items.length, 1);
  const replay = await submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-req-0002',
    requestKind: 'SACRAMENTAL',
    parishId: parish.parish_id || parish.id,
    summary: 'Request Confession appointment guidance',
    anonymousToken: 'NA-REQ-bbbbbbbbbbbbbbbbbbbbbbbb'
  });
  assert.equal(replay.idempotent, true);
});

test('memorial gift intents stay uncharged and never claim a tax receipt', async () => {
  const {DB, owner, parish} = await setup();
  const draft = await createPastoralResource(DB, {
    requestId: 'offertory-resource-mem-0001',
    category: 'FUNERAL_MEMORIAL',
    publicSlug: 'memorial-gifts',
    title: 'Memorial gifts',
    summary: 'Uncharged memorial gift intents.',
    body: 'Memorial gifts remain uncharged until a payment provider is bound.'
  }, owner);
  await publishPastoralResource(DB, {
    requestId: 'offertory-resource-mem-publish-0001',
    resourceId: draft.resource_id,
    expectedVersion: 1
  }, owner);
  const gift = await queueUnchargedMemorialGift(DB, {
    requestId: 'offertory-memorial-0001',
    parishId: parish.parish_id || parish.id,
    resourceId: draft.resource_id,
    memorialName: 'In memory of Jane Doe',
    amountCents: 2500,
    donorReference: 'NA-DON-cccccccccccccccccccccccc'
  });
  assert.equal(gift.status, 'UNCHARGED_QUEUED');
  assert.equal(gift.payment_executed, false);
  assert.equal(gift.tax_receipt, false);
  assert.match(gift.notice, /not a tax receipt/i);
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

async function memorialCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_pastoral_resource_events WHERE request_id=? AND action='MEMORIAL_QUEUE'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded memorial gift command is read after the public memorial POST', async () => {
  const {register} = await import('node:module');
  register(new URL('./sql-text-loader.mjs', import.meta.url));
  const entrypoint = await import('../src/entrypoint.js');
  entrypoint.resetEntrypointReadinessForTest();
  const {DB, owner, parish} = await setup();
  const draft = await createPastoralResource(DB, {
    requestId: 'offertory-resource-http-mem01',
    category: 'FUNERAL_MEMORIAL',
    publicSlug: 'memorial-gift-http',
    title: 'Memorial gift HTTP',
    summary: 'Uncharged memorial gift intents.',
    body: 'No payment is attempted.'
  }, owner);
  await publishPastoralResource(DB, {
    requestId: 'offertory-resource-http-pub01',
    resourceId: draft.resource_id,
    expectedVersion: 1
  }, owner);
  const env = memberEnv(DB);
  const parishId = parish.parish_id || parish.id;
  const postGift = async (body) => {
    const response = await entrypoint.default.fetch(new Request(MEMBER_ORIGIN + '/api/offertory/memorial-gifts', {
      method: 'POST',
      headers: {Origin: MEMBER_ORIGIN, Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }), env);
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
    return {response, payload};
  };
  const requestId = 'offertory-memorial-http-01';
  const hebrew = await postGift({
    request_id: 'offertory-memorial-hebrew1',
    parish_id: parishId,
    memorial_name: 'A private memorial',
    amount_cents: 2500,
    storefront: 'HEBREW_JEWISH'
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await memorialCount(DB, 'offertory-memorial-hebrew1'), 0);
  const yiddish = await postGift({
    request_id: 'offertory-memorial-yiddish',
    parish_id: parishId,
    memorial_name: 'A private memorial',
    amount_cents: 2500,
    storefront_key: 'yiddish'
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await memorialCount(DB, 'offertory-memorial-yiddish'), 0);
  const photo = await postGift({
    request_id: 'offertory-memorial-photo01',
    parish_id: parishId,
    memorial_name: 'A private memorial',
    amount_cents: 2500,
    photo: 'memorial.jpg'
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await memorialCount(DB, 'offertory-memorial-photo01'), 0);
  const created = await postGift({
    request_id: requestId,
    parish_id: parishId,
    resource_id: draft.resource_id,
    memorial_name: 'In memory of a private person',
    amount_cents: 2500,
    donor_reference: 'NA-DON-dddddddddddddddddddddddd'
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.response.headers.get('X-Offertory-Scope'), 'CATHOLIC');
  assert.equal(created.payload.status, 'UNCHARGED_QUEUED');
  assert.equal(created.payload.payment_executed, false);
  assert.equal(created.payload.tax_receipt, false);
  assert.equal(await memorialCount(DB, requestId), 1);
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'memorial-http-boot-00001', handle: 'memorial-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'memorial-http-login-0001', handle: 'memorial-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'memorial-http-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'memorial-http-buyer-0001', handle: 'memorial-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'memorial-http-buyer-ln01', handle: 'memorial-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'memorial-http-buyer-pw01',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const denied = await memberCall(env, `/api/app/offertory/memorial-gifts/command?request_id=${requestId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/memorial-gifts/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'MEMORIAL_QUEUE');
  assert.equal(read.payload.status, 'UNCHARGED_QUEUED');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.tax_receipt, false);
  assert.equal(read.payload.charged, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(created.payload.memorial_gift_id), false);
  assert.equal(shown.includes(parishId), false);
  assert.equal(shown.includes(draft.resource_id), false);
  assert.equal(shown.includes('In memory of a private person'), false);
  assert.equal(shown.includes('NA-DON-dddddddddddddddddddddddd'), false);
  assert.equal(Object.hasOwn(read.payload, 'amount_cents'), false);
  assert.equal(Object.hasOwn(read.payload, 'memorial_name'), false);
  const replay = await postGift({
    request_id: requestId,
    parish_id: parishId,
    resource_id: draft.resource_id,
    memorial_name: 'In memory of a private person',
    amount_cents: 2500,
    donor_reference: 'NA-DON-dddddddddddddddddddddddd'
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await memorialCount(DB, requestId), 1);
  const changed = await postGift({
    request_id: requestId,
    parish_id: parishId,
    resource_id: draft.resource_id,
    memorial_name: 'A different memorial name',
    amount_cents: 2500,
    donor_reference: 'NA-DON-dddddddddddddddddddddddd'
  });
  assert.equal(changed.response.status, 409);
  assert.equal(await memorialCount(DB, requestId), 1);
  const pastoral = await submitPastoralRequest(DB, {
    requestId: 'offertory-pastoral-http-0001',
    requestKind: 'SACRAMENTAL',
    parishId,
    summary: 'Request Confession appointment guidance',
    anonymousToken: 'NA-REQ-eeeeeeeeeeeeeeeeeeeeeeee'
  });
  assert.equal(pastoral.request_kind, 'SACRAMENTAL');
  const pastoralRead = await memberCall(env, '/api/app/offertory/memorial-gifts/command?request_id=offertory-pastoral-http-0001', {
    token: login.payload.token
  });
  assert.equal(pastoralRead.response.status, 404);
  const publishRead = await memberCall(env, '/api/app/offertory/memorial-gifts/command?request_id=offertory-resource-http-pub01', {
    token: login.payload.token
  });
  assert.equal(publishRead.response.status, 404);
  const flags = await memberCall(env, `/api/app/offertory/memorial-gifts/command?request_id=${requestId}&payment_executed=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/memorial-gifts/command?request_id=${requestId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
});

async function pastoralSubmitCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_pastoral_resource_events WHERE request_id=? AND action='SUBMIT'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded pastoral request command is read after the public pastoral POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch { /* already registered in this process */ }
  const entrypoint = await import('../src/entrypoint.js');
  entrypoint.resetEntrypointReadinessForTest();
  const {DB} = await setup();
  const env = memberEnv(DB);
  const requestId = 'offertory-pastoral-pub-0001';
  const token = 'NA-REQ-ffffffffffffffffffffffff';
  const summary = 'A private pastoral summary';
  const postRequest = async (body) => {
    const response = await entrypoint.default.fetch(new Request(MEMBER_ORIGIN + '/api/offertory/pastoral-requests', {
      method: 'POST',
      headers: {Origin: MEMBER_ORIGIN, Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }), env);
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
    return {response, payload};
  };
  const hebrew = await postRequest({
    request_id: 'offertory-pastoral-hebr-01',
    request_kind: 'PASTORAL',
    summary,
    anonymous_token: token,
    storefront_key: 'HEBREW_JEWISH'
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await pastoralSubmitCount(DB, 'offertory-pastoral-hebr-01'), 0);
  const yiddish = await postRequest({
    request_id: 'offertory-pastoral-yid-001',
    request_kind: 'PASTORAL',
    summary,
    anonymous_token: token,
    storefront_key: 'yiddish'
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await pastoralSubmitCount(DB, 'offertory-pastoral-yid-001'), 0);
  const photo = await postRequest({
    request_id: 'offertory-pastoral-photo01',
    request_kind: 'PASTORAL',
    summary,
    anonymous_token: token,
    photo: 'note.jpg'
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await pastoralSubmitCount(DB, 'offertory-pastoral-photo01'), 0);
  const created = await postRequest({
    request_id: requestId,
    request_kind: 'PASTORAL',
    summary,
    anonymous_token: token
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.response.headers.get('X-Offertory-Scope'), 'CATHOLIC');
  assert.equal(created.payload.status, 'SUBMITTED');
  assert.equal(created.payload.dispatch_promised, false);
  assert.equal(created.payload.emergency_dispatch, false);
  assert.equal(await pastoralSubmitCount(DB, requestId), 1);
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'offpast-boot-00000001', handle: 'pastoral-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offpast-login-000001', handle: 'pastoral-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offpast-pw-000000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offpast-buyer-000001', handle: 'pastoral-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offpast-buyer-ln0001', handle: 'pastoral-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'offpast-buyer-pw0001',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const denied = await memberCall(env, `/api/app/offertory/pastoral-requests/command?request_id=${requestId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/pastoral-requests/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'SUBMIT');
  assert.equal(read.payload.entity_type, 'REQUEST');
  assert.equal(read.payload.request_kind, 'PASTORAL');
  assert.equal(read.payload.preferred_contact, 'IN_APP');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.version, 1);
  assert.equal(read.payload.dispatch_promised, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(created.payload.pastoral_request_id), false);
  assert.equal(shown.includes(token), false);
  assert.equal(shown.includes(summary), false);
  assert.equal(Object.hasOwn(read.payload, 'summary'), false);
  assert.equal(Object.hasOwn(read.payload, 'notice'), false);
  const memorialRead = await memberCall(env, '/api/app/offertory/pastoral-requests/command?request_id=offertory-memorial-http-01', {
    token: login.payload.token
  });
  assert.equal(memorialRead.response.status, 404);
  const accountRequest = 'offertory-pastoral-acct-01';
  const accountSubmit = await memberCall(env, '/api/app/offertory/pastoral-requests', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: accountRequest, request_kind: 'PASTORAL', summary: 'An account pastoral summary'}
  });
  assert.equal(accountSubmit.response.status, 201);
  const cancelled = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offertory-pastoral-can-001', pastoral_request_id: accountSubmit.payload.pastoral_request_id}
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(cancelled.payload.status, 'CANCELLED');
  const afterCancel = await memberCall(env, `/api/app/offertory/pastoral-requests/command?request_id=${accountRequest}`, {
    token: login.payload.token
  });
  assert.equal(afterCancel.payload.status, 'SUBMITTED');
  assert.equal(afterCancel.payload.version, 1);
  const cancelRead = await memberCall(env, '/api/app/offertory/pastoral-requests/command?request_id=offertory-pastoral-can-001', {
    token: login.payload.token
  });
  assert.equal(cancelRead.response.status, 404);
  const replay = await postRequest({
    request_id: requestId,
    request_kind: 'PASTORAL',
    summary,
    anonymous_token: token
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await pastoralSubmitCount(DB, requestId), 1);
  const changed = await postRequest({
    request_id: requestId,
    request_kind: 'PASTORAL',
    summary: 'A different private summary',
    anonymous_token: token
  });
  assert.equal(changed.response.status, 409);
  assert.equal(await pastoralSubmitCount(DB, requestId), 1);
  const flags = await memberCall(env, `/api/app/offertory/pastoral-requests/command?request_id=${requestId}&emergency_dispatch=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/pastoral-requests/command?request_id=${requestId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
});

async function pastoralCloseCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_pastoral_resource_events WHERE request_id=? AND action='CLOSE'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded pastoral cancellation command is read after the member cancel POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch { /* already registered in this process */ }
  const {DB} = await setup();
  const env = memberEnv(DB);
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'offcan-boot-000000001', handle: 'cancel-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offcan-login-0000001', handle: 'cancel-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offcan-pw-0000000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offcan-buyer-0000001', handle: 'cancel-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offcan-buyer-ln00001', handle: 'cancel-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'offcan-buyer-pw00001',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const summary = 'A private cancellation summary';
  const opened = await memberCall(env, '/api/app/offertory/pastoral-requests', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offertory-pastoral-can-src1', request_kind: 'PASTORAL', summary}
  });
  assert.equal(opened.response.status, 201);
  const second = await memberCall(env, '/api/app/offertory/pastoral-requests', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offertory-pastoral-can-src2', request_kind: 'SACRAMENTAL', summary: 'A second private summary'}
  });
  assert.equal(second.response.status, 201);
  const requestId = 'offertory-pastoral-can-0001';
  const hebrew = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offertory-pastoral-can-he01',
      pastoral_request_id: opened.payload.pastoral_request_id,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await pastoralCloseCount(DB, 'offertory-pastoral-can-he01'), 0);
  const yiddish = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offertory-pastoral-can-yi01',
      pastoral_request_id: opened.payload.pastoral_request_id,
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await pastoralCloseCount(DB, 'offertory-pastoral-can-yi01'), 0);
  const photo = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offertory-pastoral-can-ph01',
      pastoral_request_id: opened.payload.pastoral_request_id,
      photo: 'note.jpg'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await pastoralCloseCount(DB, 'offertory-pastoral-can-ph01'), 0);
  const cancelled = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: requestId, pastoral_request_id: opened.payload.pastoral_request_id}
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(cancelled.payload.status, 'CANCELLED');
  assert.equal(cancelled.payload.version, 2);
  assert.equal(cancelled.payload.emergency_dispatch, false);
  assert.equal(await pastoralCloseCount(DB, requestId), 1);
  const denied = await memberCall(env, `/api/app/offertory/pastoral-request/cancel/command?request_id=${requestId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/pastoral-request/cancel/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'CLOSE');
  assert.equal(read.payload.entity_type, 'REQUEST');
  assert.equal(read.payload.request_kind, 'PASTORAL');
  assert.equal(read.payload.status, 'CANCELLED');
  assert.equal(read.payload.version, 2);
  assert.equal(read.payload.dispatch_promised, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(opened.payload.pastoral_request_id), false);
  assert.equal(shown.includes(summary), false);
  assert.equal(Object.hasOwn(read.payload, 'summary'), false);
  assert.equal(Object.hasOwn(read.payload, 'notice'), false);
  const submitRead = await memberCall(env, '/api/app/offertory/pastoral-requests/command?request_id=offertory-pastoral-can-src1', {
    token: login.payload.token
  });
  assert.equal(submitRead.payload.action, 'SUBMIT');
  assert.equal(submitRead.payload.status, 'SUBMITTED');
  const submitOnCancel = await memberCall(env, `/api/app/offertory/pastoral-request/cancel/command?request_id=offertory-pastoral-can-src1`, {
    token: login.payload.token
  });
  assert.equal(submitOnCancel.response.status, 404);
  const replay = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: requestId, pastoral_request_id: opened.payload.pastoral_request_id}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await pastoralCloseCount(DB, requestId), 1);
  const changed = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: requestId, pastoral_request_id: second.payload.pastoral_request_id}
  });
  assert.equal(changed.response.status, 409);
  assert.equal(await pastoralCloseCount(DB, requestId), 1);
  const later = await memberCall(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offertory-pastoral-can-late', pastoral_request_id: opened.payload.pastoral_request_id}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await pastoralCloseCount(DB, 'offertory-pastoral-can-late'), 0);
  const flags = await memberCall(env, `/api/app/offertory/pastoral-request/cancel/command?request_id=${requestId}&emergency_dispatch=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/pastoral-request/cancel/command?request_id=${requestId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
});
