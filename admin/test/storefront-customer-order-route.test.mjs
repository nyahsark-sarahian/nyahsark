import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {seedCatholicCustomerOrder} from '../src/storefront-customer-order-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

const ORIGIN = 'https://nyahsark.com';
const BOOTSTRAP = 'local-member-bootstrap-secret-32chars';
const SESSION_PEPPER = 'local-member-session-pepper-32chars!!';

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

async function fixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  return {
    sqlite,
    env: {
      DB,
      STOREFRONT_ORIGIN: ORIGIN,
      MEMBER_BOOTSTRAP_SECRET: BOOTSTRAP,
      MEMBER_SESSION_PEPPER: SESSION_PEPPER,
      MEMBER_ARGON2_MEMORY: '8192',
      MEMBER_ARGON2_PASSES: '1'
    }
  };
}

async function call(env, path, {method = 'GET', body, token, bootstrap, headers = {}, origin = true} = {}) {
  const requestHeaders = {...(origin ? {Origin: ORIGIN} : {}), ...headers};
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  if (token) requestHeaders.Authorization = `Bearer ${token}`;
  if (bootstrap) requestHeaders['X-Nyahsark-Bootstrap'] = bootstrap;
  const request = new Request(ORIGIN + path, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const response = await handleMemberAppRequest(request, env, new URL(request.url));
  let payload = null;
  try { payload = await response.json(); } catch { payload = null; }
  return {response, payload};
}

async function readyOwner(env) {
  await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cord-http-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cord-http-login-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cord-http-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  return login.payload.token;
}

async function readyMember(env, ownerToken, {handle, role, prefix}) {
  await call(env, '/api/app/members', {
    method: 'POST',
    token: ownerToken,
    body: {request_id: `${prefix}-create-0001`, handle, password: 'TemporaryPass-12', role}
  });
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: `${prefix}-login-0001`, handle, password: 'TemporaryPass-12'}
  });
  await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: `${prefix}-pw-00000001`,
      current_password: 'TemporaryPass-12',
      next_password: `${role}-Passphrase-12`
    }
  });
  const ready = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: `${prefix}-login-0002`, handle, password: `${role}-Passphrase-12`}
  });
  return {token: ready.payload.token};
}

function subjectFor(sqlite, handle) {
  return sqlite.prepare('SELECT account_subject FROM member_accounts WHERE handle=?').get(handle).account_subject;
}

test('T-WEB-04 member order routes stay Catholic, hide other buyers, and refuse refunds', async () => {
  const {env, sqlite} = await fixture();
  const ownerToken = await readyOwner(env);
  const buyer = await readyMember(env, ownerToken, {handle: 'cord-buyer', role: 'BUYER', prefix: 'cord-buyer'});
  const other = await readyMember(env, ownerToken, {handle: 'cord-other', role: 'BUYER', prefix: 'cord-other'});
  const ownerSubject = subjectFor(sqlite, 'sandbox-owner');
  const buyerSubject = subjectFor(sqlite, 'cord-buyer');

  await seedCatholicCustomerOrder(env.DB, {
    requestId: 'cord-http-seed-0001',
    orderRef: 'DEMO-ORDER-0001',
    customerSubject: buyerSubject,
    currency: 'USD',
    financialState: 'PENDING',
    fulfillmentState: 'PROCESSING',
    merchandiseSubtotalCents: 10000,
    shippingCents: 1500,
    taxCents: 800,
    totalCents: 12300,
    lines: [{
      title: 'Sale-ready artwork',
      configuration_label: 'Unframed',
      seller_display_name: 'Synthetic Seller Studio',
      quantity: 1,
      line_total_cents: 10000
    }],
    recipientNameMasked: 'M•••• G••••',
    recipientEmailMasked: 'm••••@example.com',
    recipientLocality: 'New York',
    recipientRegion: 'NY',
    recipientCountry: 'US',
    sellerDisplayName: 'Synthetic Seller Studio'
  }, {subject: ownerSubject, ownerSubject});

  assert.equal((await call(env, '/api/app/orders/item?order_ref=DEMO-ORDER-0001')).response.status, 401);
  const loaded = await call(env, '/api/app/orders/item?order_ref=DEMO-ORDER-0001', {token: buyer.token});
  assert.equal(loaded.response.status, 200);
  assert.equal(loaded.response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(loaded.payload.financial_state, 'PENDING');
  assert.equal(loaded.payload.pending_not_paid, true);
  assert.equal(loaded.payload.paid, false);
  assert.equal(loaded.payload.live_refund_executed, false);
  assert.equal(loaded.payload.live_email_sent, false);
  assert.equal(JSON.stringify(loaded.payload).includes('private@example.com'), false);

  const hidden = await call(env, '/api/app/orders/item?order_ref=DEMO-ORDER-0001', {token: other.token});
  assert.equal(hidden.response.status, 404);

  const refund = await call(env, '/api/app/orders/return-reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'cord-http-refund-0001',
      order_ref: 'DEMO-ORDER-0001',
      expected_version: 1,
      resolution: 'REFUND',
      details: 'Please refund this immediately.'
    }
  });
  assert.equal(refund.response.status, 400);

  const extraQuery = await call(env, '/api/app/orders/return-reviews?foo=1', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'cord-http-query-0001',
      order_ref: 'DEMO-ORDER-0001',
      expected_version: 1,
      resolution: 'RETURN_REVIEW',
      details: 'Please review the current seller terms.'
    }
  });
  assert.equal(extraQuery.response.status, 404);

  const requested = await call(env, '/api/app/orders/return-reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'cord-http-review-0001',
      order_ref: 'DEMO-ORDER-0001',
      expected_version: 1,
      resolution: 'RETURN_REVIEW',
      details: 'Please review the current seller terms.'
    }
  });
  assert.equal(requested.response.status, 201);
  assert.equal(requested.payload.live_refund_executed, false);
  assert.match(requested.payload.operation_reference, /^RETURN-OP-/);

  const replay = await call(env, '/api/app/orders/return-reviews', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'cord-http-review-0001',
      order_ref: 'DEMO-ORDER-0001',
      expected_version: 1,
      resolution: 'RETURN_REVIEW',
      details: 'Please review the current seller terms.'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  const operation = await call(
    env,
    `/api/app/orders/operation?operation_reference=${encodeURIComponent(requested.payload.operation_reference)}`,
    {token: buyer.token}
  );
  assert.equal(operation.response.status, 200);
  assert.equal(operation.payload.status, 'processing');
  assert.equal(operation.payload.live_refund_executed, false);

  const otherOperation = await call(
    env,
    `/api/app/orders/operation?operation_reference=${encodeURIComponent(requested.payload.operation_reference)}`,
    {token: other.token}
  );
  assert.equal(otherOperation.response.status, 404);
});
