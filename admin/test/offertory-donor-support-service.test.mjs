import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {
  addOffertoryDonorSupportMessage,
  getOffertoryDonorSupportCase,
  openOffertoryDonorSupportCase,
  resolveOffertoryDonorSupportCase
} from '../src/offertory-donor-support-service.js';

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

test('Offertory donor support opens receipt corrections without erasing financial records', async () => {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  const DB = d1(sqlite);
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const donor = {subject: 'donor-subject-0001', ownerSubject: 'donor-subject-0001'};
  const owner = {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'};

  await assert.rejects(() => openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-erase-0001',
    accountSubject: donor.subject,
    category: 'RECEIPT_CORRECTION',
    subjectSummary: 'Please erase my gift',
    detailsSummary: 'Delete the donation',
    donationReference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
    receiptVersion: 1,
    eraseFinancialRecord: true
  }, donor), (error) => error.status === 409);

  await assert.rejects(() => openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-hebrew-0001',
    accountSubject: donor.subject,
    category: 'GENERAL',
    subjectSummary: 'Help please',
    detailsSummary: 'Question',
    storefrontKey: 'HEBREW_JEWISH'
  }, donor), (error) => error.status === 403);

  const opened = await openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-open-0001',
    accountSubject: donor.subject,
    category: 'RECEIPT_CORRECTION',
    subjectSummary: 'Receipt name spelling',
    detailsSummary: 'Correct the legal name on receipt version 1',
    donationReference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
    receiptVersion: 1
  }, donor);
  assert.equal(opened.status, 'OPEN');
  assert.equal(opened.financial_record_erased, false);
  assert.equal(opened.live_email_sent, false);
  assert.equal(opened.receipt_version, 1);

  const replay = await openOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-open-0001',
    accountSubject: donor.subject,
    category: 'RECEIPT_CORRECTION',
    subjectSummary: 'Receipt name spelling',
    detailsSummary: 'Correct the legal name on receipt version 1',
    donationReference: 'NA-DON-aaaaaaaaaaaaaaaaaaaaaaaa',
    receiptVersion: 1
  }, donor);
  assert.equal(replay.idempotent, true);

  const message = await addOffertoryDonorSupportMessage(DB, {
    requestId: 'offsup-msg-0001',
    caseId: opened.case_id,
    accountSubject: donor.subject,
    bodySummary: 'The middle initial should be A.'
  }, donor);
  assert.equal(message.author_role, 'DONOR');

  const resolved = await resolveOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-resolve-0001',
    caseId: opened.case_id,
    resolutionSummary: 'Issued corrected receipt version 2',
    correctedReceiptVersion: 2
  }, owner);
  assert.equal(resolved.status, 'RESOLVED');
  assert.equal(resolved.receipt_version, 2);
  assert.equal(resolved.financial_record_erased, false);

  const loaded = await getOffertoryDonorSupportCase(DB, {
    caseId: opened.case_id,
    accountSubject: donor.subject
  }, donor);
  assert.equal(loaded.status, 'RESOLVED');
  assert.equal(loaded.messages.length, 1);
  assert.equal(loaded.receipt_version, 2);

  await assert.rejects(() => getOffertoryDonorSupportCase(DB, {
    caseId: opened.case_id,
    accountSubject: donor.subject
  }, {subject: 'other-subject-0001', ownerSubject: 'owner-subject-0001'}), (error) => error.status === 403);
});

const MEMBER_ORIGIN = 'https://nyahsark.com';
const MEMBER_BOOTSTRAP = 'local-member-bootstrap-secret-32chars';
const MEMBER_PEPPER = 'local-member-session-pepper-32chars!!';

function supportDb() {
  const sqlite = new DatabaseSync(':memory:');
  for (const name of migrationNames) sqlite.exec(migrationSql[name]);
  sqlite.exec('PRAGMA foreign_keys=ON');
  resetSchemaReadinessForTest();
  return d1(sqlite);
}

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

async function openCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_donor_support_commands WHERE request_id=? AND action='OPEN_CASE'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded support case command is read after the public support POST', async () => {
  const {register} = await import('node:module');
  register(new URL('./sql-text-loader.mjs', import.meta.url));
  const entrypoint = await import('../src/entrypoint.js');
  entrypoint.resetEntrypointReadinessForTest();
  const DB = supportDb();
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const env = memberEnv(DB);
  const account = 'donor-subject-0001';
  const postCase = async (body) => {
    const response = await entrypoint.default.fetch(new Request(MEMBER_ORIGIN + '/api/offertory/support/cases', {
      method: 'POST',
      headers: {Origin: MEMBER_ORIGIN, Accept: 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }), env);
    let payload = null;
    try { payload = await response.json(); } catch { payload = null; }
    return {response, payload};
  };
  const requestId = 'offsup-http-open-0001';
  const hebrew = await postCase({
    request_id: 'offsup-http-hebrew-01',
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'A private subject',
    details_summary: 'A private detail',
    storefront_key: 'HEBREW_JEWISH'
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await openCount(DB, 'offsup-http-hebrew-01'), 0);
  const yiddish = await postCase({
    request_id: 'offsup-http-yiddish1',
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'A private subject',
    details_summary: 'A private detail',
    storefront_key: 'yiddish'
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await openCount(DB, 'offsup-http-yiddish1'), 0);
  const photo = await postCase({
    request_id: 'offsup-http-photo-001',
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'A private subject',
    details_summary: 'A private detail',
    photo: 'note.jpg'
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await openCount(DB, 'offsup-http-photo-001'), 0);
  const erased = await postCase({
    request_id: 'offsup-http-erase-001',
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'Please erase this',
    details_summary: 'Erase the financial record',
    erase_financial_record: true
  });
  assert.equal(erased.response.status, 409);
  assert.equal(await openCount(DB, 'offsup-http-erase-001'), 0);
  const created = await postCase({
    request_id: requestId,
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'A private subject',
    details_summary: 'A private detail'
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.response.headers.get('X-Offertory-Scope'), 'CATHOLIC');
  assert.equal(created.payload.status, 'OPEN');
  assert.equal(created.payload.live_email_sent, false);
  assert.equal(created.payload.financial_record_erased, false);
  assert.equal(await openCount(DB, requestId), 1);
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'offsup-http-boot-0001', handle: 'support-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offsup-http-login-001', handle: 'support-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offsup-http-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offsup-http-buyer-001', handle: 'support-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offsup-http-buyer-ln1', handle: 'support-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'offsup-http-buyer-pw1',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const denied = await memberCall(env, `/api/app/offertory/support/cases/command?request_id=${requestId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/support/cases/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'OPEN_CASE');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.category, 'GENERAL');
  assert.equal(read.payload.financial_record_erased, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(created.payload.case_id), false);
  assert.equal(shown.includes(account), false);
  assert.equal(shown.includes('A private subject'), false);
  assert.equal(shown.includes('A private detail'), false);
  assert.equal(Object.hasOwn(read.payload, 'subject_summary'), false);
  assert.equal(Object.hasOwn(read.payload, 'details_summary'), false);
  const message = await addOffertoryDonorSupportMessage(DB, {
    requestId: 'offsup-http-msg-00001',
    caseId: created.payload.case_id,
    accountSubject: account,
    bodySummary: 'A follow-up that stays private.'
  }, {subject: account, ownerSubject: account});
  assert.equal(message.author_role, 'DONOR');
  const messageRead = await memberCall(env, '/api/app/offertory/support/cases/command?request_id=offsup-http-msg-00001', {
    token: login.payload.token
  });
  assert.equal(messageRead.response.status, 404);
  const resolved = await resolveOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-http-resolve01',
    caseId: created.payload.case_id,
    resolutionSummary: 'Handled in app'
  }, {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(resolved.status, 'RESOLVED');
  const afterResolve = await memberCall(env, `/api/app/offertory/support/cases/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(afterResolve.payload.status, 'OPEN');
  const resolveRead = await memberCall(env, '/api/app/offertory/support/cases/command?request_id=offsup-http-resolve01', {
    token: login.payload.token
  });
  assert.equal(resolveRead.response.status, 404);
  const replay = await postCase({
    request_id: requestId,
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'A private subject',
    details_summary: 'A private detail'
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await openCount(DB, requestId), 1);
  const changed = await postCase({
    request_id: requestId,
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'A private subject',
    details_summary: 'A different private detail'
  });
  assert.equal(changed.response.status, 409);
  assert.equal(await openCount(DB, requestId), 1);
  const flags = await memberCall(env, `/api/app/offertory/support/cases/command?request_id=${requestId}&live_email_sent=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/support/cases/command?request_id=${requestId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
});

async function messageCount(DB, requestId) {
  const row = await DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_donor_support_commands WHERE request_id=? AND action='ADD_MESSAGE'`
  ).bind(requestId).first();
  return Number(row.n);
}

test('recorded support message command is read after the public message POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch { /* already registered in this process */ }
  const entrypoint = await import('../src/entrypoint.js');
  entrypoint.resetEntrypointReadinessForTest();
  const DB = supportDb();
  await ensureSchema(DB, ...migrationNames.slice(2).map((name) => migrationSql[name]));
  const env = memberEnv(DB);
  const account = 'donor-subject-0001';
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
  const opened = await postJson('/api/offertory/support/cases', {
    request_id: 'offsup-http-msg-case01',
    account_subject: account,
    category: 'GENERAL',
    subject_summary: 'A private subject',
    details_summary: 'A private detail'
  });
  assert.equal(opened.response.status, 201);
  const requestId = 'offsup-http-msg-0001';
  const hebrew = await postJson('/api/offertory/support/cases/messages', {
    request_id: 'offsup-msg-hebrew-01',
    case_id: opened.payload.case_id,
    account_subject: account,
    body_summary: 'A private follow-up',
    storefront_key: 'HEBREW_JEWISH'
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await messageCount(DB, 'offsup-msg-hebrew-01'), 0);
  const yiddish = await postJson('/api/offertory/support/cases/messages', {
    request_id: 'offsup-msg-yiddish-1',
    case_id: opened.payload.case_id,
    account_subject: account,
    body_summary: 'A private follow-up',
    storefront_key: 'yiddish'
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await messageCount(DB, 'offsup-msg-yiddish-1'), 0);
  const photo = await postJson('/api/offertory/support/cases/messages', {
    request_id: 'offsup-msg-photo-001',
    case_id: opened.payload.case_id,
    account_subject: account,
    body_summary: 'A private follow-up',
    photo: 'note.jpg'
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await messageCount(DB, 'offsup-msg-photo-001'), 0);
  const created = await postJson('/api/offertory/support/cases/messages', {
    request_id: requestId,
    case_id: opened.payload.case_id,
    account_subject: account,
    body_summary: 'A private follow-up'
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.response.headers.get('X-Offertory-Scope'), 'CATHOLIC');
  assert.equal(created.payload.author_role, 'DONOR');
  assert.equal(created.payload.live_email_sent, false);
  assert.equal(await messageCount(DB, requestId), 1);
  const staff = await addOffertoryDonorSupportMessage(DB, {
    requestId: 'offsup-msg-staff-0001',
    caseId: opened.payload.case_id,
    accountSubject: account,
    bodySummary: 'A staff note that stays private.'
  }, {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(staff.author_role, 'STAFF');
  const boot = await memberCall(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: MEMBER_BOOTSTRAP,
    body: {request_id: 'offsup-msg-boot-00001', handle: 'message-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offsup-msg-login-0001', handle: 'message-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'offsup-msg-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const buyer = await memberCall(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'offsup-msg-buyer-0001', handle: 'message-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await memberCall(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'offsup-msg-buyer-ln01', handle: 'message-buyer', password: 'TemporaryPass-12'}
  });
  await memberCall(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'offsup-msg-buyer-pw01',
      current_password: 'TemporaryPass-12',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  const denied = await memberCall(env, `/api/app/offertory/support/cases/messages/command?request_id=${requestId}`, {
    token: buyerLogin.payload.token
  });
  assert.equal(denied.response.status, 403);
  const read = await memberCall(env, `/api/app/offertory/support/cases/messages/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'ADD_MESSAGE');
  assert.equal(read.payload.author_role, 'DONOR');
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.financial_record_erased, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const shown = JSON.stringify(read.payload);
  assert.equal(shown.includes(created.payload.message_id), false);
  assert.equal(shown.includes(opened.payload.case_id), false);
  assert.equal(shown.includes('A private follow-up'), false);
  assert.equal(Object.hasOwn(read.payload, 'body_summary'), false);
  const staffRead = await memberCall(env, '/api/app/offertory/support/cases/messages/command?request_id=offsup-msg-staff-0001', {
    token: login.payload.token
  });
  assert.equal(staffRead.response.status, 404);
  const openRead = await memberCall(env, '/api/app/offertory/support/cases/messages/command?request_id=offsup-http-msg-case01', {
    token: login.payload.token
  });
  assert.equal(openRead.response.status, 404);
  const caseRead = await memberCall(env, '/api/app/offertory/support/cases/command?request_id=offsup-http-msg-case01', {
    token: login.payload.token
  });
  assert.equal(caseRead.payload.action, 'OPEN_CASE');
  assert.equal(caseRead.payload.status, 'OPEN');
  const replay = await postJson('/api/offertory/support/cases/messages', {
    request_id: requestId,
    case_id: opened.payload.case_id,
    account_subject: account,
    body_summary: 'A private follow-up'
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await messageCount(DB, requestId), 1);
  const changed = await postJson('/api/offertory/support/cases/messages', {
    request_id: requestId,
    case_id: opened.payload.case_id,
    account_subject: account,
    body_summary: 'A different follow-up'
  });
  assert.equal(changed.response.status, 409);
  assert.equal(await messageCount(DB, requestId), 1);
  const resolved = await resolveOffertoryDonorSupportCase(DB, {
    requestId: 'offsup-msg-resolve-01',
    caseId: opened.payload.case_id,
    resolutionSummary: 'Handled in app'
  }, {subject: 'owner-subject-0001', ownerSubject: 'owner-subject-0001'});
  assert.equal(resolved.status, 'RESOLVED');
  const afterResolve = await memberCall(env, `/api/app/offertory/support/cases/messages/command?request_id=${requestId}`, {
    token: login.payload.token
  });
  assert.equal(afterResolve.payload.author_role, 'DONOR');
  const later = await postJson('/api/offertory/support/cases/messages', {
    request_id: 'offsup-msg-later-0001',
    case_id: opened.payload.case_id,
    account_subject: account,
    body_summary: 'Too late to add'
  });
  assert.equal(later.response.status, 409);
  assert.equal(await messageCount(DB, 'offsup-msg-later-0001'), 0);
  const flags = await memberCall(env, `/api/app/offertory/support/cases/messages/command?request_id=${requestId}&live_email_sent=true`, {
    token: login.payload.token
  });
  assert.equal(flags.response.status, 400);
  const unknown = await memberCall(env, `/api/app/offertory/support/cases/messages/command?request_id=${requestId}&church=1`, {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
});
