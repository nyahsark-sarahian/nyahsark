import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {createOffertoryFund} from '../src/offertory-donation-intent-service.js';
import {createOffertoryDonationIntent} from '../src/offertory-donation-intent-service.js';
import {
  createAnonymousOffertoryDonationIntent,
  getAnnualContributionStatement,
  getPublicDonationConfirmation,
  listPublicOffertoryFunds
} from '../src/offertory-anonymous-giving-service.js';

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

async function givingFixture() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const actor = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};
  const parish = await createOffertoryParish(DB, {
    requestId: 'offertory-parish-anon-0001',
    publicSlug: 'st-mark-anonymous',
    displayName: 'St. Mark Catholic Church',
    city: 'Brooklyn',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'GIVING_ELIGIBLE',
    sourceLabel: 'Diocesan anonymous-giving fixture',
    sourceAsOf: 1_900_000_000
  }, actor);
  const fund = await createOffertoryFund(DB, {
    requestId: 'offertory-fund-anon-0001',
    parishId: parish.parish_id,
    publicCode: 'general',
    displayName: 'General Offertory'
  }, actor);
  return {sqlite, DB, parish, fund};
}

function leakKeys(payload) {
  return JSON.stringify(payload);
}

test('OFF-T09 anonymous donor identifiers stay unique, uncharged, and identity-free', async () => {
  const {DB, fund} = await givingFixture();
  const first = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0001',
    fundId: fund.fund_id,
    amountCents: 2500
  });
  const second = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0002',
    fundId: fund.fund_id,
    amountCents: 4000
  });
  assert.equal(first.status, 'INTENT_RECORDED');
  assert.equal(first.charged, false);
  assert.equal(first.payment_attempted, false);
  assert.equal(first.commerce_checkout, false);
  assert.equal(first.visibility, 'ANONYMOUS');
  assert.match(first.donor_reference, /^NA-DON-[0-9a-f]{24}$/);
  assert.notEqual(first.donor_reference, second.donor_reference);
  assert.equal(Object.hasOwn(first, 'donor_subject'), false);
  assert.equal(/donor_subject|"email"|given_name|family_name|@/.test(leakKeys(first)), false);
  const replay = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0001',
    fundId: fund.fund_id,
    amountCents: 2500
  });
  assert.equal(replay.idempotent, true);
  assert.equal(replay.donor_reference, first.donor_reference);
  assert.equal(replay.charged, false);
  await assert.rejects(() => createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-intent-0001',
    fundId: fund.fund_id,
    amountCents: 9999
  }), (error) => error.status === 409);
});

test('OFF-T15 confirmation outbox stays in-app, unsent, and idempotent', async () => {
  const {DB, fund} = await givingFixture();
  const created = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-confirm-0001',
    fundId: fund.fund_id,
    amountCents: 1800
  });
  const confirmation = await getPublicDonationConfirmation(DB, created.donor_reference);
  assert.equal(confirmation.donor_reference, created.donor_reference);
  assert.equal(confirmation.channel, 'IN_APP');
  assert.equal(confirmation.email_sent, false);
  assert.equal(confirmation.live_email, false);
  assert.equal(confirmation.charged, false);
  assert.equal(confirmation.payment_attempted, false);
  assert.match(confirmation.notice, /No email was sent/);
  assert.equal(Object.hasOwn(confirmation, 'donor_subject'), false);
  assert.equal(/donor_subject|email@|given_name/.test(leakKeys(confirmation)), false);
  const replay = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-confirm-0001',
    fundId: fund.fund_id,
    amountCents: 1800
  });
  const replayed = await getPublicDonationConfirmation(DB, replay.donor_reference);
  assert.equal(replayed.confirmation_id, confirmation.confirmation_id);
  assert.equal(replayed.email_sent, false);
  await assert.rejects(() => getPublicDonationConfirmation(DB, 'NA-DON-ffffffffffffffffffffffff'), (error) => error.status === 404);
});

test('OFF-T16 annual statements are not payment receipts or tax substantiation', async () => {
  const {DB, fund} = await givingFixture();
  const created = await createAnonymousOffertoryDonationIntent(DB, {
    requestId: 'offertory-anon-statement-0001',
    fundId: fund.fund_id,
    amountCents: 5000
  });
  const year = new Date().getUTCFullYear();
  const statement = await getAnnualContributionStatement(DB, created.donor_reference, year);
  assert.equal(statement.is_payment_receipt, false);
  assert.equal(statement.is_tax_substantiation, false);
  assert.equal(statement.charged, false);
  assert.match(statement.disclaimer, /not a payment receipt/i);
  assert.match(statement.disclaimer, /not tax substantiation/i);
  assert.equal(statement.items.length, 1);
  assert.equal(statement.items[0].amount_cents, 5000);
  assert.equal(Object.hasOwn(statement, 'donor_subject'), false);
  assert.equal(/donor_subject/.test(leakKeys(statement)), false);
  const replay = await getAnnualContributionStatement(DB, created.donor_reference, year);
  assert.equal(replay.idempotent, true);
  assert.equal(replay.statement_id, statement.statement_id);
  await assert.rejects(
    () => getAnnualContributionStatement(DB, 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa', year),
    (error) => error.status === 404
  );
});

test('public Offertory funds stay Catholic and omit donor identity', async () => {
  const {DB, parish, fund} = await givingFixture();
  const listed = await listPublicOffertoryFunds(DB, parish.public_slug);
  assert.equal(listed.faith_scope, 'CATHOLIC');
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].fund_id, fund.fund_id);
  assert.equal(listed.items[0].public_code, 'general');
  assert.equal(/donor_subject|email/.test(leakKeys(listed)), false);
});

test('Offertory screens cover empty, loading, error, and success copy', () => {
  const root = new URL('../../public/offertory/', import.meta.url);
  const pages = {
    give: readFileSync(new URL('give/index.html', root), 'utf8'),
    confirmation: readFileSync(new URL('confirmation/index.html', root), 'utf8'),
    statements: readFileSync(new URL('statements/index.html', root), 'utf8'),
    announcements: readFileSync(new URL('announcements/index.html', root), 'utf8'),
    calendar: readFileSync(new URL('calendar/index.html', root), 'utf8'),
    schedules: readFileSync(new URL('schedules/index.html', root), 'utf8')
  };
  // Loading copy lives in the HTML shell; empty/error/success lines are set by the page scripts.
  const scripts = {
    give: readFileSync(new URL('give/give.js', root), 'utf8'),
    confirmation: readFileSync(new URL('confirmation/confirmation.js', root), 'utf8'),
    statements: readFileSync(new URL('statements/statements.js', root), 'utf8'),
    announcements: readFileSync(new URL('announcements/announcements.js', root), 'utf8'),
    calendar: readFileSync(new URL('calendar/calendar.js', root), 'utf8'),
    schedules: readFileSync(new URL('schedules/schedules.js', root), 'utf8')
  };
  assert.match(pages.give, /Loading parish funds/);
  assert.match(pages.give, /id="donation-intent-command-read-form"/);
  assert.match(scripts.give, /\/api\/app\/offertory\/donation-intents\/command\?request_id=/);
  assert.match(scripts.give, /Choose a giving-eligible Catholic parish/);
  assert.match(scripts.give, /could not be recorded/);
  assert.match(pages.confirmation, /Loading confirmation/);
  assert.match(scripts.confirmation, /could not be loaded/);
  assert.match(pages.confirmation, /No email is sent/);
  assert.match(pages.statements, /not a payment receipt/);
  assert.match(pages.statements, /not tax substantiation/);
  assert.match(scripts.statements, /could not be loaded/);
  assert.match(pages.announcements, /Loading announcements/);
  assert.match(scripts.announcements, /No published announcements/);
  assert.match(pages.calendar, /Loading calendar/);
  assert.match(scripts.calendar, /No published calendar events/);
  assert.match(pages.schedules, /Loading schedule/);
  assert.match(scripts.schedules, /No Mass or confession times/);
  for (const html of Object.values(pages)) {
    assert.match(html, /Catholic only/);
    assert.equal(html.includes('hebrew-jewish'), false);
  }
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

async function memberCall(env, path, {method = 'GET', body, token, bootstrap, headers = {}} = {}) {
  const requestHeaders = {Origin: MEMBER_ORIGIN, ...headers};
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

async function intentCommandCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_donation_commands WHERE request_id=? AND action='CREATE_INTENT'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded donation intent command is read after the public intent POST', async () => {
  const {register} = await import('node:module');
  register(new URL('./sql-text-loader.mjs', import.meta.url));
  const entrypoint = await import('../src/entrypoint.js');
  entrypoint.resetEntrypointReadinessForTest();
  const {DB, fund} = await givingFixture();
  const env = memberEnv(DB);
  const postIntent = async (body) => {
    const response = await entrypoint.default.fetch(new Request(MEMBER_ORIGIN + '/api/offertory/donation-intents', {
      method: 'POST',
      headers: {Origin: MEMBER_ORIGIN, Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }), env);
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
    return {response, payload};
  };
  const requestId = 'offertory-anon-http-0001';
  const hebrew = await postIntent({
    request_id: 'offertory-anon-hebrew-001',
    fund_id: fund.fund_id,
    amount_cents: 2500,
    storefront: 'HEBREW_JEWISH'
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await intentCommandCount(DB, 'offertory-anon-hebrew-001'), 0);
  const yiddish = await postIntent({
    request_id: 'offertory-anon-yiddish-01',
    fund_id: fund.fund_id,
    amount_cents: 2500,
    storefront_key: 'yiddish'
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await intentCommandCount(DB, 'offertory-anon-yiddish-01'), 0);
  const photo = await postIntent({
    request_id: 'offertory-anon-photo-0001',
    fund_id: fund.fund_id,
    amount_cents: 2500,
    photo: 'gift.jpg'
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await intentCommandCount(DB, 'offertory-anon-photo-0001'), 0);
  const created = await postIntent({
    request_id: requestId,
    fund_id: fund.fund_id,
    amount_cents: 2500
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.response.headers.get('X-Offertory-Scope'), 'CATHOLIC');
  assert.equal(created.payload.charged, false);
  assert.equal(created.payload.payment_attempted, false);
  assert.equal(created.payload.status, 'INTENT_RECORDED');
  assert.equal(await intentCommandCount(DB, requestId), 1);
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'offertory-intent-boot-0001', handle: 'intent-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offertory-intent-login-001', handle: 'intent-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offertory-intent-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offertory-intent-buyer-01', handle: 'intent-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offertory-intent-buyer-ln', handle: 'intent-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'offertory-intent-buyer-pw',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const denied = await memberCall(env, `/api/app/offertory/donation-intents/command?request_id=${requestId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/donation-intents/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'CREATE_INTENT');
  assert.equal(read.payload.status, 'INTENT_RECORDED');
  assert.equal(read.payload.visibility, 'ANONYMOUS');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.charged, false);
  assert.equal(read.payload.payment_attempted, false);
  assert.equal(read.payload.commerce_checkout, false);
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(created.payload.intent_id), false);
  assert.equal(shown.includes(created.payload.donor_reference), false);
  assert.equal(shown.includes(created.payload.parish_id), false);
  assert.equal(shown.includes(created.payload.fund_id), false);
  assert.equal(shown.includes('donor_subject'), false);
  assert.equal(shown.includes('content_hash'), false);
  assert.equal(shown.includes('amount_cents'), false);
  assert.equal(Object.hasOwn(read.payload, 'amount_cents'), false);
  await DB.prepare(`UPDATE offertory_donation_intents SET status='CANCELLED' WHERE id=?`).bind(created.payload.intent_id).run();
  const afterCancel = await memberCall(env, `/api/app/offertory/donation-intents/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(afterCancel.payload.status, 'INTENT_RECORDED');
  const replay = await postIntent({request_id: requestId, fund_id: fund.fund_id, amount_cents: 2500});
  assert.equal(replay.response.status, 200);
  assert.equal(await intentCommandCount(DB, requestId), 1);
  const changed = await postIntent({request_id: requestId, fund_id: fund.fund_id, amount_cents: 2600});
  assert.equal(changed.response.status, 409);
  assert.equal(await intentCommandCount(DB, requestId), 1);
  const named = await createOffertoryDonationIntent(DB, {
    requestId: 'offertory-named-intent-001',
    fundId: fund.fund_id,
    donorSubject: 'owner-subject-0001',
    amountCents: 1800,
    visibility: 'NAMED'
  }, {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(named.visibility, 'NAMED');
  const namedRead = await memberCall(env, '/api/app/offertory/donation-intents/command?request_id=offertory-named-intent-001', {
    token: login.payload.token
  });
  assert.equal(namedRead.response.status, 404);
  const flags = await memberCall(env, `/api/app/offertory/donation-intents/command?request_id=${requestId}&payment_executed=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/donation-intents/command?request_id=${requestId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
  const missing = await memberCall(env, '/api/app/offertory/donation-intents/command?request_id=offertory-missing-intent1', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
});
