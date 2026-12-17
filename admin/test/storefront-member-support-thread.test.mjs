import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {seedCatholicCustomerOrder} from '../src/storefront-customer-order-service.js';
import {
  addCatholicMemberSupportMessage,
  addSupportCaseMessage,
  getCatholicMemberSupportCase,
  listCatholicSupportCases,
  openCatholicMemberSupportCase,
  resolveCatholicSupportCase
} from '../src/storefront-order-support-service.js';

const migrationNames = readdirSync(new URL('../migrations/', import.meta.url))
  .filter((name) => /^\d{4}_.+\.sql$/.test(name)).sort();
const migrationSql = Object.fromEntries(migrationNames.map((name) => [
  name, readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8')
]));

const ORIGIN = 'https://nyahsark.com';
const BOOTSTRAP = 'local-member-bootstrap-secret-32chars';
const SESSION_PEPPER = 'local-member-session-pepper-32chars!!';
const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
const buyer = {subject: 'buyer-subject-0001'};
const other = {subject: 'buyer-subject-0002'};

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

async function readyDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  return {sqlite, DB};
}

function orderInput(overrides = {}) {
  return {
    requestId: 'csup-seed-0001',
    orderRef: 'DEMO-ORDER-0001',
    customerSubject: buyer.subject,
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
    sellerDisplayName: 'Synthetic Seller Studio',
    ...overrides
  };
}

async function fixture() {
  const {sqlite, DB} = await readyDatabase();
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
    body: {request_id: 'csup-http-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'csup-http-login-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'csup-http-pw-00000001',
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

test('T-WEB-05 member support thread stays Catholic, hides other buyers, and never emails', async () => {
  const {DB} = await readyDatabase();
  await seedCatholicCustomerOrder(DB, orderInput(), owner);

  const empty = await getCatholicMemberSupportCase(DB, 'DEMO-ORDER-0001', buyer);
  assert.equal(empty.status, 'NONE');
  assert.equal(empty.live_email_sent, false);
  await assert.rejects(
    () => getCatholicMemberSupportCase(DB, 'DEMO-ORDER-0001', other),
    (error) => error.status === 404
  );
  await assert.rejects(() => openCatholicMemberSupportCase(DB, {
    requestId: 'csup-open-live-0001',
    orderRef: 'DEMO-ORDER-0001',
    subjectSummary: 'Where is my order',
    bodySummary: 'The shipment has not moved.',
    liveEmailSent: true
  }, buyer), (error) => error.status === 400);
  await assert.rejects(() => openCatholicMemberSupportCase(DB, {
    requestId: 'csup-open-hebrew-0001',
    orderRef: 'DEMO-ORDER-0001',
    subjectSummary: 'Where is my order',
    bodySummary: 'The shipment has not moved.',
    storefrontKey: 'HEBREW_JEWISH'
  }, buyer), (error) => error.status === 403);

  const opened = await openCatholicMemberSupportCase(DB, {
    requestId: 'csup-open-0001',
    orderRef: 'DEMO-ORDER-0001',
    subjectSummary: 'Where is my order',
    bodySummary: 'The shipment has not moved.'
  }, buyer);
  assert.equal(opened.status, 'OPEN');
  assert.equal(opened.live_email_sent, false);
  assert.equal(opened.live_refund_executed, false);
  const replay = await openCatholicMemberSupportCase(DB, {
    requestId: 'csup-open-0001',
    orderRef: 'DEMO-ORDER-0001',
    subjectSummary: 'Where is my order',
    bodySummary: 'The shipment has not moved.'
  }, buyer);
  assert.equal(replay.idempotent, true);
  await assert.rejects(() => openCatholicMemberSupportCase(DB, {
    requestId: 'csup-open-dup-0001',
    orderRef: 'DEMO-ORDER-0001',
    subjectSummary: 'Second case',
    bodySummary: 'Please open another case.'
  }, buyer), (error) => error.status === 409);

  const message = await addCatholicMemberSupportMessage(DB, {
    requestId: 'csup-msg-0001',
    orderRef: 'DEMO-ORDER-0001',
    bodySummary: 'Still waiting on a verified update.'
  }, buyer);
  assert.equal(message.author_role, 'CUSTOMER');
  assert.equal(message.live_email_sent, false);
  await assert.rejects(() => addCatholicMemberSupportMessage(DB, {
    requestId: 'csup-msg-other-0001',
    orderRef: 'DEMO-ORDER-0001',
    bodySummary: 'Please reply to my case.'
  }, other), (error) => error.status === 404);

  await addSupportCaseMessage(DB, {
    requestId: 'csup-staff-0001',
    caseId: opened.case_id,
    authorRole: 'STAFF',
    bodySummary: 'Staff reply recorded in-app.'
  }, owner);

  const thread = await getCatholicMemberSupportCase(DB, 'DEMO-ORDER-0001', buyer);
  assert.equal(thread.status, 'OPEN');
  assert.equal(thread.messages.length, 3);
  assert.equal(thread.messages[2].author_role, 'STAFF');

  const queue = await listCatholicSupportCases(DB, owner);
  assert.equal(queue.live_email_sent, false);
  assert.equal(queue.items[0].order_ref, 'DEMO-ORDER-0001');
  assert.equal(queue.items[0].pending_not_paid, true);

  await assert.rejects(() => resolveCatholicSupportCase(DB, {
    requestId: 'csup-resolve-live-0001',
    caseId: opened.case_id,
    executeRefund: true
  }, owner), (error) => error.status === 400);
  const resolved = await resolveCatholicSupportCase(DB, {
    requestId: 'csup-resolve-0001',
    caseId: opened.case_id,
    resolutionNote: 'Resolved in-app. No refund or email was executed.'
  }, owner);
  assert.equal(resolved.status, 'RESOLVED');
  assert.equal(resolved.live_email_sent, false);
  const resolveReplay = await resolveCatholicSupportCase(DB, {
    requestId: 'csup-resolve-0001',
    caseId: opened.case_id,
    resolutionNote: 'Resolved in-app. No refund or email was executed.'
  }, owner);
  assert.equal(resolveReplay.idempotent, true);
  await assert.rejects(() => addCatholicMemberSupportMessage(DB, {
    requestId: 'csup-msg-closed-0001',
    orderRef: 'DEMO-ORDER-0001',
    bodySummary: 'Please reopen this case.'
  }, buyer), (error) => error.status === 409);
});

test('T-WEB-05 member support routes stay Catholic, hide other buyers, and refuse live email', async () => {
  const {env, sqlite} = await fixture();
  const ownerToken = await readyOwner(env);
  const member = await readyMember(env, ownerToken, {handle: 'csup-buyer', role: 'BUYER', prefix: 'csup-buyer'});
  const stranger = await readyMember(env, ownerToken, {handle: 'csup-other', role: 'BUYER', prefix: 'csup-other'});
  const ownerSubject = subjectFor(sqlite, 'sandbox-owner');
  const buyerSubject = subjectFor(sqlite, 'csup-buyer');

  await seedCatholicCustomerOrder(env.DB, {
    requestId: 'csup-http-seed-0001',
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

  assert.equal((await call(env, '/api/app/orders/support-case?order_ref=DEMO-ORDER-0001')).response.status, 401);
  const empty = await call(env, '/api/app/orders/support-case?order_ref=DEMO-ORDER-0001', {token: member.token});
  assert.equal(empty.response.status, 200);
  assert.equal(empty.payload.status, 'NONE');
  assert.equal(empty.response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal((await call(env, '/api/app/orders/support-case?order_ref=DEMO-ORDER-0001', {token: stranger.token})).response.status, 404);

  const live = await call(env, '/api/app/orders/support-cases', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-live-0001',
      order_ref: 'DEMO-ORDER-0001',
      subject_summary: 'Where is my order',
      body_summary: 'The shipment has not moved.',
      live_email_sent: true
    }
  });
  assert.equal(live.response.status, 400);

  const extraQuery = await call(env, '/api/app/orders/support-cases?foo=1', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-query-0001',
      order_ref: 'DEMO-ORDER-0001',
      subject_summary: 'Where is my order',
      body_summary: 'The shipment has not moved.'
    }
  });
  assert.equal(extraQuery.response.status, 404);

  const opened = await call(env, '/api/app/orders/support-cases', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-open-0001',
      order_ref: 'DEMO-ORDER-0001',
      subject_summary: 'Where is my order',
      body_summary: 'The shipment has not moved.'
    }
  });
  assert.equal(opened.response.status, 201);
  assert.equal(opened.payload.live_email_sent, false);

  const replay = await call(env, '/api/app/orders/support-cases', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-open-0001',
      order_ref: 'DEMO-ORDER-0001',
      subject_summary: 'Where is my order',
      body_summary: 'The shipment has not moved.'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  const hiddenOpen = await call(env, '/api/app/orders/support-cases', {
    method: 'POST',
    token: stranger.token,
    body: {
      request_id: 'csup-http-other-0001',
      order_ref: 'DEMO-ORDER-0001',
      subject_summary: 'Please help',
      body_summary: 'I should not see this order.'
    }
  });
  assert.equal(hiddenOpen.response.status, 404);

  const followUp = await call(env, '/api/app/orders/support-cases/messages', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-msg-0001',
      order_ref: 'DEMO-ORDER-0001',
      body_summary: 'Still waiting on a verified update.'
    }
  });
  assert.equal(followUp.response.status, 201);
  assert.equal(followUp.payload.author_role, 'CUSTOMER');
  const messageReplay = await call(env, '/api/app/orders/support-cases/messages', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-msg-0001',
      order_ref: 'DEMO-ORDER-0001',
      body_summary: 'Still waiting on a verified update.'
    }
  });
  assert.equal(messageReplay.response.status, 200);
  assert.equal(messageReplay.payload.idempotent, true);
  const changedMessage = await call(env, '/api/app/orders/support-cases/messages', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-msg-0001',
      order_ref: 'DEMO-ORDER-0001',
      body_summary: 'A different follow-up.'
    }
  });
  assert.equal(changedMessage.response.status, 409);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-msg-mail-01',
      order_ref: 'DEMO-ORDER-0001',
      body_summary: 'Still waiting on a verified update.',
      live_email_sent: true
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages', {
    method: 'POST',
    token: member.token,
    body: {
      request_id: 'csup-http-msg-hebr-01',
      order_ref: 'DEMO-ORDER-0001',
      body_summary: 'Still waiting on a verified update.',
      storefront_key: 'HEBREW_JEWISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages', {
    method: 'POST',
    token: stranger.token,
    body: {
      request_id: 'csup-http-msg-other-01',
      order_ref: 'DEMO-ORDER-0001',
      body_summary: 'Please reply to my case.'
    }
  })).response.status, 404);
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_order_support_commands WHERE request_id='csup-http-msg-0001'`
  ).first()).n, 1);
  for (const refusedMessage of ['csup-http-msg-mail-01', 'csup-http-msg-hebr-01', 'csup-http-msg-other-01']) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM commerce_order_support_commands WHERE request_id=?'
    ).bind(refusedMessage).first()).n, 0);
  }
  const messageCommandPath = '/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001';
  assert.equal((await call(env, messageCommandPath, {token: member.token})).response.status, 403);
  assert.equal((await call(env, messageCommandPath, {token: stranger.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=csup-http-open-0001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/shipment-messages?request_id=csup-http-msg-0001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=short', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001&faith_inferred=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001&emergency_dispatch=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001&photo=1', {token: ownerToken})).response.status, 400);
  const messageCommand = await call(env, messageCommandPath, {token: ownerToken});
  assert.equal(messageCommand.response.status, 200);
  assert.equal(messageCommand.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(messageCommand.payload.found, true);
  assert.equal(messageCommand.payload.action, 'ADD_MEMBER_SUPPORT_MESSAGE');
  assert.equal(messageCommand.payload.author_role, 'CUSTOMER');
  assert.equal(messageCommand.payload.faith_scope, 'CATHOLIC');
  assert.equal(messageCommand.payload.message_hidden, true);
  assert.equal(messageCommand.payload.live_email_sent, false);
  assert.equal(messageCommand.payload.live_refund_executed, false);
  assert.equal(messageCommand.payload.payment_executed, false);
  assert.equal(messageCommand.payload.mark_paid, false);
  assert.equal(messageCommand.payload.body_summary, undefined);
  assert.equal(messageCommand.payload.message_id, undefined);
  assert.equal(messageCommand.payload.case_id, undefined);
  assert.equal(messageCommand.payload.order_ref, undefined);
  const messageText = JSON.stringify(messageCommand.payload);
  const storedMessage = JSON.parse((await env.DB.prepare(
    `SELECT result_json FROM commerce_order_support_commands WHERE request_id='csup-http-msg-0001'`
  ).first()).result_json);
  assert.equal(messageText.includes(storedMessage.body_summary), false);
  assert.equal(messageText.includes(storedMessage.message_id), false);
  assert.equal(messageText.includes(storedMessage.case_id), false);
  assert.equal(messageText.includes(storedMessage.order_ref), false);
  assert.equal(messageText.includes('Still waiting on a verified update.'), false);
  assert.equal(messageText.includes('DEMO-ORDER-0001'), false);
  assert.equal(messageText.includes('USD'), false);
  assert.equal(messageText.includes('HEBREW_JEWISH'), false);
  assert.equal(messageText.includes('Yiddish'), false);
  const messageCommandAgain = await call(env, messageCommandPath, {token: ownerToken});
  assert.equal(JSON.stringify(messageCommandAgain.payload), messageText);

  const loaded = await call(env, '/api/app/orders/support-case?order_ref=DEMO-ORDER-0001', {token: member.token});
  assert.equal(loaded.response.status, 200);
  assert.equal(loaded.payload.status, 'OPEN');
  assert.equal(loaded.payload.messages.length, 2);
  assert.equal(loaded.payload.live_email_sent, false);
});
