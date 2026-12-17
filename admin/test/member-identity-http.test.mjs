import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {createParishServiceCategory} from '../src/parish-assistance-category-service.js';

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

async function call(env, path, {method = 'GET', body, token, bootstrap, headers = {}} = {}) {
  const requestHeaders = {Origin: ORIGIN, ...headers};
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

test('unauthenticated app APIs fail closed and ignore a client-supplied role', async () => {
  const {env} = await fixture();
  const missing = await call(env, '/api/app/home');
  assert.equal(missing.response.status, 401);
  const forged = await call(env, '/api/app/home?role=OWNER_SUPERADMIN', {
    headers: {'X-Nyahsark-Role': 'OWNER_SUPERADMIN'}
  });
  assert.equal(forged.response.status, 401);
  assert.equal(await handleMemberAppRequest(
    new Request(ORIGIN + '/api/catalog'),
    env,
    new URL(ORIGIN + '/api/catalog')
  ), null);
});

test('bootstrap, password change, and authorized home use real member APIs', async () => {
  const {env} = await fixture();
  const denied = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    body: {request_id: 'member-http-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(denied.response.status, 401);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'member-http-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  assert.equal(boot.payload.must_change_password, true);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-http-login-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const cookie = login.response.headers.get('set-cookie') || '';
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /nyahsark_member_session=/);
  const blocked = await call(env, '/api/app/home', {token: login.payload.token});
  assert.equal(blocked.response.status, 403);
  assert.equal(blocked.payload.details.code, 'PASSWORD_CHANGE_REQUIRED');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-http-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const home = await call(env, '/api/app/home', {token: login.payload.token});
  assert.equal(home.response.status, 200);
  assert.equal(home.payload.state, 'ready');
  const session = await call(env, '/api/app/session', {token: login.payload.token});
  assert.equal(session.response.status, 200);
  assert.equal(session.payload.handle, 'sandbox-owner');
  assert.equal(typeof session.payload.account_subject, 'string');
  assert.match(session.payload.account_subject, /^[A-Za-z0-9]/);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-http-buyer-0001',
      handle: 'sandbox-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'member-http-buyer-login-1',
      handle: 'sandbox-buyer',
      password: 'TemporaryPass-12',
      role: 'OWNER_SUPERADMIN'
    }
  });
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'member-http-buyer-pw-001',
      current_password: 'TemporaryPass-12',
      next_password: 'BuyerPassphrase-12'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerHome = await call(env, '/api/app/home', {
    token: buyerLogin.payload.token,
    headers: {'X-Nyahsark-Role': 'OWNER_SUPERADMIN'}
  });
  assert.equal(buyerHome.response.status, 200);
  assert.equal(buyerHome.payload.state, 'empty');
  assert.deepEqual(buyerHome.payload.roles, ['BUYER']);
  const replayed = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-http-buyer-0001',
      handle: 'sandbox-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(replayed.response.status, 200);
  assert.equal(replayed.payload.idempotent, true);
  const conflict = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-http-buyer-0001',
      handle: 'sandbox-other',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(conflict.response.status, 409);
  for (const [requestId, extra] of [
    ['member-http-hebr-00001', {storefront: 'HEBREW_JEWISH'}],
    ['member-http-yidd-00001', {storefront_key: 'YIDDISH'}],
    ['member-http-photo-0001', {photo: 'member-photo'}]
  ]) {
    const refused = await call(env, '/api/app/members', {
      method: 'POST',
      token: login.payload.token,
      body: {
        request_id: requestId,
        handle: 'sandbox-refused',
        password: 'TemporaryPass-12',
        role: 'BUYER',
        ...extra
      }
    });
    assert.equal(refused.response.status, 400);
    assert.equal((await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=?`
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=? AND action='CREATE_MEMBER'`
  ).bind('member-http-buyer-0001').first()).n, 1);
  const buyerRead = await call(env, '/api/app/members/command?request_id=member-http-buyer-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/members/command?request_id=member-http-boot-0001', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const unknown = await call(env, '/api/app/members/command?request_id=member-http-buyer-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(unknown.response.status, 404);
  const queriedPost = await call(env, '/api/app/members?request_id=member-http-buyer-0001', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-http-buyer-0001',
      handle: 'sandbox-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(queriedPost.response.status, 404);
  const paid = await call(env, '/api/app/members/command?request_id=member-http-buyer-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const mailed = await call(env, '/api/app/members/command?request_id=member-http-buyer-0001&live_email_sent=true', {
    token: login.payload.token
  });
  assert.equal(mailed.response.status, 400);
  const photoQuery = await call(env, '/api/app/members/command?request_id=member-http-buyer-0001&photo=1', {
    token: login.payload.token
  });
  assert.equal(photoQuery.response.status, 400);
  const read = await call(env, '/api/app/members/command?request_id=member-http-buyer-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'CREATE_MEMBER');
  assert.equal(read.payload.role, 'BUYER');
  assert.equal(read.payload.provider, 'LOCAL_ARGON2ID');
  assert.equal(read.payload.verifier, 'ARGON2ID');
  assert.equal(read.payload.must_change_password, true);
  assert.equal(read.payload.managed_identity_linked, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  const readText = JSON.stringify(read.payload);
  assert.equal(readText.includes('sandbox-buyer'), false);
  assert.equal(readText.includes('account_subject'), false);
  assert.equal(readText.includes('account_id'), false);
  assert.equal(readText.includes('TemporaryPass'), false);
  assert.equal(readText.includes('phc'), false);
  assert.equal(readText.includes('HEBREW_JEWISH'), false);
  const signInAgain = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-http-login-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-9'}
  });
  assert.equal(signInAgain.response.status, 401);
  const signInConflict = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-http-login-0001', handle: 'sandbox-other', password: 'CorrectHorseBattery-9'}
  });
  assert.equal(signInConflict.response.status, 409);
  for (const [requestId, extra] of [
    ['member-http-signin-hebr01', {storefront: 'HEBREW_JEWISH'}],
    ['member-http-signin-yidd01', {storefront_key: 'YIDDISH'}],
    ['member-http-signin-photo1', {photo: 'sign-in-photo'}]
  ]) {
    const refused = await call(env, '/api/app/session', {
      method: 'POST',
      body: {
        request_id: requestId,
        handle: 'sandbox-owner',
        password: 'CorrectHorseBattery-9',
        ...extra
      }
    });
    assert.equal(refused.response.status, 400);
    assert.equal((await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=?`
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=? AND action='SIGN_IN'`
  ).bind('member-http-login-0001').first()).n, 1);
  const buyerSignIn = await call(env, '/api/app/session/command?request_id=member-http-login-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerSignIn.response.status, 403);
  const createOnSignIn = await call(env, '/api/app/session/command?request_id=member-http-buyer-0001', {
    token: login.payload.token
  });
  assert.equal(createOnSignIn.response.status, 404);
  const signInFoo = await call(env, '/api/app/session/command?request_id=member-http-login-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(signInFoo.response.status, 404);
  const signInPaid = await call(env, '/api/app/session/command?request_id=member-http-login-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(signInPaid.response.status, 400);
  const signInRead = await call(env, '/api/app/session/command?request_id=member-http-login-0001', {
    token: login.payload.token
  });
  assert.equal(signInRead.response.status, 200);
  assert.equal(signInRead.payload.action, 'SIGN_IN');
  assert.equal(signInRead.payload.role, 'OWNER_SUPERADMIN');
  assert.equal(signInRead.payload.provider, 'LOCAL_ARGON2ID');
  assert.equal(signInRead.payload.must_change_password, true);
  assert.equal(signInRead.payload.mark_paid, false);
  const liveSession = await call(env, '/api/app/session', {token: login.payload.token});
  assert.equal(liveSession.payload.must_change_password, false);
  const signInText = JSON.stringify(signInRead.payload);
  assert.equal(signInText.includes('sandbox-owner'), false);
  assert.equal(signInText.includes('session_id'), false);
  assert.equal(signInText.includes('account_subject'), false);
  assert.equal(signInText.includes('account_id'), false);
  assert.equal(signInText.includes('CorrectHorse'), false);
  assert.equal(signInText.includes('HEBREW_JEWISH'), false);
  const bootAgain = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'member-http-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(bootAgain.response.status, 200);
  assert.equal(bootAgain.payload.idempotent, true);
  const bootConflict = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'member-http-boot-0001', handle: 'sandbox-other', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(bootConflict.response.status, 409);
  const secondOwner = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'member-http-boot-0002', handle: 'sandbox-second', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(secondOwner.response.status, 409);
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=?`
  ).bind('member-http-boot-0002').first()).n, 0);
  for (const [requestId, extra] of [
    ['member-http-boot-hebr001', {storefront: 'HEBREW_JEWISH'}],
    ['member-http-boot-yidd001', {storefront_key: 'YIDDISH'}],
    ['member-http-boot-photo01', {photo: 'bootstrap-photo'}]
  ]) {
    const refused = await call(env, '/api/app/bootstrap', {
      method: 'POST',
      bootstrap: BOOTSTRAP,
      body: {
        request_id: requestId,
        handle: 'sandbox-owner',
        password: 'CorrectHorseBattery-1',
        ...extra
      }
    });
    assert.equal(refused.response.status, 400);
    assert.equal((await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=?`
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=? AND action='BOOTSTRAP'`
  ).bind('member-http-boot-0001').first()).n, 1);
  const buyerBoot = await call(env, '/api/app/bootstrap/command?request_id=member-http-boot-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerBoot.response.status, 403);
  const signInOnBoot = await call(env, '/api/app/bootstrap/command?request_id=member-http-login-0001', {
    token: login.payload.token
  });
  assert.equal(signInOnBoot.response.status, 404);
  const bootFoo = await call(env, '/api/app/bootstrap/command?request_id=member-http-boot-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(bootFoo.response.status, 404);
  const bootQuery = await call(env, '/api/app/bootstrap?request_id=member-http-boot-0001', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'member-http-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(bootQuery.response.status, 404);
  const bootPaid = await call(env, '/api/app/bootstrap/command?request_id=member-http-boot-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(bootPaid.response.status, 400);
  const bootRead = await call(env, '/api/app/bootstrap/command?request_id=member-http-boot-0001', {
    token: login.payload.token
  });
  assert.equal(bootRead.response.status, 200);
  assert.equal(bootRead.payload.action, 'BOOTSTRAP');
  assert.equal(bootRead.payload.role, 'OWNER_SUPERADMIN');
  assert.equal(bootRead.payload.provider, 'LOCAL_ARGON2ID');
  assert.equal(bootRead.payload.must_change_password, true);
  assert.equal(bootRead.payload.managed_identity_linked, false);
  assert.equal(bootRead.payload.mark_paid, false);
  const bootLive = await call(env, '/api/app/session', {token: login.payload.token});
  assert.equal(bootLive.payload.must_change_password, false);
  const bootText = JSON.stringify(bootRead.payload);
  assert.equal(bootText.includes('sandbox-owner'), false);
  assert.equal(bootText.includes('account_subject'), false);
  assert.equal(bootText.includes('account_id'), false);
  assert.equal(bootText.includes('CorrectHorse'), false);
  assert.equal(bootText.includes('phc'), false);
  assert.equal(bootText.includes('HEBREW_JEWISH'), false);
  const passwordAgain = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-http-pw-0000001',
      current_password: 'CorrectHorseBattery-9',
      next_password: 'AlternatePassphrase-9'
    }
  });
  assert.equal(passwordAgain.response.status, 200);
  assert.equal(passwordAgain.payload.idempotent, true);
  const alternateLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-http-pw-alt-login', handle: 'sandbox-owner', password: 'AlternatePassphrase-9'}
  });
  assert.equal(alternateLogin.response.status, 401);
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=?`
  ).bind('member-http-pw-alt-login').first()).n, 0);
  const buyerPassword = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'member-http-pw-0000001',
      current_password: 'BuyerPassphrase-12',
      next_password: 'BuyerOtherPass-12'
    }
  });
  assert.equal(buyerPassword.response.status, 409);
  for (const [requestId, extra] of [
    ['member-http-pw-hebr0001', {storefront: 'HEBREW_JEWISH'}],
    ['member-http-pw-yidd0001', {storefront_key: 'YIDDISH'}],
    ['member-http-pw-photo001', {photo: 'password-photo'}]
  ]) {
    const refused = await call(env, '/api/app/password-change', {
      method: 'POST',
      token: login.payload.token,
      body: {
        request_id: requestId,
        current_password: 'CorrectHorseBattery-9',
        next_password: 'AlternatePassphrase-9',
        ...extra
      }
    });
    assert.equal(refused.response.status, 400);
    assert.equal((await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=?`
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=? AND action='PASSWORD_CHANGE'`
  ).bind('member-http-pw-0000001').first()).n, 1);
  const buyerPasswordRead = await call(env, '/api/app/password-change/command?request_id=member-http-pw-0000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerPasswordRead.response.status, 403);
  const bootOnPassword = await call(env, '/api/app/password-change/command?request_id=member-http-boot-0001', {
    token: login.payload.token
  });
  assert.equal(bootOnPassword.response.status, 404);
  const passwordFoo = await call(env, '/api/app/password-change/command?request_id=member-http-pw-0000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(passwordFoo.response.status, 404);
  const passwordQuery = await call(env, '/api/app/password-change?request_id=member-http-pw-0000001', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-http-pw-0000001',
      current_password: 'CorrectHorseBattery-9',
      next_password: 'AlternatePassphrase-9'
    }
  });
  assert.equal(passwordQuery.response.status, 404);
  const passwordPaid = await call(env, '/api/app/password-change/command?request_id=member-http-pw-0000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(passwordPaid.response.status, 400);
  const passwordRead = await call(env, '/api/app/password-change/command?request_id=member-http-pw-0000001', {
    token: login.payload.token
  });
  assert.equal(passwordRead.response.status, 200);
  assert.equal(passwordRead.payload.action, 'PASSWORD_CHANGE');
  assert.equal(passwordRead.payload.must_change_password, false);
  assert.equal(passwordRead.payload.mark_paid, false);
  const passwordBoot = await call(env, '/api/app/bootstrap/command?request_id=member-http-boot-0001', {
    token: login.payload.token
  });
  assert.equal(passwordBoot.payload.must_change_password, true);
  const passwordText = JSON.stringify(passwordRead.payload);
  assert.equal(passwordText.includes('account_id'), false);
  assert.equal(passwordText.includes('sandbox-owner'), false);
  assert.equal(passwordText.includes('CorrectHorse'), false);
  assert.equal(passwordText.includes('AlternatePassphrase'), false);
  assert.equal(passwordText.includes('HEBREW_JEWISH'), false);
  const forbidden = await call(env, '/api/app/members', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'member-http-forged-0001',
      handle: 'sandbox-forged',
      password: 'TemporaryPass-12',
      role: 'OWNER_SUPERADMIN'
    }
  });
  assert.equal(forbidden.response.status, 403);
  const secondLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-http-login-0002', handle: 'sandbox-owner', password: 'CorrectHorseBattery-9'}
  });
  assert.equal(secondLogin.response.status, 201);
  for (const [requestId, extra] of [
    ['member-http-out-hebr001', {storefront: 'HEBREW_JEWISH'}],
    ['member-http-out-yidd001', {storefront_key: 'YIDDISH'}],
    ['member-http-out-photo01', {photo: 'sign-out-photo'}]
  ]) {
    const refused = await call(env, '/api/app/session', {
      method: 'DELETE',
      token: login.payload.token,
      body: {request_id: requestId, ...extra}
    });
    assert.equal(refused.response.status, 400);
    assert.equal((await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=?`
    ).bind(requestId).first()).n, 0);
  }
  const signedOut = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: login.payload.token,
    body: {request_id: 'member-http-signout-0001'}
  });
  assert.equal(signedOut.response.status, 200);
  assert.equal(signedOut.payload.revoked, true);
  const signedOutAgain = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: login.payload.token,
    body: {request_id: 'member-http-signout-0001'}
  });
  assert.equal(signedOutAgain.response.status, 409);
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_commands WHERE request_id=? AND action='SIGN_OUT'`
  ).bind('member-http-signout-0001').first()).n, 1);
  const revokedRead = await call(env, '/api/app/session/sign-out/command?request_id=member-http-signout-0001', {
    token: login.payload.token
  });
  assert.equal(revokedRead.response.status, 401);
  const buyerSignOut = await call(env, '/api/app/session/sign-out/command?request_id=member-http-signout-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerSignOut.response.status, 403);
  const passwordOnSignOut = await call(env, '/api/app/session/sign-out/command?request_id=member-http-pw-0000001', {
    token: secondLogin.payload.token
  });
  assert.equal(passwordOnSignOut.response.status, 404);
  const signOutFoo = await call(env, '/api/app/session/sign-out/command?request_id=member-http-signout-0001&foo=1', {
    token: secondLogin.payload.token
  });
  assert.equal(signOutFoo.response.status, 404);
  const signOutPaid = await call(env, '/api/app/session/sign-out/command?request_id=member-http-signout-0001&payment_executed=true', {
    token: secondLogin.payload.token
  });
  assert.equal(signOutPaid.response.status, 400);
  const signOutRead = await call(env, '/api/app/session/sign-out/command?request_id=member-http-signout-0001', {
    token: secondLogin.payload.token
  });
  assert.equal(signOutRead.response.status, 200);
  assert.equal(signOutRead.payload.action, 'SIGN_OUT');
  assert.equal(signOutRead.payload.revoked, true);
  assert.equal(signOutRead.payload.mark_paid, false);
  const signOutBoot = await call(env, '/api/app/bootstrap/command?request_id=member-http-boot-0001', {
    token: secondLogin.payload.token
  });
  assert.equal(signOutBoot.payload.action, 'BOOTSTRAP');
  assert.equal(signOutBoot.payload.must_change_password, true);
  const signOutSignIn = await call(env, '/api/app/session/command?request_id=member-http-login-0001', {
    token: secondLogin.payload.token
  });
  assert.equal(signOutSignIn.payload.action, 'SIGN_IN');
  assert.equal(signOutSignIn.payload.must_change_password, true);
  const signOutText = JSON.stringify(signOutRead.payload);
  assert.equal(signOutText.includes('session_id'), false);
  assert.equal(signOutText.includes(login.payload.token), false);
  assert.equal(signOutText.includes('sandbox-owner'), false);
  assert.equal(signOutText.includes('HEBREW_JEWISH'), false);
});

test('recorded denied sign-in command is read after the failed session POST', async () => {
  const {env} = await fixture();
  const deniedCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_audit_events WHERE request_id=? AND action='AUTH_DENIED'`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'member-deny-boot-0001', handle: 'deny-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-deny-login-001', handle: 'deny-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-deny-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'member-deny-buyer-001',
      handle: 'deny-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-deny-blogin-01', handle: 'deny-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'member-deny-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const hebrew = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'member-deny-hebrew-01',
      handle: 'missing-member',
      password: 'WrongPassword-1',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await deniedCount('member-deny-hebrew-01'), 0);
  const yiddish = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'member-deny-yiddish-1',
      handle: 'missing-member',
      password: 'WrongPassword-1',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await deniedCount('member-deny-yiddish-1'), 0);
  const photo = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'member-deny-photo-001',
      handle: 'missing-member',
      password: 'WrongPassword-1',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await deniedCount('member-deny-photo-001'), 0);
  const denied = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-deny-http-0001', handle: 'missing-member', password: 'WrongPassword-1'}
  });
  assert.equal(denied.response.status, 401);
  assert.equal(await deniedCount('member-deny-http-0001'), 1);
  const buyerRead = await call(env, '/api/app/session/denied/command?request_id=member-deny-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/session/denied/command?request_id=member-deny-absent-01', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/session/denied/command?request_id=member-deny-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/session/denied/command?request_id=member-deny-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/session/denied/command?request_id=member-deny-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'AUTH_DENIED');
  assert.equal(read.payload.session_issued, false);
  assert.equal(read.payload.authentication_failed, true);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('missing-member'), false);
  assert.equal(text.includes('WrongPassword-1'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const signInOnDenied = await call(env, '/api/app/session/command?request_id=member-deny-http-0001', {
    token: login.payload.token
  });
  assert.equal(signInOnDenied.response.status, 404);
  const deniedOnSignIn = await call(env, '/api/app/session/denied/command?request_id=member-deny-login-001', {
    token: login.payload.token
  });
  assert.equal(deniedOnSignIn.response.status, 404);
  const signInStill = await call(env, '/api/app/session/command?request_id=member-deny-login-001', {
    token: login.payload.token
  });
  assert.equal(signInStill.response.status, 200);
  assert.equal(signInStill.payload.action, 'SIGN_IN');
  const again = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'member-deny-http-0001', handle: 'missing-member', password: 'WrongPassword-1'}
  });
  assert.equal(again.response.status, 401);
  assert.equal(await deniedCount('member-deny-http-0001'), 1);
  const still = await call(env, '/api/app/session/denied/command?request_id=member-deny-http-0001', {
    token: login.payload.token
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.action, 'AUTH_DENIED');
});

test('recorded tribunal grant is read after the grant POST', async () => {
  const {env} = await fixture();
  const grantTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM tribunal_case_grants`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'tgrn-boot-0001', handle: 'tgrn-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tgrn-login-001', handle: 'tgrn-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tgrn-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const opened = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tgrn-case-0001',
      tribunal_id: 'tgrn-tri-00001',
      public_ref: 'Sandbox ref',
      case_type: 'NULLITY',
      disclosure_label: 'Sandbox intake'
    }
  });
  assert.equal(opened.response.status, 201);
  const body = {
    request_id: 'tgrn-art-http1',
    case_id: opened.payload.case_id,
    grantee_subject: 'tgrn-sub-00001',
    role: 'PARTY'
  };
  const missing = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgrn-cas-miss1', case_id: 'tgrn-cas-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await grantTotal(), 0);
  const hebrew = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgrn-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await grantTotal(), 0);
  const yiddish = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgrn-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await grantTotal(), 0);
  const photo = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgrn-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const role = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgrn-rol-00001', role: 'LEGAL'}
  });
  assert.equal(role.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const shortSubject = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgrn-sub-00002', grantee_subject: 'short'}
  });
  assert.equal(shortSubject.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'tgrn-buyer-001', handle: 'tgrn-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tgrn-blogin-001', handle: 'tgrn-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'tgrn-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'tgrn-buyer-002', grantee_subject: 'tgrn-buy-00001'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await grantTotal(), 0);
  const created = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await grantTotal(), 1);
  const replay = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await grantTotal(), 1);
  const changedRole = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, role: 'OBSERVER'}
  });
  assert.equal(changedRole.response.status, 409);
  assert.equal(await grantTotal(), 1);
  const sameGrant = await call(env, '/api/app/tribunal/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgrn-dup-00001'}
  });
  assert.equal(sameGrant.response.status, 409);
  assert.equal(await grantTotal(), 1);
  const buyerRead = await call(env, '/api/app/tribunal/grants/recorded?request_id=tgrn-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/tribunal/grants/recorded?request_id=tgrn-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/tribunal/grants/recorded?request_id=tgrn-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/tribunal/grants/recorded?request_id=tgrn-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.role, 'PARTY');
  assert.equal(read.payload.canonical_outcome, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_email_sent, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('tri-grn-'), false);
  assert.equal(hidden.includes('tri-case-'), false);
  assert.equal(hidden.includes('tgrn-sub-'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/tribunal/grants/command?request_id=tgrn-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'ACTIVE');
  assert.equal(command.payload.role, 'PARTY');
  assert.equal(command.payload.canonical_outcome, false);
  assert.equal(JSON.stringify(command.payload).includes('tgrn-sub-'), false);
});

test('recorded tribunal case is read after the case POST', async () => {
  const {env} = await fixture();
  const caseTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM tribunal_cases`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'tcas-boot-0001', handle: 'tcas-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tcas-login-001', handle: 'tcas-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tcas-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'tcas-art-http1',
    tribunal_id: 'tcas-tri-00001',
    public_ref: 'Sandbox ref',
    case_type: 'NULLITY',
    disclosure_label: 'Sandbox intake'
  };
  const hebrew = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tcas-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await caseTotal(), 0);
  const yiddish = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tcas-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await caseTotal(), 0);
  const photo = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tcas-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await caseTotal(), 0);
  const kind = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tcas-typ-00001', case_type: 'LEGAL'}
  });
  assert.equal(kind.response.status, 400);
  assert.equal(await caseTotal(), 0);
  const shortRef = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tcas-ref-00001', public_ref: 'short'}
  });
  assert.equal(shortRef.response.status, 400);
  assert.equal(await caseTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'tcas-buyer-001', handle: 'tcas-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tcas-blogin-01', handle: 'tcas-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'tcas-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'tcas-buyer-002', public_ref: 'Buyer reference'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await caseTotal(), 0);
  const created = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await caseTotal(), 1);
  const replay = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await caseTotal(), 1);
  const changedLabel = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, disclosure_label: 'Changed intake'}
  });
  assert.equal(changedLabel.response.status, 409);
  assert.equal(await caseTotal(), 1);
  const sameRef = await call(env, '/api/app/tribunal/cases', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tcas-ref-00002'}
  });
  assert.equal(sameRef.response.status, 409);
  assert.equal(await caseTotal(), 1);
  const buyerRead = await call(env, '/api/app/tribunal/cases/recorded?request_id=tcas-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/tribunal/cases/recorded?request_id=tcas-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/tribunal/cases/recorded?request_id=tcas-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/tribunal/cases/recorded?request_id=tcas-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.procedural_status, 'INTAKE');
  assert.equal(read.payload.case_type, 'NULLITY');
  assert.equal(read.payload.public, false);
  assert.equal(read.payload.canonical_outcome, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_email_sent, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('tri-case-'), false);
  assert.equal(hidden.includes('tcas-tri-'), false);
  assert.equal(hidden.includes('Sandbox ref'), false);
  assert.equal(hidden.includes('Sandbox intake'), false);
  const command = await call(env, '/api/app/tribunal/cases/command?request_id=tcas-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'OPEN');
  assert.equal(command.payload.case_type, 'NULLITY');
  assert.equal(command.payload.canonical_outcome, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox ref'), false);
});

test('recorded sacrament offering is read after the offering POST', async () => {
  const {env} = await fixture();
  const offeringTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM sacrament_offerings`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'soff-boot-0001', handle: 'soff-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'soff-login-001', handle: 'soff-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'soff-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'soff-art-http1',
    parish_id: 'soff-par-00001',
    public_slug: 'sandbox-baptism',
    sacrament_type: 'BAPTISM',
    title: 'Sandbox baptism',
    preparation_version: 'v1',
    preparation_summary: 'Sandbox preparation stays hidden',
    capacity_per_slot: 1
  };
  const hebrew = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'soff-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await offeringTotal(), 0);
  const yiddish = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'soff-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await offeringTotal(), 0);
  const photo = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'soff-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await offeringTotal(), 0);
  const slug = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'soff-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await offeringTotal(), 0);
  const blankTitle = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'soff-ttl-00001', title: ''}
  });
  assert.equal(blankTitle.response.status, 400);
  assert.equal(await offeringTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'soff-buyer-001', handle: 'soff-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'soff-blogin-01', handle: 'soff-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'soff-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'soff-buyer-002', public_slug: 'buyer-baptism'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await offeringTotal(), 0);
  const created = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await offeringTotal(), 1);
  const replay = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await offeringTotal(), 1);
  const changedTitle = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed baptism'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await offeringTotal(), 1);
  const sameSlug = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'soff-slug-0002', preparation_version: 'v2'}
  });
  assert.equal(sameSlug.response.status, 409);
  assert.equal(await offeringTotal(), 1);
  const sameParish = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'soff-par-00002', public_slug: 'second-baptism'}
  });
  assert.equal(sameParish.response.status, 409);
  assert.equal(await offeringTotal(), 1);
  const buyerRead = await call(env, '/api/app/sacramental-scheduling/offerings/recorded?request_id=soff-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/sacramental-scheduling/offerings/recorded?request_id=soff-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/sacramental-scheduling/offerings/recorded?request_id=soff-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/sacramental-scheduling/offerings/recorded?request_id=soff-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.sacrament_type, 'BAPTISM');
  assert.equal(read.payload.capacity_per_slot, 1);
  assert.equal(read.payload.eligibility_implied, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('sac-off-'), false);
  assert.equal(hidden.includes('soff-par-'), false);
  assert.equal(hidden.includes('sandbox-baptism'), false);
  assert.equal(hidden.includes('Sandbox baptism'), false);
  assert.equal(hidden.includes('Sandbox preparation'), false);
  const command = await call(env, '/api/app/sacramental-scheduling/offerings/command?request_id=soff-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.sacrament_type, 'BAPTISM');
  assert.equal(command.payload.capacity_per_slot, 1);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox baptism'), false);
});

test('recorded sacramental appointment request is read after the request POST', async () => {
  const {env} = await fixture();
  const requestTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM sacramental_appointment_requests`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sreq-boot-0001', handle: 'sreq-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sreq-login-001', handle: 'sreq-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sreq-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const missing = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sreq-off-miss1',
      offering_id: 'sreq-off-miss1',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Sandbox family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await requestTotal(), 0);
  const offering = await call(env, '/api/app/sacramental-scheduling/offerings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sreq-off-00001',
      parish_id: 'sreq-par-00001',
      public_slug: 'sandbox-baptism',
      sacrament_type: 'BAPTISM',
      title: 'Sandbox baptism',
      preparation_version: 'v1',
      preparation_summary: 'Sandbox preparation stays hidden',
      capacity_per_slot: 4
    }
  });
  assert.equal(offering.response.status, 201);
  const body = {
    request_id: 'sreq-art-http1',
    offering_id: offering.payload.offering_id,
    candidate_given_name: 'Sandbox given',
    candidate_family_name: 'Sandbox family',
    preference_window: 'Sandbox window',
    authority_basis: 'PARENT_GUARDIAN'
  };
  const hebrew = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await requestTotal(), 0);
  const yiddish = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await requestTotal(), 0);
  const photo = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const basis = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-bas-00001', authority_basis: 'LEGAL'}
  });
  assert.equal(basis.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const blankName = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-nam-00001', candidate_given_name: ''}
  });
  assert.equal(blankName.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sreq-buyer-001', handle: 'sreq-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sreq-blogin-01', handle: 'sreq-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sreq-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'sreq-buyer-002', candidate_given_name: 'Buyer given'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await requestTotal(), 1);
  const created = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await requestTotal(), 2);
  const replay = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await requestTotal(), 2);
  const changedName = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, candidate_given_name: 'Changed given'}
  });
  assert.equal(changedName.response.status, 409);
  assert.equal(await requestTotal(), 2);
  const buyerRead = await call(env, '/api/app/sacramental-scheduling/appointment-requests/recorded?request_id=sreq-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/sacramental-scheduling/appointment-requests/recorded?request_id=sreq-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/sacramental-scheduling/appointment-requests/recorded?request_id=sreq-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/sacramental-scheduling/appointment-requests/recorded?request_id=sreq-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.sacrament_type, 'BAPTISM');
  assert.equal(read.payload.authority_basis, 'PARENT_GUARDIAN');
  assert.equal(read.payload.appointment_implied, false);
  assert.equal(read.payload.eligibility_implied, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('sac-req-'), false);
  assert.equal(hidden.includes('sac-off-'), false);
  assert.equal(hidden.includes('Sandbox given'), false);
  assert.equal(hidden.includes('Sandbox family'), false);
  assert.equal(hidden.includes('Sandbox window'), false);
  assert.equal(hidden.includes('Sandbox baptism'), false);
  const command = await call(env, '/api/app/sacramental-scheduling/requests/command?request_id=sreq-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'SUBMITTED');
  assert.equal(command.payload.sacrament_type, 'BAPTISM');
  assert.equal(command.payload.appointment_implied, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox given'), false);
  const preparation = await call(env, '/api/app/sacramental-scheduling/requests/recorded?request_id=sreq-art-http1', {
    token: login.payload.token
  });
  assert.equal(preparation.response.status, 200);
  assert.equal(preparation.payload.item_code, 'PARISH_PACKET');
  assert.equal(preparation.payload.status, 'MISSING');
});

test('recorded ethics comparison is read after the comparison POST', async () => {
  const {env} = await fixture();
  const comparisonTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM ethics_comparisons`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ecmp-boot-0001', handle: 'ecmp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ecmp-login-001', handle: 'ecmp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ecmp-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const oneDocument = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ecmp-one-00001',
      project_id: 'ecmp-prj-00001',
      document_ids: ['ecmp-doc-00001'],
      comparison_summary: 'Too few documents',
      unresolved_conflict: true
    }
  });
  assert.equal(oneDocument.response.status, 400);
  assert.equal(await comparisonTotal(), 0);
  const first = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ecmp-doc-00001',
      public_slug: 'sandbox-compare-a',
      title: 'Sandbox alpha',
      authority_level: 'PAPAL',
      edition_label: 'Sandbox edition',
      locator: 'Sandbox locator'
    }
  });
  assert.equal(first.response.status, 201);
  const second = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ecmp-doc-00002',
      public_slug: 'sandbox-compare-b',
      title: 'Sandbox beta',
      authority_level: 'CATECHISM',
      edition_label: 'Sandbox edition',
      locator: 'Sandbox locator'
    }
  });
  assert.equal(second.response.status, 201);
  const project = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ecmp-prj-00001',
      title: 'Sandbox project',
      question_summary: 'A general research question stays hidden'
    }
  });
  assert.equal(project.response.status, 201);
  const documentIds = [first.payload.document_id, second.payload.document_id];
  const body = {
    request_id: 'ecmp-art-http1',
    project_id: project.payload.project_id,
    document_ids: documentIds,
    comparison_summary: 'Sandbox summary stays hidden',
    unresolved_conflict: true
  };
  const hebrew = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ecmp-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await comparisonTotal(), 0);
  const yiddish = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ecmp-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await comparisonTotal(), 0);
  const photo = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ecmp-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await comparisonTotal(), 0);
  const blank = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ecmp-sum-00001', comparison_summary: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await comparisonTotal(), 0);
  const repeated = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ecmp-dup-00001', document_ids: [documentIds[0], documentIds[0]]}
  });
  assert.equal(repeated.response.status, 400);
  assert.equal(await comparisonTotal(), 0);
  const missing = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ecmp-prj-miss1', project_id: 'ecmp-prj-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await comparisonTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ecmp-buyer-001', handle: 'ecmp-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ecmp-blogin-01', handle: 'ecmp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ecmp-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerProject = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ecmp-prj-00002',
      title: 'Buyer project',
      question_summary: 'A buyer research question stays hidden'
    }
  });
  assert.equal(buyerProject.response.status, 201);
  const buyerPost = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'ecmp-buyer-002', project_id: buyerProject.payload.project_id, comparison_summary: 'Buyer summary stays hidden'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await comparisonTotal(), 1);
  const created = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await comparisonTotal(), 2);
  const replay = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await comparisonTotal(), 2);
  const changedSummary = await call(env, '/api/app/ethics/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, comparison_summary: 'Changed summary stays hidden'}
  });
  assert.equal(changedSummary.response.status, 409);
  assert.equal(await comparisonTotal(), 2);
  const buyerRead = await call(env, '/api/app/ethics/comparisons/recorded?request_id=ecmp-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/ethics/comparisons/recorded?request_id=ecmp-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/ethics/comparisons/recorded?request_id=ecmp-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/ethics/comparisons/recorded?request_id=ecmp-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'BLOCKED');
  assert.equal(read.payload.unresolved_conflict, true);
  assert.equal(read.payload.publication_allowed, false);
  assert.equal(read.payload.document_count, 2);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('eth-cmp-'), false);
  assert.equal(hidden.includes('eth-prj-'), false);
  assert.equal(hidden.includes('eth-doc-'), false);
  assert.equal(hidden.includes('Sandbox summary'), false);
  assert.equal(hidden.includes('Sandbox alpha'), false);
  assert.equal(hidden.includes('Sandbox beta'), false);
  const command = await call(env, '/api/app/ethics/comparisons/command?request_id=ecmp-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'BLOCKED');
  assert.equal(command.payload.unresolved_conflict, true);
  assert.equal(command.payload.publication_allowed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox summary'), false);
});

test('recorded magisterial document is read after the document POST', async () => {
  const {env} = await fixture();
  const documentTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM magisterial_documents`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'edoc-boot-0001', handle: 'edoc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'edoc-login-001', handle: 'edoc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'edoc-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'edoc-art-http1',
    public_slug: 'sandbox-document',
    title: 'Sandbox document',
    authority_level: 'PAPAL',
    edition_label: 'Sandbox edition',
    locator: 'Sandbox locator'
  };
  const hebrew = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await documentTotal(), 0);
  const yiddish = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await documentTotal(), 0);
  const photo = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await documentTotal(), 0);
  const slug = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-slg-00001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await documentTotal(), 0);
  const level = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-lvl-00001', authority_level: 'LEGAL'}
  });
  assert.equal(level.response.status, 400);
  assert.equal(await documentTotal(), 0);
  const blankTitle = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-ttl-00001', title: ''}
  });
  assert.equal(blankTitle.response.status, 400);
  assert.equal(await documentTotal(), 0);
  const blankEdition = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-edn-00001', edition_label: ''}
  });
  assert.equal(blankEdition.response.status, 400);
  assert.equal(await documentTotal(), 0);
  const blankLocator = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-loc-00001', locator: ''}
  });
  assert.equal(blankLocator.response.status, 400);
  assert.equal(await documentTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'edoc-buyer-001', handle: 'edoc-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'edoc-blogin-01', handle: 'edoc-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'edoc-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'edoc-buyer-002', public_slug: 'buyer-document'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await documentTotal(), 0);
  const created = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await documentTotal(), 1);
  const replay = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await documentTotal(), 1);
  const changedTitle = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed document'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await documentTotal(), 1);
  const sameSlug = await call(env, '/api/app/ethics/documents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'edoc-slg-00002', authority_level: 'CATECHISM'}
  });
  assert.equal(sameSlug.response.status, 409);
  assert.equal(await documentTotal(), 1);
  const buyerRead = await call(env, '/api/app/ethics/documents/recorded?request_id=edoc-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/ethics/documents/recorded?request_id=edoc-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/ethics/documents/recorded?request_id=edoc-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/ethics/documents/recorded?request_id=edoc-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.authority_level, 'PAPAL');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.autonomous_theology, false);
  assert.equal(read.payload.teaching_authority, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('eth-doc-'), false);
  assert.equal(hidden.includes('sandbox-document'), false);
  assert.equal(hidden.includes('Sandbox document'), false);
  assert.equal(hidden.includes('Sandbox edition'), false);
  assert.equal(hidden.includes('Sandbox locator'), false);
  const command = await call(env, '/api/app/ethics/documents/command?request_id=edoc-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.authority_level, 'PAPAL');
  assert.equal(JSON.stringify(command.payload).includes('Sandbox document'), false);
});

test('recorded ethics project is read after the project POST', async () => {
  const {env} = await fixture();
  const projectTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM ethics_projects`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'eprj-boot-0001', handle: 'eprj-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'eprj-login-001', handle: 'eprj-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'eprj-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'eprj-art-http1',
    title: 'Sandbox title',
    question_summary: 'A general research question stays hidden',
    boundary_note: 'Sandbox boundary stays hidden'
  };
  const hebrew = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'eprj-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await projectTotal(), 0);
  const yiddish = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'eprj-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await projectTotal(), 0);
  const photo = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'eprj-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await projectTotal(), 0);
  const blankTitle = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'eprj-ttl-00001', title: ''}
  });
  assert.equal(blankTitle.response.status, 400);
  assert.equal(await projectTotal(), 0);
  const blankQuestion = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'eprj-qst-00001', question_summary: ''}
  });
  assert.equal(blankQuestion.response.status, 400);
  assert.equal(await projectTotal(), 0);
  const personal = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'eprj-per-00001', question_summary: 'should i leave my spouse'}
  });
  assert.equal(personal.response.status, 400);
  assert.equal(await projectTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'eprj-buyer-001', handle: 'eprj-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'eprj-blogin-01', handle: 'eprj-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'eprj-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'eprj-buyer-002', title: 'Buyer title'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await projectTotal(), 1);
  const created = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await projectTotal(), 2);
  const replay = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await projectTotal(), 2);
  const changedTitle = await call(env, '/api/app/ethics/projects', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed title'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await projectTotal(), 2);
  const buyerRead = await call(env, '/api/app/ethics/projects/recorded?request_id=eprj-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/ethics/projects/recorded?request_id=eprj-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/ethics/projects/recorded?request_id=eprj-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/ethics/projects/recorded?request_id=eprj-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.personalized_advice, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.autonomous_theology, false);
  assert.equal(read.payload.teaching_authority, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('eth-prj-'), false);
  assert.equal(hidden.includes('Sandbox title'), false);
  assert.equal(hidden.includes('research question'), false);
  assert.equal(hidden.includes('Sandbox boundary'), false);
  const command = await call(env, '/api/app/ethics/projects/command?request_id=eprj-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'OPEN');
  assert.equal(command.payload.personalized_advice, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox title'), false);
});

test('recorded authority source is read after the source POST', async () => {
  const {env} = await fixture();
  const sourceTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM authority_sources`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'fsrc-boot-0001', handle: 'fsrc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fsrc-login-001', handle: 'fsrc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fsrc-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'fsrc-art-http1',
    public_slug: 'sandbox-source',
    title: 'Sandbox source',
    edition_label: 'Sandbox edition',
    locator: 'Sandbox locator',
    provenance_summary: 'Sandbox provenance'
  };
  const hebrew = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await sourceTotal(), 0);
  const yiddish = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await sourceTotal(), 0);
  const photo = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await sourceTotal(), 0);
  const slug = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-slg-00001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await sourceTotal(), 0);
  const blankTitle = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-ttl-00001', title: ''}
  });
  assert.equal(blankTitle.response.status, 400);
  assert.equal(await sourceTotal(), 0);
  const blankEdition = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-edn-00001', edition_label: ''}
  });
  assert.equal(blankEdition.response.status, 400);
  assert.equal(await sourceTotal(), 0);
  const blankLocator = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-loc-00001', locator: ''}
  });
  assert.equal(blankLocator.response.status, 400);
  assert.equal(await sourceTotal(), 0);
  const blankProvenance = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-prv-00001', provenance_summary: ''}
  });
  assert.equal(blankProvenance.response.status, 400);
  assert.equal(await sourceTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'fsrc-buyer-001', handle: 'fsrc-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fsrc-blogin-01', handle: 'fsrc-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'fsrc-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'fsrc-buyer-002', public_slug: 'buyer-source'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await sourceTotal(), 0);
  const created = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await sourceTotal(), 1);
  const replay = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await sourceTotal(), 1);
  const changedTitle = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed source'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await sourceTotal(), 1);
  const sameSlug = await call(env, '/api/app/fact-checker/sources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fsrc-slg-00002'}
  });
  assert.equal(sameSlug.response.status, 409);
  assert.equal(await sourceTotal(), 1);
  const buyerRead = await call(env, '/api/app/fact-checker/sources/recorded?request_id=fsrc-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/fact-checker/sources/recorded?request_id=fsrc-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/fact-checker/sources/recorded?request_id=fsrc-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/fact-checker/sources/recorded?request_id=fsrc-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.autonomous_theology, false);
  assert.equal(read.payload.teaching_authority, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('fac-src-'), false);
  assert.equal(hidden.includes('sandbox-source'), false);
  assert.equal(hidden.includes('Sandbox source'), false);
  assert.equal(hidden.includes('Sandbox edition'), false);
  assert.equal(hidden.includes('Sandbox locator'), false);
  assert.equal(hidden.includes('Sandbox provenance'), false);
  const command = await call(env, '/api/app/fact-checker/sources/command?request_id=fsrc-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(JSON.stringify(command.payload).includes('Sandbox source'), false);
});

test('recorded fact claim is read after the claim POST', async () => {
  const {env} = await fixture();
  const claimTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM fact_claims`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'fclm-boot-0001', handle: 'fclm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fclm-login-001', handle: 'fclm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fclm-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'fclm-art-http1',
    claim_text: 'Sandbox claim stays hidden',
    context_note: 'Sandbox context stays hidden'
  };
  const hebrew = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fclm-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await claimTotal(), 0);
  const yiddish = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fclm-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await claimTotal(), 0);
  const photo = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fclm-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await claimTotal(), 0);
  const blank = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fclm-txt-00001', claim_text: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await claimTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'fclm-buyer-001', handle: 'fclm-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fclm-blogin-01', handle: 'fclm-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'fclm-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'fclm-buyer-002', claim_text: 'Buyer claim stays hidden'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await claimTotal(), 1);
  const created = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await claimTotal(), 2);
  const replay = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await claimTotal(), 2);
  const changedClaim = await call(env, '/api/app/fact-checker/claims', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, claim_text: 'Changed claim stays hidden'}
  });
  assert.equal(changedClaim.response.status, 409);
  assert.equal(await claimTotal(), 2);
  const buyerRead = await call(env, '/api/app/fact-checker/claims/recorded?request_id=fclm-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/fact-checker/claims/recorded?request_id=fclm-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/fact-checker/claims/recorded?request_id=fclm-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/fact-checker/claims/recorded?request_id=fclm-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.public, false);
  assert.equal(read.payload.ai_authorized, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.autonomous_theology, false);
  assert.equal(read.payload.teaching_authority, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('fac-clm-'), false);
  assert.equal(hidden.includes('Sandbox claim'), false);
  assert.equal(hidden.includes('Sandbox context'), false);
  const command = await call(env, '/api/app/fact-checker/claims/command?request_id=fclm-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'SUBMITTED');
  assert.equal(command.payload.public, false);
  assert.equal(command.payload.ai_authorized, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox claim'), false);
});

test('recorded cyber check is read after the check POST', async () => {
  const {env} = await fixture();
  const checkTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM cyber_check_submissions`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cchk-boot-0001', handle: 'cchk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cchk-login-001', handle: 'cchk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cchk-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'cchk-art-http1',
    channel: 'OTHER',
    redacted_excerpt: 'A calm parish bulletin note stays hidden'
  };
  const hebrew = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cchk-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await checkTotal(), 0);
  const yiddish = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cchk-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await checkTotal(), 0);
  const photo = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cchk-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await checkTotal(), 0);
  const channel = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cchk-chn-00001', channel: 'PHONE'}
  });
  assert.equal(channel.response.status, 400);
  assert.equal(await checkTotal(), 0);
  const blank = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cchk-exc-00001', redacted_excerpt: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await checkTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cchk-buyer-001', handle: 'cchk-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cchk-blogin-01', handle: 'cchk-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cchk-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cchk-buyer-002', redacted_excerpt: 'A buyer bulletin note stays hidden'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await checkTotal(), 1);
  const created = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await checkTotal(), 2);
  const replay = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await checkTotal(), 2);
  const changedExcerpt = await call(env, '/api/app/cyber-coach/checks', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, redacted_excerpt: 'A changed bulletin note stays hidden'}
  });
  assert.equal(changedExcerpt.response.status, 409);
  assert.equal(await checkTotal(), 2);
  const buyerRead = await call(env, '/api/app/cyber-coach/checks/recorded?request_id=cchk-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cyber-coach/checks/recorded?request_id=cchk-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cyber-coach/checks/recorded?request_id=cchk-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/cyber-coach/checks/recorded?request_id=cchk-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ASSESSED');
  assert.equal(read.payload.channel, 'OTHER');
  assert.equal(read.payload.assessed_risk, 'LOW');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.automated_account_action, false);
  assert.equal(read.payload.exploit_payload, false);
  assert.equal(read.payload.safety_guaranteed, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('cyc-chk-'), false);
  assert.equal(hidden.includes('parish bulletin'), false);
  assert.equal(hidden.includes('No published guidance'), false);
  const command = await call(env, '/api/app/cyber-coach/checks/command?request_id=cchk-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'ASSESSED');
  assert.equal(command.payload.assessed_risk, 'LOW');
  assert.equal(JSON.stringify(command.payload).includes('parish bulletin'), false);
});

test('recorded volunteer renewal notice is read after the notice POST', async () => {
  const {env} = await fixture();
  const noticeTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM volunteer_renewal_notifications`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'vntf-boot-0001', handle: 'vntf-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vntf-login-001', handle: 'vntf-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vntf-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const training = {
    public_slug: 'sandbox-notice',
    title: 'Sandbox notice',
    required: false,
    renew_every_days: 365
  };
  const published = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vntf-trn-00001', ...training}
  });
  assert.equal(published.response.status, 201);
  const moduleId = published.payload.training_module_id;
  const second = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vntf-trn-00002', ...training, public_slug: 'sandbox-notice-b', title: 'Second notice'}
  });
  assert.equal(second.response.status, 201);
  const body = {
    request_id: 'vntf-art-http1',
    training_module_id: moduleId,
    channel: 'IN_APP'
  };
  const hebrew = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vntf-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await noticeTotal(), 0);
  const yiddish = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vntf-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await noticeTotal(), 0);
  const photo = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vntf-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await noticeTotal(), 0);
  const email = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vntf-mail-0001', channel: 'EMAIL'}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await noticeTotal(), 0);
  const missing = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vntf-mod-miss1', training_module_id: 'vntf-mod-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await noticeTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vntf-buyer-001', handle: 'vntf-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vntf-blogin-01', handle: 'vntf-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'vntf-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'vntf-buyer-002'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await noticeTotal(), 1);
  const created = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await noticeTotal(), 2);
  const replay = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await noticeTotal(), 2);
  const changedModule = await call(env, '/api/app/volunteer/notifications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, training_module_id: second.payload.training_module_id}
  });
  assert.equal(changedModule.response.status, 409);
  assert.equal(await noticeTotal(), 2);
  const buyerRead = await call(env, '/api/app/volunteer/notifications/recorded?request_id=vntf-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/volunteer/notifications/recorded?request_id=vntf-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/volunteer/notifications/recorded?request_id=vntf-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/volunteer/notifications/recorded?request_id=vntf-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'QUEUED');
  assert.equal(read.payload.channel, 'IN_APP');
  assert.equal(read.payload.email_sent, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.safeguarding_guaranteed, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('vol-ntf-'), false);
  assert.equal(hidden.includes('vol-trn-'), false);
  assert.equal(hidden.includes('sandbox-notice'), false);
  const command = await call(env, '/api/app/volunteer/notifications/command?request_id=vntf-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'QUEUED');
  assert.equal(command.payload.email_sent, false);
  assert.equal(JSON.stringify(command.payload).includes('vol-trn-'), false);
});

test('recorded volunteer application is read after the application POST', async () => {
  const {env} = await fixture();
  const applicationTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM volunteer_applications`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'vapp-boot-0001', handle: 'vapp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vapp-login-001', handle: 'vapp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vapp-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'vapp-art-http1',
    parish_label: 'Sandbox parish',
    role_interest: 'Sandbox role'
  };
  const hebrew = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vapp-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await applicationTotal(), 0);
  const yiddish = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vapp-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await applicationTotal(), 0);
  const photo = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vapp-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await applicationTotal(), 0);
  const blankParish = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vapp-par-00001', parish_label: ''}
  });
  assert.equal(blankParish.response.status, 400);
  assert.equal(await applicationTotal(), 0);
  const blankRole = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vapp-rol-00001', role_interest: ''}
  });
  assert.equal(blankRole.response.status, 400);
  assert.equal(await applicationTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vapp-buyer-001', handle: 'vapp-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vapp-blogin-01', handle: 'vapp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'vapp-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'vapp-buyer-002', role_interest: 'Buyer role'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await applicationTotal(), 1);
  const created = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await applicationTotal(), 2);
  const replay = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await applicationTotal(), 2);
  const changedParish = await call(env, '/api/app/volunteer/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, parish_label: 'Changed parish'}
  });
  assert.equal(changedParish.response.status, 409);
  assert.equal(await applicationTotal(), 2);
  const buyerRead = await call(env, '/api/app/volunteer/applications/recorded?request_id=vapp-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/volunteer/applications/recorded?request_id=vapp-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/volunteer/applications/recorded?request_id=vapp-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/volunteer/applications/recorded?request_id=vapp-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.safeguarding_guaranteed, false);
  assert.equal(read.payload.employment_decision, false);
  assert.equal(read.payload.background_check_adjudicated, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('vol-app-'), false);
  assert.equal(hidden.includes('Sandbox parish'), false);
  assert.equal(hidden.includes('Sandbox role'), false);
  const command = await call(env, '/api/app/volunteer/applications/command?request_id=vapp-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'SUBMITTED');
  assert.equal(command.payload.safeguarding_guaranteed, false);
  assert.equal(command.payload.employment_decision, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox parish'), false);
});

test('recorded volunteer training is read after the training POST', async () => {
  const {env} = await fixture();
  const trainingTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM volunteer_training_modules`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'vtrn-boot-0001', handle: 'vtrn-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vtrn-login-001', handle: 'vtrn-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vtrn-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'vtrn-art-http1',
    public_slug: 'sandbox-training',
    title: 'Sandbox training',
    required: false,
    renew_every_days: 365
  };
  const hebrew = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await trainingTotal(), 0);
  const yiddish = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await trainingTotal(), 0);
  const photo = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await trainingTotal(), 0);
  const slug = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await trainingTotal(), 0);
  const blank = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-ttl-00001', title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await trainingTotal(), 0);
  const shortRenewal = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-day-00001', renew_every_days: 29}
  });
  assert.equal(shortRenewal.response.status, 400);
  assert.equal(await trainingTotal(), 0);
  const longRenewal = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-day-00002', renew_every_days: 1826}
  });
  assert.equal(longRenewal.response.status, 400);
  assert.equal(await trainingTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vtrn-buyer-001', handle: 'vtrn-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vtrn-blogin-01', handle: 'vtrn-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'vtrn-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'vtrn-buyer-002', public_slug: 'buyer-training'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await trainingTotal(), 0);
  const created = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await trainingTotal(), 1);
  const replay = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await trainingTotal(), 1);
  const changedTitle = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed training'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await trainingTotal(), 1);
  const duplicate = await call(env, '/api/app/volunteer/training', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vtrn-dup-00001', title: 'Other training'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await trainingTotal(), 1);
  const buyerRead = await call(env, '/api/app/volunteer/training/recorded?request_id=vtrn-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/volunteer/training/recorded?request_id=vtrn-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/volunteer/training/recorded?request_id=vtrn-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/volunteer/training/recorded?request_id=vtrn-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.required, false);
  assert.equal(read.payload.renew_every_days, 365);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.safeguarding_guaranteed, false);
  assert.equal(read.payload.employment_decision, false);
  assert.equal(read.payload.background_check_adjudicated, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('vol-trn-'), false);
  assert.equal(hidden.includes('sandbox-training'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/volunteer/training/command?request_id=vtrn-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.required, false);
  assert.equal(command.payload.renew_every_days, 365);
  assert.equal(command.payload.safeguarding_guaranteed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded toolkit support request is read after the request POST', async () => {
  const {env} = await fixture();
  const supportTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM pct_support_requests`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'tsup-boot-0001', handle: 'tsup-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tsup-login-001', handle: 'tsup-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tsup-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'tsup-art-http1',
    region_code: 'US',
    need_summary: 'Sandbox need',
    preferred_contact: 'IN_APP'
  };
  const hebrew = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tsup-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await supportTotal(), 0);
  const yiddish = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tsup-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await supportTotal(), 0);
  const photo = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tsup-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await supportTotal(), 0);
  const anonymous = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tsup-anon-0001', anonymous: true}
  });
  assert.equal(anonymous.response.status, 400);
  assert.equal(await supportTotal(), 0);
  const email = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tsup-mail-0001', preferred_contact: 'EMAIL'}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await supportTotal(), 0);
  const blank = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tsup-need-0001', need_summary: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await supportTotal(), 0);
  const region = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tsup-reg-00001', region_code: 'bad'}
  });
  assert.equal(region.response.status, 400);
  assert.equal(await supportTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'tsup-buyer-001', handle: 'tsup-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tsup-blogin-01', handle: 'tsup-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'tsup-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'tsup-buyer-002', need_summary: 'Buyer need'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await supportTotal(), 1);
  const created = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await supportTotal(), 2);
  const replay = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await supportTotal(), 2);
  const changedNeed = await call(env, '/api/app/support-toolkit/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, need_summary: 'Changed need'}
  });
  assert.equal(changedNeed.response.status, 409);
  assert.equal(await supportTotal(), 2);
  const buyerRead = await call(env, '/api/app/support-toolkit/requests/recorded?request_id=tsup-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/support-toolkit/requests/recorded?request_id=tsup-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/support-toolkit/requests/recorded?request_id=tsup-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/support-toolkit/requests/recorded?request_id=tsup-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.region_code, 'US');
  assert.equal(read.payload.preferred_contact, 'IN_APP');
  assert.equal(read.payload.anonymous_allowed, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.safety_guaranteed, false);
  assert.equal(read.payload.dispatch_promised, false);
  assert.equal(read.payload.anonymity_promised, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('pct-sup-'), false);
  assert.equal(hidden.includes('Sandbox need'), false);
  const command = await call(env, '/api/app/support-toolkit/requests/command?request_id=tsup-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'SUBMITTED');
  assert.equal(command.payload.region_code, 'US');
  assert.equal(command.payload.safety_guaranteed, false);
  assert.equal(command.payload.anonymity_promised, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox need'), false);
});

test('recorded toolkit guide is read after the guide POST', async () => {
  const {env} = await fixture();
  const guideTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM pct_communication_guides`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'tgde-boot-0001', handle: 'tgde-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tgde-login-001', handle: 'tgde-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tgde-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'tgde-art-http1',
    public_slug: 'sandbox-guide',
    title: 'Sandbox guide',
    summary: 'Sandbox summary',
    guide_body: 'Sandbox body'
  };
  const hebrew = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await guideTotal(), 0);
  const yiddish = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await guideTotal(), 0);
  const photo = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await guideTotal(), 0);
  const slug = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await guideTotal(), 0);
  const blank = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-ttl-00001', title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await guideTotal(), 0);
  const emptySummary = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-sum-00001', summary: ''}
  });
  assert.equal(emptySummary.response.status, 400);
  assert.equal(await guideTotal(), 0);
  const emptyBody = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-bdy-00001', guide_body: ''}
  });
  assert.equal(emptyBody.response.status, 400);
  assert.equal(await guideTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'tgde-buyer-001', handle: 'tgde-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tgde-blogin-01', handle: 'tgde-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'tgde-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'tgde-buyer-002', public_slug: 'buyer-guide'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await guideTotal(), 0);
  const created = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await guideTotal(), 1);
  const replay = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await guideTotal(), 1);
  const changedTitle = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed guide'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await guideTotal(), 1);
  const duplicate = await call(env, '/api/app/support-toolkit/guides', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tgde-dup-00001', title: 'Other guide'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await guideTotal(), 1);
  const buyerRead = await call(env, '/api/app/support-toolkit/guides/recorded?request_id=tgde-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/support-toolkit/guides/recorded?request_id=tgde-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/support-toolkit/guides/recorded?request_id=tgde-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/support-toolkit/guides/recorded?request_id=tgde-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.law_evasion, false);
  assert.equal(read.payload.safety_guaranteed, false);
  assert.equal(read.payload.dispatch_promised, false);
  assert.equal(read.payload.anonymity_promised, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('pct-gde-'), false);
  assert.equal(hidden.includes('sandbox-guide'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/support-toolkit/guides/command?request_id=tgde-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.law_evasion, false);
  assert.equal(command.payload.safety_guaranteed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded toolkit resource is read after the resource POST', async () => {
  const {env} = await fixture();
  const resourceTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM pct_resources`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'tres-boot-0001', handle: 'tres-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tres-login-001', handle: 'tres-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tres-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'tres-art-http1',
    public_slug: 'sandbox-resource',
    title: 'Sandbox resource',
    summary: 'Sandbox summary',
    resource_kind: 'OTHER',
    discreet_mode: false
  };
  const hebrew = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await resourceTotal(), 0);
  const yiddish = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await resourceTotal(), 0);
  const photo = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const slug = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const kind = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-knd-00001', resource_kind: 'LEGAL'}
  });
  assert.equal(kind.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const blank = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-ttl-00001', title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const emptySummary = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-sum-00001', summary: ''}
  });
  assert.equal(emptySummary.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'tres-buyer-001', handle: 'tres-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tres-blogin-01', handle: 'tres-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'tres-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'tres-buyer-002', public_slug: 'buyer-resource'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await resourceTotal(), 0);
  const created = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await resourceTotal(), 1);
  const replay = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await resourceTotal(), 1);
  const changedTitle = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed resource'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await resourceTotal(), 1);
  const duplicate = await call(env, '/api/app/support-toolkit/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tres-dup-00001', title: 'Other resource'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await resourceTotal(), 1);
  const buyerRead = await call(env, '/api/app/support-toolkit/resources/recorded?request_id=tres-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/support-toolkit/resources/recorded?request_id=tres-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/support-toolkit/resources/recorded?request_id=tres-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/support-toolkit/resources/recorded?request_id=tres-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.resource_kind, 'OTHER');
  assert.equal(read.payload.discreet_mode, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.safety_guaranteed, false);
  assert.equal(read.payload.dispatch_promised, false);
  assert.equal(read.payload.anonymity_promised, false);
  assert.equal(read.payload.law_evasion, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('pct-res-'), false);
  assert.equal(hidden.includes('sandbox-resource'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/support-toolkit/resources/command?request_id=tres-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.resource_kind, 'OTHER');
  assert.equal(command.payload.discreet_mode, false);
  assert.equal(command.payload.safety_guaranteed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded cyber guidance is read after the guidance POST', async () => {
  const {env} = await fixture();
  const guidanceTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM cyber_guidance_versions`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cgde-boot-0001', handle: 'cgde-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cgde-login-001', handle: 'cgde-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cgde-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'cgde-art-http1',
    public_slug: 'sandbox-guidance',
    title: 'Sandbox guidance',
    risk_level: 'LOW',
    guidance_body: 'Sandbox body'
  };
  const hebrew = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await guidanceTotal(), 0);
  const yiddish = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await guidanceTotal(), 0);
  const photo = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await guidanceTotal(), 0);
  const slug = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await guidanceTotal(), 0);
  const risk = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-rsk-00001', risk_level: 'LEGAL'}
  });
  assert.equal(risk.response.status, 400);
  assert.equal(await guidanceTotal(), 0);
  const blank = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-ttl-00001', title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await guidanceTotal(), 0);
  const emptyBody = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-bdy-00001', guidance_body: ''}
  });
  assert.equal(emptyBody.response.status, 400);
  assert.equal(await guidanceTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cgde-buyer-001', handle: 'cgde-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cgde-blogin-01', handle: 'cgde-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cgde-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cgde-buyer-002', public_slug: 'buyer-guidance'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await guidanceTotal(), 0);
  const created = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await guidanceTotal(), 1);
  const replay = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await guidanceTotal(), 1);
  const changedTitle = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed guidance'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await guidanceTotal(), 1);
  const duplicate = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-dup-00001', title: 'Other guidance'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await guidanceTotal(), 1);
  const otherRisk = await call(env, '/api/app/cyber-coach/guidance', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cgde-high-0001', risk_level: 'HIGH', title: 'High guidance'}
  });
  assert.equal(otherRisk.response.status, 201);
  assert.equal(await guidanceTotal(), 2);
  const buyerRead = await call(env, '/api/app/cyber-coach/guidance/recorded?request_id=cgde-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cyber-coach/guidance/recorded?request_id=cgde-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cyber-coach/guidance/recorded?request_id=cgde-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/cyber-coach/guidance/recorded?request_id=cgde-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.risk_level, 'LOW');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.safety_guaranteed, false);
  assert.equal(read.payload.automated_account_action, false);
  assert.equal(read.payload.exploit_payload, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('cyc-gde-'), false);
  assert.equal(hidden.includes('sandbox-guidance'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/cyber-coach/guidance/command?request_id=cgde-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.risk_level, 'LOW');
  assert.equal(command.payload.safety_guaranteed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded cyber module is read after the module POST', async () => {
  const {env} = await fixture();
  const moduleTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM cyber_learning_modules`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cmod-boot-0001', handle: 'cmod-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cmod-login-001', handle: 'cmod-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cmod-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'cmod-art-http1',
    public_slug: 'sandbox-module',
    title: 'Sandbox module',
    summary: 'Sandbox summary',
    topic: 'OTHER'
  };
  const hebrew = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmod-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await moduleTotal(), 0);
  const yiddish = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmod-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await moduleTotal(), 0);
  const photo = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmod-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const slug = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmod-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const topic = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmod-top-00001', topic: 'LEGAL'}
  });
  assert.equal(topic.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const blank = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmod-ttl-00001', title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cmod-buyer-001', handle: 'cmod-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cmod-blogin-01', handle: 'cmod-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cmod-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cmod-buyer-002', public_slug: 'buyer-module'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await moduleTotal(), 0);
  const created = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await moduleTotal(), 1);
  const replay = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await moduleTotal(), 1);
  const changedTitle = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed module'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await moduleTotal(), 1);
  const duplicate = await call(env, '/api/app/cyber-coach/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmod-dup-00001', title: 'Other module'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await moduleTotal(), 1);
  const buyerRead = await call(env, '/api/app/cyber-coach/modules/recorded?request_id=cmod-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cyber-coach/modules/recorded?request_id=cmod-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cyber-coach/modules/recorded?request_id=cmod-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/cyber-coach/modules/recorded?request_id=cmod-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.topic, 'OTHER');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.safety_guaranteed, false);
  assert.equal(read.payload.automated_account_action, false);
  assert.equal(read.payload.exploit_payload, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('cyc-mod-'), false);
  assert.equal(hidden.includes('sandbox-module'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/cyber-coach/modules/command?request_id=cmod-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.topic, 'OTHER');
  assert.equal(command.payload.safety_guaranteed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded charity inquiry is read after the inquiry POST', async () => {
  const {env} = await fixture();
  const inquiryTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM charity_assistance_inquiries`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cinq-boot-0001', handle: 'cinq-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cinq-login-001', handle: 'cinq-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cinq-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'cinq-art-http1',
    need_summary: 'Sandbox need',
    preferred_contact: 'IN_APP'
  };
  const hebrew = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cinq-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await inquiryTotal(), 0);
  const yiddish = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cinq-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await inquiryTotal(), 0);
  const photo = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cinq-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await inquiryTotal(), 0);
  const email = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cinq-mail-0001', preferred_contact: 'EMAIL'}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await inquiryTotal(), 0);
  const blank = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cinq-need-0001', need_summary: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await inquiryTotal(), 0);
  const missing = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cinq-mis-00001', charity_id: 'cinq-chr-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await inquiryTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cinq-buyer-001', handle: 'cinq-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cinq-blogin-01', handle: 'cinq-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cinq-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cinq-buyer-002', need_summary: 'Buyer need'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await inquiryTotal(), 1);
  const created = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await inquiryTotal(), 2);
  const replay = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await inquiryTotal(), 2);
  const changedNeed = await call(env, '/api/app/catholic-charities/inquiries', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, need_summary: 'Changed need'}
  });
  assert.equal(changedNeed.response.status, 409);
  assert.equal(await inquiryTotal(), 2);
  const buyerRead = await call(env, '/api/app/catholic-charities/inquiries/recorded?request_id=cinq-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/catholic-charities/inquiries/recorded?request_id=cinq-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/catholic-charities/inquiries/recorded?request_id=cinq-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/catholic-charities/inquiries/recorded?request_id=cinq-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.preferred_contact, 'IN_APP');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.aid_promised, false);
  assert.equal(read.payload.eligibility_guaranteed, false);
  assert.equal(read.payload.donation_processed, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('chn-inq-'), false);
  assert.equal(hidden.includes('Sandbox need'), false);
  const command = await call(env, '/api/app/catholic-charities/inquiries/command?request_id=cinq-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'SUBMITTED');
  assert.equal(command.payload.preferred_contact, 'IN_APP');
  assert.equal(command.payload.eligibility_guaranteed, false);
  assert.equal(command.payload.donation_processed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox need'), false);
});

test('recorded charity comparison is read after the comparison POST', async () => {
  const {env} = await fixture();
  const comparisonTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM charity_comparison_snapshots`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ccmp-boot-0001', handle: 'ccmp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ccmp-login-001', handle: 'ccmp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ccmp-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const pair = ['ccmp-chr-miss1', 'ccmp-chr-miss2'];
  const hebrew = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-heb-00001', charity_ids: pair, storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await comparisonTotal(), 0);
  const yiddish = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-yid-00001', charity_ids: pair, storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await comparisonTotal(), 0);
  const photo = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-photo-001', charity_ids: pair, photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await comparisonTotal(), 0);
  const one = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-one-00001', charity_ids: ['ccmp-chr-one01']}
  });
  assert.equal(one.response.status, 400);
  assert.equal(await comparisonTotal(), 0);
  const repeated = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-dup-00001', charity_ids: ['ccmp-chr-dup01', 'ccmp-chr-dup01']}
  });
  assert.equal(repeated.response.status, 400);
  assert.equal(await comparisonTotal(), 0);
  const missing = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-mis-00001', charity_ids: pair}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await comparisonTotal(), 0);
  const publish = async (requestId, slug, name) => {
    const created = await call(env, '/api/app/catholic-charities', {
      method: 'POST',
      token: login.payload.token,
      body: {
        request_id: requestId,
        public_slug: slug,
        display_name: name,
        mission_summary: 'Alpha mission',
        focus_area: 'OTHER',
        region_code: 'US'
      }
    });
    assert.equal(created.response.status, 201);
    return created.payload.charity_id;
  };
  const alpha = await publish('ccmp-chr-00001', 'sandbox-alpha', 'Alpha charity');
  const beta = await publish('ccmp-chr-00002', 'sandbox-beta', 'Beta charity');
  const gamma = await publish('ccmp-chr-00003', 'sandbox-gamma', 'Gamma charity');
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-buyer-001', handle: 'ccmp-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ccmp-blogin-01', handle: 'ccmp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ccmp-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'ccmp-buyer-002', charity_ids: [alpha, beta]}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await comparisonTotal(), 1);
  const created = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-art-http1', charity_ids: [alpha, beta]}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await comparisonTotal(), 2);
  const replay = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-art-http1', charity_ids: [beta, alpha]}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await comparisonTotal(), 2);
  const changedSet = await call(env, '/api/app/catholic-charities/comparisons', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ccmp-art-http1', charity_ids: [alpha, gamma]}
  });
  assert.equal(changedSet.response.status, 409);
  assert.equal(await comparisonTotal(), 2);
  const buyerRead = await call(env, '/api/app/catholic-charities/comparisons/recorded?request_id=ccmp-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/catholic-charities/comparisons/recorded?request_id=ccmp-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/catholic-charities/comparisons/recorded?request_id=ccmp-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/catholic-charities/comparisons/recorded?request_id=ccmp-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'COMPARE');
  assert.equal(read.payload.charity_count, 2);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.aid_promised, false);
  assert.equal(read.payload.eligibility_guaranteed, false);
  assert.equal(read.payload.live_payment, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('chn-cmp-'), false);
  assert.equal(hidden.includes('chn-chr-'), false);
  assert.equal(hidden.includes('sandbox-alpha'), false);
  assert.equal(hidden.includes('sandbox-beta'), false);
  assert.equal(hidden.includes('Alpha charity'), false);
  assert.equal(hidden.includes('Beta charity'), false);
  const command = await call(env, '/api/app/catholic-charities/comparisons/command?request_id=ccmp-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.action, 'COMPARE');
  assert.equal(command.payload.charity_count, 2);
  assert.equal(command.payload.faith_scope, 'CATHOLIC');
  assert.equal(command.payload.aid_promised, false);
  assert.equal(JSON.stringify(command.payload).includes('Alpha charity'), false);
});

test('recorded charity program is read after the program POST', async () => {
  const {env} = await fixture();
  const programTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM charity_programs`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cprg-boot-0001', handle: 'cprg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cprg-login-001', handle: 'cprg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cprg-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'cprg-art-http1',
    charity_id: 'cprg-chr-miss1',
    public_slug: 'sandbox-program',
    title: 'Sandbox program',
    program_kind: 'ASSISTANCE',
    summary: 'Sandbox summary'
  };
  const hebrew = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cprg-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await programTotal(), 0);
  const yiddish = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cprg-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await programTotal(), 0);
  const photo = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cprg-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await programTotal(), 0);
  const slug = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cprg-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await programTotal(), 0);
  const kind = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cprg-knd-00001', program_kind: 'LEGAL'}
  });
  assert.equal(kind.response.status, 400);
  assert.equal(await programTotal(), 0);
  const missing = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await programTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cprg-buyer-001', handle: 'cprg-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cprg-blogin-01', handle: 'cprg-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cprg-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cprg-buyer-002', public_slug: 'buyer-program'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await programTotal(), 0);
  const charity = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cprg-chr-00001',
      public_slug: 'sandbox-charity',
      display_name: 'Sandbox charity',
      mission_summary: 'Sandbox mission',
      focus_area: 'OTHER',
      region_code: 'US'
    }
  });
  assert.equal(charity.response.status, 201);
  const blank = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cprg-ttl-00001', charity_id: charity.payload.charity_id, title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await programTotal(), 0);
  const created = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, charity_id: charity.payload.charity_id}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await programTotal(), 1);
  const replay = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, charity_id: charity.payload.charity_id}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await programTotal(), 1);
  const changedTitle = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, charity_id: charity.payload.charity_id, title: 'Changed program'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await programTotal(), 1);
  const duplicate = await call(env, '/api/app/catholic-charities/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      request_id: 'cprg-dup-00001',
      charity_id: charity.payload.charity_id,
      title: 'Other program'
    }
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await programTotal(), 1);
  const buyerRead = await call(env, '/api/app/catholic-charities/programs/recorded?request_id=cprg-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/catholic-charities/programs/recorded?request_id=cprg-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/catholic-charities/programs/recorded?request_id=cprg-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/catholic-charities/programs/recorded?request_id=cprg-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.program_kind, 'ASSISTANCE');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.eligibility_guaranteed, false);
  assert.equal(read.payload.aid_promised, false);
  assert.equal(read.payload.live_payment, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('chn-prg-'), false);
  assert.equal(hidden.includes('chn-chr-'), false);
  assert.equal(hidden.includes('sandbox-program'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/catholic-charities/programs/command?request_id=cprg-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.program_kind, 'ASSISTANCE');
  assert.equal(command.payload.aid_promised, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded catholic charity is read after the charity POST', async () => {
  const {env} = await fixture();
  const charityTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM catholic_charities`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'chr-boot-00001', handle: 'chr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'chr-login-0001', handle: 'chr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'chr-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'chr-art-http01',
    public_slug: 'sandbox-charity',
    display_name: 'Sandbox charity',
    mission_summary: 'Sandbox mission',
    focus_area: 'OTHER',
    region_code: 'US'
  };
  const hebrew = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await charityTotal(), 0);
  const yiddish = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await charityTotal(), 0);
  const photo = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await charityTotal(), 0);
  const slug = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-slug-00001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await charityTotal(), 0);
  const region = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-reg-000001', region_code: 'bad'}
  });
  assert.equal(region.response.status, 400);
  assert.equal(await charityTotal(), 0);
  const focus = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-foc-000001', focus_area: 'LEGAL'}
  });
  assert.equal(focus.response.status, 400);
  assert.equal(await charityTotal(), 0);
  const blank = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-nam-000001', display_name: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await charityTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'chr-buyer-0001', handle: 'chr-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'chr-blogin-001', handle: 'chr-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'chr-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'chr-buyer-0002', public_slug: 'buyer-charity'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await charityTotal(), 0);
  const created = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await charityTotal(), 1);
  const replay = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await charityTotal(), 1);
  const changedName = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, display_name: 'Changed charity'}
  });
  assert.equal(changedName.response.status, 409);
  assert.equal(await charityTotal(), 1);
  const duplicate = await call(env, '/api/app/catholic-charities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'chr-dup-000001', display_name: 'Other charity'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await charityTotal(), 1);
  const buyerRead = await call(env, '/api/app/catholic-charities/recorded?request_id=chr-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/catholic-charities/recorded?request_id=chr-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/catholic-charities/recorded?request_id=chr-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/catholic-charities/recorded?request_id=chr-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.focus_area, 'OTHER');
  assert.equal(read.payload.region_code, 'US');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.aid_promised, false);
  assert.equal(read.payload.eligibility_guaranteed, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('chn-chr-'), false);
  assert.equal(hidden.includes('sandbox-charity'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/catholic-charities/command?request_id=chr-art-http01', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.focus_area, 'OTHER');
  assert.equal(command.payload.aid_promised, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded sacramental record request is read after the request POST', async () => {
  const {env} = await fixture();
  const requestTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM sacramental_record_requests`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sreq-boot-0001', handle: 'sreq-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sreq-login-001', handle: 'sreq-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sreq-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'sreq-art-http1',
    certificate_type: 'BAPTISM',
    subject_given_name: 'Sandbox',
    subject_family_name: 'Person',
    event_year: 1990,
    purpose_summary: 'Sandbox purpose',
    authority_basis: 'SELF',
    consent_version: 'sandbox-v1'
  };
  const hebrew = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await requestTotal(), 0);
  const yiddish = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await requestTotal(), 0);
  const photo = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const certificate = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-cer-00001', certificate_type: 'FUNERAL'}
  });
  assert.equal(certificate.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const authority = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-aut-00001', authority_basis: 'FRIEND'}
  });
  assert.equal(authority.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const year = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-year-0001', event_year: 1499}
  });
  assert.equal(year.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const blank = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-nam-00001', subject_given_name: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const missing = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sreq-cus-00001', custodian_id: 'sreq-cus-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await requestTotal(), 0);
  const created = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await requestTotal(), 1);
  const replay = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await requestTotal(), 1);
  const changedPurpose = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, purpose_summary: 'Changed purpose'}
  });
  assert.equal(changedPurpose.response.status, 409);
  assert.equal(await requestTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sreq-buyer-001', handle: 'sreq-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sreq-blogin-01', handle: 'sreq-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sreq-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/sacramental-records/requests', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'sreq-buyer-002', subject_given_name: 'Buyer'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await requestTotal(), 2);
  const buyerRead = await call(env, '/api/app/sacramental-records/requests/recorded?request_id=sreq-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/sacramental-records/requests/recorded?request_id=sreq-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/sacramental-records/requests/recorded?request_id=sreq-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/sacramental-records/requests/recorded?request_id=sreq-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.certificate_type, 'BAPTISM');
  assert.equal(read.payload.authority_basis, 'SELF');
  assert.equal(read.payload.event_year, 1990);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.register_contents_exposed, false);
  assert.equal(read.payload.dispatch_promised, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('sac-req-'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  assert.equal(hidden.includes('Person'), false);
  assert.equal(hidden.includes('sandbox-v1'), false);
  const command = await call(env, '/api/app/sacramental-records/requests/command?request_id=sreq-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'SUBMITTED');
  assert.equal(command.payload.certificate_type, 'BAPTISM');
  assert.equal(command.payload.event_year, 1990);
  assert.equal(command.payload.register_contents_exposed, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded sacramental custodian is read after the custodian POST', async () => {
  const {env} = await fixture();
  const custodianTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM sacramental_custodians`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'scus-boot-0001', handle: 'scus-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'scus-login-001', handle: 'scus-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'scus-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'scus-art-http1',
    public_slug: 'sandbox-custodian',
    display_name: 'Sandbox custodian',
    diocese_label: 'Sandbox diocese',
    region_code: 'US',
    register_coverage: 'BAPTISM',
    contact_summary: 'Sandbox contact'
  };
  const hebrew = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await custodianTotal(), 0);
  const yiddish = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await custodianTotal(), 0);
  const photo = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await custodianTotal(), 0);
  const slug = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await custodianTotal(), 0);
  const region = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-reg-00001', region_code: 'bad'}
  });
  assert.equal(region.response.status, 400);
  assert.equal(await custodianTotal(), 0);
  const coverage = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-cov-00001', register_coverage: 'FUNERAL'}
  });
  assert.equal(coverage.response.status, 400);
  assert.equal(await custodianTotal(), 0);
  const blank = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-nam-00001', display_name: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await custodianTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'scus-buyer-001', handle: 'scus-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'scus-blogin-01', handle: 'scus-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'scus-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'scus-buyer-002', public_slug: 'buyer-custodian'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await custodianTotal(), 0);
  const created = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await custodianTotal(), 1);
  const replay = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await custodianTotal(), 1);
  const changedName = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, display_name: 'Changed custodian'}
  });
  assert.equal(changedName.response.status, 409);
  assert.equal(await custodianTotal(), 1);
  const duplicate = await call(env, '/api/app/sacramental-records/custodians', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'scus-dup-00001', display_name: 'Other custodian'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await custodianTotal(), 1);
  const buyerRead = await call(env, '/api/app/sacramental-records/custodians/recorded?request_id=scus-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/sacramental-records/custodians/recorded?request_id=scus-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/sacramental-records/custodians/recorded?request_id=scus-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/sacramental-records/custodians/recorded?request_id=scus-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.region_code, 'US');
  assert.equal(read.payload.register_coverage, 'BAPTISM');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.person_match_returned, false);
  assert.equal(read.payload.dispatch_promised, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('sac-cus-'), false);
  assert.equal(hidden.includes('sandbox-custodian'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/sacramental-records/custodians/command?request_id=scus-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.register_coverage, 'BAPTISM');
  assert.equal(command.payload.person_match_returned, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded safeguarding resource is read after the resource POST', async () => {
  const {env} = await fixture();
  const resourceTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM safeguarding_resources`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sres-boot-0001', handle: 'sres-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sres-login-001', handle: 'sres-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sres-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'sres-art-http1',
    public_slug: 'sandbox-resource',
    title: 'Sandbox resource',
    audience: 'PUBLIC',
    jurisdiction_code: 'US',
    summary: 'Sandbox summary',
    resource_url: 'https://example.com/safe'
  };
  const hebrew = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await resourceTotal(), 0);
  const yiddish = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await resourceTotal(), 0);
  const photo = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const slug = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-slug-0001', public_slug: 'Bad-Slug'}
  });
  assert.equal(slug.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const jurisdiction = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-jur-00001', jurisdiction_code: 'bad'}
  });
  assert.equal(jurisdiction.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const audience = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-aud-00001', audience: 'PRIVATE'}
  });
  assert.equal(audience.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const blank = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-ttl-00001', title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const address = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-url-00001', resource_url: 'http://example.com/safe'}
  });
  assert.equal(address.response.status, 400);
  assert.equal(await resourceTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sres-buyer-001', handle: 'sres-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sres-blogin-01', handle: 'sres-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sres-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'sres-buyer-002', public_slug: 'buyer-resource'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await resourceTotal(), 0);
  const created = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await resourceTotal(), 1);
  const replay = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await resourceTotal(), 1);
  const changedTitle = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed resource'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await resourceTotal(), 1);
  const duplicate = await call(env, '/api/app/safeguarding/resources', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sres-dup-00001', title: 'Other resource'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await resourceTotal(), 1);
  const buyerRead = await call(env, '/api/app/safeguarding/resources/recorded?request_id=sres-art-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/safeguarding/resources/recorded?request_id=sres-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/safeguarding/resources/recorded?request_id=sres-art-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/safeguarding/resources/recorded?request_id=sres-art-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.audience, 'PUBLIC');
  assert.equal(read.payload.jurisdiction_code, 'US');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('safe-res-'), false);
  assert.equal(hidden.includes('sandbox-resource'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  assert.equal(hidden.includes('example.com'), false);
  const command = await call(env, '/api/app/safeguarding/resources/command?request_id=sres-art-http1', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.audience, 'PUBLIC');
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
  assert.equal(JSON.stringify(command.payload).includes('example.com'), false);
});

test('recorded safeguarding report is read after the report POST', async () => {
  const {env} = await fixture();
  const reportTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM safeguarding_reports`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sgr-boot-00001', handle: 'sgr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sgr-login-0001', handle: 'sgr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sgr-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'sgr-art-http01',
    jurisdiction_code: 'US',
    concern_category: 'OTHER',
    immediate_danger_indicated: false,
    concern_summary: 'Sandbox concern',
    safe_contact: 'IN_APP',
    consent_version: 'sandbox-v1'
  };
  const hebrew = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await reportTotal(), 0);
  const yiddish = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await reportTotal(), 0);
  const photo = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await reportTotal(), 0);
  const anonymous = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-anon-00001', anonymous: true}
  });
  assert.equal(anonymous.response.status, 400);
  assert.equal(await reportTotal(), 0);
  const contact = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-ctc-000001', safe_contact: 'EMAIL'}
  });
  assert.equal(contact.response.status, 400);
  assert.equal(await reportTotal(), 0);
  const jurisdiction = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-jur-000001', jurisdiction_code: 'bad'}
  });
  assert.equal(jurisdiction.response.status, 400);
  assert.equal(await reportTotal(), 0);
  const category = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-cat-000001', concern_category: 'BAD'}
  });
  assert.equal(category.response.status, 400);
  assert.equal(await reportTotal(), 0);
  const blank = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-sum-000001', concern_summary: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await reportTotal(), 0);
  const danger = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-dng-000001', immediate_danger_indicated: 'yes'}
  });
  assert.equal(danger.response.status, 400);
  assert.equal(await reportTotal(), 0);
  const created = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await reportTotal(), 1);
  const replay = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await reportTotal(), 1);
  const changedConcern = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, concern_summary: 'Changed concern'}
  });
  assert.equal(changedConcern.response.status, 409);
  assert.equal(await reportTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sgr-buyer-0001', handle: 'sgr-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sgr-blogin-001', handle: 'sgr-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sgr-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/safeguarding/reports', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'sgr-buyer-0002', concern_summary: 'Buyer concern'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await reportTotal(), 2);
  const buyerRead = await call(env, '/api/app/safeguarding/reports/recorded?request_id=sgr-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/safeguarding/reports/recorded?request_id=sgr-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/safeguarding/reports/recorded?request_id=sgr-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/safeguarding/reports/recorded?request_id=sgr-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'RECEIVED');
  assert.equal(read.payload.concern_category, 'OTHER');
  assert.equal(read.payload.immediate_danger_indicated, false);
  assert.equal(read.payload.jurisdiction_code, 'US');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.emergency_response, false);
  assert.equal(read.payload.ai_triage, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('safe-rep-'), false);
  assert.equal(hidden.includes('safe-tok-'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  assert.equal(hidden.includes('sandbox-v1'), false);
  const command = await call(env, '/api/app/safeguarding/reports/command?request_id=sgr-art-http01', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'RECEIVED');
  assert.equal(command.payload.concern_category, 'OTHER');
  assert.equal(command.payload.immediate_danger_indicated, false);
  assert.equal(JSON.stringify(command.payload).includes('safe-tok-'), false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded accommodation request is read after the request POST', async () => {
  const {env} = await fixture();
  const requestTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM accommodation_requests`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'acr-boot-00001', handle: 'acr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'acr-login-0001', handle: 'acr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acr-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'acr-art-http01',
    parish_public_id: 'acc-parish-01',
    need_summary: 'Sandbox need',
    preferred_contact: 'IN_APP',
    consent_version: 'sandbox-v1'
  };
  const hebrew = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acr-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await requestTotal(), 0);
  const yiddish = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acr-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await requestTotal(), 0);
  const photo = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acr-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const contact = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acr-ctc-000001', preferred_contact: 'EMAIL'}
  });
  assert.equal(contact.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const blank = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acr-need-00001', need_summary: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const parish = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acr-par-000001', parish_public_id: 'bad'}
  });
  assert.equal(parish.response.status, 400);
  assert.equal(await requestTotal(), 0);
  const created = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await requestTotal(), 1);
  const replay = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await requestTotal(), 1);
  const changedNeed = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, need_summary: 'Changed need'}
  });
  assert.equal(changedNeed.response.status, 409);
  assert.equal(await requestTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'acr-buyer-0001', handle: 'acr-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'acr-blogin-001', handle: 'acr-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'acr-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/accessibility/requests', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'acr-buyer-0002', need_summary: 'Buyer need'}
  });
  assert.equal(buyerPost.response.status, 201);
  assert.equal(await requestTotal(), 2);
  const buyerRead = await call(env, '/api/app/accessibility/requests/recorded?request_id=acr-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/accessibility/requests/recorded?request_id=acr-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/accessibility/requests/recorded?request_id=acr-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/accessibility/requests/recorded?request_id=acr-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SUBMITTED');
  assert.equal(read.payload.preferred_contact, 'IN_APP');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.availability_promised, false);
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('acc-req-'), false);
  assert.equal(hidden.includes('acc-parish'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  assert.equal(hidden.includes('sandbox-v1'), false);
  const command = await call(env, '/api/app/accessibility/requests/command?request_id=acr-art-http01', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'SUBMITTED');
  assert.equal(command.payload.preferred_contact, 'IN_APP');
  assert.equal(command.payload.availability_promised, false);
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded accessible media is read after the media POST', async () => {
  const {env} = await fixture();
  const mediaTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM accessible_media`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'med-boot-00001', handle: 'med-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'med-login-0001', handle: 'med-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'med-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'med-art-http01',
    media_public_id: 'acc-media-0001',
    title: 'Sandbox media',
    language_tag: 'en',
    caption_status: 'PUBLISHED',
    transcript_status: 'NONE',
    media_ref: 'private-ref-01'
  };
  const hebrew = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await mediaTotal(), 0);
  const yiddish = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await mediaTotal(), 0);
  const photo = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const bare = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-bare-00001', caption_status: 'NONE', transcript_status: 'NONE'}
  });
  assert.equal(bare.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const language = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-lang-00001', language_tag: 'EN'}
  });
  assert.equal(language.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const blank = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-ttl-000001', title: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const shortRef = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-ref-000001', media_ref: 'short'}
  });
  assert.equal(shortRef.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const created = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await mediaTotal(), 1);
  const replay = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await mediaTotal(), 1);
  const changedTitle = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed media'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await mediaTotal(), 1);
  const duplicate = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-dup-000001', title: 'Other media'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await mediaTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'med-buyer-0001', handle: 'med-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'med-blogin-001', handle: 'med-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'med-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/accessibility/media', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'med-buyer-0002', media_public_id: 'acc-media-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await mediaTotal(), 1);
  const buyerRead = await call(env, '/api/app/accessibility/media/recorded?request_id=med-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/accessibility/media/recorded?request_id=med-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/accessibility/media/recorded?request_id=med-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const read = await call(env, '/api/app/accessibility/media/recorded?request_id=med-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.language_tag, 'en');
  assert.equal(read.payload.caption_status, 'PUBLISHED');
  assert.equal(read.payload.transcript_status, 'NONE');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('acc-med-'), false);
  assert.equal(hidden.includes('acc-media'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  assert.equal(hidden.includes('private-ref'), false);
  const command = await call(env, '/api/app/accessibility/media/command?request_id=med-art-http01', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.caption_status, 'PUBLISHED');
  assert.equal(command.payload.transcript_status, 'NONE');
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded accessibility fact is read after the fact POST', async () => {
  const {env} = await fixture();
  const factTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM accessibility_facts`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'acc-boot-00001', handle: 'acc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'acc-login-0001', handle: 'acc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'acc-art-http01',
    parish_public_id: 'acc-parish-01',
    feature_category: 'ENTRANCE',
    fact_summary: 'Sandbox fact',
    limitations_note: '',
    verified_on_date: '2026-12-17'
  };
  const hebrew = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await factTotal(), 0);
  const yiddish = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await factTotal(), 0);
  const photo = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await factTotal(), 0);
  const category = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-cat-000001', feature_category: 'BAD'}
  });
  assert.equal(category.response.status, 400);
  assert.equal(await factTotal(), 0);
  const dated = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-date-00001', verified_on_date: 'yesterday'}
  });
  assert.equal(dated.response.status, 400);
  assert.equal(await factTotal(), 0);
  const blank = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-sum-000001', fact_summary: ''}
  });
  assert.equal(blank.response.status, 400);
  assert.equal(await factTotal(), 0);
  const parish = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-par-000001', parish_public_id: 'bad'}
  });
  assert.equal(parish.response.status, 400);
  assert.equal(await factTotal(), 0);
  const created = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await factTotal(), 1);
  const replay = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await factTotal(), 1);
  const changedSummary = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, fact_summary: 'Changed fact'}
  });
  assert.equal(changedSummary.response.status, 409);
  assert.equal(await factTotal(), 1);
  const duplicate = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'acc-dup-000001'}
  });
  assert.equal(duplicate.response.status, 409);
  assert.equal(await factTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'acc-buyer-0001', handle: 'acc-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'acc-blogin-001', handle: 'acc-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'acc-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/accessibility/facts', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'acc-buyer-0002', fact_summary: 'Buyer fact'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await factTotal(), 1);
  const buyerRead = await call(env, '/api/app/accessibility/facts/recorded?request_id=acc-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/accessibility/facts/recorded?request_id=acc-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/accessibility/facts/recorded?request_id=acc-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const photoRead = await call(env, '/api/app/accessibility/facts/recorded?request_id=acc-art-http01&photo=1', {
    token: login.payload.token
  });
  assert.equal(photoRead.response.status, 400);
  const read = await call(env, '/api/app/accessibility/facts/recorded?request_id=acc-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.feature_category, 'ENTRANCE');
  assert.equal(read.payload.verified_on_date, '2026-12-17');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.file_uploaded, false);
  const hidden = JSON.stringify(read.payload);
  assert.equal(hidden.includes('acc-fact-'), false);
  assert.equal(hidden.includes('acc-parish'), false);
  assert.equal(hidden.includes('Sandbox'), false);
  const command = await call(env, '/api/app/accessibility/facts/command?request_id=acc-art-http01', {
    token: login.payload.token
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.payload.status, 'PUBLISHED');
  assert.equal(command.payload.feature_category, 'ENTRANCE');
  assert.equal(JSON.stringify(command.payload).includes('Sandbox'), false);
});

test('recorded artisan work progress is read after the progress POST', async () => {
  const {env} = await fixture();
  const progressTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_work_progress`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'prg-boot-00001', handle: 'prg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prg-login-0001', handle: 'prg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'prg-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'prg-art-http01',
    assignment_id: 'prg-asg-miss1',
    progress_percent: 25
  };
  const hebrew = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prg-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await progressTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prg-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await progressTotal(), 0);
  const photo = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prg-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await progressTotal(), 0);
  const ranked = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prg-rank-00001', public_ranking: true}
  });
  assert.equal(ranked.response.status, 400);
  assert.equal(await progressTotal(), 0);
  const missing = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await progressTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'prg-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const offer = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'prg-asg-000001',
      participant_id: profile.payload.participant_id,
      title: 'Sandbox assignment',
      summary: 'Sandbox note'
    }
  });
  assert.equal(offer.response.status, 201);
  const tooHigh = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'prg-pct-000001',
      assignment_id: offer.payload.assignment_id,
      progress_percent: 101
    }
  });
  assert.equal(tooHigh.response.status, 400);
  assert.equal(await progressTotal(), 0);
  const created = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, assignment_id: offer.payload.assignment_id}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await progressTotal(), 1);
  const replay = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, assignment_id: offer.payload.assignment_id}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await progressTotal(), 1);
  const changedPercent = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, assignment_id: offer.payload.assignment_id, progress_percent: 40}
  });
  assert.equal(changedPercent.response.status, 409);
  assert.equal(await progressTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prg-buyer-0001', handle: 'prg-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prg-blogin-001', handle: 'prg-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'prg-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/progress', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'prg-buyer-0002',
      assignment_id: offer.payload.assignment_id,
      progress_percent: 25
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await progressTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/progress/recorded?request_id=prg-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/progress/recorded?request_id=prg-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/progress/recorded?request_id=prg-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/progress/recorded?request_id=prg-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/progress/recorded?request_id=prg-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'IN_PROGRESS');
  assert.equal(read.payload.public_ranking, false);
  assert.equal(read.payload.file_uploaded, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'prg-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, assignment_id, participant_subject, progress_percent, note_summary, status, faith_scope
     FROM artisan_work_progress`
  ).first();
  assert.equal(stored.status, 'IN_PROGRESS');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(Number(stored.progress_percent), 25);
  assert.equal(stored.note_summary, null);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.assignment_id), false);
  assert.equal(text.includes(stored.participant_subject), false);
  assert.equal(text.includes('25'), false);
  assert.equal(text.includes('artisan-prg-'), false);
  assert.equal(text.includes('artisan-asg-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('Sandbox assignment'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/progress?request_id=prg-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'IN_PROGRESS');
  assert.equal(commandStill.payload.public_ranking, false);
  assert.equal(commandStill.payload.file_uploaded, false);
  assert.equal(commandStill.payload.faith_scope, 'CATHOLIC');
  const commandText = JSON.stringify(commandStill.payload);
  assert.equal(commandText.includes('25'), false);
  assert.equal(commandText.includes(stored.id), false);
  assert.equal(commandText.includes(stored.assignment_id), false);
  assert.equal(commandText.includes(stored.participant_subject), false);
});

test('recorded artisan settlement reconciliation is read after the settlement POST', async () => {
  const {env} = await fixture();
  const settlementTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_settlement_reconciliations`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'set-boot-00001', handle: 'set-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'set-login-0001', handle: 'set-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'set-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'set-art-http01',
    participant_id: 'set-par-miss1',
    agreement_id: 'set-agr-miss1',
    period_label: 'Sandbox period',
    gross_cents: 2500,
    adjustment_cents: 0,
    export_duplicate_guard: 'settle-guard-01'
  };
  const hebrew = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'set-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await settlementTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'set-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await settlementTotal(), 0);
  const photo = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'set-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await settlementTotal(), 0);
  const paid = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'set-pay-000001', live_payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await settlementTotal(), 0);
  const negative = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'set-neg-000001', gross_cents: -1}
  });
  assert.equal(negative.response.status, 400);
  assert.equal(await settlementTotal(), 0);
  const missing = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await settlementTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'set-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const missingAgreement = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'set-agr-000001', participant_id: profile.payload.participant_id}
  });
  assert.equal(missingAgreement.response.status, 404);
  assert.equal(await settlementTotal(), 0);
  const agreement = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'set-agr-000002',
      participant_id: profile.payload.participant_id,
      agreement_type: 'EMPLOYMENT',
      label: 'Sandbox agreement',
      currency: 'USD',
      rate_cents: 2500,
      effective_from: 1700000000
    }
  });
  assert.equal(agreement.response.status, 201);
  const created = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await settlementTotal(), 1);
  const replay = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await settlementTotal(), 1);
  const changedPeriod = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id,
      period_label: 'Changed period'
    }
  });
  assert.equal(changedPeriod.response.status, 409);
  assert.equal(await settlementTotal(), 1);
  const second = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'set-art-http02',
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id,
      period_label: 'Sandbox period',
      gross_cents: 2500,
      adjustment_cents: 0,
      export_duplicate_guard: 'settle-guard-01'
    }
  });
  assert.equal(second.response.status, 409);
  assert.equal(await settlementTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'set-buyer-0001', handle: 'set-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'set-blogin-001', handle: 'set-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'set-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/settlements', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'set-buyer-0002',
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id,
      period_label: 'Sandbox period',
      gross_cents: 2500,
      adjustment_cents: 0,
      export_duplicate_guard: 'settle-guard-02'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await settlementTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/settlements/recorded?request_id=set-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/settlements/recorded?request_id=set-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/settlements/recorded?request_id=set-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/settlements/recorded?request_id=set-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/settlements/recorded?request_id=set-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'RECONCILED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_payment_executed, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'set-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, agreement_id, period_label, gross_cents, adjustment_cents, status, export_duplicate_guard, faith_scope
     FROM artisan_settlement_reconciliations`
  ).first();
  assert.equal(stored.status, 'RECONCILED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(Number(stored.gross_cents), 2500);
  assert.equal(Number(stored.adjustment_cents), 0);
  assert.equal(stored.period_label, 'Sandbox period');
  assert.equal(stored.export_duplicate_guard, 'settle-guard-01');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.agreement_id), false);
  assert.equal(text.includes(stored.period_label), false);
  assert.equal(text.includes(stored.export_duplicate_guard), false);
  assert.equal(text.includes('2500'), false);
  assert.equal(text.includes('artisan-set-'), false);
  assert.equal(text.includes('artisan-agr-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('Sandbox agreement'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/settlements?request_id=set-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'RECONCILED');
  assert.equal(commandStill.payload.faith_scope, 'CATHOLIC');
  assert.equal(commandStill.payload.live_payment_executed, false);
  const commandText = JSON.stringify(commandStill.payload);
  assert.equal(commandText.includes('2500'), false);
  assert.equal(commandText.includes(stored.period_label), false);
  assert.equal(commandText.includes(stored.export_duplicate_guard), false);
  assert.equal(commandText.includes(stored.id), false);
  assert.equal(commandText.includes(stored.participant_id), false);
  assert.equal(commandText.includes(stored.agreement_id), false);
});

test('recorded artisan privacy incident is read after the incident POST', async () => {
  const {env} = await fixture();
  const incidentTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_privacy_incidents`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'prv-boot-00001', handle: 'prv-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prv-login-0001', handle: 'prv-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'prv-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'prv-art-http01',
    summary: 'Sandbox incident'
  };
  const hebrew = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await incidentTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await incidentTotal(), 0);
  const photo = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await incidentTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-mail-00001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await incidentTotal(), 0);
  const empty = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-sum-000001', summary: ''}
  });
  assert.equal(empty.response.status, 400);
  assert.equal(await incidentTotal(), 0);
  const created = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await incidentTotal(), 1);
  const replay = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await incidentTotal(), 1);
  const changedSummary = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, summary: 'Changed incident'}
  });
  assert.equal(changedSummary.response.status, 409);
  assert.equal(await incidentTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prv-buyer-0001', handle: 'prv-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prv-blogin-001', handle: 'prv-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'prv-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/incidents', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'prv-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await incidentTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/incidents/recorded?request_id=prv-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/incidents/recorded?request_id=prv-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/incidents/recorded?request_id=prv-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/incidents/recorded?request_id=prv-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/incidents/recorded?request_id=prv-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ROUTED');
  assert.equal(read.payload.human_appeal_available, true);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.participant_attached, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'prv-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, summary, status, human_appeal_available, faith_scope
     FROM artisan_privacy_incidents`
  ).first();
  assert.equal(stored.status, 'ROUTED');
  assert.equal(stored.participant_id, null);
  assert.equal(Number(stored.human_appeal_available), 1);
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.summary, 'Sandbox incident');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.summary), false);
  assert.equal(text.includes('artisan-prv-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/incidents?request_id=prv-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'ROUTED');
  assert.equal(commandStill.payload.human_appeal_available, true);
  assert.equal(commandStill.payload.faith_scope, 'CATHOLIC');
  const commandText = JSON.stringify(commandStill.payload);
  assert.equal(commandText.includes(stored.summary), false);
  assert.equal(commandText.includes(stored.id), false);
});

test('recorded artisan material reservation is read after the material POST', async () => {
  const {env} = await fixture();
  const reservationTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_material_reservations`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'mat-boot-00001', handle: 'mat-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'mat-login-0001', handle: 'mat-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'mat-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'mat-art-http01',
    template_id: 'mat-tpl-miss1',
    sku_label: 'Sandbox sku',
    quantity: 1
  };
  const hebrew = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mat-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await reservationTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mat-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await reservationTotal(), 0);
  const photo = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mat-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await reservationTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mat-mail-00001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await reservationTotal(), 0);
  const zero = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mat-qty-000001', quantity: 0}
  });
  assert.equal(zero.response.status, 400);
  assert.equal(await reservationTotal(), 0);
  const missing = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await reservationTotal(), 0);
  const template = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'mat-tpl-000001',
      title: 'Sandbox template',
      content_classification: 'NEUTRAL',
      steps_summary: 'Sandbox steps',
      kit_items_summary: 'Sandbox kit',
      accommodations_summary: 'Sandbox access'
    }
  });
  assert.equal(template.response.status, 201);
  const created = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, template_id: template.payload.template_id}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await reservationTotal(), 1);
  const replay = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, template_id: template.payload.template_id}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await reservationTotal(), 1);
  const changedSku = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, template_id: template.payload.template_id, sku_label: 'Changed sku'}
  });
  assert.equal(changedSku.response.status, 409);
  assert.equal(await reservationTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'mat-buyer-0001', handle: 'mat-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'mat-blogin-001', handle: 'mat-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'mat-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/materials', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'mat-buyer-0002', template_id: template.payload.template_id}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await reservationTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/materials/recorded?request_id=mat-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/materials/recorded?request_id=mat-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/materials/recorded?request_id=mat-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/materials/recorded?request_id=mat-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/materials/recorded?request_id=mat-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'RESERVED');
  assert.equal(read.payload.quantity, 1);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.assignment_attached, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'mat-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, template_id, assignment_id, sku_label, quantity, status, faith_scope
     FROM artisan_material_reservations`
  ).first();
  assert.equal(stored.status, 'RESERVED');
  assert.equal(Number(stored.quantity), 1);
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.assignment_id, null);
  assert.equal(stored.sku_label, 'Sandbox sku');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.template_id), false);
  assert.equal(text.includes(stored.sku_label), false);
  assert.equal(text.includes('artisan-mat-'), false);
  assert.equal(text.includes('artisan-tpl-'), false);
  assert.equal(text.includes('Sandbox template'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/materials?request_id=mat-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'RESERVED');
  assert.equal(commandStill.payload.quantity, 1);
  assert.equal(commandStill.payload.faith_scope, 'CATHOLIC');
  const commandText = JSON.stringify(commandStill.payload);
  assert.equal(commandText.includes(stored.sku_label), false);
  assert.equal(commandText.includes(stored.id), false);
  assert.equal(commandText.includes(stored.template_id), false);
});

test('recorded artisan assignment template is read after the template POST', async () => {
  const {env} = await fixture();
  const templateTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_assignment_templates`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'tpl-boot-00001', handle: 'tpl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tpl-login-0001', handle: 'tpl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tpl-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'tpl-art-http01',
    title: 'Sandbox template',
    content_classification: 'NEUTRAL',
    steps_summary: 'Sandbox steps',
    kit_items_summary: 'Sandbox kit',
    accommodations_summary: 'Sandbox access'
  };
  const hebrew = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tpl-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await templateTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tpl-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await templateTotal(), 0);
  const jewish = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tpl-cls-000001', content_classification: 'JEWISH'}
  });
  assert.equal(jewish.response.status, 403);
  assert.equal(await templateTotal(), 0);
  const photo = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tpl-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await templateTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tpl-mail-00001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await templateTotal(), 0);
  const empty = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tpl-title-0001', title: ''}
  });
  assert.equal(empty.response.status, 400);
  assert.equal(await templateTotal(), 0);
  const created = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await templateTotal(), 1);
  const replay = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await templateTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed template'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await templateTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'tpl-buyer-0001', handle: 'tpl-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tpl-blogin-001', handle: 'tpl-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'tpl-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/templates', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'tpl-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await templateTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/templates/recorded?request_id=tpl-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/templates/recorded?request_id=tpl-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/templates/recorded?request_id=tpl-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/templates/recorded?request_id=tpl-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/templates/recorded?request_id=tpl-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'APPROVED');
  assert.equal(read.payload.content_classification, 'NEUTRAL');
  assert.equal(read.payload.template_version, 1);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'tpl-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, title, content_classification, steps_summary, kit_items_summary, accommodations_summary, status, template_version, faith_scope
     FROM artisan_assignment_templates`
  ).first();
  assert.equal(stored.status, 'APPROVED');
  assert.equal(stored.content_classification, 'NEUTRAL');
  assert.equal(Number(stored.template_version), 1);
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.title, 'Sandbox template');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.steps_summary), false);
  assert.equal(text.includes(stored.kit_items_summary), false);
  assert.equal(text.includes(stored.accommodations_summary), false);
  assert.equal(text.includes('artisan-tpl-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  assert.equal(text.includes('JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/templates?request_id=tpl-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'APPROVED');
  assert.equal(commandStill.payload.content_classification, 'NEUTRAL');
  assert.equal(commandStill.payload.template_version, 1);
  assert.equal(commandStill.payload.faith_scope, 'CATHOLIC');
  const commandText = JSON.stringify(commandStill.payload);
  assert.equal(commandText.includes(stored.title), false);
  assert.equal(commandText.includes(stored.steps_summary), false);
  assert.equal(commandText.includes(stored.id), false);
});

test('recorded artisan earnings entry is read after the earnings POST', async () => {
  const {env} = await fixture();
  const earningsTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_earnings_entries`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ern-boot-00001', handle: 'ern-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ern-login-0001', handle: 'ern-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ern-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'ern-art-http01',
    participant_id: 'ern-par-miss1',
    agreement_id: 'ern-agr-miss1',
    source_type: 'TIME',
    source_id: 'earn-src-0001',
    amount_cents: 2500,
    plain_status: 'Sandbox pending'
  };
  const hebrew = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ern-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await earningsTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ern-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await earningsTotal(), 0);
  const photo = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ern-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await earningsTotal(), 0);
  const payroll = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ern-pay-000001', live_payroll_executed: true}
  });
  assert.equal(payroll.response.status, 400);
  assert.equal(await earningsTotal(), 0);
  const invalidSource = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ern-src-000001', source_type: 'WAGE'}
  });
  assert.equal(invalidSource.response.status, 400);
  assert.equal(await earningsTotal(), 0);
  const invalidAmount = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ern-amt-000001', amount_cents: 100000001}
  });
  assert.equal(invalidAmount.response.status, 400);
  assert.equal(await earningsTotal(), 0);
  const missing = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await earningsTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ern-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const agreement = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ern-agr-000001',
      participant_id: profile.payload.participant_id,
      agreement_type: 'EMPLOYMENT',
      label: 'Sandbox agreement',
      currency: 'USD',
      rate_cents: 2500,
      effective_from: 1700000000
    }
  });
  assert.equal(agreement.response.status, 201);
  const created = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await earningsTotal(), 1);
  const replay = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await earningsTotal(), 1);
  const changedAmount = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id,
      amount_cents: 2600
    }
  });
  assert.equal(changedAmount.response.status, 409);
  assert.equal(await earningsTotal(), 1);
  const second = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ern-art-http02',
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id,
      source_type: 'TIME',
      source_id: 'earn-src-0001',
      amount_cents: 2500,
      plain_status: 'Sandbox pending'
    }
  });
  assert.equal(second.response.status, 409);
  assert.equal(await earningsTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ern-buyer-0001', handle: 'ern-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ern-blogin-001', handle: 'ern-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ern-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/earnings', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ern-buyer-0002',
      participant_id: profile.payload.participant_id,
      agreement_id: agreement.payload.agreement_id,
      source_type: 'TIME',
      source_id: 'earn-src-0002',
      amount_cents: 2500,
      plain_status: 'Sandbox pending'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await earningsTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/earnings/recorded?request_id=ern-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/earnings/recorded?request_id=ern-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/earnings/recorded?request_id=ern-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/earnings/recorded?request_id=ern-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/earnings/recorded?request_id=ern-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PENDING');
  assert.equal(read.payload.source_type, 'TIME');
  assert.equal(read.payload.currency, 'USD');
  assert.equal(read.payload.content_version, 1);
  assert.equal(read.payload.verified_paid, false);
  assert.equal(read.payload.live_payroll_executed, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'ern-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, agreement_id, source_type, source_id, amount_cents, currency, status, plain_status, content_version
     FROM artisan_earnings_entries`
  ).first();
  assert.equal(stored.status, 'PENDING');
  assert.equal(stored.source_type, 'TIME');
  assert.equal(stored.source_id, 'earn-src-0001');
  assert.equal(Number(stored.amount_cents), 2500);
  assert.equal(stored.currency, 'USD');
  assert.equal(Number(stored.content_version), 1);
  assert.equal(stored.plain_status, 'Sandbox pending');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.agreement_id), false);
  assert.equal(text.includes(stored.source_id), false);
  assert.equal(text.includes(stored.plain_status), false);
  assert.equal(text.includes('2500'), false);
  assert.equal(text.includes('artisan-earn-'), false);
  assert.equal(text.includes('artisan-agr-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('Sandbox agreement'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/earnings?request_id=ern-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'PENDING');
  assert.equal(commandStill.payload.source_type, 'TIME');
  assert.equal(commandStill.payload.verified_paid, false);
  assert.equal(commandStill.payload.live_payroll_executed, false);
  const commandText = JSON.stringify(commandStill.payload);
  assert.equal(commandText.includes(stored.plain_status), false);
  assert.equal(commandText.includes('2500'), false);
  assert.equal(commandText.includes(stored.id), false);
  assert.equal(commandText.includes(stored.participant_id), false);
  assert.equal(commandText.includes(stored.agreement_id), false);
  assert.equal(commandText.includes(stored.source_id), false);
});

test('recorded artisan agreement is read after the agreement POST', async () => {
  const {env} = await fixture();
  const agreementTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_agreements`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'agr-boot-00001', handle: 'agr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'agr-login-0001', handle: 'agr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'agr-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'agr-art-http01',
    participant_id: 'agr-par-miss1',
    agreement_type: 'EMPLOYMENT',
    label: 'Sandbox agreement',
    currency: 'USD',
    rate_cents: 2500,
    effective_from: 1700000000
  };
  const hebrew = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'agr-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await agreementTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'agr-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await agreementTotal(), 0);
  const photo = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'agr-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await agreementTotal(), 0);
  const payroll = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'agr-pay-000001', live_payroll_executed: true}
  });
  assert.equal(payroll.response.status, 400);
  assert.equal(await agreementTotal(), 0);
  const invalidType = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'agr-type-00001', agreement_type: 'EMPLOYEE'}
  });
  assert.equal(invalidType.response.status, 400);
  assert.equal(await agreementTotal(), 0);
  const missing = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await agreementTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'agr-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const created = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, participant_id: profile.payload.participant_id}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await agreementTotal(), 1);
  const replay = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, participant_id: profile.payload.participant_id}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await agreementTotal(), 1);
  const changedLabel = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, participant_id: profile.payload.participant_id, label: 'Changed agreement'}
  });
  assert.equal(changedLabel.response.status, 409);
  assert.equal(await agreementTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'agr-buyer-0001', handle: 'agr-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'agr-blogin-001', handle: 'agr-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'agr-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/agreements', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'agr-buyer-0002', participant_id: profile.payload.participant_id}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await agreementTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/agreements/recorded?request_id=agr-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/agreements/recorded?request_id=agr-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/agreements/recorded?request_id=agr-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/agreements/recorded?request_id=agr-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/agreements/recorded?request_id=agr-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.agreement_type, 'EMPLOYMENT');
  assert.equal(read.payload.currency, 'USD');
  assert.equal(read.payload.content_version, 1);
  assert.equal(read.payload.live_payroll_executed, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'agr-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, agreement_type, label, currency, rate_cents, effective_from, content_version
     FROM artisan_agreements`
  ).first();
  assert.equal(stored.agreement_type, 'EMPLOYMENT');
  assert.equal(stored.currency, 'USD');
  assert.equal(Number(stored.rate_cents), 2500);
  assert.equal(Number(stored.effective_from), 1700000000);
  assert.equal(Number(stored.content_version), 1);
  assert.equal(stored.label, 'Sandbox agreement');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.label), false);
  assert.equal(text.includes('2500'), false);
  assert.equal(text.includes('1700000000'), false);
  assert.equal(text.includes('artisan-agr-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/agreements?request_id=agr-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.agreement_type, 'EMPLOYMENT');
  assert.equal(commandStill.payload.currency, 'USD');
  assert.equal(commandStill.payload.content_version, 1);
  assert.equal(commandStill.payload.live_payroll_executed, false);
  const commandText = JSON.stringify(commandStill.payload);
  assert.equal(commandText.includes(stored.label), false);
  assert.equal(commandText.includes('2500'), false);
  assert.equal(commandText.includes(stored.id), false);
  assert.equal(commandText.includes(stored.participant_id), false);
});

test('recorded artisan support message is read after the message POST', async () => {
  const {env} = await fixture();
  const messageTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_support_messages`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'smsg-boot-0001', handle: 'smsg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'smsg-login-001', handle: 'smsg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'smsg-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'smsg-art-http01',
    grant_id: 'smsg-grt-miss1',
    body_summary: 'Sandbox message'
  };
  const hebrew = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'smsg-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await messageTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'smsg-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await messageTotal(), 0);
  const photo = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'smsg-photo-001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await messageTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'smsg-mail-0001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await messageTotal(), 0);
  const empty = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'smsg-empty-001', body_summary: ''}
  });
  assert.equal(empty.response.status, 400);
  assert.equal(await messageTotal(), 0);
  const missing = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await messageTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'smsg-prof-0001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const grant = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'smsg-grant-001',
      participant_id: profile.payload.participant_id,
      support_subject: 'support-subject-01'
    }
  });
  assert.equal(grant.response.status, 201);
  const created = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, grant_id: grant.payload.grant_id}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await messageTotal(), 1);
  const replay = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, grant_id: grant.payload.grant_id}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await messageTotal(), 1);
  const changedBody = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, grant_id: grant.payload.grant_id, body_summary: 'Changed message'}
  });
  assert.equal(changedBody.response.status, 409);
  assert.equal(await messageTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'smsg-buyer-001', handle: 'smsg-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'smsg-blogin-01', handle: 'smsg-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'smsg-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/support-messages', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'smsg-buyer-002', grant_id: grant.payload.grant_id}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await messageTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/support-messages/recorded?request_id=smsg-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/support-messages/recorded?request_id=smsg-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/support-messages/recorded?request_id=smsg-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/support-messages/recorded?request_id=smsg-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/support-messages/recorded?request_id=smsg-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.notification_status, 'QUEUED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'smsg-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, grant_id, participant_id, body_summary, notification_status, faith_scope
     FROM artisan_support_messages`
  ).first();
  assert.equal(stored.notification_status, 'QUEUED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.body_summary, 'Sandbox message');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.grant_id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.body_summary), false);
  assert.equal(text.includes('artisan-smsg-'), false);
  assert.equal(text.includes('artisan-sgr-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/support-messages?request_id=smsg-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.notification_status, 'QUEUED');
  assert.equal(commandStill.payload.faith_scope, 'CATHOLIC');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.body_summary), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.grant_id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.participant_id), false);
});

test('recorded artisan support grant is read after the grant POST', async () => {
  const {env} = await fixture();
  const grantTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_support_grants`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sgr-boot-00001', handle: 'sgr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sgr-login-0001', handle: 'sgr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sgr-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'sgr-art-http01',
    participant_id: 'sgr-par-miss1',
    support_subject: 'support-subject-01'
  };
  const hebrew = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await grantTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await grantTotal(), 0);
  const photo = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-mail-00001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const invalidSubject = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sgr-subj-00001', support_subject: 'bad'}
  });
  assert.equal(invalidSubject.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const missing = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await grantTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sgr-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const created = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, participant_id: profile.payload.participant_id}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await grantTotal(), 1);
  const replay = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, participant_id: profile.payload.participant_id}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await grantTotal(), 1);
  const changedSubject = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: login.payload.token,
    body: {
      ...body,
      participant_id: profile.payload.participant_id,
      support_subject: 'support-subject-02'
    }
  });
  assert.equal(changedSubject.response.status, 409);
  assert.equal(await grantTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sgr-buyer-0001', handle: 'sgr-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sgr-blogin-001', handle: 'sgr-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sgr-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/support-grants', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sgr-buyer-0002',
      participant_id: profile.payload.participant_id,
      support_subject: 'support-subject-09'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await grantTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/support-grants/recorded?request_id=sgr-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/support-grants/recorded?request_id=sgr-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/support-grants/recorded?request_id=sgr-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/support-grants/recorded?request_id=sgr-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/support-grants/recorded?request_id=sgr-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'sgr-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, support_subject, status, faith_scope
     FROM artisan_support_grants`
  ).first();
  assert.equal(stored.status, 'ACTIVE');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.support_subject, 'support-subject-01');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.support_subject), false);
  assert.equal(text.includes('artisan-sgr-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/support-grants?request_id=sgr-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'ACTIVE');
  assert.equal(commandStill.payload.faith_scope, 'CATHOLIC');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.support_subject), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.participant_id), false);
});

test('recorded artisan benefits referral is read after the referral POST', async () => {
  const {env} = await fixture();
  const referralTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_benefits_referrals`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'brf-boot-00001', handle: 'brf-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'brf-login-0001', handle: 'brf-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'brf-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'brf-art-http01',
    counselor_label: 'Sandbox counselor'
  };
  const hebrew = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'brf-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await referralTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'brf-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await referralTotal(), 0);
  const photo = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'brf-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await referralTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'brf-mail-00001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await referralTotal(), 0);
  const decided = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'brf-elig-00001', eligibility_decided: true}
  });
  assert.equal(decided.response.status, 409);
  assert.equal(await referralTotal(), 0);
  const missing = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await referralTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'brf-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const created = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await referralTotal(), 1);
  const replay = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await referralTotal(), 1);
  const changedLabel = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, counselor_label: 'Changed counselor'}
  });
  assert.equal(changedLabel.response.status, 409);
  assert.equal(await referralTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'brf-buyer-0001', handle: 'brf-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'brf-blogin-001', handle: 'brf-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'brf-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/benefits/referrals', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'brf-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await referralTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/benefits/referrals/recorded?request_id=brf-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/benefits/referrals/recorded?request_id=brf-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/benefits/referrals/recorded?request_id=brf-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/benefits/referrals/recorded?request_id=brf-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/benefits/referrals/recorded?request_id=brf-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'QUEUED');
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.eligibility_decided, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'brf-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, resource_id, counselor_label, status, live_email_sent, eligibility_decided
     FROM artisan_benefits_referrals`
  ).first();
  assert.equal(stored.status, 'QUEUED');
  assert.equal(stored.resource_id, null);
  assert.equal(Number(stored.live_email_sent), 0);
  assert.equal(Number(stored.eligibility_decided), 0);
  assert.equal(stored.counselor_label, 'Sandbox counselor');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.counselor_label), false);
  assert.equal(text.includes('artisan-benref-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/benefits/referrals?request_id=brf-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'QUEUED');
  assert.equal(commandStill.payload.eligibility_decided, false);
  assert.equal(commandStill.payload.live_email_sent, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.counselor_label), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.participant_id), false);
});

test('recorded artisan portfolio item is read after the portfolio POST', async () => {
  const {env} = await fixture();
  const itemTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_portfolio_items`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'pfo-boot-00001', handle: 'pfo-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'pfo-login-0001', handle: 'pfo-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'pfo-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'pfo-art-http01',
    participant_id: 'pfo-par-miss1',
    title: 'Sandbox portfolio',
    object_key: 'private-ref-01'
  };
  const hebrew = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pfo-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await itemTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pfo-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await itemTotal(), 0);
  const photo = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pfo-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await itemTotal(), 0);
  const file = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pfo-file-00001', file: 'shot.png'}
  });
  assert.equal(file.response.status, 400);
  assert.equal(await itemTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pfo-mail-00001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await itemTotal(), 0);
  const storedLive = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pfo-live-00001', live_storage: true}
  });
  assert.equal(storedLive.response.status, 400);
  assert.equal(await itemTotal(), 0);
  const badKey = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pfo-key-000001', object_key: 'bad'}
  });
  assert.equal(badKey.response.status, 400);
  assert.equal(await itemTotal(), 0);
  const missing = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await itemTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'pfo-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  body.participant_id = profile.payload.participant_id;
  const created = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await itemTotal(), 1);
  const replay = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await itemTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed portfolio'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await itemTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pfo-buyer-0001', handle: 'pfo-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'pfo-blogin-001', handle: 'pfo-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'pfo-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/portfolio', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'pfo-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await itemTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/portfolio/recorded?request_id=pfo-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/portfolio/recorded?request_id=pfo-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/portfolio/recorded?request_id=pfo-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/portfolio/recorded?request_id=pfo-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/portfolio/recorded?request_id=pfo-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.visibility, 'PRIVATE');
  assert.equal(read.payload.public_consent, false);
  assert.equal(read.payload.file_uploaded, false);
  assert.equal(read.payload.live_storage, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'pfo-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, title, object_key, visibility, public_consent, storefront_target
     FROM artisan_portfolio_items`
  ).first();
  assert.equal(stored.visibility, 'PRIVATE');
  assert.equal(Number(stored.public_consent), 0);
  assert.equal(stored.storefront_target, null);
  assert.equal(stored.title, 'Sandbox portfolio');
  assert.equal(stored.object_key, 'private-ref-01');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.object_key), false);
  assert.equal(text.includes('artisan-pfo-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/portfolio?request_id=pfo-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.visibility, 'PRIVATE');
  assert.equal(commandStill.payload.public_consent, false);
  assert.equal(commandStill.payload.file_uploaded, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.object_key), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan recognition is read after the recognition POST', async () => {
  const {env} = await fixture();
  const recognitionTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_recognitions`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rec-boot-00001', handle: 'rec-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rec-login-0001', handle: 'rec-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rec-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'rec-art-http01',
    participant_id: 'rec-par-miss1',
    title: 'Sandbox recognition',
    body_summary: 'Sandbox body'
  };
  const hebrew = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rec-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await recognitionTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rec-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await recognitionTotal(), 0);
  const photo = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rec-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await recognitionTotal(), 0);
  const emailed = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rec-mail-00001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await recognitionTotal(), 0);
  const ranked = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rec-rank-00001', comparison_rank: 1}
  });
  assert.equal(ranked.response.status, 400);
  assert.equal(await recognitionTotal(), 0);
  const missing = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await recognitionTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rec-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  body.participant_id = profile.payload.participant_id;
  const created = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await recognitionTotal(), 1);
  const replay = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await recognitionTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed recognition'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await recognitionTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rec-buyer-0001', handle: 'rec-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rec-blogin-001', handle: 'rec-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rec-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/recognitions', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'rec-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await recognitionTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/recognitions/recorded?request_id=rec-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/recognitions/recorded?request_id=rec-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/recognitions/recorded?request_id=rec-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/recognitions/recorded?request_id=rec-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/recognitions/recorded?request_id=rec-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OFFERED');
  assert.equal(read.payload.public_share_consent, false);
  assert.equal(read.payload.punitive_comparison, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'rec-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, title, body_summary, status, public_share_consent, comparison_rank
     FROM artisan_recognitions`
  ).first();
  assert.equal(stored.status, 'OFFERED');
  assert.equal(Number(stored.public_share_consent), 0);
  assert.equal(stored.comparison_rank, null);
  assert.equal(stored.title, 'Sandbox recognition');
  assert.equal(stored.body_summary, 'Sandbox body');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.body_summary), false);
  assert.equal(text.includes('artisan-rec-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/recognitions?request_id=rec-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OFFERED');
  assert.equal(commandStill.payload.public_share_consent, false);
  assert.equal(commandStill.payload.punitive_comparison, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.body_summary), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan independent arrangement is read after the arrangement POST', async () => {
  const {env} = await fixture();
  const arrangementTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_independent_arrangements`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ind-boot-00001', handle: 'ind-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ind-login-0001', handle: 'ind-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ind-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {request_id: 'ind-art-http01', label: 'Sandbox arrangement'};
  const hebrew = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ind-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await arrangementTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ind-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await arrangementTotal(), 0);
  const photo = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ind-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await arrangementTotal(), 0);
  const missing = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ind-miss-00001'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await arrangementTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ind-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const employed = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ind-emp-000001', classification: 'EMPLOYEE'}
  });
  assert.equal(employed.response.status, 400);
  assert.equal(await arrangementTotal(), 0);
  const paid = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ind-pay-000001', live_payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await arrangementTotal(), 0);
  const created = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await arrangementTotal(), 1);
  const replay = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await arrangementTotal(), 1);
  const changedLabel = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, label: 'Changed arrangement'}
  });
  assert.equal(changedLabel.response.status, 409);
  assert.equal(await arrangementTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ind-buyer-0001', handle: 'ind-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ind-blogin-001', handle: 'ind-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ind-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/independent-agreements', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'ind-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await arrangementTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/independent-agreements/recorded?request_id=ind-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/independent-agreements/recorded?request_id=ind-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/independent-agreements/recorded?request_id=ind-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/independent-agreements/recorded?request_id=ind-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/independent-agreements/recorded?request_id=ind-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.classification, 'INDEPENDENT');
  assert.equal(read.payload.storefront_key, 'UNASSIGNED');
  assert.equal(read.payload.catalog_assigned, false);
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.live_payment_executed, false);
  assert.equal(read.payload.employment_mixed, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'ind-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, label, created_by_subject, status, storefront_key, catalog_assigned
     FROM artisan_independent_arrangements`
  ).first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(stored.storefront_key, 'UNASSIGNED');
  assert.equal(Number(stored.catalog_assigned), 0);
  assert.equal(stored.label, 'Sandbox arrangement');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.label), false);
  assert.equal(text.includes(stored.created_by_subject), false);
  assert.equal(text.includes('artisan-ind-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/independent-agreements?request_id=ind-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.storefront_key, 'UNASSIGNED');
  assert.equal(commandStill.payload.catalog_assigned, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.label), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.participant_id), false);
});

test('recorded artisan skills progress is read after the progress POST', async () => {
  const {env} = await fixture();
  const progressTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_skills_module_progress`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'skg-boot-00001', handle: 'skg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skg-login-0001', handle: 'skg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skg-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const missingParticipant = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'skg-miss-00001', enrollment_id: 'skg-enr-miss1', module_id: 'skg-mod-miss1', status: 'STARTED'}
  });
  assert.equal(missingParticipant.response.status, 404);
  assert.equal(await progressTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skg-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const body = {
    request_id: 'skg-art-http01',
    enrollment_id: 'skg-enr-miss1',
    module_id: 'skg-mod-miss1',
    status: 'STARTED'
  };
  const hebrew = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skg-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await progressTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skg-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await progressTotal(), 0);
  const photo = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skg-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await progressTotal(), 0);
  const missingEnrollment = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missingEnrollment.response.status, 404);
  assert.equal(await progressTotal(), 0);
  const published = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skg-prg-000001',
      title: 'Sandbox program',
      summary: 'Sandbox summary',
      accessibility_notes: 'Sandbox notes'
    }
  });
  assert.equal(published.response.status, 201);
  const enrolled = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'skg-enr-000001', program_id: published.payload.program_id}
  });
  assert.equal(enrolled.response.status, 201);
  body.enrollment_id = enrolled.payload.enrollment_id;
  const missingModule = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missingModule.response.status, 404);
  assert.equal(await progressTotal(), 0);
  const moduleRow = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skg-mod-000001',
      program_id: published.payload.program_id,
      step_order: 1,
      title: 'Sandbox module',
      body_summary: 'Sandbox body'
    }
  });
  assert.equal(moduleRow.response.status, 201);
  body.module_id = moduleRow.payload.module_id;
  const graded = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skg-grade-0001', grade_score: 1}
  });
  assert.equal(graded.response.status, 400);
  assert.equal(await progressTotal(), 0);
  const created = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await progressTotal(), 1);
  const replay = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await progressTotal(), 1);
  const changedStatus = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, status: 'COMPLETED'}
  });
  assert.equal(changedStatus.response.status, 409);
  assert.equal(await progressTotal(), 1);
  const second = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skg-art-http02'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await progressTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'skg-buyer-0001', handle: 'skg-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skg-blogin-001', handle: 'skg-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'skg-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/skills/progress', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'skg-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await progressTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/skills/progress/recorded?request_id=skg-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/skills/progress/recorded?request_id=skg-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/skills/progress/recorded?request_id=skg-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/skills/progress/recorded?request_id=skg-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/skills/progress/recorded?request_id=skg-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'STARTED');
  assert.equal(read.payload.reviewed_by_staff, false);
  assert.equal(read.payload.grade_recorded, false);
  assert.equal(read.payload.punitive_grading, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'skg-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, enrollment_id, module_id, status, reviewed_by_staff, review_note, grade_score
     FROM artisan_skills_module_progress`
  ).first();
  assert.equal(stored.status, 'STARTED');
  assert.equal(Number(stored.reviewed_by_staff), 0);
  assert.equal(stored.review_note, null);
  assert.equal(stored.grade_score, null);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.enrollment_id), false);
  assert.equal(text.includes(stored.module_id), false);
  assert.equal(text.includes('artisan-skg-'), false);
  assert.equal(text.includes('artisan-ske-'), false);
  assert.equal(text.includes('artisan-skm-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('Sandbox program'), false);
  assert.equal(text.includes('Sandbox module'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/skills/progress?request_id=skg-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'STARTED');
  assert.equal(commandStill.payload.punitive_grading, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.enrollment_id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.module_id), false);
});

test('recorded artisan skills enrollment is read after the enrollment POST', async () => {
  const {env} = await fixture();
  const enrollmentTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_skills_enrollments`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ske-boot-00001', handle: 'ske-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ske-login-0001', handle: 'ske-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ske-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const missingParticipant = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ske-miss-00001', program_id: 'ske-prg-miss1'}
  });
  assert.equal(missingParticipant.response.status, 404);
  assert.equal(await enrollmentTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ske-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const body = {request_id: 'ske-art-http01', program_id: 'ske-prg-miss1'};
  const hebrew = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ske-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await enrollmentTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ske-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await enrollmentTotal(), 0);
  const photo = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ske-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await enrollmentTotal(), 0);
  const missingProgram = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missingProgram.response.status, 404);
  assert.equal(await enrollmentTotal(), 0);
  const published = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ske-prg-000001',
      title: 'Sandbox program',
      summary: 'Sandbox summary',
      accessibility_notes: 'Sandbox notes'
    }
  });
  assert.equal(published.response.status, 201);
  body.program_id = published.payload.program_id;
  const created = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await enrollmentTotal(), 1);
  const replay = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await enrollmentTotal(), 1);
  const second = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ske-art-http02'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await enrollmentTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ske-buyer-0001', handle: 'ske-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ske-blogin-001', handle: 'ske-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ske-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/skills/enrollments', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'ske-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await enrollmentTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/skills/enrollments/recorded?request_id=ske-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/skills/enrollments/recorded?request_id=ske-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/skills/enrollments/recorded?request_id=ske-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/skills/enrollments/recorded?request_id=ske-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/skills/enrollments/recorded?request_id=ske-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ENROLLED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'ske-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, program_id, participant_id, status, faith_scope FROM artisan_skills_enrollments`
  ).first();
  assert.equal(stored.status, 'ENROLLED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.program_id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes('artisan-ske-'), false);
  assert.equal(text.includes('artisan-skp-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('Sandbox program'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/skills/enrollments?request_id=ske-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'ENROLLED');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.program_id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.participant_id), false);
});

test('recorded artisan skills module is read after the module POST', async () => {
  const {env} = await fixture();
  const moduleTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_skills_modules`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'skm-boot-00001', handle: 'skm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skm-login-0001', handle: 'skm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skm-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skm-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const body = {
    request_id: 'skm-art-http01',
    program_id: 'skm-prg-miss1',
    step_order: 1,
    title: 'Sandbox module',
    body_summary: 'Sandbox body'
  };
  const hebrew = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skm-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skm-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const photo = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skm-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const missing = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await moduleTotal(), 0);
  const published = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skm-prg-000001',
      title: 'Sandbox program',
      summary: 'Sandbox summary',
      accessibility_notes: 'Sandbox notes'
    }
  });
  assert.equal(published.response.status, 201);
  body.program_id = published.payload.program_id;
  const badStep = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skm-step-00001', step_order: 0}
  });
  assert.equal(badStep.response.status, 400);
  assert.equal(await moduleTotal(), 0);
  const created = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await moduleTotal(), 1);
  const replay = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await moduleTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed module'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await moduleTotal(), 1);
  const second = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skm-art-http02'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await moduleTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'skm-buyer-0001', handle: 'skm-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skm-blogin-001', handle: 'skm-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'skm-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/skills/modules', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'skm-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await moduleTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/skills/modules/recorded?request_id=skm-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/skills/modules/recorded?request_id=skm-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/skills/modules/recorded?request_id=skm-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/skills/modules/recorded?request_id=skm-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/skills/modules/recorded?request_id=skm-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.step_order, 1);
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.milestone_present, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'skm-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, program_id, title, body_summary, step_order, optional_milestone_label, status
     FROM artisan_skills_modules`
  ).first();
  assert.equal(stored.step_order, 1);
  assert.equal(stored.status, 'PUBLISHED');
  assert.equal(stored.title, 'Sandbox module');
  assert.equal(stored.body_summary, 'Sandbox body');
  assert.equal(stored.optional_milestone_label, null);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.program_id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.body_summary), false);
  assert.equal(text.includes('artisan-skm-'), false);
  assert.equal(text.includes('artisan-skp-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('Sandbox program'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/skills/modules?request_id=skm-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'PUBLISHED');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.body_summary), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan skills program is read after the program POST', async () => {
  const {env} = await fixture();
  const programTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_skills_programs`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'skp-boot-00001', handle: 'skp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skp-login-0001', handle: 'skp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skp-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const missing = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skp-miss-00001',
      title: 'Sandbox program',
      summary: 'Sandbox summary',
      accessibility_notes: 'Sandbox notes'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await programTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skp-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const body = {
    request_id: 'skp-art-http01',
    title: 'Sandbox program',
    summary: 'Sandbox summary',
    accessibility_notes: 'Sandbox notes'
  };
  const hebrew = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skp-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await programTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skp-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await programTotal(), 0);
  const photo = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skp-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await programTotal(), 0);
  const emptyTitle = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skp-title-0001', title: ''}
  });
  assert.equal(emptyTitle.response.status, 400);
  assert.equal(await programTotal(), 0);
  const created = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await programTotal(), 1);
  const replay = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await programTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed program'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await programTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'skp-buyer-0001', handle: 'skp-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skp-blogin-001', handle: 'skp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'skp-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/skills/programs', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'skp-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await programTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/skills/programs/recorded?request_id=skp-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/skills/programs/recorded?request_id=skp-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/skills/programs/recorded?request_id=skp-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/skills/programs/recorded?request_id=skp-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/skills/programs/recorded?request_id=skp-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.punitive_grading, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'skp-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, title, summary, accessibility_notes, status, faith_scope FROM artisan_skills_programs`
  ).first();
  assert.equal(stored.status, 'PUBLISHED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.title, 'Sandbox program');
  assert.equal(stored.summary, 'Sandbox summary');
  assert.equal(stored.accessibility_notes, 'Sandbox notes');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.summary), false);
  assert.equal(text.includes(stored.accessibility_notes), false);
  assert.equal(text.includes('artisan-skp-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/skills/programs?request_id=skp-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'PUBLISHED');
  assert.equal(commandStill.payload.punitive_grading, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.summary), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.accessibility_notes), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan ability link is read after the ability POST', async () => {
  const {env} = await fixture();
  const linkTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_assignment_ability_links`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'abl-boot-00001', handle: 'abl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'abl-login-0001', handle: 'abl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'abl-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'abl-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const offer = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'abl-asg-000001',
      participant_id: profile.payload.participant_id,
      title: 'Sandbox assignment',
      summary: 'Sandbox note'
    }
  });
  assert.equal(offer.response.status, 201);
  const drafted = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'abl-skl-000001',
      motor_level: 'SUPPORT',
      attention_level: 'GUIDED',
      communication_level: 'UNKNOWN',
      notes: 'Sandbox assessment'
    }
  });
  assert.equal(drafted.response.status, 201);
  const assessment = await env.DB.prepare(
    `SELECT id, status FROM artisan_skill_assessments`
  ).first();
  const body = {
    request_id: 'abl-art-http01',
    assignment_id: offer.payload.assignment_id,
    assessment_id: assessment.id,
    motor_requirement: 'SUPPORT',
    attention_requirement: 'GUIDED',
    communication_requirement: 'UNKNOWN',
    selection_rationale: 'Sandbox ability'
  };
  const hebrew = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'abl-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await linkTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'abl-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await linkTotal(), 0);
  const photo = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'abl-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await linkTotal(), 0);
  const missing = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'abl-miss-00001', assignment_id: 'abl-asg-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await linkTotal(), 0);
  const draftLink = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'abl-draft-0001'}
  });
  assert.equal(draftLink.response.status, 409);
  assert.equal(await linkTotal(), 0);
  const submitted = await call(env, '/api/app/artisan/assessments/submit', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'abl-sub-000001', assessment_id: assessment.id}
  });
  assert.equal(submitted.response.status, 200);
  const created = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await linkTotal(), 1);
  const replay = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await linkTotal(), 1);
  const changedRationale = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, selection_rationale: 'Changed ability'}
  });
  assert.equal(changedRationale.response.status, 409);
  assert.equal(await linkTotal(), 1);
  const second = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'abl-art-http02'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await linkTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'abl-buyer-0001', handle: 'abl-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'abl-blogin-001', handle: 'abl-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'abl-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/abilities', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'abl-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await linkTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/abilities/recorded?request_id=abl-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/abilities/recorded?request_id=abl-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/abilities/recorded?request_id=abl-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/abilities/recorded?request_id=abl-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/abilities/recorded?request_id=abl-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.motor_requirement, 'SUPPORT');
  assert.equal(read.payload.attention_requirement, 'GUIDED');
  assert.equal(read.payload.communication_requirement, 'UNKNOWN');
  assert.equal(read.payload.auto_assigned, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'abl-art-http01');
  const stored = await env.DB.prepare(
    `SELECT assignment_id, assessment_id, selection_rationale, auto_assigned
     FROM artisan_assignment_ability_links`
  ).first();
  assert.equal(Number(stored.auto_assigned), 0);
  assert.equal(stored.selection_rationale, 'Sandbox ability');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.assignment_id), false);
  assert.equal(text.includes(stored.assessment_id), false);
  assert.equal(text.includes(stored.selection_rationale), false);
  assert.equal(text.includes('artisan-asg-'), false);
  assert.equal(text.includes('artisan-skill-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('Sandbox assessment'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/abilities?request_id=abl-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.auto_assigned, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.selection_rationale), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.assignment_id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.assessment_id), false);
});

test('recorded artisan instruction step is read after the pack POST', async () => {
  const {env} = await fixture();
  const stepTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_assignment_instruction_steps`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ist-boot-00001', handle: 'ist-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ist-login-0001', handle: 'ist-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ist-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ist-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const offer = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ist-asg-000001',
      participant_id: profile.payload.participant_id,
      title: 'Sandbox assignment',
      summary: 'Sandbox note'
    }
  });
  assert.equal(offer.response.status, 201);
  const body = {
    request_id: 'ist-art-http01',
    assignment_id: offer.payload.assignment_id,
    format: 'STEPPED',
    title: 'Sandbox instructions',
    steps: [{body: 'Sandbox step'}]
  };
  const hebrew = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ist-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await stepTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ist-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await stepTotal(), 0);
  const photo = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ist-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await stepTotal(), 0);
  const emptySteps = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ist-step-00001', steps: []}
  });
  assert.equal(emptySteps.response.status, 400);
  assert.equal(await stepTotal(), 0);
  const missing = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ist-miss-00001', assignment_id: 'ist-asg-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await stepTotal(), 0);
  const created = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await stepTotal(), 1);
  const replay = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await stepTotal(), 1);
  const changedStep = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, steps: [{body: 'Changed step'}]}
  });
  assert.equal(changedStep.response.status, 409);
  assert.equal(await stepTotal(), 1);
  const second = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ist-art-http02'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await stepTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ist-buyer-0001', handle: 'ist-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ist-blogin-001', handle: 'ist-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ist-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'ist-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await stepTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/instructions/steps/recorded?request_id=ist-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/instructions/steps/recorded?request_id=ist-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/instructions/steps/recorded?request_id=ist-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/instructions/steps/recorded?request_id=ist-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/instructions/steps/recorded?request_id=ist-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.step_number, 1);
  assert.equal(read.payload.visual_hint_present, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'ist-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, pack_id, body, visual_hint, step_number FROM artisan_assignment_instruction_steps`
  ).first();
  const pack = await env.DB.prepare(
    `SELECT id, title FROM artisan_assignment_instruction_packs`
  ).first();
  assert.equal(stored.step_number, 1);
  assert.equal(stored.body, 'Sandbox step');
  assert.equal(stored.visual_hint, '');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.pack_id), false);
  assert.equal(text.includes(stored.body), false);
  assert.equal(text.includes(pack.title), false);
  assert.equal(text.includes('artisan-istep-'), false);
  assert.equal(text.includes('artisan-ipack-'), false);
  assert.equal(text.includes('artisan-asg-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/instructions?request_id=ist-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.format, 'STEPPED');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.body), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(pack.title), false);
});

test('recorded artisan instruction pack is read after the pack POST', async () => {
  const {env} = await fixture();
  const packTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_assignment_instruction_packs`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ipk-boot-00001', handle: 'ipk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ipk-login-0001', handle: 'ipk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ipk-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ipk-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const offer = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ipk-asg-000001',
      participant_id: profile.payload.participant_id,
      title: 'Sandbox assignment',
      summary: 'Sandbox note'
    }
  });
  assert.equal(offer.response.status, 201);
  const body = {
    request_id: 'ipk-art-http01',
    assignment_id: offer.payload.assignment_id,
    format: 'STEPPED',
    title: 'Sandbox instructions',
    steps: [{body: 'Sandbox step'}]
  };
  const hebrew = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ipk-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await packTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ipk-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await packTotal(), 0);
  const photo = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ipk-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await packTotal(), 0);
  const emptySteps = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ipk-step-00001', steps: []}
  });
  assert.equal(emptySteps.response.status, 400);
  assert.equal(await packTotal(), 0);
  const missing = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ipk-miss-00001', assignment_id: 'ipk-asg-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await packTotal(), 0);
  const created = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await packTotal(), 1);
  const replay = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await packTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed instructions'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await packTotal(), 1);
  const second = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ipk-art-http02'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await packTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ipk-buyer-0001', handle: 'ipk-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ipk-blogin-001', handle: 'ipk-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ipk-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/instructions', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'ipk-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await packTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/instructions/recorded?request_id=ipk-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/instructions/recorded?request_id=ipk-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/instructions/recorded?request_id=ipk-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/instructions/recorded?request_id=ipk-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/instructions/recorded?request_id=ipk-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.format, 'STEPPED');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'ipk-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, assignment_id, title, status, format FROM artisan_assignment_instruction_packs`
  ).first();
  const step = await env.DB.prepare(
    `SELECT id, body, step_number FROM artisan_assignment_instruction_steps`
  ).first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(stored.format, 'STEPPED');
  assert.equal(stored.title, 'Sandbox instructions');
  assert.equal(step.step_number, 1);
  assert.equal(step.body, 'Sandbox step');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.assignment_id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(step.id), false);
  assert.equal(text.includes(step.body), false);
  assert.equal(text.includes('artisan-ipack-'), false);
  assert.equal(text.includes('artisan-istep-'), false);
  assert.equal(text.includes('artisan-asg-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/instructions?request_id=ipk-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.format, 'STEPPED');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(step.body), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan skill assessment is read after the assessment POST', async () => {
  const {env} = await fixture();
  const assessmentTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_skill_assessments`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'skl-boot-00001', handle: 'skl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skl-login-0001', handle: 'skl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skl-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'skl-art-http01',
    motor_level: 'SUPPORT',
    attention_level: 'GUIDED',
    communication_level: 'UNKNOWN',
    fine_motor_notes: 'Sandbox assessment'
  };
  const missing = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skl-miss-00001'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await assessmentTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'skl-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const hebrew = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skl-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await assessmentTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skl-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await assessmentTotal(), 0);
  const photo = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skl-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await assessmentTotal(), 0);
  const badLevel = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'skl-lvl-000001', motor_level: 'EXPERT'}
  });
  assert.equal(badLevel.response.status, 400);
  assert.equal(await assessmentTotal(), 0);
  const created = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await assessmentTotal(), 1);
  const replay = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await assessmentTotal(), 1);
  const changedLevel = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, motor_level: 'INDEPENDENT'}
  });
  assert.equal(changedLevel.response.status, 409);
  assert.equal(await assessmentTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'skl-buyer-0001', handle: 'skl-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'skl-blogin-001', handle: 'skl-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'skl-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/assessments', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'skl-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await assessmentTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/assessments/recorded?request_id=skl-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/assessments/recorded?request_id=skl-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/assessments/recorded?request_id=skl-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/assessments/recorded?request_id=skl-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/assessments/recorded?request_id=skl-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.motor_level, 'SUPPORT');
  assert.equal(read.payload.attention_level, 'GUIDED');
  assert.equal(read.payload.communication_level, 'UNKNOWN');
  assert.equal(read.payload.auto_assigned, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'skl-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, assessor_subject, fine_motor_notes, status, motor_level, attention_level, communication_level
     FROM artisan_skill_assessments`
  ).first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(stored.motor_level, 'SUPPORT');
  assert.equal(stored.attention_level, 'GUIDED');
  assert.equal(stored.communication_level, 'UNKNOWN');
  assert.equal(stored.fine_motor_notes, 'Sandbox assessment');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.assessor_subject), false);
  assert.equal(text.includes(stored.fine_motor_notes), false);
  assert.equal(text.includes('artisan-skill-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/assessments?request_id=skl-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.auto_assigned, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.fine_motor_notes), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan schedule is read after the schedule POST', async () => {
  const {env} = await fixture();
  const scheduleTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_schedule_entries`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sch-boot-00001', handle: 'sch-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sch-login-0001', handle: 'sch-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sch-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'sch-art-http01',
    timezone: 'America/New_York',
    starts_at: 1700000000,
    ends_at: 1700003600,
    category: 'WORK',
    note: 'Sandbox schedule'
  };
  const missing = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sch-miss-00001'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await scheduleTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sch-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const hebrew = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sch-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await scheduleTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sch-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await scheduleTotal(), 0);
  const photo = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sch-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await scheduleTotal(), 0);
  const badEnd = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sch-end-000001', ends_at: 1700000000}
  });
  assert.equal(badEnd.response.status, 400);
  assert.equal(await scheduleTotal(), 0);
  const created = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await scheduleTotal(), 1);
  const replay = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await scheduleTotal(), 1);
  const changedNote = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, note: 'Changed schedule'}
  });
  assert.equal(changedNote.response.status, 409);
  assert.equal(await scheduleTotal(), 1);
  const overlap = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'sch-over-00001', starts_at: 1700001000, ends_at: 1700004000}
  });
  assert.equal(overlap.response.status, 409);
  assert.equal(await scheduleTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sch-buyer-0001', handle: 'sch-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sch-blogin-001', handle: 'sch-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sch-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/schedules', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'sch-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await scheduleTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/schedules/recorded?request_id=sch-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/schedules/recorded?request_id=sch-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/schedules/recorded?request_id=sch-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/schedules/recorded?request_id=sch-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/schedules/recorded?request_id=sch-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SCHEDULED');
  assert.equal(read.payload.category, 'WORK');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'sch-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, note, timezone, status, category, starts_at, ends_at
     FROM artisan_schedule_entries`
  ).first();
  assert.equal(stored.status, 'SCHEDULED');
  assert.equal(stored.category, 'WORK');
  assert.equal(stored.note, 'Sandbox schedule');
  assert.equal(stored.timezone, 'America/New_York');
  assert.equal(Number(stored.starts_at), 1700000000);
  assert.equal(Number(stored.ends_at), 1700003600);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.note), false);
  assert.equal(text.includes(stored.timezone), false);
  assert.equal(text.includes('artisan-sched-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('1700000000'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/schedules?request_id=sch-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'SCHEDULED');
  assert.equal(commandStill.payload.category, 'WORK');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.note), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan help request is read after the help POST', async () => {
  const {env} = await fixture();
  const helpTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_help_requests`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'hlp-boot-00001', handle: 'hlp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'hlp-login-0001', handle: 'hlp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'hlp-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'hlp-art-http01',
    channel: 'IN_APP',
    summary: 'Sandbox help'
  };
  const missing = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'hlp-miss-00001'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await helpTotal(), 0);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'hlp-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const hebrew = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'hlp-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await helpTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'hlp-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await helpTotal(), 0);
  const photo = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'hlp-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await helpTotal(), 0);
  const phone = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'hlp-phone-0001', channel: 'PHONE'}
  });
  assert.equal(phone.response.status, 400);
  assert.equal(await helpTotal(), 0);
  const created = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await helpTotal(), 1);
  const replay = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await helpTotal(), 1);
  const changedSummary = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, summary: 'Changed help'}
  });
  assert.equal(changedSummary.response.status, 409);
  assert.equal(await helpTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'hlp-buyer-0001', handle: 'hlp-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'hlp-blogin-001', handle: 'hlp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'hlp-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/helps', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'hlp-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await helpTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/helps/recorded?request_id=hlp-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/helps/recorded?request_id=hlp-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/helps/recorded?request_id=hlp-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/helps/recorded?request_id=hlp-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/helps/recorded?request_id=hlp-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'REQUESTED');
  assert.equal(read.payload.channel, 'IN_APP');
  assert.equal(read.payload.emergency_guarantee, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'hlp-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, assignment_id, summary, status, channel
     FROM artisan_help_requests`
  ).first();
  assert.equal(stored.status, 'REQUESTED');
  assert.equal(stored.channel, 'IN_APP');
  assert.equal(stored.summary, 'Sandbox help');
  assert.equal(stored.assignment_id, null);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.summary), false);
  assert.equal(text.includes('artisan-help-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/helps?request_id=hlp-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'REQUESTED');
  assert.equal(commandStill.payload.emergency_guarantee, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.summary), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan artifact is read after the artifact POST', async () => {
  const {env} = await fixture();
  const artifactTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_artifacts`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'arf-boot-00001', handle: 'arf-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'arf-login-0001', handle: 'arf-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arf-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arf-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const offer = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arf-asg-000001',
      participant_id: profile.payload.participant_id,
      title: 'Sandbox assignment',
      summary: 'Sandbox note'
    }
  });
  assert.equal(offer.response.status, 201);
  const accepted = await call(env, '/api/app/artisan/assignments/respond', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arf-acc-000001',
      assignment_id: offer.payload.assignment_id,
      action: 'ACCEPT'
    }
  });
  assert.equal(accepted.response.status, 200);
  const submission = await call(env, '/api/app/artisan/submissions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arf-sub-000001',
      assignment_id: offer.payload.assignment_id,
      note: 'Sandbox submission'
    }
  });
  assert.equal(submission.response.status, 201);
  const body = {
    request_id: 'arf-art-http01',
    submission_id: submission.payload.submission_id,
    title: 'Sandbox artifact'
  };
  const hebrew = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await artifactTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await artifactTotal(), 0);
  const photo = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await artifactTotal(), 0);
  const email = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await artifactTotal(), 0);
  const payment = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-pay-000001', payment_executed: true}
  });
  assert.equal(payment.response.status, 400);
  assert.equal(await artifactTotal(), 0);
  const missing = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-miss-00001', submission_id: 'arf-sub-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await artifactTotal(), 0);
  const unapproved = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-wait-00001'}
  });
  assert.equal(unapproved.response.status, 409);
  assert.equal(await artifactTotal(), 0);
  const review = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arf-rev-000001',
      submission_id: submission.payload.submission_id,
      decision: 'APPROVE',
      feedback: 'Sandbox review'
    }
  });
  assert.equal(review.response.status, 201);
  const created = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await artifactTotal(), 1);
  const replay = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await artifactTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed artifact'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await artifactTotal(), 1);
  const second = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arf-art-http02'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await artifactTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arf-buyer-0001', handle: 'arf-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'arf-blogin-001', handle: 'arf-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'arf-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/artifacts', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'arf-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await artifactTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/artifacts/recorded?request_id=arf-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/artifacts/recorded?request_id=arf-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/artifacts/recorded?request_id=arf-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/artifacts/recorded?request_id=arf-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/artifacts/recorded?request_id=arf-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.rights_status, 'PENDING');
  assert.equal(read.payload.consent_status, 'NONE');
  assert.equal(read.payload.catalog_unassigned, true);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'arf-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, submission_id, participant_id, title, rights_status, consent_status
     FROM artisan_artifacts`
  ).first();
  assert.equal(stored.rights_status, 'PENDING');
  assert.equal(stored.consent_status, 'NONE');
  assert.equal(stored.title, 'Sandbox artifact');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.submission_id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes('artisan-artf-'), false);
  assert.equal(text.includes('artisan-sub-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/artifacts?request_id=arf-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.rights_status, 'PENDING');
  assert.equal(commandStill.payload.consent_status, 'NONE');
  assert.equal(commandStill.payload.catalog_unassigned, true);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan time entry is read after the time POST', async () => {
  const {env} = await fixture();
  const timeTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_time_entries`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'tim-boot-00001', handle: 'tim-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tim-login-0001', handle: 'tim-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tim-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'tim-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const body = {
    request_id: 'tim-art-http01',
    started_at: 1700000000,
    ended_at: 1700003600,
    break_seconds: 0,
    note: 'Sandbox time'
  };
  const hebrew = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tim-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await timeTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tim-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await timeTotal(), 0);
  const photo = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tim-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await timeTotal(), 0);
  const badStart = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tim-start-0001', started_at: -1}
  });
  assert.equal(badStart.response.status, 400);
  assert.equal(await timeTotal(), 0);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'tim-buyer-0001', handle: 'tim-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'tim-blogin-001', handle: 'tim-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'tim-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'tim-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await timeTotal(), 0);
  const created = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await timeTotal(), 1);
  const replay = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await timeTotal(), 1);
  const changedNote = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, note: 'Changed time'}
  });
  assert.equal(changedNote.response.status, 409);
  assert.equal(await timeTotal(), 1);
  const overlap = await call(env, '/api/app/artisan/times', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'tim-over-00001', started_at: 1700001000, ended_at: 1700004000}
  });
  assert.equal(overlap.response.status, 409);
  assert.equal(await timeTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/times/recorded?request_id=tim-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/times/recorded?request_id=tim-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/times/recorded?request_id=tim-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/times/recorded?request_id=tim-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/times/recorded?request_id=tim-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.break_seconds, 0);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'tim-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, note, status, break_seconds, started_at, ended_at
     FROM artisan_time_entries`
  ).first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(stored.note, 'Sandbox time');
  assert.equal(Number(stored.break_seconds), 0);
  assert.equal(Number(stored.started_at), 1700000000);
  assert.equal(Number(stored.ended_at), 1700003600);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.note), false);
  assert.equal(text.includes('artisan-time-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('1700000000'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/times?request_id=tim-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.note), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded artisan assignment offer is read after the assignment POST', async () => {
  const {env} = await fixture();
  const offerTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_assignments`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'asg-boot-00001', handle: 'asg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'asg-login-0001', handle: 'asg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'asg-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const profile = await call(env, '/api/app/artisan/profile', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'asg-prof-00001',
      display_name: 'Sandbox artisan',
      preferred_language: 'en',
      communication_preference: 'email'
    }
  });
  assert.equal(profile.response.status, 201);
  const body = {
    request_id: 'asg-art-http01',
    participant_id: profile.payload.participant_id,
    title: 'Sandbox assignment',
    summary: 'Sandbox note'
  };
  const hebrew = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'asg-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const yiddish = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'asg-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const photo = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'asg-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await offerTotal(), 0);
  const email = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'asg-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await offerTotal(), 0);
  const payment = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'asg-pay-000001', live_payment_executed: true}
  });
  assert.equal(payment.response.status, 400);
  assert.equal(await offerTotal(), 0);
  const missing = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'asg-miss-00001', participant_id: 'asg-par-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await offerTotal(), 0);
  const created = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await offerTotal(), 1);
  const replay = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await offerTotal(), 1);
  const changedTitle = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed assignment'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await offerTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'asg-buyer-0001', handle: 'asg-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'asg-blogin-001', handle: 'asg-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'asg-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/artisan/assignments', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'asg-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await offerTotal(), 1);
  const buyerRead = await call(env, '/api/app/artisan/assignments/recorded?request_id=asg-art-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/assignments/recorded?request_id=asg-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/assignments/recorded?request_id=asg-art-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/artisan/assignments/recorded?request_id=asg-art-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/artisan/assignments/recorded?request_id=asg-art-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OFFERED');
  assert.equal(read.payload.support_needed, false);
  assert.equal(read.payload.content_version, 1);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'asg-art-http01');
  const stored = await env.DB.prepare(
    `SELECT id, participant_id, title, summary, status, support_needed, content_version
     FROM artisan_assignments`
  ).first();
  assert.equal(stored.status, 'OFFERED');
  assert.equal(stored.title, 'Sandbox assignment');
  assert.equal(stored.summary, 'Sandbox note');
  assert.equal(Number(stored.support_needed), 0);
  assert.equal(Number(stored.content_version), 1);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.participant_id), false);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.summary), false);
  assert.equal(text.includes('artisan-asg-'), false);
  assert.equal(text.includes('artisan-person-'), false);
  assert.equal(text.includes('Sandbox artisan'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/assignments?request_id=asg-art-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OFFERED');
  assert.equal(commandStill.payload.support_needed, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
});

test('recorded family TV media grant is read after the grant POST', async () => {
  const {env} = await fixture();
  const grantTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_tv_media_grants`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'mgr-boot-00001', handle: 'mgr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'mgr-login-0001', handle: 'mgr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'mgr-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'mgr-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const room = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'mgr-room-00001', family_id: space.payload.family_id, title: 'Sandbox room'}
  });
  assert.equal(room.response.status, 201);
  const seat = await env.DB.prepare(
    `SELECT id FROM family_tv_room_memberships WHERE room_id=?`
  ).bind(room.payload.room_id).first();
  const body = {
    request_id: 'mgr-fam-http01',
    room_id: room.payload.room_id,
    membership_id: seat.id,
    endpoint_role: 'PHONE_PUBLISHER',
    audio_route: 'PHONE_HEADSET'
  };
  const hebrew = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mgr-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await grantTotal(), 0);
  const yiddish = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mgr-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await grantTotal(), 0);
  const photo = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mgr-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const email = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mgr-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const video = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mgr-video-0001', live_sfu_bound: true}
  });
  assert.equal(video.response.status, 400);
  assert.equal(await grantTotal(), 0);
  const missingRoom = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mgr-miss-00001', room_id: 'mgr-rom-miss01'}
  });
  assert.equal(missingRoom.response.status, 404);
  assert.equal(await grantTotal(), 0);
  const missingSeat = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mgr-seat-00001', membership_id: 'mgr-mem-miss1'}
  });
  assert.equal(missingSeat.response.status, 404);
  assert.equal(await grantTotal(), 0);
  const created = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await grantTotal(), 1);
  const replay = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status === 200 || replay.response.status === 409, true);
  assert.equal(await grantTotal(), 1);
  const changedRole = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, endpoint_role: 'TV_RECEIVER', audio_route: 'TV_OUTPUT'}
  });
  assert.equal(changedRole.response.status, 409);
  assert.equal(await grantTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'mgr-buyer-0001', handle: 'mgr-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'mgr-blogin-001', handle: 'mgr-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'mgr-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/tv/media/grants', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'mgr-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await grantTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/tv/media/grants/recorded?request_id=mgr-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/tv/media/grants/recorded?request_id=mgr-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/tv/media/grants/recorded?request_id=mgr-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/tv/media/grants/recorded?request_id=mgr-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/tv/media/grants/recorded?request_id=mgr-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.endpoint_role, 'PHONE_PUBLISHER');
  assert.equal(read.payload.audio_route, 'PHONE_HEADSET');
  assert.equal(read.payload.live_sfu_bound, false);
  assert.equal(read.payload.token_issued, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'mgr-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT id, room_id, membership_id, status, endpoint_role, audio_route, live_sfu_bound, token_material
     FROM family_tv_media_grants`
  ).first();
  assert.equal(stored.status, 'ACTIVE');
  assert.equal(stored.endpoint_role, 'PHONE_PUBLISHER');
  assert.equal(stored.audio_route, 'PHONE_HEADSET');
  assert.equal(Number(stored.live_sfu_bound), 0);
  assert.equal(stored.token_material, null);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.id), false);
  assert.equal(text.includes(stored.room_id), false);
  assert.equal(text.includes(stored.membership_id), false);
  assert.equal(text.includes('fttvmed-'), false);
  assert.equal(text.includes('fttvrmem-'), false);
  assert.equal(text.includes('fttvroom-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/tv/media/grants?request_id=mgr-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'ACTIVE');
  assert.equal(commandStill.payload.endpoint_role, 'PHONE_PUBLISHER');
  assert.equal(commandStill.payload.audio_route, 'PHONE_HEADSET');
  assert.equal(commandStill.payload.live_sfu_bound, false);
  assert.equal(commandStill.payload.token_issued, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.room_id), false);
});

test('recorded family TV preview is read after the preview POST', async () => {
  const {env} = await fixture();
  const previewTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_tv_room_recording_previews`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'pre-boot-00001', handle: 'pre-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'pre-login-0001', handle: 'pre-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'pre-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const room = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-room-00001', family_id: space.payload.family_id, title: 'Sandbox room'}
  });
  assert.equal(room.response.status, 201);
  const other = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-room-00002', family_id: space.payload.family_id, title: 'Other room'}
  });
  assert.equal(other.response.status, 201);
  const body = {request_id: 'pre-fam-http01', room_id: room.payload.room_id};
  const hebrew = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pre-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await previewTotal(), 0);
  const yiddish = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pre-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await previewTotal(), 0);
  const photo = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pre-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await previewTotal(), 0);
  const email = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pre-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await previewTotal(), 0);
  const live = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pre-live-00001', execute_live_recording: true}
  });
  assert.equal(live.response.status, 400);
  assert.equal(await previewTotal(), 0);
  const missing = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-miss-00001', room_id: 'pre-rom-miss01'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await previewTotal(), 0);
  const unconfigured = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-bare-00001', room_id: room.payload.room_id}
  });
  assert.equal(unconfigured.response.status, 409);
  assert.equal(await previewTotal(), 0);
  const privacy = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-priv-00001', room_id: room.payload.room_id}
  });
  assert.equal(privacy.response.status, 201);
  const otherPrivacy = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-priv-00002', room_id: other.payload.room_id}
  });
  assert.equal(otherPrivacy.response.status, 201);
  const created = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await previewTotal(), 1);
  const replay = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await previewTotal(), 1);
  const changedRoom = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, room_id: other.payload.room_id}
  });
  assert.equal(changedRoom.response.status, 409);
  assert.equal(await previewTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pre-buyer-0001', handle: 'pre-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'pre-blogin-001', handle: 'pre-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'pre-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'pre-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await previewTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/tv/rooms/recording-preview/recorded?request_id=pre-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/tv/rooms/recording-preview/recorded?request_id=pre-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/tv/rooms/recording-preview/recorded?request_id=pre-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/tv/rooms/recording-preview/recorded?request_id=pre-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/tv/rooms/recording-preview/recorded?request_id=pre-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PREVIEW_ONLY');
  assert.equal(read.payload.recording_default_off, true);
  assert.equal(read.payload.live_recording_executed, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'pre-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT room_id, requested_by_subject, status, live_recording_executed
     FROM family_tv_room_recording_previews`
  ).first();
  assert.equal(stored.status, 'PREVIEW_ONLY');
  assert.equal(Number(stored.live_recording_executed), 0);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.room_id), false);
  assert.equal(text.includes(stored.requested_by_subject), false);
  assert.equal(text.includes('ftvrec-'), false);
  assert.equal(text.includes('fttvroom-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/tv/rooms/recording-preview?request_id=pre-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'PREVIEW_ONLY');
  assert.equal(commandStill.payload.recording_default_off, true);
  assert.equal(commandStill.payload.live_recording_executed, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.room_id), false);
});

test('recorded family TV caption is read after the caption POST', async () => {
  const {env} = await fixture();
  const captionTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_tv_room_caption_tracks`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cap-boot-00001', handle: 'cap-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cap-login-0001', handle: 'cap-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cap-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cap-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const room = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cap-room-00001', family_id: space.payload.family_id, title: 'Sandbox room'}
  });
  assert.equal(room.response.status, 201);
  const body = {
    request_id: 'cap-fam-http01',
    room_id: room.payload.room_id,
    language_code: 'en',
    label: 'Sandbox captions',
    track_ref: 'track-sandbox'
  };
  const hebrew = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cap-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await captionTotal(), 0);
  const yiddish = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cap-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await captionTotal(), 0);
  const photo = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cap-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await captionTotal(), 0);
  const email = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cap-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await captionTotal(), 0);
  const bytes = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cap-byte-00001', media_bytes: true}
  });
  assert.equal(bytes.response.status, 400);
  assert.equal(await captionTotal(), 0);
  const missing = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cap-miss-00001', room_id: 'cap-rom-miss01'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await captionTotal(), 0);
  const created = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await captionTotal(), 1);
  const replay = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await captionTotal(), 1);
  const changedLabel = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, label: 'Changed captions'}
  });
  assert.equal(changedLabel.response.status, 409);
  assert.equal(await captionTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cap-buyer-0001', handle: 'cap-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cap-blogin-001', handle: 'cap-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cap-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/tv/rooms/captions', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cap-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await captionTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/tv/rooms/captions/recorded?request_id=cap-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/tv/rooms/captions/recorded?request_id=cap-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/tv/rooms/captions/recorded?request_id=cap-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/tv/rooms/captions/recorded?request_id=cap-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/tv/rooms/captions/recorded?request_id=cap-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PUBLISHED');
  assert.equal(read.payload.language_code, 'en');
  assert.equal(read.payload.media_bytes_stored, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'cap-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT room_id, label, track_ref, language_code, status FROM family_tv_room_caption_tracks`
  ).first();
  assert.equal(stored.language_code, 'en');
  assert.equal(stored.status, 'PUBLISHED');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.room_id), false);
  assert.equal(text.includes(stored.label), false);
  assert.equal(text.includes(stored.track_ref), false);
  assert.equal(text.includes('ftvcap-'), false);
  assert.equal(text.includes('fttvroom-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/tv/rooms/captions?request_id=cap-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'PUBLISHED');
  assert.equal(commandStill.payload.language_code, 'en');
  assert.equal(commandStill.payload.media_bytes_stored, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.label), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.track_ref), false);
});

test('recorded family TV privacy is read after the privacy POST', async () => {
  const {env} = await fixture();
  const privacyTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_tv_room_privacy_settings`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'prv-boot-00001', handle: 'prv-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prv-login-0001', handle: 'prv-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'prv-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prv-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const room = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prv-room-00001', family_id: space.payload.family_id, title: 'Sandbox room'}
  });
  assert.equal(room.response.status, 201);
  const body = {request_id: 'prv-fam-http01', room_id: room.payload.room_id};
  const hebrew = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await privacyTotal(), 0);
  const yiddish = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await privacyTotal(), 0);
  const photo = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await privacyTotal(), 0);
  const email = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await privacyTotal(), 0);
  const recording = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prv-rec-000001', live_recording: true}
  });
  assert.equal(recording.response.status, 400);
  assert.equal(await privacyTotal(), 0);
  const missing = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prv-miss-00001', room_id: 'prv-rom-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await privacyTotal(), 0);
  const created = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await privacyTotal(), 1);
  const replay = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await privacyTotal(), 1);
  const changedCaptions = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, captions_enabled: false}
  });
  assert.equal(changedCaptions.response.status, 409);
  assert.equal(await privacyTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prv-buyer-0001', handle: 'prv-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prv-blogin-001', handle: 'prv-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'prv-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'prv-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await privacyTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/tv/rooms/privacy/recorded?request_id=prv-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/tv/rooms/privacy/recorded?request_id=prv-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/tv/rooms/privacy/recorded?request_id=prv-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/tv/rooms/privacy/recorded?request_id=prv-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/tv/rooms/privacy/recorded?request_id=prv-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.captions_enabled, true);
  assert.equal(read.payload.recording_consent_required, true);
  assert.equal(read.payload.recording_default_off, true);
  assert.equal(read.payload.recording_active, false);
  assert.equal(read.payload.live_recording_executed, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'prv-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT room_id, captions_enabled, recording_consent_required, recording_default_off,
            recording_active, live_recording_executed
     FROM family_tv_room_privacy_settings`
  ).first();
  assert.equal(Number(stored.captions_enabled), 1);
  assert.equal(Number(stored.recording_consent_required), 1);
  assert.equal(Number(stored.recording_default_off), 1);
  assert.equal(Number(stored.recording_active), 0);
  assert.equal(Number(stored.live_recording_executed), 0);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.room_id), false);
  assert.equal(text.includes('fttvroom-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/tv/rooms/privacy?request_id=prv-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.captions_enabled, true);
  assert.equal(commandStill.payload.recording_consent_required, true);
  assert.equal(commandStill.payload.recording_default_off, true);
  assert.equal(commandStill.payload.recording_active, false);
  assert.equal(commandStill.payload.live_recording_executed, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.room_id), false);
});

test('recorded family TV room membership is read after the room POST', async () => {
  const {env} = await fixture();
  const seatTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_tv_room_memberships`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'mem-boot-00001', handle: 'mem-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'mem-login-0001', handle: 'mem-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'mem-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'mem-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {
    request_id: 'mem-fam-http01',
    family_id: familyId,
    title: 'Sandbox room'
  };
  const hebrew = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mem-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await seatTotal(), 0);
  const yiddish = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mem-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await seatTotal(), 0);
  const photo = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mem-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await seatTotal(), 0);
  const email = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mem-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await seatTotal(), 0);
  const video = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mem-video-0001', live_sfu_bound: true}
  });
  assert.equal(video.response.status, 400);
  assert.equal(await seatTotal(), 0);
  const missing = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'mem-miss-00001', family_id: 'mem-fam-miss01'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await seatTotal(), 0);
  const created = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await seatTotal(), 1);
  const replay = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await seatTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed room'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await seatTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'mem-buyer-0001', handle: 'mem-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'mem-blogin-001', handle: 'mem-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'mem-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'mem-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await seatTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/tv/rooms/membership/recorded?request_id=mem-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/tv/rooms/membership/recorded?request_id=mem-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/tv/rooms/membership/recorded?request_id=mem-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/tv/rooms/membership/recorded?request_id=mem-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/tv/rooms/membership/recorded?request_id=mem-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ADMITTED');
  assert.equal(read.payload.seat_number, 1);
  assert.equal(read.payload.live_sfu_bound, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'mem-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT household_family_id, room_id, status, seat_number FROM family_tv_room_memberships`
  ).first();
  assert.equal(stored.status, 'ADMITTED');
  assert.equal(Number(stored.seat_number), 1);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.household_family_id), false);
  assert.equal(text.includes(stored.room_id), false);
  assert.equal(text.includes('fttvrmem-'), false);
  assert.equal(text.includes('fttvroom-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/tv/rooms?request_id=mem-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OPEN');
  assert.equal(commandStill.payload.synthetic_media, true);
  assert.equal(commandStill.payload.live_sfu_bound, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.household_family_id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.room_id), false);
});

test('recorded family TV room is read after the room POST', async () => {
  const {env} = await fixture();
  const roomTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_tv_rooms`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rom-boot-00001', handle: 'rom-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rom-login-0001', handle: 'rom-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rom-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rom-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {
    request_id: 'rom-fam-http01',
    family_id: familyId,
    title: 'Sandbox room'
  };
  const hebrew = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rom-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await roomTotal(), 0);
  const yiddish = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rom-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await roomTotal(), 0);
  const photo = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rom-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await roomTotal(), 0);
  const email = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rom-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await roomTotal(), 0);
  const video = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rom-video-0001', live_sfu_bound: true}
  });
  assert.equal(video.response.status, 400);
  assert.equal(await roomTotal(), 0);
  const missing = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rom-miss-00001', family_id: 'rom-fam-miss01'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await roomTotal(), 0);
  const created = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await roomTotal(), 1);
  const replay = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await roomTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed room'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await roomTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rom-buyer-0001', handle: 'rom-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rom-blogin-001', handle: 'rom-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rom-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/tv/rooms', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'rom-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await roomTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/tv/rooms/recorded?request_id=rom-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/tv/rooms/recorded?request_id=rom-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/tv/rooms/recorded?request_id=rom-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/tv/rooms/recorded?request_id=rom-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/tv/rooms/recorded?request_id=rom-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.synthetic_media, true);
  assert.equal(read.payload.live_sfu_bound, false);
  assert.equal(read.payload.admitted_count, 1);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'rom-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT title, host_subject, status, synthetic_media, live_sfu_bound, admitted_count
     FROM family_tv_rooms`
  ).first();
  assert.equal(stored.status, 'OPEN');
  assert.equal(Number(stored.synthetic_media), 1);
  assert.equal(Number(stored.live_sfu_bound), 0);
  assert.equal(Number(stored.admitted_count), 1);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.host_subject), false);
  assert.equal(text.includes('fttvroom-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/tv/rooms?request_id=rom-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OPEN');
  assert.equal(commandStill.payload.synthetic_media, true);
  assert.equal(commandStill.payload.live_sfu_bound, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
});

test('recorded family comment is read after the comment POST', async () => {
  const {env} = await fixture();
  const commentTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_post_comments`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cmt-boot-00001', handle: 'cmt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cmt-login-0001', handle: 'cmt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cmt-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cmt-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const post = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cmt-post-00001',
      family_id: familyId,
      title: 'Sandbox thread',
      body_text: 'Sandbox body'
    }
  });
  assert.equal(post.response.status, 201);
  const body = {
    request_id: 'cmt-fam-http01',
    family_id: familyId,
    post_id: post.payload.post_id,
    body_text: 'Sandbox comment'
  };
  const hebrew = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmt-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await commentTotal(), 0);
  const yiddish = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmt-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await commentTotal(), 0);
  const photo = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmt-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await commentTotal(), 0);
  const missing = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmt-miss-00001', family_id: 'cmt-fam-miss01'}
  });
  assert.equal(missing.response.status, 403);
  assert.equal(await commentTotal(), 0);
  const missingPost = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cmt-pmiss0001', post_id: 'cmt-pst-miss01'}
  });
  assert.equal(missingPost.response.status, 404);
  assert.equal(await commentTotal(), 0);
  const created = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await commentTotal(), 1);
  const replay = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await commentTotal(), 1);
  const changedBody = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, body_text: 'Changed comment'}
  });
  assert.equal(changedBody.response.status, 409);
  assert.equal(await commentTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'cmt-buyer-0001', handle: 'cmt-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cmt-blogin-001', handle: 'cmt-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cmt-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/comments', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cmt-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await commentTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/comments/recorded?request_id=cmt-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/comments/recorded?request_id=cmt-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/comments/recorded?request_id=cmt-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/comments/recorded?request_id=cmt-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/comments/recorded?request_id=cmt-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.moderation_state, 'VISIBLE');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'cmt-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT post_id, body_text, author_subject, moderation_state FROM family_post_comments`
  ).first();
  assert.equal(stored.moderation_state, 'VISIBLE');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.body_text), false);
  assert.equal(text.includes(stored.author_subject), false);
  assert.equal(text.includes(stored.post_id), false);
  assert.equal(text.includes('family-cmt-'), false);
  assert.equal(text.includes('family-post-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/comments?request_id=cmt-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.moderation_state, 'VISIBLE');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.body_text), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.post_id), false);
});

test('recorded family post is read after the forum POST', async () => {
  const {env} = await fixture();
  const postTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_posts`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'pst-boot-00001', handle: 'pst-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'pst-login-0001', handle: 'pst-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'pst-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pst-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {
    request_id: 'pst-fam-http01',
    family_id: familyId,
    title: 'Sandbox thread',
    body_text: 'Sandbox body'
  };
  const hebrew = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pst-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await postTotal(), 0);
  const yiddish = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pst-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await postTotal(), 0);
  const photo = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pst-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await postTotal(), 0);
  const missing = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'pst-miss-00001', family_id: 'pst-fam-miss01'}
  });
  assert.equal(missing.response.status, 403);
  assert.equal(await postTotal(), 0);
  const created = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await postTotal(), 1);
  const replay = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await postTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed thread'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await postTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'pst-buyer-0001', handle: 'pst-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'pst-blogin-001', handle: 'pst-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'pst-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/forum', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'pst-buyer-0002',
      family_id: familyId,
      title: 'Sandbox thread',
      body_text: 'Sandbox body'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await postTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/forum/recorded?request_id=pst-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/forum/recorded?request_id=pst-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/forum/recorded?request_id=pst-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/forum/recorded?request_id=pst-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/forum/recorded?request_id=pst-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.post_kind, 'DISCUSSION');
  assert.equal(read.payload.visibility, 'FAMILY_ONLY');
  assert.equal(read.payload.moderation_state, 'VISIBLE');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'pst-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT title, body_text, author_subject, post_kind, visibility, moderation_state FROM family_posts`
  ).first();
  assert.equal(stored.post_kind, 'DISCUSSION');
  assert.equal(stored.visibility, 'FAMILY_ONLY');
  assert.equal(stored.moderation_state, 'VISIBLE');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.body_text), false);
  assert.equal(text.includes(stored.author_subject), false);
  assert.equal(text.includes('family-post-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/forum?request_id=pst-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.post_kind, 'DISCUSSION');
  assert.equal(commandStill.payload.visibility, 'FAMILY_ONLY');
  assert.equal(commandStill.payload.moderation_state, 'VISIBLE');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.body_text), false);
});

test('recorded family relationship is read after the relationship POST', async () => {
  const {env} = await fixture();
  const relationshipTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_relationship_versions`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rel-boot-00001', handle: 'rel-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rel-login-0001', handle: 'rel-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rel-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rel-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const personA = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rel-per-a00001', family_id: familyId, display_name: 'Sandbox elder'}
  });
  assert.equal(personA.response.status, 201);
  const personB = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rel-per-b00001', family_id: familyId, display_name: 'Sandbox younger'}
  });
  assert.equal(personB.response.status, 201);
  const body = {
    request_id: 'rel-fam-http01',
    family_id: familyId,
    person_a_id: personA.payload.person_id,
    person_b_id: personB.payload.person_id,
    relationship_type: 'SIBLING_OF'
  };
  const hebrew = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rel-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await relationshipTotal(), 0);
  const yiddish = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rel-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await relationshipTotal(), 0);
  const photo = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rel-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await relationshipTotal(), 0);
  const missing = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rel-miss-00001', family_id: 'rel-fam-miss01'}
  });
  assert.equal(missing.response.status, 403);
  assert.equal(await relationshipTotal(), 0);
  const missingPerson = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rel-pmiss0001', person_a_id: 'rel-per-miss01'}
  });
  assert.equal(missingPerson.response.status, 404);
  assert.equal(await relationshipTotal(), 0);
  const created = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await relationshipTotal(), 1);
  const replay = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await relationshipTotal(), 1);
  const changedType = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, relationship_type: 'PARENT_OF'}
  });
  assert.equal(changedType.response.status, 409);
  assert.equal(await relationshipTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rel-buyer-0001', handle: 'rel-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rel-blogin-001', handle: 'rel-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rel-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/relationships', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'rel-buyer-0002'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await relationshipTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/relationships/recorded?request_id=rel-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/relationships/recorded?request_id=rel-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/relationships/recorded?request_id=rel-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/relationships/recorded?request_id=rel-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/relationships/recorded?request_id=rel-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.relationship_type, 'SIBLING_OF');
  assert.equal(read.payload.status, 'PROPOSED');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'rel-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT person_a_id, person_b_id, relationship_type, status FROM family_relationship_versions`
  ).first();
  assert.equal(stored.relationship_type, 'SIBLING_OF');
  assert.equal(stored.status, 'PROPOSED');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.person_a_id), false);
  assert.equal(text.includes(stored.person_b_id), false);
  assert.equal(text.includes('family-rel-'), false);
  assert.equal(text.includes('family-person-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/relationships?request_id=rel-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.relationship_type, 'SIBLING_OF');
  assert.equal(commandStill.payload.status, 'PROPOSED');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.person_a_id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes('family-rel-'), false);
});

test('recorded family person is read after the person POST', async () => {
  const {env} = await fixture();
  const personTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_people`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'per-boot-00001', handle: 'per-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'per-login-0001', handle: 'per-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'per-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'per-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {
    request_id: 'per-fam-http01',
    family_id: familyId,
    display_name: 'Sandbox person'
  };
  const hebrew = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'per-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await personTotal(), 0);
  const yiddish = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'per-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await personTotal(), 0);
  const photo = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'per-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await personTotal(), 0);
  const missing = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'per-miss-00001', family_id: 'per-fam-miss01'}
  });
  assert.equal(missing.response.status, 403);
  assert.equal(await personTotal(), 0);
  const created = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await personTotal(), 1);
  const replay = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await personTotal(), 1);
  const changedName = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, display_name: 'Changed person'}
  });
  assert.equal(changedName.response.status, 409);
  assert.equal(await personTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'per-buyer-0001', handle: 'per-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'per-blogin-001', handle: 'per-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'per-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'per-buyer-0002',
      family_id: familyId,
      display_name: 'Sandbox person'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await personTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/people/recorded?request_id=per-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/people/recorded?request_id=per-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/people/recorded?request_id=per-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/people/recorded?request_id=per-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/people/recorded?request_id=per-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.living_status, 'UNKNOWN');
  assert.equal(read.payload.privacy_level, 'FAMILY_ONLY');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'per-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT display_name, living_status, privacy_level FROM family_people`
  ).first();
  assert.equal(stored.living_status, 'UNKNOWN');
  assert.equal(stored.privacy_level, 'FAMILY_ONLY');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.display_name), false);
  assert.equal(text.includes('family-person-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/people?request_id=per-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.living_status, 'UNKNOWN');
  assert.equal(commandStill.payload.privacy_level, 'FAMILY_ONLY');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.display_name), false);
});

test('recorded family media is read after the media POST', async () => {
  const {env} = await fixture();
  const mediaTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_media`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'med-boot-00001', handle: 'med-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'med-login-0001', handle: 'med-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'med-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'med-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {
    request_id: 'med-fam-http01',
    family_id: familyId,
    media_kind: 'PHOTO',
    title: 'Sandbox photo',
    note: 'Sandbox note'
  };
  const hebrew = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await mediaTotal(), 0);
  const yiddish = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await mediaTotal(), 0);
  const photo = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-photo-0001', photo: 'shot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const objectKey = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-obj-000001', object_key: 'media/shot.png'}
  });
  assert.equal(objectKey.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const storage = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-stor-00001', live_storage: true}
  });
  assert.equal(storage.response.status, 400);
  assert.equal(await mediaTotal(), 0);
  const missing = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'med-miss-00001', family_id: 'med-fam-miss01'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await mediaTotal(), 0);
  const created = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await mediaTotal(), 1);
  const replay = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await mediaTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed photo'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await mediaTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'med-buyer-0001', handle: 'med-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'med-blogin-001', handle: 'med-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'med-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/media', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'med-buyer-0002',
      family_id: familyId,
      media_kind: 'PHOTO',
      title: 'Sandbox photo',
      note: 'Sandbox note'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await mediaTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/media/recorded?request_id=med-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/media/recorded?request_id=med-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/media/recorded?request_id=med-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/media/recorded?request_id=med-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/media/recorded?request_id=med-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.media_kind, 'PHOTO');
  assert.equal(read.payload.listing_status, 'NONE');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.file_uploaded, false);
  assert.equal(read.payload.live_storage, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'med-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT media_kind, listing_status, title, note, object_key, youtube_video_id, uploaded_by_subject
     FROM family_media`
  ).first();
  assert.equal(stored.media_kind, 'PHOTO');
  assert.equal(stored.listing_status, 'NONE');
  assert.equal(stored.object_key, null);
  assert.equal(stored.youtube_video_id, null);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.note), false);
  assert.equal(text.includes(stored.uploaded_by_subject), false);
  assert.equal(text.includes('fam-media-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/media?request_id=med-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.media_kind, 'PHOTO');
  assert.equal(commandStill.payload.listing_status, 'NONE');
  assert.equal(commandStill.payload.status, 'ACTIVE');
  assert.equal(commandStill.payload.file_uploaded, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.note), false);
});

test('recorded family archive record is read after the archive POST', async () => {
  const {env} = await fixture();
  const recordTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_archive_records`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'arc-boot-00001', handle: 'arc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'arc-login-0001', handle: 'arc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arc-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {
    request_id: 'arc-fam-http01',
    family_id: familyId,
    record_type: 'CERTIFICATE',
    title: 'Sandbox certificate',
    note: 'Sandbox note'
  };
  const hebrew = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arc-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await recordTotal(), 0);
  const yiddish = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arc-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await recordTotal(), 0);
  const photo = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arc-photo-0001', object_key: 'archive/file.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await recordTotal(), 0);
  const missing = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'arc-miss-00001', family_id: 'arc-fam-miss01'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await recordTotal(), 0);
  const created = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await recordTotal(), 1);
  const replay = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await recordTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed certificate'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await recordTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-buyer-0001', handle: 'arc-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'arc-blogin-001', handle: 'arc-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'arc-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/archive', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'arc-buyer-0002',
      family_id: familyId,
      record_type: 'CERTIFICATE',
      title: 'Sandbox certificate',
      note: 'Sandbox note'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await recordTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/archive/recorded?request_id=arc-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/archive/recorded?request_id=arc-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/archive/recorded?request_id=arc-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/archive/recorded?request_id=arc-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/archive/recorded?request_id=arc-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.record_type, 'CERTIFICATE');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.file_uploaded, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'arc-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT record_type, status, title, note, object_key, uploaded_by_subject FROM family_archive_records`
  ).first();
  assert.equal(stored.record_type, 'CERTIFICATE');
  assert.equal(stored.status, 'ACTIVE');
  assert.equal(stored.object_key, null);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.note), false);
  assert.equal(text.includes(stored.uploaded_by_subject), false);
  assert.equal(text.includes('fam-arch-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/archive?request_id=arc-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.record_type, 'CERTIFICATE');
  assert.equal(commandStill.payload.status, 'ACTIVE');
  assert.equal(commandStill.payload.file_uploaded, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.note), false);
});

test('recorded family occasion notice is read after the notice POST', async () => {
  const {env} = await fixture();
  const noticeTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_occasion_notices`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'occ-boot-00001', handle: 'occ-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'occ-login-0001', handle: 'occ-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'occ-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'occ-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const person = await call(env, '/api/app/family/people', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'occ-per-000001', family_id: familyId, display_name: 'Sandbox person'}
  });
  assert.equal(person.response.status, 201);
  const personId = person.payload.person_id;
  const body = {
    request_id: 'occ-not-http1',
    family_id: familyId,
    person_id: personId,
    occasion_kind: 'BIRTHDAY',
    occurs_on: '2026-06-15'
  };
  const hebrew = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'occ-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await noticeTotal(), 0);
  const yiddish = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'occ-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await noticeTotal(), 0);
  const photo = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'occ-photo-0001', photo: 'notice.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await noticeTotal(), 0);
  const email = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'occ-mail-00001', live_email_sent: true}
  });
  assert.equal(email.response.status, 400);
  assert.equal(await noticeTotal(), 0);
  const channel = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'occ-chan-00001', channel: 'EMAIL'}
  });
  assert.equal(channel.response.status, 400);
  assert.equal(await noticeTotal(), 0);
  const missingFamily = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'occ-miss-00001', family_id: 'occ-fam-miss01'}
  });
  assert.equal(missingFamily.response.status, 404);
  assert.equal(await noticeTotal(), 0);
  const missingPerson = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'occ-miss-00002', person_id: 'occ-per-miss01'}
  });
  assert.equal(missingPerson.response.status, 404);
  assert.equal(await noticeTotal(), 0);
  const created = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await noticeTotal(), 1);
  const replay = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await noticeTotal(), 1);
  const changedDate = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, occurs_on: '2026-06-16'}
  });
  assert.equal(changedDate.response.status, 409);
  assert.equal(await noticeTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'occ-buyer-0001', handle: 'occ-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'occ-blogin-001', handle: 'occ-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'occ-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/occasions', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'occ-buyer-0002',
      family_id: familyId,
      person_id: personId,
      occasion_kind: 'BIRTHDAY',
      occurs_on: '2026-06-15'
    }
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await noticeTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/occasions/recorded?request_id=occ-not-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/occasions/recorded?request_id=occ-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/occasions/recorded?request_id=occ-not-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/occasions/recorded?request_id=occ-not-http1&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/occasions/recorded?request_id=occ-not-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.occasion_kind, 'BIRTHDAY');
  assert.equal(read.payload.occurs_on, '2026-06-15');
  assert.equal(read.payload.channel, 'IN_APP');
  assert.equal(read.payload.status, 'QUEUED');
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.live_push_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'occ-not-http1');
  const stored = await env.DB.prepare(
    `SELECT occasion_kind, occurs_on, person_id, created_by_subject FROM family_occasion_notices`
  ).first();
  assert.equal(stored.occasion_kind, 'BIRTHDAY');
  assert.equal(stored.occurs_on, '2026-06-15');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.person_id), false);
  assert.equal(text.includes(stored.created_by_subject), false);
  assert.equal(text.includes('fam-occ-'), false);
  assert.equal(text.includes('family-person-'), false);
  assert.equal(text.includes('Sandbox person'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/occasions?request_id=occ-not-http1', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.occasion_kind, 'BIRTHDAY');
  assert.equal(commandStill.payload.occurs_on, '2026-06-15');
  assert.equal(commandStill.payload.status, 'QUEUED');
  assert.equal(commandStill.payload.channel, 'IN_APP');
  assert.equal(commandStill.payload.live_email_sent, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.person_id), false);
  assert.equal(JSON.stringify(commandStill.payload).includes('Sandbox person'), false);
});

test('recorded family ballot vote is read after the vote POST', async () => {
  const {env} = await fixture();
  const voteTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_ballot_votes`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'vot-boot-00001', handle: 'vot-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vot-login-0001', handle: 'vot-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vot-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const proposal = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-prop-00001',
      family_id: familyId,
      title: 'Sandbox motion',
      body_summary: 'Sandbox summary'
    }
  });
  assert.equal(proposal.response.status, 201);
  const proposalId = proposal.payload.proposal_id;
  const hebrew = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-heb-000001',
      ballot_id: 'vot-bal-absent',
      proposal_id: proposalId,
      vote_value: 'FOR',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await voteTotal(), 0);
  const yiddish = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-yid-000001',
      ballot_id: 'vot-bal-absent',
      proposal_id: proposalId,
      vote_value: 'FOR',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await voteTotal(), 0);
  const photo = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-photo-0001',
      ballot_id: 'vot-bal-absent',
      proposal_id: proposalId,
      vote_value: 'FOR',
      photo: 'ballot.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await voteTotal(), 0);
  const missingBallot = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-miss-00001',
      ballot_id: 'vot-bal-absent',
      proposal_id: proposalId,
      vote_value: 'FOR'
    }
  });
  assert.equal(missingBallot.response.status, 404);
  assert.equal(await voteTotal(), 0);
  const ballot = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-open-00001',
      family_id: familyId,
      title: 'Sandbox ballot',
      proposal_ids: [proposalId]
    }
  });
  assert.equal(ballot.response.status, 201);
  const ballotId = ballot.payload.ballot_id;
  const missingProposal = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vot-miss-00002',
      ballot_id: ballotId,
      proposal_id: 'vot-prop-miss1',
      vote_value: 'FOR'
    }
  });
  assert.equal(missingProposal.response.status, 404);
  assert.equal(await voteTotal(), 0);
  const body = {
    request_id: 'vot-bal-http01',
    ballot_id: ballotId,
    proposal_id: proposalId,
    vote_value: 'FOR'
  };
  const created = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await voteTotal(), 1);
  const replay = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await voteTotal(), 1);
  const changedVote = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, vote_value: 'AGAINST'}
  });
  assert.equal(changedVote.response.status, 409);
  assert.equal(await voteTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vot-buyer-0001', handle: 'vot-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vot-blogin-001', handle: 'vot-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'vot-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/ballots/votes', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'vot-buyer-0002',
      ballot_id: ballotId,
      proposal_id: proposalId,
      vote_value: 'FOR'
    }
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await voteTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/ballots/votes/recorded?request_id=vot-bal-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/ballots/votes/recorded?request_id=vot-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/ballots/votes/recorded?request_id=vot-bal-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/ballots/votes/recorded?request_id=vot-bal-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/ballots/votes/recorded?request_id=vot-bal-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.vote_value, 'FOR');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'vot-bal-http01');
  const stored = await env.DB.prepare(
    `SELECT vote_value, voter_subject FROM family_ballot_votes`
  ).first();
  assert.equal(stored.vote_value, 'FOR');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.voter_subject), false);
  assert.equal(text.includes('fam-bvote-'), false);
  assert.equal(text.includes('fam-bal-'), false);
  assert.equal(text.includes('fam-prop-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/ballots/votes?request_id=vot-bal-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.vote_value, 'FOR');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.voter_subject), false);
});

test('recorded family ballot link is read after the ballot POST', async () => {
  const {env} = await fixture();
  const linkTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_ballot_proposals`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'lnk-boot-00001', handle: 'lnk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'lnk-login-0001', handle: 'lnk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'lnk-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'lnk-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const proposal = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'lnk-prop-00001',
      family_id: familyId,
      title: 'Sandbox motion',
      body_summary: 'Sandbox summary'
    }
  });
  assert.equal(proposal.response.status, 201);
  const proposalId = proposal.payload.proposal_id;
  const body = {
    request_id: 'lnk-fam-http01',
    family_id: familyId,
    title: 'Sandbox ballot',
    proposal_ids: [proposalId]
  };
  const hebrew = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'lnk-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await linkTotal(), 0);
  const yiddish = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'lnk-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await linkTotal(), 0);
  const photo = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'lnk-photo-0001', photo: 'ballot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await linkTotal(), 0);
  const missingFamily = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'lnk-miss-00001', family_id: 'lnk-fam-miss01'}
  });
  assert.equal(missingFamily.response.status, 404);
  assert.equal(await linkTotal(), 0);
  const missingProposal = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'lnk-miss-00002', proposal_ids: ['lnk-prop-miss1']}
  });
  assert.equal(missingProposal.response.status, 404);
  assert.equal(await linkTotal(), 0);
  const created = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await linkTotal(), 1);
  const replay = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await linkTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed ballot'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await linkTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'lnk-buyer-0001', handle: 'lnk-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'lnk-blogin-001', handle: 'lnk-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'lnk-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'lnk-buyer-0002',
      family_id: familyId,
      title: 'Sandbox ballot',
      proposal_ids: [proposalId]
    }
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await linkTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/ballots/links/recorded?request_id=lnk-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/ballots/links/recorded?request_id=lnk-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/ballots/links/recorded?request_id=lnk-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/ballots/links/recorded?request_id=lnk-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/ballots/links/recorded?request_id=lnk-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.linked_count, 1);
  assert.equal(read.payload.six_month, true);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'lnk-fam-http01');
  const stored = await env.DB.prepare(
    `SELECT proposal_id FROM family_ballot_proposals`
  ).first();
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.proposal_id), false);
  assert.equal(text.includes('fam-bal-'), false);
  assert.equal(text.includes('fam-prop-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('Sandbox ballot'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/ballots?request_id=lnk-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OPEN');
  assert.equal(commandStill.payload.six_month, true);
  assert.equal(JSON.stringify(commandStill.payload).includes('Sandbox ballot'), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.proposal_id), false);
});

test('recorded family ballot is read after the ballot POST', async () => {
  const {env} = await fixture();
  const ballotTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_ballots`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'bal-boot-00001', handle: 'bal-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'bal-login-0001', handle: 'bal-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'bal-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'bal-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const proposal = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'bal-prop-00001',
      family_id: familyId,
      title: 'Sandbox motion',
      body_summary: 'Sandbox summary'
    }
  });
  assert.equal(proposal.response.status, 201);
  const proposalId = proposal.payload.proposal_id;
  const body = {
    request_id: 'bal-fam-http01',
    family_id: familyId,
    title: 'Sandbox ballot',
    proposal_ids: [proposalId]
  };
  const hebrew = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'bal-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await ballotTotal(), 0);
  const yiddish = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'bal-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await ballotTotal(), 0);
  const photo = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'bal-photo-0001', photo: 'ballot.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await ballotTotal(), 0);
  const missingFamily = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'bal-miss-00001', family_id: 'bal-fam-miss01'}
  });
  assert.equal(missingFamily.response.status, 404);
  assert.equal(await ballotTotal(), 0);
  const missingProposal = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'bal-miss-00002', proposal_ids: ['bal-prop-miss1']}
  });
  assert.equal(missingProposal.response.status, 404);
  assert.equal(await ballotTotal(), 0);
  const created = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await ballotTotal(), 1);
  const replay = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await ballotTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed ballot'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await ballotTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'bal-buyer-0001', handle: 'bal-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'bal-blogin-001', handle: 'bal-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'bal-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/ballots', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'bal-buyer-0002',
      family_id: familyId,
      title: 'Sandbox ballot',
      proposal_ids: [proposalId]
    }
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await ballotTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/ballots/recorded?request_id=bal-fam-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/ballots/recorded?request_id=bal-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/ballots/recorded?request_id=bal-fam-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/ballots/recorded?request_id=bal-fam-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/ballots/recorded?request_id=bal-fam-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.six_month, true);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'bal-fam-http01');
  assert.equal(read.payload.ballot_id, undefined);
  const stored = await env.DB.prepare(
    `SELECT status, title, opens_at, closes_at FROM family_ballots`
  ).first();
  assert.equal(stored.status, 'OPEN');
  assert.equal(Number(stored.closes_at) - Number(stored.opens_at), 15552000);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes('fam-bal-'), false);
  assert.equal(text.includes('fam-prop-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/ballots?request_id=bal-fam-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OPEN');
  assert.equal(commandStill.payload.six_month, true);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
});

test('recorded family proposal is read after the proposal POST', async () => {
  const {env} = await fixture();
  const proposalTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_proposals`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'prop-boot-0001', handle: 'prop-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prop-login-001', handle: 'prop-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'prop-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prop-space-001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {
    request_id: 'prop-fam-http1',
    family_id: familyId,
    title: 'Sandbox motion',
    body_summary: 'Sandbox summary'
  };
  const hebrew = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prop-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await proposalTotal(), 0);
  const yiddish = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prop-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await proposalTotal(), 0);
  const photo = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prop-photo-001', photo: 'motion.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await proposalTotal(), 0);
  const missing = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'prop-miss-0001', family_id: 'prop-fam-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await proposalTotal(), 0);
  const created = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await proposalTotal(), 1);
  const replay = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await proposalTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed motion'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await proposalTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'prop-buyer-001', handle: 'prop-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'prop-blogin-01', handle: 'prop-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'prop-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/proposals', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'prop-buyer-002',
      family_id: familyId,
      title: 'Sandbox motion',
      body_summary: 'Sandbox summary'
    }
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await proposalTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/proposals/recorded?request_id=prop-fam-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/proposals/recorded?request_id=prop-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/proposals/recorded?request_id=prop-fam-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/proposals/recorded?request_id=prop-fam-http1&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/proposals/recorded?request_id=prop-fam-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'prop-fam-http1');
  assert.equal(read.payload.proposal_id, undefined);
  const stored = await env.DB.prepare(
    `SELECT status, title, body_summary, submitted_by_subject FROM family_proposals`
  ).first();
  assert.equal(stored.status, 'OPEN');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.body_summary), false);
  assert.equal(text.includes(stored.submitted_by_subject), false);
  assert.equal(text.includes('fam-prop-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/proposals?request_id=prop-fam-http1', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OPEN');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.title), false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.body_summary), false);
});

test('recorded family reunion share is read after the distribute POST', async () => {
  const {env} = await fixture();
  const shareTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_reunion_expense_shares`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rshr-boot-0001', handle: 'rshr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rshr-login-001', handle: 'rshr-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rshr-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-space-001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const reunion = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-reun-0001', family_id: space.payload.family_id, title: 'Sandbox reunion'}
  });
  assert.equal(reunion.response.status, 201);
  const reunionId = reunion.payload.reunion_id;
  const hebrew = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-heb-00001', expense_id: 'rshr-exp-absent', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await shareTotal(), 0);
  const yiddish = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-yid-00001', expense_id: 'rshr-exp-absent', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await shareTotal(), 0);
  const photo = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-photo-001', expense_id: 'rshr-exp-absent', photo: 'receipt.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await shareTotal(), 0);
  const missing = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-miss-0001', expense_id: 'rshr-exp-absent'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await shareTotal(), 0);
  const recorded = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rshr-exp-00001',
      reunion_id: reunionId,
      label: 'Sandbox meal',
      amount_cents: 100,
      currency_code: 'USD'
    }
  });
  assert.equal(recorded.response.status, 201);
  const expenseId = recorded.payload.expense_id;
  const noYes = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-noyes-001', expense_id: expenseId}
  });
  assert.equal(noYes.response.status, 400);
  assert.equal(await shareTotal(), 0);
  const rsvp = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-rsvp-0001', reunion_id: reunionId, response: 'YES', guest_count: 1}
  });
  assert.equal(rsvp.response.status, 201);
  const created = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'shr-reu-http01', expense_id: expenseId}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await shareTotal(), 1);
  const replay = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'shr-reu-http01', expense_id: expenseId}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await shareTotal(), 1);
  const second = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rshr-exp-00002',
      reunion_id: reunionId,
      label: 'Sandbox meal',
      amount_cents: 100,
      currency_code: 'USD'
    }
  });
  assert.equal(second.response.status, 201);
  const changedExpense = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'shr-reu-http01', expense_id: second.payload.expense_id}
  });
  assert.equal(changedExpense.response.status, 409);
  assert.equal(await shareTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rshr-buyer-001', handle: 'rshr-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rshr-blogin-01', handle: 'rshr-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rshr-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'rshr-buyer-002', expense_id: second.payload.expense_id}
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await shareTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/reunions/expenses/shares/recorded?request_id=shr-reu-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/reunions/expenses/shares/recorded?request_id=rshr-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/reunions/expenses/shares/recorded?request_id=shr-reu-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/reunions/expenses/shares/recorded?request_id=shr-reu-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/reunions/expenses/shares/recorded?request_id=shr-reu-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'DISTRIBUTED');
  assert.equal(read.payload.share_count, 1);
  assert.equal(read.payload.share_cents, 100);
  assert.equal(read.payload.charged, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.payment_moved, false);
  assert.equal(read.payload.request_id, 'shr-reu-http01');
  const stored = await env.DB.prepare(
    `SELECT share_cents, account_subject FROM family_reunion_expense_shares`
  ).first();
  assert.equal(stored.share_cents, 100);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.account_subject), false);
  assert.equal(text.includes('fam-shr-'), false);
  assert.equal(text.includes('fam-exp-'), false);
  assert.equal(text.includes('fam-reu-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('Sandbox meal'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/reunions/expenses/distribute?request_id=shr-reu-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DISTRIBUTED');
  assert.equal(commandStill.payload.share_count, 1);
  assert.equal(commandStill.payload.amount_cents, 100);
  assert.equal(commandStill.payload.charged, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.account_subject), false);
  assert.equal(JSON.stringify(commandStill.payload).includes('Sandbox meal'), false);
});

test('recorded family reunion expense is read after the expense POST', async () => {
  const {env} = await fixture();
  const expenseTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_reunion_expenses`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rexp-boot-0001', handle: 'rexp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rexp-login-001', handle: 'rexp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rexp-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rexp-space-001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const reunion = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rexp-reun-0001', family_id: space.payload.family_id, title: 'Sandbox reunion'}
  });
  assert.equal(reunion.response.status, 201);
  const reunionId = reunion.payload.reunion_id;
  const body = {
    request_id: 'exp-reu-http01',
    reunion_id: reunionId,
    label: 'Sandbox meal',
    amount_cents: 100,
    currency_code: 'USD'
  };
  const hebrew = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rexp-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await expenseTotal(), 0);
  const yiddish = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rexp-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await expenseTotal(), 0);
  const photo = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rexp-photo-001', photo: 'receipt.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await expenseTotal(), 0);
  const missing = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rexp-miss-0001', reunion_id: 'rexp-reun-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await expenseTotal(), 0);
  const created = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await expenseTotal(), 1);
  const replay = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await expenseTotal(), 1);
  const changedAmount = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, amount_cents: 200}
  });
  assert.equal(changedAmount.response.status, 409);
  assert.equal(await expenseTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rexp-buyer-001', handle: 'rexp-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rexp-blogin-01', handle: 'rexp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rexp-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/reunions/expenses', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rexp-buyer-002',
      reunion_id: reunionId,
      label: 'Sandbox meal',
      amount_cents: 100,
      currency_code: 'USD'
    }
  });
  assert.equal(buyerPost.response.status, 404);
  assert.equal(await expenseTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/reunions/expenses/recorded?request_id=exp-reu-http01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/reunions/expenses/recorded?request_id=rexp-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/reunions/expenses/recorded?request_id=exp-reu-http01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/reunions/expenses/recorded?request_id=exp-reu-http01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/reunions/expenses/recorded?request_id=exp-reu-http01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'RECORDED');
  assert.equal(read.payload.amount_cents, 100);
  assert.equal(read.payload.currency_code, 'USD');
  assert.equal(read.payload.charged, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.payment_moved, false);
  assert.equal(read.payload.request_id, 'exp-reu-http01');
  assert.equal(read.payload.expense_id, undefined);
  const stored = await env.DB.prepare(
    `SELECT status, amount_cents, currency_code, label, recorded_by_subject FROM family_reunion_expenses`
  ).first();
  assert.equal(stored.status, 'RECORDED');
  assert.equal(stored.amount_cents, 100);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.label), false);
  assert.equal(text.includes(stored.recorded_by_subject), false);
  assert.equal(text.includes('fam-exp-'), false);
  assert.equal(text.includes('fam-reu-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/reunions/expenses?request_id=exp-reu-http01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'RECORDED');
  assert.equal(commandStill.payload.amount_cents, 100);
  assert.equal(commandStill.payload.currency_code, 'USD');
  assert.equal(commandStill.payload.charged, false);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.label), false);
});

test('recorded family reunion RSVP is read after the RSVP POST', async () => {
  const {env} = await fixture();
  const rsvpTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_reunion_rsvps`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rrsvp-boot-001', handle: 'rrsvp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rrsvp-login01', handle: 'rrsvp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rrsvp-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rrsvp-space-01', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const reunion = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rrsvp-reun-001', family_id: space.payload.family_id, title: 'Sandbox reunion'}
  });
  assert.equal(reunion.response.status, 201);
  const reunionId = reunion.payload.reunion_id;
  const body = {request_id: 'rsvp-reu-http1', reunion_id: reunionId, response: 'YES', guest_count: 1};
  const hebrew = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rrsvp-heb-0001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await rsvpTotal(), 0);
  const yiddish = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rrsvp-yid-0001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await rsvpTotal(), 0);
  const photo = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rrsvp-photo-01', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await rsvpTotal(), 0);
  const missing = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rrsvp-miss-001', reunion_id: 'rrsvp-reun-miss'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await rsvpTotal(), 0);
  const created = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await rsvpTotal(), 1);
  const replay = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await rsvpTotal(), 1);
  const changedResponse = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, response: 'NO'}
  });
  assert.equal(changedResponse.response.status, 409);
  assert.equal(await rsvpTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rrsvp-buyer-01', handle: 'rrsvp-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rrsvp-blogin1', handle: 'rrsvp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rrsvp-bpw-0001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/reunions/rsvp', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'rrsvp-buyer-02', reunion_id: reunionId, response: 'YES', guest_count: 1}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await rsvpTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/reunions/rsvp/recorded?request_id=rsvp-reu-http1', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/reunions/rsvp/recorded?request_id=rrsvp-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/reunions/rsvp/recorded?request_id=rsvp-reu-http1&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/reunions/rsvp/recorded?request_id=rsvp-reu-http1&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/reunions/rsvp/recorded?request_id=rsvp-reu-http1', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.response, 'YES');
  assert.equal(read.payload.guest_count, 1);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'rsvp-reu-http1');
  assert.equal(read.payload.rsvp_id, undefined);
  const stored = await env.DB.prepare(
    `SELECT response, guest_count, account_subject FROM family_reunion_rsvps`
  ).first();
  assert.equal(stored.response, 'YES');
  assert.equal(stored.guest_count, 1);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.account_subject), false);
  assert.equal(text.includes('fam-rsvp-'), false);
  assert.equal(text.includes('fam-reu-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/reunions/rsvp?request_id=rsvp-reu-http1', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.response, 'YES');
  assert.equal(commandStill.payload.guest_count, 1);
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.account_subject), false);
});

test('recorded family reunion vote is read after the vote POST', async () => {
  const {env} = await fixture();
  const voteTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_reunion_votes`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'vote-boot-0001', handle: 'vote-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vote-login-001', handle: 'vote-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'vote-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vote-space-001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const reunion = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vote-reun-0001', family_id: space.payload.family_id, title: 'Sandbox reunion'}
  });
  assert.equal(reunion.response.status, 201);
  const proposed = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vote-loc-00001', reunion_id: reunion.payload.reunion_id, location_label: 'Parish hall'}
  });
  assert.equal(proposed.response.status, 201);
  const proposal = await env.DB.prepare(`SELECT id FROM family_reunion_location_proposals`).first();
  const proposalId = proposal.id;
  const body = {request_id: 'vote-http-0001', proposal_id: proposalId, vote_value: 'FOR'};
  const hebrew = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vote-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await voteTotal(), 0);
  const yiddish = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vote-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await voteTotal(), 0);
  const photo = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vote-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await voteTotal(), 0);
  const missing = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'vote-miss-0001', proposal_id: 'vote-prop-miss'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await voteTotal(), 0);
  const created = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await voteTotal(), 1);
  const replay = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await voteTotal(), 1);
  const changedVote = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, vote_value: 'AGAINST'}
  });
  assert.equal(changedVote.response.status, 409);
  assert.equal(await voteTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'vote-buyer-001', handle: 'vote-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'vote-blogin-01', handle: 'vote-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'vote-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/reunions/votes', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'vote-buyer-002', proposal_id: proposalId, vote_value: 'FOR'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await voteTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/reunions/votes/recorded?request_id=vote-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/reunions/votes/recorded?request_id=vote-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/reunions/votes/recorded?request_id=vote-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/reunions/votes/recorded?request_id=vote-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/reunions/votes/recorded?request_id=vote-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.vote_value, 'FOR');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'vote-http-0001');
  assert.equal(read.payload.vote_id, undefined);
  const stored = await env.DB.prepare(
    `SELECT vote_value, voter_subject FROM family_reunion_votes`
  ).first();
  assert.equal(stored.vote_value, 'FOR');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.voter_subject), false);
  assert.equal(text.includes('fam-vote-'), false);
  assert.equal(text.includes('fam-loc-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('Parish hall'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/reunions/votes?request_id=vote-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.vote_value, 'FOR');
  assert.equal(JSON.stringify(commandStill.payload).includes(stored.voter_subject), false);
});

test('recorded family reunion location is read after the propose POST', async () => {
  const {env} = await fixture();
  const proposalTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_reunion_location_proposals`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'loc-boot-00001', handle: 'loc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'loc-login-0001', handle: 'loc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'loc-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'loc-space-0001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const reunion = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'loc-reun-00001', family_id: space.payload.family_id, title: 'Sandbox reunion'}
  });
  assert.equal(reunion.response.status, 201);
  const reunionId = reunion.payload.reunion_id;
  assert.equal(typeof reunionId, 'string');
  const body = {request_id: 'loc-http-00001', reunion_id: reunionId, location_label: 'Parish hall'};
  const hebrew = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'loc-heb-000001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await proposalTotal(), 0);
  const yiddish = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'loc-yid-000001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await proposalTotal(), 0);
  const photo = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'loc-photo-0001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await proposalTotal(), 0);
  const missing = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'loc-miss-00001', reunion_id: 'loc-reun-absent'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await proposalTotal(), 0);
  const created = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await proposalTotal(), 1);
  const replay = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await proposalTotal(), 1);
  const changedPlace = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, location_label: 'Parish lawn'}
  });
  assert.equal(changedPlace.response.status, 409);
  assert.equal(await proposalTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'loc-buyer-0001', handle: 'loc-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'loc-blogin-001', handle: 'loc-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'loc-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/reunions/locations', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'loc-buyer-0002', reunion_id: reunionId, location_label: 'Parish hall'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await proposalTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/reunions/locations/recorded?request_id=loc-http-00001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/reunions/locations/recorded?request_id=loc-absent001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/reunions/locations/recorded?request_id=loc-http-00001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/reunions/locations/recorded?request_id=loc-http-00001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/reunions/locations/recorded?request_id=loc-http-00001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OPEN');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'loc-http-00001');
  assert.equal(read.payload.proposal_id, undefined);
  assert.equal(read.payload.location_label, undefined);
  const stored = await env.DB.prepare(
    `SELECT status, location_label, proposed_by_subject FROM family_reunion_location_proposals`
  ).first();
  assert.equal(stored.status, 'OPEN');
  assert.equal(stored.location_label, 'Parish hall');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.location_label), false);
  assert.equal(text.includes(stored.proposed_by_subject), false);
  assert.equal(text.includes('fam-loc-'), false);
  assert.equal(text.includes('fam-reu-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/reunions/locations?request_id=loc-http-00001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OPEN');
  assert.equal(JSON.stringify(commandStill.payload).includes('Parish hall'), false);
});

test('recorded family reunion is read after the reunion POST', async () => {
  const {env} = await fixture();
  const reunionTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_reunions`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'reun-boot-0001', handle: 'reun-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'reun-login-001', handle: 'reun-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'reun-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'reun-space-001', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  const body = {request_id: 'reun-http-0001', family_id: familyId, title: 'Sandbox reunion'};
  const hebrew = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'reun-heb-00001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await reunionTotal(), 0);
  const yiddish = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'reun-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await reunionTotal(), 0);
  const photo = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'reun-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await reunionTotal(), 0);
  const created = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await reunionTotal(), 1);
  const replay = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await reunionTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed reunion'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await reunionTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'reun-buyer-001', handle: 'reun-buyer', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'reun-blogin-01', handle: 'reun-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'reun-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/reunions', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'reun-buyer-002', family_id: familyId, title: 'Sandbox reunion'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await reunionTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/reunions/recorded?request_id=reun-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/reunions/recorded?request_id=reun-absent01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/reunions/recorded?request_id=reun-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/reunions/recorded?request_id=reun-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/reunions/recorded?request_id=reun-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PLANNING');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'reun-http-0001');
  assert.equal(read.payload.reunion_id, undefined);
  assert.equal(read.payload.title, undefined);
  const stored = await env.DB.prepare(
    `SELECT status, title, created_by_subject FROM family_reunions`
  ).first();
  assert.equal(stored.status, 'PLANNING');
  assert.equal(stored.title, 'Sandbox reunion');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.title), false);
  assert.equal(text.includes(stored.created_by_subject), false);
  assert.equal(text.includes('fam-reu-'), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/reunions?request_id=reun-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'PLANNING');
  assert.equal(JSON.stringify(commandStill.payload).includes('Sandbox reunion'), false);
});

test('recorded family invitation is read after the invite POST', async () => {
  const {env} = await fixture();
  const invitationTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_invitations`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'invite-boot-001', handle: 'invite-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'invite-login-01', handle: 'invite-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'invite-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-heb-0001', family_id: 'invite-absent1', invitee_handle: 'invite-guest', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await invitationTotal(), 0);
  const yiddish = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-yid-0001', family_id: 'invite-absent1', invitee_handle: 'invite-guest', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await invitationTotal(), 0);
  const photo = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-photo-01', family_id: 'invite-absent1', invitee_handle: 'invite-guest', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await invitationTotal(), 0);
  const missingInvitee = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-miss-001', family_id: 'invite-absent1', invitee_handle: 'invite-missing'}
  });
  assert.equal(missingInvitee.response.status, 404);
  assert.equal(await invitationTotal(), 0);
  const space = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-space-01', display_name: 'Sandbox household'}
  });
  assert.equal(space.response.status, 201);
  const familyId = space.payload.family_id;
  assert.equal(typeof familyId, 'string');
  const guest = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-guest-01', handle: 'invite-guest', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(guest.response.status, 201);
  const other = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-other-01', handle: 'invite-other', password: 'TemporaryPass-12', role: 'BUYER'}
  });
  assert.equal(other.response.status, 201);
  const absentFamily = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'invite-fam-abs1', family_id: 'invite-absent1', invitee_handle: 'invite-guest'}
  });
  assert.equal(absentFamily.response.status, 403);
  assert.equal(await invitationTotal(), 0);
  const body = {request_id: 'invite-http-01', family_id: familyId, invitee_handle: 'invite-guest'};
  const created = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await invitationTotal(), 1);
  const replay = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal([200, 409].includes(replay.response.status), true);
  assert.equal(await invitationTotal(), 1);
  const changedInvitee = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, invitee_handle: 'invite-other'}
  });
  assert.equal(changedInvitee.response.status, 409);
  assert.equal(await invitationTotal(), 1);
  const guestLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'invite-glogin1', handle: 'invite-guest', password: 'TemporaryPass-12'}
  });
  assert.equal(guestLogin.response.status, 201);
  const guestChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: guestLogin.payload.token,
    body: {
      request_id: 'invite-gpw-0001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(guestChanged.response.status, 200);
  const guestPost = await call(env, '/api/app/family/invitations', {
    method: 'POST',
    token: guestLogin.payload.token,
    body: {request_id: 'invite-guest-02', family_id: familyId, invitee_handle: 'invite-other'}
  });
  assert.equal(guestPost.response.status, 403);
  assert.equal(await invitationTotal(), 1);
  const guestRead = await call(env, '/api/app/family/invitations/recorded?request_id=invite-http-01', {
    token: guestLogin.payload.token
  });
  assert.equal(guestRead.response.status, 403);
  const absent = await call(env, '/api/app/family/invitations/recorded?request_id=invite-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/invitations/recorded?request_id=invite-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/invitations/recorded?request_id=invite-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/invitations/recorded?request_id=invite-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PENDING');
  assert.equal(read.payload.role, 'MEMBER');
  assert.equal(read.payload.invitation_only, true);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'invite-http-01');
  assert.equal(read.payload.invitation_id, undefined);
  assert.equal(read.payload.invitation_token, undefined);
  const stored = await env.DB.prepare(
    `SELECT status, role, invitee_subject, inviter_subject FROM family_invitations`
  ).first();
  assert.equal(stored.status, 'PENDING');
  assert.equal(stored.role, 'MEMBER');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('invtok-'), false);
  assert.equal(text.includes('invite-guest'), false);
  assert.equal(text.includes(stored.invitee_subject), false);
  assert.equal(text.includes(stored.inviter_subject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/invitations?request_id=invite-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'PENDING');
  assert.equal(commandStill.payload.role, 'MEMBER');
  assert.equal(commandStill.payload.invitation_only, true);
  assert.equal(JSON.stringify(commandStill.payload).includes('invtok-'), false);
});

test('recorded family membership is read after the space POST', async () => {
  const {env} = await fixture();
  const membershipTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_memberships`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'fam-mem-boot-001', handle: 'fam-mem-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-mem-login-01', handle: 'fam-mem-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-mem-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {request_id: 'fam-mem-http-01', display_name: 'Sandbox household'};
  const hebrew = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-mem-heb-0001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await membershipTotal(), 0);
  const yiddish = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-mem-yid-0001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await membershipTotal(), 0);
  const photo = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-mem-photo-01', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await membershipTotal(), 0);
  const emailed = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-mem-mail-001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await membershipTotal(), 0);
  const created = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await membershipTotal(), 1);
  const replay = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await membershipTotal(), 1);
  const changedName = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, display_name: 'Changed household'}
  });
  assert.equal(changedName.response.status, 409);
  assert.equal(await membershipTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-mem-buyer-01',
      handle: 'fam-mem-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-mem-blogin1', handle: 'fam-mem-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'fam-mem-bpw-0001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/family/space/membership/recorded?request_id=fam-mem-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/space/membership/recorded?request_id=fam-mem-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/space/membership/recorded?request_id=fam-mem-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/space/membership/recorded?request_id=fam-mem-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/space/membership/recorded?request_id=fam-mem-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.role, 'ADMIN');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.invitation_only, true);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'fam-mem-http-01');
  assert.equal(read.payload.family_id, undefined);
  assert.equal(read.payload.membership_id, undefined);
  const stored = await env.DB.prepare(
    `SELECT m.role, m.status, m.account_subject, s.display_name
     FROM family_memberships m
     JOIN family_spaces s ON s.id=m.family_id`
  ).first();
  assert.equal(stored.role, 'ADMIN');
  assert.equal(stored.status, 'ACTIVE');
  assert.equal(stored.display_name, 'Sandbox household');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.display_name), false);
  assert.equal(text.includes(stored.account_subject), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/space?request_id=fam-mem-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'ACTIVE');
  assert.equal(commandStill.payload.invitation_only, true);
});

test('recorded family space is read after the space POST', async () => {
  const {env} = await fixture();
  const spaceTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_spaces`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'fam-spc-boot-001', handle: 'fam-spc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-spc-login-01', handle: 'fam-spc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-spc-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {request_id: 'fam-spc-http-01', display_name: 'Sandbox household'};
  const hebrew = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-spc-heb-0001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await spaceTotal(), 0);
  const yiddish = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-spc-yid-0001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await spaceTotal(), 0);
  const photo = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-spc-photo-01', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await spaceTotal(), 0);
  const emailed = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-spc-mail-001', live_email_sent: true}
  });
  assert.equal(emailed.response.status, 400);
  assert.equal(await spaceTotal(), 0);
  const created = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await spaceTotal(), 1);
  const replay = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await spaceTotal(), 1);
  const changedName = await call(env, '/api/app/family/space', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, display_name: 'Changed household'}
  });
  assert.equal(changedName.response.status, 409);
  assert.equal(await spaceTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-spc-buyer-01',
      handle: 'fam-spc-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-spc-blogin1', handle: 'fam-spc-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'fam-spc-bpw-0001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/family/space/recorded?request_id=fam-spc-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/space/recorded?request_id=fam-spc-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/space/recorded?request_id=fam-spc-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/family/space/recorded?request_id=fam-spc-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/family/space/recorded?request_id=fam-spc-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.invitation_only, true);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'fam-spc-http-01');
  assert.equal(read.payload.family_id, undefined);
  assert.equal(read.payload.display_name, undefined);
  const stored = await env.DB.prepare(
    `SELECT display_name, creator_subject, status FROM family_spaces`
  ).first();
  assert.equal(stored.status, 'ACTIVE');
  assert.equal(stored.display_name, 'Sandbox household');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(stored.display_name), false);
  assert.equal(text.includes(stored.creator_subject), false);
  assert.equal(text.includes('family-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/space?request_id=fam-spc-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'ACTIVE');
  assert.equal(commandStill.payload.invitation_only, true);
  assert.equal(commandStill.payload.faith_inferred, false);
  const membership = await env.DB.prepare(
    `SELECT role, status FROM family_memberships`
  ).first();
  assert.equal(membership.role, 'ADMIN');
  assert.equal(membership.status, 'ACTIVE');
});

test('recorded cart retention mark is read after the expire POST', async () => {
  const {env} = await fixture();
  const markTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_cart_retention_marks`
  ).first())?.n || 0);
  await env.DB.prepare(
    `INSERT INTO commerce_storefront_carts(id, storefront_id, owner_key, status, expires_at)
     VALUES('cret-cart-0001', '00000000-0000-5100-8000-000000000001', 'cret-own-0001', 'active', 1699999999)`
  ).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ret-mark-boot-01', handle: 'ret-mark-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ret-mark-login1', handle: 'ret-mark-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ret-mark-pw-0001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {request_id: 'ret-mark-http-01', as_of: 1700000000};
  const hebrew = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-mark-heb-001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await markTotal(), 0);
  const yiddish = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-mark-yid-001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await markTotal(), 0);
  const photo = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-mark-photo01', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await markTotal(), 0);
  const paid = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-mark-paid-01', payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await markTotal(), 0);
  const created = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await markTotal(), 1);
  const replay = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await markTotal(), 1);
  const changedTime = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, as_of: 1700000001}
  });
  assert.equal(changedTime.response.status, 409);
  assert.equal(await markTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ret-mark-buyer01',
      handle: 'ret-mark-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ret-mark-blogin', handle: 'ret-mark-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ret-mark-bpw-01',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'ret-mark-buyer02', as_of: 1700000000}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await markTotal(), 1);
  const buyerRead = await call(env, '/api/app/cart/retention/mark/recorded?request_id=ret-mark-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cart/retention/mark/recorded?request_id=ret-mark-absent', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cart/retention/mark/recorded?request_id=ret-mark-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/cart/retention/mark/recorded?request_id=ret-mark-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/cart/retention/mark/recorded?request_id=ret-mark-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.expired_count, 1);
  assert.equal(read.payload.rows_deleted, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'ret-mark-http-01');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('cret-cart-'), false);
  assert.equal(text.includes('cret-own-'), false);
  assert.equal(text.includes('cartmark-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/cart/retention?request_id=ret-mark-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(commandStill.payload.expired_count, 1);
  assert.equal(commandStill.payload.rows_deleted, false);
  const cart = await env.DB.prepare(
    `SELECT status FROM commerce_storefront_carts WHERE id='cret-cart-0001'`
  ).first();
  assert.equal(cart.status, 'active');
  assert.equal(await markTotal(), 1);
});

test('recorded cart retention run is read after the expire POST', async () => {
  const {env} = await fixture();
  const runTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_cart_retention_runs`
  ).first())?.n || 0);
  const markTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_cart_retention_marks`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ret-run-boot-001', handle: 'ret-run-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ret-run-login-01', handle: 'ret-run-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ret-run-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {request_id: 'ret-run-http-001', as_of: 1700000000};
  const hebrew = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-run-heb-0001', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await runTotal(), 0);
  const yiddish = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-run-yid-0001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await runTotal(), 0);
  const photo = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-run-photo-01', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await runTotal(), 0);
  const paid = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'ret-run-paid-001', payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await runTotal(), 0);
  const created = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await runTotal(), 1);
  assert.equal(await markTotal(), 0);
  const replay = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await runTotal(), 1);
  const changedTime = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, as_of: 1700000001}
  });
  assert.equal(changedTime.response.status, 409);
  assert.equal(await runTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ret-run-buyer-01',
      handle: 'ret-run-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ret-run-blogin1', handle: 'ret-run-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ret-run-bpw-0001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/cart/retention', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {request_id: 'ret-run-buyer-02', as_of: 1700000000}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await runTotal(), 1);
  const buyerRead = await call(env, '/api/app/cart/retention/recorded?request_id=ret-run-http-001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cart/retention/recorded?request_id=ret-run-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cart/retention/recorded?request_id=ret-run-http-001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/cart/retention/recorded?request_id=ret-run-http-001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/cart/retention/recorded?request_id=ret-run-http-001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.expired_count, 0);
  assert.equal(read.payload.other_storefront_touched, false);
  assert.equal(read.payload.rows_deleted, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.request_id, 'ret-run-http-001');
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('cartrun-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/cart/retention?request_id=ret-run-http-001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(commandStill.payload.expired_count, 0);
  assert.equal(commandStill.payload.rows_deleted, false);
  const stored = await env.DB.prepare(
    `SELECT expired_count, other_storefront_touched, rows_deleted
     FROM commerce_cart_retention_runs`
  ).first();
  assert.equal(stored.expired_count, 0);
  assert.equal(stored.other_storefront_touched, 0);
  assert.equal(stored.rows_deleted, 0);
  assert.equal(await markTotal(), 0);
});

test('recorded storefront reconciliation is read after the reconcile POST', async () => {
  const {env} = await fixture();
  const runTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_storefront_reconciliation_runs`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'recon-run-boot-01', handle: 'recon-run-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'recon-run-login1', handle: 'recon-run-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'recon-run-pw-0001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {request_id: 'recon-run-http-01'};
  const yiddish = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'recon-run-yid-01', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await runTotal(), 0);
  const photo = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'recon-run-photo1', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await runTotal(), 0);
  const paid = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'recon-run-paid-1', live_payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await runTotal(), 0);
  const refund = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'recon-run-refund', live_refund_executed: true}
  });
  assert.equal(refund.response.status, 400);
  assert.equal(await runTotal(), 0);
  const created = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await runTotal(), 1);
  const replay = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await runTotal(), 1);
  const changedStorefront = await call(env, '/api/app/cart/controls/reconcile', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(changedStorefront.response.status, 409);
  assert.equal(await runTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'recon-run-buyer1',
      handle: 'recon-run-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'recon-run-blogin', handle: 'recon-run-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'recon-run-bpw-01',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/cart/controls/reconcile/recorded?request_id=recon-run-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cart/controls/reconcile/recorded?request_id=recon-run-absent', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cart/controls/reconcile/recorded?request_id=recon-run-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/cart/controls/reconcile/recorded?request_id=recon-run-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/cart/controls/reconcile/recorded?request_id=recon-run-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'BALANCED');
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.reserved_units, 0);
  assert.equal(read.payload.sku_count, 0);
  assert.equal(read.payload.hebrew_goods_invented, false);
  assert.equal(read.payload.live_payment_executed, false);
  assert.equal(read.payload.live_refund_executed, false);
  assert.equal(read.payload.request_id, 'recon-run-http-01');
  assert.equal(read.payload.run_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('crecon-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/cart/controls/reconcile/command?request_id=recon-run-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'RECONCILE');
  assert.equal(commandStill.payload.status, 'BALANCED');
  assert.equal(commandStill.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(commandStill.payload.reserved_units, 0);
  assert.equal(commandStill.payload.sku_count, 0);
  const stored = await env.DB.prepare(
    `SELECT storefront_key, status, reserved_units, sku_count, hebrew_goods_invented,
            live_payment_executed, live_refund_executed
     FROM commerce_storefront_reconciliation_runs`
  ).first();
  assert.equal(stored.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(stored.status, 'BALANCED');
  assert.equal(stored.reserved_units, 0);
  assert.equal(stored.sku_count, 0);
  assert.equal(stored.hebrew_goods_invented, 0);
  assert.equal(stored.live_payment_executed, 0);
  assert.equal(stored.live_refund_executed, 0);
});

test('recorded shared stock reservation is read after the reserve POST', async () => {
  const {env} = await fixture();
  const reservationTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_cart_reservations`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rsv-stk-boot-001', handle: 'rsv-stk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rsv-stk-login-01', handle: 'rsv-stk-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rsv-stk-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  await env.DB.prepare(
    `INSERT INTO commerce_shared_stock_skus(
      id, sku_code, on_hand_units, reserved_units, storefront_key,
      hebrew_goods_invented, live_payment_executed, created_by_subject, content_hash
    ) VALUES('rsv-sku-000001', 'rsku-rsv', 10, 0, 'CATHOLIC_CHRISTIAN', 0, 0, ?, ?)`
  ).bind(ownerSubject, 'e'.repeat(64)).run();
  const body = {
    request_id: 'rsv-stk-http-01',
    sku_id: 'rsv-sku-000001',
    quantity: 2
  };
  const hebrew = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rsv-stk-hebrew1', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await reservationTotal(), 0);
  const yiddish = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rsv-stk-yid-001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await reservationTotal(), 0);
  const photo = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rsv-stk-photo-1', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await reservationTotal(), 0);
  const paid = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rsv-stk-paid-01', live_payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await reservationTotal(), 0);
  const missing = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rsv-stk-absent1', sku_id: 'rsv-sku-absent1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await reservationTotal(), 0);
  const oversell = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rsv-stk-over-01', quantity: 11}
  });
  assert.equal(oversell.response.status, 409);
  assert.equal(await reservationTotal(), 0);
  const created = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await reservationTotal(), 1);
  const replay = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await reservationTotal(), 1);
  const changedQuantity = await call(env, '/api/app/cart/controls/reserve', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, quantity: 3}
  });
  assert.equal(changedQuantity.response.status, 409);
  assert.equal(await reservationTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rsv-stk-buyer-1',
      handle: 'rsv-stk-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rsv-stk-blogin1', handle: 'rsv-stk-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rsv-stk-bpw-001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/cart/controls/reserve/recorded?request_id=rsv-stk-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cart/controls/reserve/recorded?request_id=rsv-stk-absent1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cart/controls/reserve/recorded?request_id=rsv-stk-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/cart/controls/reserve/recorded?request_id=rsv-stk-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/cart/controls/reserve/recorded?request_id=rsv-stk-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ACTIVE');
  assert.equal(read.payload.quantity, 2);
  assert.equal(read.payload.reserved_units, 2);
  assert.equal(read.payload.available_units, 8);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.hebrew_goods_invented, false);
  assert.equal(read.payload.request_id, 'rsv-stk-http-01');
  assert.equal(read.payload.sku_id, undefined);
  assert.equal(read.payload.reservation_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('rsv-sku-'), false);
  assert.equal(text.includes('rsku-rsv'), false);
  assert.equal(text.includes('crsv-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/cart/controls/reserve/command?request_id=rsv-stk-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'RESERVE');
  assert.equal(commandStill.payload.status, 'ACTIVE');
  assert.equal(commandStill.payload.quantity, 2);
  assert.equal(commandStill.payload.reserved_units, 2);
  assert.equal(commandStill.payload.available_units, 8);
  const stored = await env.DB.prepare(
    `SELECT quantity, status FROM commerce_cart_reservations`
  ).first();
  assert.equal(stored.quantity, 2);
  assert.equal(stored.status, 'ACTIVE');
  const stock = await env.DB.prepare(
    `SELECT reserved_units, on_hand_units FROM commerce_shared_stock_skus WHERE id='rsv-sku-000001'`
  ).first();
  assert.equal(stock.reserved_units, 2);
  assert.equal(stock.on_hand_units, 10);
});

test('recorded shared stock seed is read after the seed POST', async () => {
  const {env} = await fixture();
  const skuTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_shared_stock_skus`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'seed-sku-boot-001', handle: 'seed-sku-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'seed-sku-login-01', handle: 'seed-sku-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'seed-sku-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'seed-sku-http-01',
    sku_code: 'csku-http',
    on_hand_units: 4
  };
  const hebrew = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'seed-sku-hebrew1', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await skuTotal(), 0);
  const yiddish = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'seed-sku-yid-001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await skuTotal(), 0);
  const photo = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'seed-sku-photo-1', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await skuTotal(), 0);
  const paid = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'seed-sku-paid-01', live_payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await skuTotal(), 0);
  const created = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await skuTotal(), 1);
  const replay = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await skuTotal(), 1);
  const changedCode = await call(env, '/api/app/cart/controls', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, sku_code: 'csku-chg'}
  });
  assert.equal(changedCode.response.status, 409);
  assert.equal(await skuTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'seed-sku-buyer-1',
      handle: 'seed-sku-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'seed-sku-blogin1', handle: 'seed-sku-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'seed-sku-bpw-001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/cart/controls/recorded?request_id=seed-sku-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cart/controls/recorded?request_id=seed-sku-absent', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cart/controls/recorded?request_id=seed-sku-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/cart/controls/recorded?request_id=seed-sku-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/cart/controls/recorded?request_id=seed-sku-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.on_hand_units, 4);
  assert.equal(read.payload.reserved_units, 0);
  assert.equal(read.payload.available_units, 4);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.hebrew_goods_invented, false);
  assert.equal(read.payload.live_payment_executed, false);
  assert.equal(read.payload.request_id, 'seed-sku-http-01');
  assert.equal(read.payload.sku_code, undefined);
  assert.equal(read.payload.sku_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('csku-http'), false);
  assert.equal(text.includes('cstock-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/cart/controls/command?request_id=seed-sku-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'SEED_SKU');
  assert.equal(commandStill.payload.on_hand_units, 4);
  assert.equal(commandStill.payload.reserved_units, 0);
  const stored = await env.DB.prepare(
    `SELECT on_hand_units, reserved_units, storefront_key, hebrew_goods_invented, live_payment_executed
     FROM commerce_shared_stock_skus`
  ).first();
  assert.equal(stored.on_hand_units, 4);
  assert.equal(stored.reserved_units, 0);
  assert.equal(stored.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(stored.hebrew_goods_invented, 0);
  assert.equal(stored.live_payment_executed, 0);
});

test('recorded cart-control recovery is read after the recovery POST', async () => {
  const {env} = await fixture();
  const eventTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_cart_control_events`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cctrl-rcv-boot-01', handle: 'cctrl-rcv-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cctrl-rcv-login-1', handle: 'cctrl-rcv-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cctrl-rcv-pw-0001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'cctrl-rcv-http-01',
    reservation_id: 'cctrl-rcv-res01',
    kind: 'FAILED_SHIPMENT',
    provider_event_key: 'cctrl-rcv-key01'
  };
  const hebrew = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-rcv-hebrew1', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const yiddish = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-rcv-yid-01', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const photo = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-rcv-photo-1', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await eventTotal(), 0);
  await env.DB.prepare(
    `INSERT INTO commerce_shared_stock_skus(
      id, sku_code, on_hand_units, reserved_units, storefront_key,
      hebrew_goods_invented, live_payment_executed, created_by_subject, content_hash
    ) VALUES('cctrl-rcv-sku01', 'rsku-01', 10, 1, 'CATHOLIC_CHRISTIAN', 0, 0, ?, ?)`
  ).bind(ownerSubject, 'e'.repeat(64)).run();
  await env.DB.prepare(
    `INSERT INTO commerce_cart_reservations(
      id, sku_id, account_subject, storefront_key, quantity, status, live_payment_executed
    ) VALUES('cctrl-rcv-res01', 'cctrl-rcv-sku01', ?, 'CATHOLIC_CHRISTIAN', 1, 'ACTIVE', 0)`
  ).bind(ownerSubject).run();
  const missing = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-rcv-absent', reservation_id: 'cctrl-rcv-miss1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await eventTotal(), 0);
  const paid = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-rcv-paid-01', live_payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const created = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await eventTotal(), 1);
  const replay = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await eventTotal(), 1);
  const changedKind = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, kind: 'CANCELLATION'}
  });
  assert.equal(changedKind.response.status, 409);
  assert.equal(await eventTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cctrl-rcv-buyer1',
      handle: 'cctrl-rcv-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cctrl-rcv-blogin', handle: 'cctrl-rcv-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cctrl-rcv-bpw-01',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/cart/controls/recovery', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cctrl-rcv-bpost1', provider_event_key: 'cctrl-rcv-keyb1'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await eventTotal(), 1);
  const buyerRead = await call(env, '/api/app/cart/controls/recovery/recorded?request_id=cctrl-rcv-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cart/controls/recovery/recorded?request_id=cctrl-rcv-absent', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cart/controls/recovery/recorded?request_id=cctrl-rcv-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/cart/controls/recovery/recorded?request_id=cctrl-rcv-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/cart/controls/recovery/recorded?request_id=cctrl-rcv-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.kind, 'FAILED_SHIPMENT');
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.live_payment_executed, false);
  assert.equal(read.payload.live_carrier_tracking, false);
  assert.equal(read.payload.request_id, 'cctrl-rcv-http-01');
  assert.equal(read.payload.reservation_id, undefined);
  assert.equal(read.payload.provider_event_key, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('cctrl-rcv-res'), false);
  assert.equal(text.includes('cctrl-rcv-sku'), false);
  assert.equal(text.includes('cctrl-rcv-key'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/cart/controls/recovery/command?request_id=cctrl-rcv-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'RECOVERY');
  assert.equal(commandStill.payload.kind, 'FAILED_SHIPMENT');
  assert.equal(commandStill.payload.reservation_status, 'ACTIVE');
  const stored = await env.DB.prepare(
    `SELECT kind, storefront_key, live_payment_executed FROM commerce_cart_control_events`
  ).first();
  assert.equal(stored.kind, 'FAILED_SHIPMENT');
  assert.equal(stored.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(stored.live_payment_executed, 0);
  const reservation = await env.DB.prepare(
    `SELECT status FROM commerce_cart_reservations WHERE id='cctrl-rcv-res01'`
  ).first();
  assert.equal(reservation.status, 'ACTIVE');
});

test('recorded cart-control event is read after the event POST', async () => {
  const {env} = await fixture();
  const eventTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_cart_control_events`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cctrl-evt-boot-01', handle: 'cctrl-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cctrl-evt-login-1', handle: 'cctrl-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cctrl-evt-pw-0001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'cctrl-evt-http-01',
    reservation_id: 'cctrl-res-0001',
    kind: 'TIMEOUT',
    provider_event_key: 'cctrl-key-0001'
  };
  const hebrew = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-evt-hebrew1', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const yiddish = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-evt-yid-01', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const photo = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-evt-photo-1', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await eventTotal(), 0);
  await env.DB.prepare(
    `INSERT INTO commerce_shared_stock_skus(
      id, sku_code, on_hand_units, reserved_units, storefront_key,
      hebrew_goods_invented, live_payment_executed, created_by_subject, content_hash
    ) VALUES('cctrl-sku-0001', 'csku-01', 10, 1, 'CATHOLIC_CHRISTIAN', 0, 0, ?, ?)`
  ).bind(ownerSubject, 'e'.repeat(64)).run();
  await env.DB.prepare(
    `INSERT INTO commerce_cart_reservations(
      id, sku_id, account_subject, storefront_key, quantity, status, live_payment_executed
    ) VALUES('cctrl-res-0001', 'cctrl-sku-0001', ?, 'CATHOLIC_CHRISTIAN', 1, 'ACTIVE', 0)`
  ).bind(ownerSubject).run();
  const missing = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-evt-absent', reservation_id: 'cctrl-res-absent'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await eventTotal(), 0);
  const paid = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'cctrl-evt-paid-01', live_payment_executed: true}
  });
  assert.equal(paid.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const created = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await eventTotal(), 1);
  const replay = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await eventTotal(), 1);
  const changedKind = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, kind: 'DUPLICATE'}
  });
  assert.equal(changedKind.response.status, 409);
  assert.equal(await eventTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cctrl-evt-buyer1',
      handle: 'cctrl-evt-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cctrl-evt-blogin', handle: 'cctrl-evt-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cctrl-evt-bpw-01',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/cart/controls/event', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'cctrl-evt-bpost1', provider_event_key: 'cctrl-key-buyer'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await eventTotal(), 1);
  const buyerRead = await call(env, '/api/app/cart/controls/event/recorded?request_id=cctrl-evt-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/cart/controls/event/recorded?request_id=cctrl-evt-absent', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/cart/controls/event/recorded?request_id=cctrl-evt-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paidRead = await call(env, '/api/app/cart/controls/event/recorded?request_id=cctrl-evt-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paidRead.response.status, 400);
  const read = await call(env, '/api/app/cart/controls/event/recorded?request_id=cctrl-evt-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.kind, 'TIMEOUT');
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.live_payment_executed, false);
  assert.equal(read.payload.live_carrier_tracking, false);
  assert.equal(read.payload.request_id, 'cctrl-evt-http-01');
  assert.equal(read.payload.reservation_id, undefined);
  assert.equal(read.payload.provider_event_key, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('cctrl-res-'), false);
  assert.equal(text.includes('cctrl-sku-'), false);
  assert.equal(text.includes('cctrl-key-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/cart/controls/event/command?request_id=cctrl-evt-http-01', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'PROVIDER_EVENT');
  assert.equal(commandStill.payload.kind, 'TIMEOUT');
  assert.equal(commandStill.payload.reservation_status, 'ACTIVE');
  const stored = await env.DB.prepare(
    `SELECT kind, storefront_key, live_payment_executed FROM commerce_cart_control_events`
  ).first();
  assert.equal(stored.kind, 'TIMEOUT');
  assert.equal(stored.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(stored.live_payment_executed, 0);
  const reservation = await env.DB.prepare(
    `SELECT status FROM commerce_cart_reservations WHERE id='cctrl-res-0001'`
  ).first();
  assert.equal(reservation.status, 'ACTIVE');
});

test('recorded family RSVP is read after the RSVP POST', async () => {
  const {env} = await fixture();
  const rsvpTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_event_rsvps`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'fam-rsvp-boot-001', handle: 'fam-rsvp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-rsvp-login-01', handle: 'fam-rsvp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-rsvp-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hash = 'e'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO family_spaces(id, display_name, creator_subject, status, content_hash)
     VALUES('fam-rsvp-000001', 'Sandbox family', ?, 'ACTIVE', ?)`
  ).bind(ownerSubject, hash).run();
  await env.DB.prepare(
    `INSERT INTO family_memberships(
      id, family_id, account_subject, role, status, content_hash
    ) VALUES('fam-mem-rsvp-01', 'fam-rsvp-000001', ?, 'ADMIN', 'ACTIVE', ?)`
  ).bind(ownerSubject, 'f'.repeat(64)).run();
  await env.DB.prepare(
    `INSERT INTO family_calendar_events(
      id, family_id, title, starts_at, timezone, visibility, status, content_hash
    ) VALUES(
      'fam-evt-000001', 'fam-rsvp-000001', 'Sandbox supper', 1700000000,
      'America/New_York', 'FAMILY_ONLY', 'SCHEDULED', ?
    )`
  ).bind('a'.repeat(64)).run();
  const body = {
    request_id: 'fam-rsvp-http-001',
    family_id: 'fam-rsvp-000001',
    event_id: 'fam-evt-000001',
    response: 'YES'
  };
  const hebrew = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-rsvp-hebrew-1', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await rsvpTotal(), 0);
  const yiddish = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-rsvp-yid-0001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await rsvpTotal(), 0);
  const photo = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-rsvp-photo-01', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await rsvpTotal(), 0);
  const missing = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-rsvp-absent-1', event_id: 'fam-evt-absent1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await rsvpTotal(), 0);
  const created = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await rsvpTotal(), 1);
  const replay = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await rsvpTotal(), 1);
  const changedResponse = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, response: 'NO'}
  });
  assert.equal(changedResponse.response.status, 409);
  assert.equal(await rsvpTotal(), 1);
  const later = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-rsvp-later-01'}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await rsvpTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-rsvp-buyer-01',
      handle: 'fam-rsvp-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-rsvp-blogin-1', handle: 'fam-rsvp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'fam-rsvp-bpw-0001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/rsvp', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'fam-rsvp-bpost-01'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await rsvpTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/rsvp/recorded?request_id=fam-rsvp-http-001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/rsvp/recorded?request_id=fam-rsvp-absent-1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/rsvp/recorded?request_id=fam-rsvp-http-001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/family/rsvp/recorded?request_id=fam-rsvp-http-001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/family/rsvp/recorded?request_id=fam-rsvp-http-001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.response, 'YES');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'fam-rsvp-http-001');
  assert.equal(read.payload.event_id, undefined);
  assert.equal(read.payload.family_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox supper'), false);
  assert.equal(text.includes('Sandbox family'), false);
  assert.equal(text.includes('fam-evt-'), false);
  assert.equal(text.includes('fam-mem-'), false);
  assert.equal(text.includes('family-rsvp-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/rsvp?request_id=fam-rsvp-http-001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.response, 'YES');
  const stored = await env.DB.prepare(
    `SELECT response FROM family_event_rsvps`
  ).first();
  assert.equal(stored.response, 'YES');
});

test('recorded family calendar event is read after the calendar POST', async () => {
  const {env} = await fixture();
  const eventTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM family_calendar_events`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'fam-cal-boot-0001', handle: 'fam-cal-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-cal-login-001', handle: 'fam-cal-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const ownerSubject = login.payload.account_subject;
  assert.equal(typeof ownerSubject, 'string');
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-cal-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'fam-cal-http-0001',
    family_id: 'fam-cal-000001',
    title: 'Sandbox supper',
    starts_at: 1700000000,
    timezone: 'America/New_York'
  };
  const hebrew = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-cal-hebrew-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const yiddish = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-cal-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const photo = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-cal-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const missing = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'fam-cal-absent-01', family_id: 'fam-cal-absent1'}
  });
  assert.equal(missing.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const hash = 'e'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO family_spaces(id, display_name, creator_subject, status, content_hash)
     VALUES('fam-cal-000001', 'Sandbox family', ?, 'ACTIVE', ?)`
  ).bind(ownerSubject, hash).run();
  await env.DB.prepare(
    `INSERT INTO family_memberships(
      id, family_id, account_subject, role, status, content_hash
    ) VALUES('fam-mem-000001', 'fam-cal-000001', ?, 'ADMIN', 'ACTIVE', ?)`
  ).bind(ownerSubject, 'f'.repeat(64)).run();
  const created = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await eventTotal(), 1);
  const replay = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await eventTotal(), 1);
  const changedTitle = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, title: 'Changed supper'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await eventTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'fam-cal-buyer-001',
      handle: 'fam-cal-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'fam-cal-blogin-01', handle: 'fam-cal-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'fam-cal-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/family/calendar', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'fam-cal-bpost-01'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await eventTotal(), 1);
  const buyerRead = await call(env, '/api/app/family/calendar/recorded?request_id=fam-cal-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/family/calendar/recorded?request_id=fam-cal-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/family/calendar/recorded?request_id=fam-cal-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/family/calendar/recorded?request_id=fam-cal-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/family/calendar/recorded?request_id=fam-cal-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'SCHEDULED');
  assert.equal(read.payload.visibility, 'FAMILY_ONLY');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'fam-cal-http-0001');
  assert.equal(read.payload.title, undefined);
  assert.equal(read.payload.family_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox supper'), false);
  assert.equal(text.includes('Sandbox family'), false);
  assert.equal(text.includes('fam-mem-'), false);
  assert.equal(text.includes('family-evt-'), false);
  assert.equal(text.includes(ownerSubject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/family/calendar?request_id=fam-cal-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'SCHEDULED');
  assert.equal(commandStill.payload.visibility, 'FAMILY_ONLY');
  const stored = await env.DB.prepare(
    `SELECT status, visibility FROM family_calendar_events`
  ).first();
  assert.equal(stored.status, 'SCHEDULED');
  assert.equal(stored.visibility, 'FAMILY_ONLY');
});

test('recorded preservation event is read after the preservation POST', async () => {
  const {env} = await fixture();
  const eventTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM preservation_events`
  ).first())?.n || 0);
  const hash = 'e'.repeat(64);
  const checksum = 'a'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO religious_institutes(
      id, public_slug, name, community_label, status, faith_scope, content_hash
    ) VALUES('rik-ins-000001', 'rik-sandbox', 'Sandbox institute', 'Sandbox community', 'ACTIVE', 'CATHOLIC', ?)`
  ).bind(hash).run();
  await env.DB.prepare(
    `INSERT INTO knowledge_contributions(
      id, institute_id, contributor_subject, title, summary, consent_version,
      status, self_published, faith_scope, content_hash
    ) VALUES(
      'rik-con-000001', 'rik-ins-000001', 'buyer-subject-01', 'Sandbox title',
      'Sandbox summary', 'consent-v1', 'APPRAISED', 0, 'CATHOLIC', ?
    )`
  ).bind('f'.repeat(64)).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rik-pre-boot-0001', handle: 'rik-pre-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rik-pre-login-001', handle: 'rik-pre-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rik-pre-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'rik-pre-http-0001',
    contribution_id: 'rik-con-000001',
    event_type: 'FIXITY_CHECK',
    before_checksum: checksum,
    after_checksum: checksum
  };
  const hebrew = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rik-pre-hebrew-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const yiddish = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rik-pre-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const photo = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rik-pre-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const missing = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'rik-pre-absent-01', contribution_id: 'rik-con-absent1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await eventTotal(), 0);
  const created = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await eventTotal(), 1);
  const replay = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await eventTotal(), 1);
  const changedChecksum = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, after_checksum: 'b'.repeat(64)}
  });
  assert.equal(changedChecksum.response.status, 409);
  assert.equal(await eventTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rik-pre-buyer-001',
      handle: 'rik-pre-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rik-pre-blogin-01', handle: 'rik-pre-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rik-pre-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/institute-knowledge/preservation', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'rik-pre-bpost-001'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await eventTotal(), 1);
  const buyerRead = await call(env, '/api/app/institute-knowledge/preservation/recorded?request_id=rik-pre-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/institute-knowledge/preservation/recorded?request_id=rik-pre-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/institute-knowledge/preservation/recorded?request_id=rik-pre-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/institute-knowledge/preservation/recorded?request_id=rik-pre-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/institute-knowledge/preservation/recorded?request_id=rik-pre-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.event_type, 'FIXITY_CHECK');
  assert.equal(read.payload.result, 'PASSED');
  assert.equal(read.payload.status, 'RECORDED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.file_uploaded, false);
  assert.equal(read.payload.live_storage, false);
  assert.equal(read.payload.request_id, 'rik-pre-http-0001');
  assert.equal(read.payload.contribution_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox title'), false);
  assert.equal(text.includes('Sandbox summary'), false);
  assert.equal(text.includes('rik-con-'), false);
  assert.equal(text.includes('rik-ins-'), false);
  assert.equal(text.includes(checksum), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/institute-knowledge/preservation/command?request_id=rik-pre-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'RECORD_PRESERVATION');
  assert.equal(commandStill.payload.status, 'RECORDED');
  assert.equal(commandStill.payload.result, 'PASSED');
  assert.equal(commandStill.payload.event_type, 'FIXITY_CHECK');
  assert.equal(commandStill.payload.contribution_status, 'PRESERVED');
  const stored = await env.DB.prepare(
    `SELECT event_type, result, status FROM preservation_events`
  ).first();
  assert.equal(stored.event_type, 'FIXITY_CHECK');
  assert.equal(stored.result, 'PASSED');
  assert.equal(stored.status, 'RECORDED');
  const contribution = await env.DB.prepare(
    `SELECT status FROM knowledge_contributions WHERE id='rik-con-000001'`
  ).first();
  assert.equal(contribution.status, 'PRESERVED');
});

test('recorded tribunal status event is read after the status POST', async () => {
  const {env} = await fixture();
  const eventTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM tribunal_status_events`
  ).first())?.n || 0);
  await env.DB.prepare(
    `INSERT INTO tribunal_cases(
      id, tribunal_id, public_ref, case_type, procedural_status, disclosure_label,
      status, faith_scope, content_hash
    ) VALUES(
      'trb-cas-000001', 'trb-trl-000001', 'trb-ref-0001', 'OTHER', 'INTAKE',
      'Intake label', 'OPEN', 'CATHOLIC', ?
    )`
  ).bind('d'.repeat(64)).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'trb-evt-boot-0001', handle: 'trb-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'trb-evt-login-001', handle: 'trb-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'trb-evt-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'trb-evt-http-0001',
    case_id: 'trb-cas-000001',
    procedural_status: 'PENDING',
    disclosure_label: 'Sandbox label'
  };
  const hebrew = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'trb-evt-hebrew-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const yiddish = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'trb-evt-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const photo = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'trb-evt-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const missing = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'trb-evt-absent-01', case_id: 'trb-cas-absent1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await eventTotal(), 0);
  const created = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await eventTotal(), 1);
  const replay = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await eventTotal(), 1);
  const changedLabel = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, disclosure_label: 'Changed label'}
  });
  assert.equal(changedLabel.response.status, 409);
  assert.equal(await eventTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'trb-evt-buyer-001',
      handle: 'trb-evt-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'trb-evt-blogin-01', handle: 'trb-evt-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'trb-evt-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerPost = await call(env, '/api/app/tribunal/events', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {...body, request_id: 'trb-evt-bpost-001'}
  });
  assert.equal(buyerPost.response.status, 403);
  assert.equal(await eventTotal(), 1);
  const buyerRead = await call(env, '/api/app/tribunal/events/recorded?request_id=trb-evt-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/tribunal/events/recorded?request_id=trb-evt-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/tribunal/events/recorded?request_id=trb-evt-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/tribunal/events/recorded?request_id=trb-evt-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/tribunal/events/recorded?request_id=trb-evt-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.procedural_status, 'PENDING');
  assert.equal(read.payload.notification_status, 'QUEUED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.canonical_outcome, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.request_id, 'trb-evt-http-0001');
  assert.equal(read.payload.case_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox label'), false);
  assert.equal(text.includes('trb-cas-'), false);
  assert.equal(text.includes('trb-trl-'), false);
  assert.equal(text.includes('trb-ref-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/tribunal/events/command?request_id=trb-evt-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.procedural_status, 'PENDING');
  assert.equal(commandStill.payload.notification_status, 'QUEUED');
  assert.equal(commandStill.payload.case_status, 'OPEN');
  const stored = await env.DB.prepare(
    `SELECT procedural_status, notification_status, faith_scope FROM tribunal_status_events`
  ).first();
  assert.equal(stored.procedural_status, 'PENDING');
  assert.equal(stored.notification_status, 'QUEUED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  const tribunalCase = await env.DB.prepare(
    `SELECT procedural_status, status FROM tribunal_cases WHERE id='trb-cas-000001'`
  ).first();
  assert.equal(tribunalCase.procedural_status, 'PENDING');
  assert.equal(tribunalCase.status, 'OPEN');
});

test('recorded staff export audit is read after the export POST', async () => {
  const {env} = await fixture();
  const auditTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_staff_order_audit WHERE action='EXPORT_STAFF_ORDERS'`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'stf-exp-boot-0001', handle: 'stf-exp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'stf-exp-login-001', handle: 'stf-exp-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'stf-exp-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {request_id: 'stf-exp-http-0001', staff_role: 'OWNER'};
  const hebrew = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-exp-hebrew-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await auditTotal(), 0);
  const yiddish = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-exp-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await auditTotal(), 0);
  const photo = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-exp-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await auditTotal(), 0);
  const mailed = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-exp-mail-0001', live_email_sent: true}
  });
  assert.equal(mailed.response.status, 400);
  assert.equal(await auditTotal(), 0);
  const created = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.item_count, 0);
  assert.equal(await auditTotal(), 1);
  const replay = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await auditTotal(), 1);
  const changedRole = await call(env, '/api/app/orders/staff/export', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, staff_role: 'FINANCE'}
  });
  assert.equal(changedRole.response.status, 409);
  assert.equal(await auditTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'stf-exp-buyer-001',
      handle: 'stf-exp-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'stf-exp-blogin-01', handle: 'stf-exp-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'stf-exp-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/orders/staff/export/recorded?request_id=stf-exp-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/orders/staff/export/recorded?request_id=stf-exp-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/orders/staff/export/recorded?request_id=stf-exp-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/orders/staff/export/recorded?request_id=stf-exp-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/orders/staff/export/recorded?request_id=stf-exp-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'EXPORT_STAFF_ORDERS');
  assert.equal(read.payload.hebrew_orders_invented, false);
  assert.equal(read.payload.storefront_moved, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.live_refund_executed, false);
  assert.equal(read.payload.request_id, 'stf-exp-http-0001');
  assert.equal(read.payload.items, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('JSON export'), false);
  assert.equal(text.includes('Live email no'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/orders/staff/export/command?request_id=stf-exp-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'EXPORT_STAFF_ORDERS');
  assert.equal(commandStill.payload.item_count, 0);
  const stored = await env.DB.prepare(
    `SELECT action, from_fulfillment, to_fulfillment, order_ref FROM commerce_staff_order_audit WHERE action='EXPORT_STAFF_ORDERS'`
  ).first();
  assert.equal(stored.action, 'EXPORT_STAFF_ORDERS');
  assert.equal(stored.from_fulfillment, 'NONE');
  assert.equal(stored.to_fulfillment, 'NONE');
  assert.equal(stored.order_ref, null);
});

test('recorded staff fulfillment audit is read after the fulfillment POST', async () => {
  const {env} = await fixture();
  const auditTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_staff_order_audit WHERE action='UPDATE_FULFILLMENT'`
  ).first())?.n || 0);
  await env.DB.prepare(
    `INSERT INTO commerce_customer_order_snapshots(
      order_ref, customer_subject, storefront_id, storefront_key, version,
      financial_state, fulfillment_state, currency, lines_json, content_hash
    ) VALUES(
      'stf-ord-0001', 'buyer-subject-01', '00000000-0000-5100-8000-000000000001',
      'CATHOLIC_CHRISTIAN', 1, 'PENDING', 'UNFULFILLED', 'USD', '[]', ?
    )`
  ).bind('c'.repeat(64)).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'stf-ful-boot-0001', handle: 'stf-ful-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'stf-ful-login-001', handle: 'stf-ful-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'stf-ful-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    request_id: 'stf-ful-http-0001',
    order_ref: 'stf-ord-0001',
    expected_version: 1,
    fulfillment_state: 'PROCESSING',
    note: 'Sandbox note',
    staff_role: 'OWNER'
  };
  const hebrew = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-ful-hebrew-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await auditTotal(), 0);
  const yiddish = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-ful-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await auditTotal(), 0);
  const photo = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-ful-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await auditTotal(), 0);
  const mailed = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-ful-mail-0001', live_email_sent: true}
  });
  assert.equal(mailed.response.status, 400);
  assert.equal(await auditTotal(), 0);
  const missing = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-ful-absent-01', order_ref: 'stf-ord-absent'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await auditTotal(), 0);
  const wrongVersion = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-ful-wrong-001', expected_version: 9}
  });
  assert.equal(wrongVersion.response.status, 409);
  assert.equal(await auditTotal(), 0);
  const created = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(await auditTotal(), 1);
  const replay = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await auditTotal(), 1);
  const changedStatus = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, fulfillment_state: 'SHIPPED'}
  });
  assert.equal(changedStatus.response.status, 409);
  assert.equal(await auditTotal(), 1);
  const later = await call(env, '/api/app/orders/staff/fulfillment', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'stf-ful-later-001', expected_version: 1}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await auditTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'stf-ful-buyer-001',
      handle: 'stf-ful-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'stf-ful-blogin-01', handle: 'stf-ful-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'stf-ful-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/orders/staff/fulfillment/recorded?request_id=stf-ful-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/orders/staff/fulfillment/recorded?request_id=stf-ful-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/orders/staff/fulfillment/recorded?request_id=stf-ful-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/orders/staff/fulfillment/recorded?request_id=stf-ful-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/orders/staff/fulfillment/recorded?request_id=stf-ful-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'UPDATE_FULFILLMENT');
  assert.equal(read.payload.from_fulfillment, 'UNFULFILLED');
  assert.equal(read.payload.to_fulfillment, 'PROCESSING');
  assert.equal(read.payload.storefront_moved, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.live_refund_executed, false);
  assert.equal(read.payload.request_id, 'stf-ful-http-0001');
  assert.equal(read.payload.order_ref, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox note'), false);
  assert.equal(text.includes('stf-ord-'), false);
  assert.equal(text.includes('buyer-subject'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/orders/staff/fulfillment/command?request_id=stf-ful-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'UPDATE_FULFILLMENT');
  assert.equal(commandStill.payload.fulfillment_state, 'PROCESSING');
  assert.equal(commandStill.payload.previous_fulfillment_state, 'UNFULFILLED');
  assert.equal(commandStill.payload.version, 2);
  const stored = await env.DB.prepare(
    `SELECT action, from_fulfillment, to_fulfillment FROM commerce_staff_order_audit WHERE action='UPDATE_FULFILLMENT'`
  ).first();
  assert.equal(stored.action, 'UPDATE_FULFILLMENT');
  assert.equal(stored.from_fulfillment, 'UNFULFILLED');
  assert.equal(stored.to_fulfillment, 'PROCESSING');
  const snapshot = await env.DB.prepare(
    `SELECT fulfillment_state, version FROM commerce_customer_order_snapshots WHERE order_ref='stf-ord-0001'`
  ).first();
  assert.equal(snapshot.fulfillment_state, 'PROCESSING');
  assert.equal(snapshot.version, 2);
});

test('recorded catalog search-text event is read after the seo POST', async () => {
  const {env} = await fixture();
  const eventTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM catalog_membership_seo_events`
  ).first())?.n || 0);
  const hash = 'a'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO catalog_artworks(id, stable_id) VALUES('seo-art-000001', 'seo-stable-01')`
  ).run();
  await env.DB.prepare(
    `INSERT INTO catalog_memberships(
      id, artwork_id, storefront_id, storefront_slug, public_title, public_description,
      publication_state, offered_for_sale, locale, direction, content_version, content_hash
    ) VALUES(
      'seo-mem-000001', 'seo-art-000001', '00000000-0000-5100-8000-000000000001',
      'seo-draft-01', 'Draft listing', '', 'DRAFT', 0, 'en', 'ltr', 1, ?
    )`
  ).bind(hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'seo-evt-boot-0001', handle: 'seo-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'seo-evt-login-001', handle: 'seo-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'seo-evt-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const seoBody = {
    request_id: 'seo-evt-http-0001',
    membership_id: 'seo-mem-000001',
    expected_content_version: 1,
    expected_content_hash: hash,
    seo_title: 'Sandbox title',
    meta_description: 'Sandbox search text'
  };
  const hebrew = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: {...seoBody, request_id: 'seo-evt-hebrew-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const yiddish = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: {...seoBody, request_id: 'seo-evt-yid-00001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await eventTotal(), 0);
  const photo = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: {...seoBody, request_id: 'seo-evt-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await eventTotal(), 0);
  const missing = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: {...seoBody, request_id: 'seo-evt-absent-01', membership_id: 'seo-mem-absent1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await eventTotal(), 0);
  const stale = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: {...seoBody, request_id: 'seo-evt-stale-001', expected_content_hash: 'b'.repeat(64)}
  });
  assert.equal(stale.response.status, 409);
  assert.equal(await eventTotal(), 0);
  const created = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: seoBody
  });
  assert.equal(created.response.status, 201);
  assert.equal(await eventTotal(), 1);
  const replay = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: seoBody
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await eventTotal(), 1);
  const changedTitle = await call(env, '/api/app/catalog/seo', {
    method: 'POST',
    token: login.payload.token,
    body: {...seoBody, seo_title: 'Changed title'}
  });
  assert.equal(changedTitle.response.status, 409);
  assert.equal(await eventTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'seo-evt-buyer-001',
      handle: 'seo-evt-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'seo-evt-blogin-01', handle: 'seo-evt-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'seo-evt-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/catalog/seo/recorded?request_id=seo-evt-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/catalog/seo/recorded?request_id=seo-evt-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/catalog/seo/recorded?request_id=seo-evt-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/catalog/seo/recorded?request_id=seo-evt-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/catalog/seo/recorded?request_id=seo-evt-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.action, 'CREATE');
  assert.equal(read.payload.seo_version, 1);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'seo-evt-http-0001');
  assert.equal(read.payload.membership_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox title'), false);
  assert.equal(text.includes('Sandbox search'), false);
  assert.equal(text.includes('seo-mem-'), false);
  assert.equal(text.includes('seo-art-'), false);
  assert.equal(text.includes(hash), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/catalog/seo?request_id=seo-evt-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'CREATE');
  assert.equal(commandStill.payload.seo_version, 1);
  const stored = await env.DB.prepare(
    `SELECT action, to_seo_version, command_id FROM catalog_membership_seo_events`
  ).first();
  assert.equal(stored.action, 'CREATE');
  assert.equal(stored.to_seo_version, 1);
  assert.equal(stored.command_id, 'seo-evt-http-0001');
});

test('recorded catalog restore is read after the restore POST', async () => {
  const {env} = await fixture();
  const restoreTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM catalog_restore_commands`
  ).first())?.n || 0);
  const hash = 'd'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO catalog_artworks(id, stable_id) VALUES('rst-art-000001', 'rst-stable-01')`
  ).run();
  await env.DB.prepare(
    `INSERT INTO catalog_artwork_revisions(
      id, artwork_id, revision_number, title, snapshot_json, content_hash, actor
    ) VALUES('rst-rev-000001', 'rst-art-000001', 1, 'Sandbox title', '{}', ?, 'rst-actor-01')`
  ).bind(hash).run();
  await env.DB.prepare(
    `INSERT INTO catalog_artwork_heads(artwork_id, working_revision_id, working_version, archived_at)
     VALUES('rst-art-000001', 'rst-rev-000001', 1, 1700000000)`
  ).run();
  await env.DB.prepare(
    `INSERT INTO catalog_inventory(artwork_id, physical_stock, reserved_stock, version)
     VALUES('rst-art-000001', NULL, 0, 0)`
  ).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rst-cmd-boot-0001', handle: 'rst-cmd-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rst-cmd-login-001', handle: 'rst-cmd-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rst-cmd-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rst-cmd-hebrew-01',
      artwork_id: 'rst-art-000001',
      expected_version: 1,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await restoreTotal(), 0);
  const yiddish = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rst-cmd-yid-00001',
      artwork_id: 'rst-art-000001',
      expected_version: 1,
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await restoreTotal(), 0);
  const photo = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rst-cmd-photo-001',
      artwork_id: 'rst-art-000001',
      expected_version: 1,
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await restoreTotal(), 0);
  const missing = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rst-cmd-absent-01', artwork_id: 'rst-art-absent1', expected_version: 1}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await restoreTotal(), 0);
  const wrongVersion = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rst-cmd-wrong-001', artwork_id: 'rst-art-000001', expected_version: 9}
  });
  assert.equal(wrongVersion.response.status, 409);
  assert.equal(await restoreTotal(), 0);
  const created = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rst-cmd-http-0001', artwork_id: 'rst-art-000001', expected_version: 1}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await restoreTotal(), 1);
  const replay = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rst-cmd-http-0001', artwork_id: 'rst-art-000001', expected_version: 1}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await restoreTotal(), 1);
  const changedVersion = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rst-cmd-http-0001', artwork_id: 'rst-art-000001', expected_version: 2}
  });
  assert.equal(changedVersion.response.status, 409);
  assert.equal(await restoreTotal(), 1);
  const later = await call(env, '/api/app/orders/archive/restore', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'rst-cmd-later-001', artwork_id: 'rst-art-000001', expected_version: 1}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await restoreTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rst-cmd-buyer-001',
      handle: 'rst-cmd-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rst-cmd-blogin-01', handle: 'rst-cmd-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rst-cmd-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/orders/archive/restore/recorded?request_id=rst-cmd-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/orders/archive/restore/recorded?request_id=rst-cmd-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/orders/archive/restore/recorded?request_id=rst-cmd-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/orders/archive/restore/recorded?request_id=rst-cmd-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/orders/archive/restore/recorded?request_id=rst-cmd-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.state, 'draft');
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'rst-cmd-http-0001');
  assert.equal(read.payload.artwork_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox title'), false);
  assert.equal(text.includes('rst-art-'), false);
  assert.equal(text.includes('rst-rev-'), false);
  assert.equal(text.includes('rst-stable'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/orders/archive/restore?request_id=rst-cmd-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.state, 'draft');
  assert.equal(commandStill.payload.catalog_published, false);
  const stored = await env.DB.prepare(
    `SELECT expected_head_version, artwork_id FROM catalog_restore_commands`
  ).first();
  assert.equal(stored.expected_head_version, 1);
  assert.equal(stored.artwork_id, 'rst-art-000001');
  const head = await env.DB.prepare(
    `SELECT archived_at FROM catalog_artwork_heads WHERE artwork_id='rst-art-000001'`
  ).first();
  assert.equal(head.archived_at, null);
});

test('recorded catalog archive is read after the archive POST', async () => {
  const {env} = await fixture();
  const archiveTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM catalog_archive_commands`
  ).first())?.n || 0);
  const hash = 'c'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO catalog_artworks(id, stable_id) VALUES('arc-art-000001', 'arc-stable-01')`
  ).run();
  await env.DB.prepare(
    `INSERT INTO catalog_artwork_revisions(
      id, artwork_id, revision_number, title, snapshot_json, content_hash, actor
    ) VALUES('arc-rev-000001', 'arc-art-000001', 1, 'Sandbox title', '{}', ?, 'arc-actor-01')`
  ).bind(hash).run();
  await env.DB.prepare(
    `INSERT INTO catalog_artwork_heads(artwork_id, working_revision_id, working_version)
     VALUES('arc-art-000001', 'arc-rev-000001', 1)`
  ).run();
  await env.DB.prepare(
    `INSERT INTO catalog_inventory(artwork_id, physical_stock, reserved_stock, version)
     VALUES('arc-art-000001', NULL, 0, 0)`
  ).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'arc-cmd-boot-0001', handle: 'arc-cmd-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'arc-cmd-login-001', handle: 'arc-cmd-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arc-cmd-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arc-cmd-hebrew-01',
      artwork_id: 'arc-art-000001',
      expected_version: 1,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await archiveTotal(), 0);
  const yiddish = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arc-cmd-yid-00001',
      artwork_id: 'arc-art-000001',
      expected_version: 1,
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await archiveTotal(), 0);
  const photo = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arc-cmd-photo-001',
      artwork_id: 'arc-art-000001',
      expected_version: 1,
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await archiveTotal(), 0);
  const missing = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-cmd-absent-01', artwork_id: 'arc-art-absent1', expected_version: 1}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await archiveTotal(), 0);
  const wrongVersion = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-cmd-wrong-001', artwork_id: 'arc-art-000001', expected_version: 9}
  });
  assert.equal(wrongVersion.response.status, 409);
  assert.equal(await archiveTotal(), 0);
  const created = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-cmd-http-0001', artwork_id: 'arc-art-000001', expected_version: 1}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await archiveTotal(), 1);
  const replay = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-cmd-http-0001', artwork_id: 'arc-art-000001', expected_version: 1}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await archiveTotal(), 1);
  const changedVersion = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-cmd-http-0001', artwork_id: 'arc-art-000001', expected_version: 2}
  });
  assert.equal(changedVersion.response.status, 409);
  assert.equal(await archiveTotal(), 1);
  const later = await call(env, '/api/app/orders/archive', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'arc-cmd-later-001', artwork_id: 'arc-art-000001', expected_version: 1}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await archiveTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'arc-cmd-buyer-001',
      handle: 'arc-cmd-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'arc-cmd-blogin-01', handle: 'arc-cmd-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'arc-cmd-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/orders/archive/recorded?request_id=arc-cmd-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/orders/archive/recorded?request_id=arc-cmd-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/orders/archive/recorded?request_id=arc-cmd-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/orders/archive/recorded?request_id=arc-cmd-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/orders/archive/recorded?request_id=arc-cmd-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.state, 'archived');
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'arc-cmd-http-0001');
  assert.equal(read.payload.artwork_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox title'), false);
  assert.equal(text.includes('arc-art-'), false);
  assert.equal(text.includes('arc-rev-'), false);
  assert.equal(text.includes('arc-stable'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/orders/archive?request_id=arc-cmd-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.state, 'archived');
  assert.equal(commandStill.payload.catalog_published, false);
  const stored = await env.DB.prepare(
    `SELECT expected_head_version, artwork_id FROM catalog_archive_commands`
  ).first();
  assert.equal(stored.expected_head_version, 1);
  assert.equal(stored.artwork_id, 'arc-art-000001');
  const head = await env.DB.prepare(
    `SELECT archived_at FROM catalog_artwork_heads WHERE artwork_id='arc-art-000001'`
  ).first();
  assert.equal(head.archived_at == null, false);
});

test('recorded catalog store order is read after the store-order POST', async () => {
  const {env} = await fixture();
  const orderTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM catalog_order_commands`
  ).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ord-cmd-boot-0001', handle: 'ord-cmd-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ord-cmd-login-001', handle: 'ord-cmd-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ord-cmd-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ord-cmd-hebrew-01',
      expected_version: 0,
      ordered_artwork_ids: [],
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await orderTotal(), 0);
  const yiddish = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ord-cmd-yid-00001',
      expected_version: 0,
      ordered_artwork_ids: [],
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await orderTotal(), 0);
  const photo = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ord-cmd-photo-001',
      expected_version: 0,
      ordered_artwork_ids: [],
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await orderTotal(), 0);
  const mismatched = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ord-cmd-bad-000001', expected_version: 0, ordered_artwork_ids: ['http-art-absent']}
  });
  assert.equal(mismatched.response.status, 409);
  assert.equal(await orderTotal(), 0);
  const stale = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ord-cmd-stale-001', expected_version: 9, ordered_artwork_ids: []}
  });
  assert.equal(stale.response.status, 409);
  assert.equal(await orderTotal(), 0);
  const created = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ord-cmd-http-0001', expected_version: 0, ordered_artwork_ids: []}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await orderTotal(), 1);
  const replay = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ord-cmd-http-0001', expected_version: 0, ordered_artwork_ids: []}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await orderTotal(), 1);
  const changedVersion = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ord-cmd-http-0001', expected_version: 1, ordered_artwork_ids: []}
  });
  assert.equal(changedVersion.response.status, 409);
  assert.equal(await orderTotal(), 1);
  const later = await call(env, '/api/app/orders/store-order', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ord-cmd-later-001', expected_version: 0, ordered_artwork_ids: []}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await orderTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ord-cmd-buyer-001',
      handle: 'ord-cmd-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ord-cmd-blogin-01', handle: 'ord-cmd-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ord-cmd-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/orders/store-order/recorded?request_id=ord-cmd-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/orders/store-order/recorded?request_id=ord-cmd-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/orders/store-order/recorded?request_id=ord-cmd-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/orders/store-order/recorded?request_id=ord-cmd-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/orders/store-order/recorded?request_id=ord-cmd-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.saved, true);
  assert.equal(read.payload.version, 1);
  assert.equal(read.payload.item_count, 0);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.request_id, 'ord-cmd-http-0001');
  assert.equal(read.payload.ordered_artwork_ids, undefined);
  assert.equal(read.payload.artwork_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('http-art-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/orders/store-order?request_id=ord-cmd-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.saved, true);
  assert.equal(commandStill.payload.version, 1);
  assert.equal(commandStill.payload.item_count, 0);
  assert.equal(commandStill.payload.catalog_published, false);
  const stored = await env.DB.prepare(
    `SELECT expected_version, ordered_artwork_ids_json FROM catalog_order_commands`
  ).first();
  assert.equal(stored.expected_version, 0);
  assert.equal(stored.ordered_artwork_ids_json, '[]');
  const state = await env.DB.prepare(
    `SELECT version FROM catalog_store_order_state WHERE id=1`
  ).first();
  assert.equal(state.version, 1);
});

test('recorded adoration substitute offer is read after the acceptance POST', async () => {
  const {env} = await fixture();
  const offerTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM adoration_substitute_offers`
  ).first())?.n || 0);
  const hash = 'd'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO adoration_schedules(
      id, public_slug, title, hour_label, timezone_label, capacity, status, faith_scope, content_hash
    ) VALUES(?, 'sandbox-hour', 'Sandbox hour', 'Sandbox hour', 'UTC', 1, 'OPEN', 'CATHOLIC', ?)`
  ).bind('ado-sch-000001', hash).run();
  await env.DB.prepare(
    `INSERT INTO adoration_schedules(
      id, public_slug, title, hour_label, timezone_label, capacity, status, faith_scope, content_hash
    ) VALUES(?, 'sandbox-hour-b', 'Sandbox other', 'Sandbox other', 'UTC', 1, 'OPEN', 'CATHOLIC', ?)`
  ).bind('ado-sch-000002', hash).run();
  await env.DB.prepare(
    `INSERT INTO adoration_commitments(
      id, schedule_id, holder_subject, status, faith_scope, content_hash
    ) VALUES(?, 'ado-sch-000001', 'ado-holder-01', 'RESERVED', 'CATHOLIC', ?)`
  ).bind('ado-cmt-000001', hash).run();
  await env.DB.prepare(
    `INSERT INTO adoration_commitments(
      id, schedule_id, holder_subject, status, faith_scope, content_hash
    ) VALUES(?, 'ado-sch-000002', 'ado-holder-02', 'RESERVED', 'CATHOLIC', ?)`
  ).bind('ado-cmt-000002', hash).run();
  await env.DB.prepare(
    `INSERT INTO adoration_substitute_requests(
      id, commitment_id, requester_subject, status, public_identity_exposed, faith_scope, content_hash
    ) VALUES(?, 'ado-cmt-000001', 'ado-holder-01', 'OPEN', 0, 'CATHOLIC', ?)`
  ).bind('ado-sub-000001', hash).run();
  await env.DB.prepare(
    `INSERT INTO adoration_substitute_requests(
      id, commitment_id, requester_subject, status, public_identity_exposed, faith_scope, content_hash
    ) VALUES(?, 'ado-cmt-000002', 'ado-holder-02', 'OPEN', 0, 'CATHOLIC', ?)`
  ).bind('ado-sub-000002', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ado-off-boot-0001', handle: 'ado-off-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ado-off-login-001', handle: 'ado-off-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ado-off-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ado-off-hebrew-01',
      substitute_request_id: 'ado-sub-000001',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const yiddish = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ado-off-yid-00001',
      substitute_request_id: 'ado-sub-000001',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const photo = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ado-off-photo-001',
      substitute_request_id: 'ado-sub-000001',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await offerTotal(), 0);
  const missing = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ado-off-absent-01', substitute_request_id: 'ado-sub-absent1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await offerTotal(), 0);
  const created = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ado-off-http-0001', substitute_request_id: 'ado-sub-000001'}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await offerTotal(), 1);
  const replay = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ado-off-http-0001', substitute_request_id: 'ado-sub-000001'}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await offerTotal(), 1);
  const changedRequest = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ado-off-http-0001', substitute_request_id: 'ado-sub-000002'}
  });
  assert.equal(changedRequest.response.status, 409);
  assert.equal(await offerTotal(), 1);
  const later = await call(env, '/api/app/adoration-scheduler/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'ado-off-later-001', substitute_request_id: 'ado-sub-000001'}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await offerTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ado-off-buyer-001',
      handle: 'ado-off-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ado-off-blogin-01', handle: 'ado-off-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ado-off-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/adoration-scheduler/offers/recorded?request_id=ado-off-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/adoration-scheduler/offers/recorded?request_id=ado-off-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/adoration-scheduler/offers/recorded?request_id=ado-off-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/adoration-scheduler/offers/recorded?request_id=ado-off-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/adoration-scheduler/offers/recorded?request_id=ado-off-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'ACCEPTED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.public_roster, false);
  assert.equal(read.payload.public_identity_exposed, false);
  assert.equal(read.payload.promise_made, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.request_id, 'ado-off-http-0001');
  assert.equal(read.payload.offer_id, undefined);
  assert.equal(read.payload.substitute_request_id, undefined);
  assert.equal(read.payload.commitment_id, undefined);
  assert.equal(read.payload.volunteer_subject, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox hour'), false);
  assert.equal(text.includes('Sandbox other'), false);
  assert.equal(text.includes('ado-sub-'), false);
  assert.equal(text.includes('ado-cmt-'), false);
  assert.equal(text.includes('ado-sch-'), false);
  assert.equal(text.includes('ado-holder-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/adoration-scheduler/offers/command?request_id=ado-off-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'ACCEPT_SUBSTITUTE');
  assert.equal(commandStill.payload.status, 'ACCEPTED');
  assert.equal(commandStill.payload.public_identity_exposed, false);
  const stored = await env.DB.prepare(
    `SELECT status, faith_scope FROM adoration_substitute_offers WHERE request_id=?`
  ).bind('ado-sub-000001').first();
  assert.equal(stored.status, 'ACCEPTED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  const storedRequest = await env.DB.prepare(
    `SELECT status FROM adoration_substitute_requests WHERE id=?`
  ).bind('ado-sub-000001').first();
  assert.equal(storedRequest.status, 'FILLED');
  const storedCommitment = await env.DB.prepare(
    `SELECT status FROM adoration_commitments WHERE id=?`
  ).bind('ado-cmt-000001').first();
  assert.equal(storedCommitment.status, 'COVERED');
  const otherRequest = await env.DB.prepare(
    `SELECT status FROM adoration_substitute_requests WHERE id=?`
  ).bind('ado-sub-000002').first();
  assert.equal(otherRequest.status, 'OPEN');
});

test('recorded archive rights message is read after the message POST', async () => {
  const {env} = await fixture();
  const messageTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM archive_rights_request_messages`
  ).first())?.n || 0);
  const hash = 'c'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO archive_rights_works(
      id, public_slug, title, work_type, creator_label, status, faith_scope, content_hash
    ) VALUES(?, 'sandbox-work', 'Sandbox title', 'Sandbox type', 'Sandbox creator', 'REGISTERED', 'CATHOLIC', ?)`
  ).bind('rgt-wrk-000001', hash).run();
  await env.DB.prepare(
    `INSERT INTO archive_rights_permission_requests(
      id, work_id, requester_subject, intended_use_summary, territory_label, term_label,
      media_label, audience_label, status, faith_scope, content_hash
    ) VALUES(?, 'rgt-wrk-000001', 'rgt-subject-01', 'Sandbox use', 'Sandbox place', 'Sandbox term', 'Sandbox media', 'Sandbox audience', 'SUBMITTED', 'CATHOLIC', ?)`
  ).bind('rgt-prm-000001', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'rgt-msg-boot-0001', handle: 'rgt-msg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rgt-msg-login-001', handle: 'rgt-msg-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-hebrew-01',
      permission_request_id: 'rgt-prm-000001',
      message_summary: 'Sandbox summary',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await messageTotal(), 0);
  const yiddish = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-yid-00001',
      permission_request_id: 'rgt-prm-000001',
      message_summary: 'Sandbox summary',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await messageTotal(), 0);
  const photo = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-photo-001',
      permission_request_id: 'rgt-prm-000001',
      message_summary: 'Sandbox summary',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await messageTotal(), 0);
  const missing = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-absent-01',
      permission_request_id: 'rgt-prm-absent1',
      message_summary: 'Sandbox summary'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await messageTotal(), 0);
  const created = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-http-0001',
      permission_request_id: 'rgt-prm-000001',
      message_summary: 'Sandbox summary'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await messageTotal(), 1);
  const replay = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-http-0001',
      permission_request_id: 'rgt-prm-000001',
      message_summary: 'Sandbox summary'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await messageTotal(), 1);
  const changedSummary = await call(env, '/api/app/archive-rights/messages', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-http-0001',
      permission_request_id: 'rgt-prm-000001',
      message_summary: 'Changed summary'
    }
  });
  assert.equal(changedSummary.response.status, 409);
  assert.equal(await messageTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'rgt-msg-buyer-001',
      handle: 'rgt-msg-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'rgt-msg-blogin-01', handle: 'rgt-msg-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'rgt-msg-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/archive-rights/messages/recorded?request_id=rgt-msg-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/archive-rights/messages/recorded?request_id=rgt-msg-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/archive-rights/messages/recorded?request_id=rgt-msg-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/archive-rights/messages/recorded?request_id=rgt-msg-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/archive-rights/messages/recorded?request_id=rgt-msg-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'RECORDED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.legal_ownership_claimed, false);
  assert.equal(read.payload.legal_guarantee, false);
  assert.equal(read.payload.binding_determination, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.money_moved, false);
  assert.equal(read.payload.request_id, 'rgt-msg-http-0001');
  assert.equal(read.payload.message_id, undefined);
  assert.equal(read.payload.permission_request_id, undefined);
  assert.equal(read.payload.message_summary, undefined);
  assert.equal(read.payload.author_subject, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox summary'), false);
  assert.equal(text.includes('Sandbox title'), false);
  assert.equal(text.includes('Sandbox use'), false);
  assert.equal(text.includes('rgt-prm-'), false);
  assert.equal(text.includes('rgt-wrk-'), false);
  assert.equal(text.includes('rgt-subject-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/archive-rights/messages/command?request_id=rgt-msg-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'ADD_REQUEST_MESSAGE');
  assert.equal(commandStill.payload.status, 'RECORDED');
  assert.equal(commandStill.payload.legal_ownership_claimed, false);
  const stored = await env.DB.prepare(
    `SELECT status, message_summary, faith_scope FROM archive_rights_request_messages WHERE request_id_ref=?`
  ).bind('rgt-prm-000001').first();
  assert.equal(stored.status, 'RECORDED');
  assert.equal(stored.message_summary, 'Sandbox summary');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  const storedRequest = await env.DB.prepare(
    `SELECT status FROM archive_rights_permission_requests WHERE id=?`
  ).bind('rgt-prm-000001').first();
  assert.equal(storedRequest.status, 'NEGOTIATION');
});

test('recorded clergy time offer is read after the offer POST', async () => {
  const {env} = await fixture();
  const offerTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM clergy_calendar_offers`
  ).first())?.n || 0);
  const hash = 'b'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO clergy_offices(
      id, public_slug, name, principal_subject, status, faith_scope, content_hash
    ) VALUES(?, 'sandbox-office', 'Sandbox office', 'caa-subject-01', 'ACTIVE', 'CATHOLIC', ?)`
  ).bind('caa-off-000001', hash).run();
  await env.DB.prepare(
    `INSERT INTO clergy_appointment_requests(
      id, office_id, requester_subject, request_type, preferred_window_summary,
      status, version, eligibility_implied, faith_scope, content_hash
    ) VALUES(?, 'caa-off-000001', 'caa-subject-02', 'Sandbox visit', 'Sandbox window', 'REQUESTED', 1, 0, 'CATHOLIC', ?)`
  ).bind('caa-req-000001', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'caa-time-boot-001', handle: 'caa-time-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'caa-time-login-01', handle: 'caa-time-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'caa-time-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const body = {
    appointment_request_id: 'caa-req-000001',
    starts_at: 1800007200,
    ends_at: 1800010800,
    expires_at: 1800014400
  };
  const hebrew = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'caa-time-hebrew-1', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const yiddish = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'caa-time-yid-0001', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const photo = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'caa-time-photo-01', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await offerTotal(), 0);
  const missing = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'caa-time-absent-1', appointment_request_id: 'caa-req-absent1'}
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await offerTotal(), 0);
  const created = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'caa-time-http-001'}
  });
  assert.equal(created.response.status, 201);
  assert.equal(await offerTotal(), 1);
  const replay = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'caa-time-http-001'}
  });
  assert.equal(replay.response.status, 409);
  assert.equal(await offerTotal(), 1);
  const changedExpiry = await call(env, '/api/app/clergy-office/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {...body, request_id: 'caa-time-http-001', expires_at: 1800018000}
  });
  assert.equal(changedExpiry.response.status, 409);
  assert.equal(await offerTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'caa-time-buyer-01',
      handle: 'caa-time-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'caa-time-blogin-1', handle: 'caa-time-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'caa-time-bpw-0001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/clergy-office/offers/recorded?request_id=caa-time-http-001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/clergy-office/offers/recorded?request_id=caa-time-absent-1', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/clergy-office/offers/recorded?request_id=caa-time-http-001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/clergy-office/offers/recorded?request_id=caa-time-http-001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/clergy-office/offers/recorded?request_id=caa-time-http-001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OFFERED');
  assert.equal(read.payload.starts_at, 1800007200);
  assert.equal(read.payload.ends_at, 1800010800);
  assert.equal(read.payload.expires_at, 1800014400);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.eligibility_implied, false);
  assert.equal(read.payload.confession_content, false);
  assert.equal(read.payload.autonomous, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.money_moved, false);
  assert.equal(read.payload.request_id, 'caa-time-http-001');
  assert.equal(read.payload.offer_id, undefined);
  assert.equal(read.payload.appointment_request_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox office'), false);
  assert.equal(text.includes('Sandbox visit'), false);
  assert.equal(text.includes('Sandbox window'), false);
  assert.equal(text.includes('caa-req-'), false);
  assert.equal(text.includes('caa-subject-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/clergy-office/offers/command?request_id=caa-time-http-001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'OFFER_TIME');
  assert.equal(commandStill.payload.status, 'OFFERED');
  assert.equal(commandStill.payload.starts_at, 1800007200);
  assert.equal(commandStill.payload.eligibility_implied, false);
  const stored = await env.DB.prepare(
    `SELECT status, starts_at, ends_at, expires_at, faith_scope FROM clergy_calendar_offers WHERE request_id=?`
  ).bind('caa-req-000001').first();
  assert.equal(stored.status, 'OFFERED');
  assert.equal(stored.starts_at, 1800007200);
  assert.equal(stored.expires_at, 1800014400);
  assert.equal(stored.faith_scope, 'CATHOLIC');
  const storedRequest = await env.DB.prepare(
    `SELECT status FROM clergy_appointment_requests WHERE id=?`
  ).bind('caa-req-000001').first();
  assert.equal(storedRequest.status, 'TIME_OFFERED');
});

test('recorded accommodation plan is read after the plan POST', async () => {
  const {env} = await fixture();
  const planTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM disability_accommodation_plans`
  ).first())?.n || 0);
  const hash = 'a'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO disability_accessibility_profiles(
      id, owner_subject, preferences_summary, barriers_summary, consent_version,
      diagnosis_captured, status, faith_scope, content_hash
    ) VALUES(?, 'acc-subject-01', 'Sandbox preferences', 'Sandbox barriers', 'consent-v1', 0, 'ACTIVE', 'CATHOLIC', ?)`
  ).bind('acc-prf-000001', hash).run();
  await env.DB.prepare(
    `INSERT INTO disability_accommodation_requests(
      id, profile_id, owner_subject, org_id, request_summary, status, faith_scope, content_hash
    ) VALUES(?, 'acc-prf-000001', 'acc-subject-01', 'acc-org-000001', 'Sandbox request', 'SUBMITTED', 'CATHOLIC', ?)`
  ).bind('acc-req-000001', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'acc-pln-boot-0001', handle: 'acc-pln-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'acc-pln-login-001', handle: 'acc-pln-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-hebrew-01',
      accommodation_request_id: 'acc-req-000001',
      decision: 'APPROVED',
      reason_summary: 'Sandbox reason',
      timeline_summary: 'Sandbox timeline',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await planTotal(), 0);
  const yiddish = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-yid-00001',
      accommodation_request_id: 'acc-req-000001',
      decision: 'APPROVED',
      reason_summary: 'Sandbox reason',
      timeline_summary: 'Sandbox timeline',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await planTotal(), 0);
  const photo = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-photo-001',
      accommodation_request_id: 'acc-req-000001',
      decision: 'APPROVED',
      reason_summary: 'Sandbox reason',
      timeline_summary: 'Sandbox timeline',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await planTotal(), 0);
  const missing = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-absent-01',
      accommodation_request_id: 'acc-req-absent1',
      decision: 'APPROVED',
      reason_summary: 'Sandbox reason',
      timeline_summary: 'Sandbox timeline'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await planTotal(), 0);
  const created = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-http-0001',
      accommodation_request_id: 'acc-req-000001',
      decision: 'APPROVED',
      reason_summary: 'Sandbox reason',
      timeline_summary: 'Sandbox timeline'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await planTotal(), 1);
  const replay = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-http-0001',
      accommodation_request_id: 'acc-req-000001',
      decision: 'APPROVED',
      reason_summary: 'Sandbox reason',
      timeline_summary: 'Sandbox timeline'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await planTotal(), 1);
  const changedReason = await call(env, '/api/app/disability-accommodation/plans', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-http-0001',
      accommodation_request_id: 'acc-req-000001',
      decision: 'APPROVED',
      reason_summary: 'Changed reason',
      timeline_summary: 'Sandbox timeline'
    }
  });
  assert.equal(changedReason.response.status, 409);
  assert.equal(await planTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'acc-pln-buyer-001',
      handle: 'acc-pln-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'acc-pln-blogin-01', handle: 'acc-pln-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'acc-pln-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/disability-accommodation/plans/recorded?request_id=acc-pln-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/disability-accommodation/plans/recorded?request_id=acc-pln-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/disability-accommodation/plans/recorded?request_id=acc-pln-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/disability-accommodation/plans/recorded?request_id=acc-pln-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/disability-accommodation/plans/recorded?request_id=acc-pln-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'RECORDED');
  assert.equal(read.payload.decision, 'APPROVED');
  assert.equal(read.payload.autonomous, false);
  assert.equal(read.payload.appeal_available, true);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.diagnosis_captured, false);
  assert.equal(read.payload.ai_decision, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.request_id, 'acc-pln-http-0001');
  assert.equal(read.payload.plan_id, undefined);
  assert.equal(read.payload.accommodation_request_id, undefined);
  assert.equal(read.payload.reason_summary, undefined);
  assert.equal(read.payload.timeline_summary, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox reason'), false);
  assert.equal(text.includes('Sandbox timeline'), false);
  assert.equal(text.includes('Sandbox request'), false);
  assert.equal(text.includes('Sandbox preferences'), false);
  assert.equal(text.includes('acc-req-'), false);
  assert.equal(text.includes('acc-prf-'), false);
  assert.equal(text.includes('acc-org-'), false);
  assert.equal(text.includes('acc-subject-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/disability-accommodation/plans/command?request_id=acc-pln-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'RECORD_PLAN');
  assert.equal(commandStill.payload.status, 'RECORDED');
  assert.equal(commandStill.payload.decision, 'APPROVED');
  assert.equal(commandStill.payload.autonomous, false);
  const stored = await env.DB.prepare(
    `SELECT decision, reason_summary, status, faith_scope FROM disability_accommodation_plans WHERE request_id=?`
  ).bind('acc-req-000001').first();
  assert.equal(stored.decision, 'APPROVED');
  assert.equal(stored.reason_summary, 'Sandbox reason');
  assert.equal(stored.status, 'RECORDED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  const storedRequest = await env.DB.prepare(
    `SELECT status FROM disability_accommodation_requests WHERE id=?`
  ).bind('acc-req-000001').first();
  assert.equal(storedRequest.status, 'APPROVED');
});

test('recorded triage referral is read after the referral POST', async () => {
  const {env} = await fixture();
  const referralTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM assistance_triage_referrals`
  ).first())?.n || 0);
  const hash = 'f'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO assistance_triage_requests(
      id, requester_subject, parish_id, need_summary, safe_contact_preference,
      risk_screen, status, faith_scope, content_hash
    ) VALUES(?, 'triage-subject-02', 'triage-parish-02', 'Sandbox need', 'Sandbox contact', 'CLEAR', 'SUBMITTED', 'CATHOLIC', ?)`
  ).bind('triage-req-ref-0001', hash).run();
  await env.DB.prepare(
    `INSERT INTO ministry_profiles(
      id, public_slug, parish_id, display_name, service_area, capacity_note,
      verified_at, status, faith_scope, content_hash
    ) VALUES(?, 'sandbox-ministry', 'triage-parish-02', 'Sandbox ministry', 'Sandbox area', 'Sandbox capacity', 1, 'PUBLISHED', 'CATHOLIC', ?)`
  ).bind('triage-min-000001', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'triage-ref-boot-001', handle: 'triage-ref-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'triage-ref-login-01', handle: 'triage-ref-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-hebrew-01',
      triage_request_id: 'triage-req-ref-0001',
      ministry_id: 'triage-min-000001',
      consent_version: 'consent-v1',
      shared_fields: ['parish_id'],
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await referralTotal(), 0);
  const yiddish = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-yid-00001',
      triage_request_id: 'triage-req-ref-0001',
      ministry_id: 'triage-min-000001',
      consent_version: 'consent-v1',
      shared_fields: ['parish_id'],
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await referralTotal(), 0);
  const photo = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-photo-001',
      triage_request_id: 'triage-req-ref-0001',
      ministry_id: 'triage-min-000001',
      consent_version: 'consent-v1',
      shared_fields: ['parish_id'],
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await referralTotal(), 0);
  const missing = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-absent-01',
      triage_request_id: 'triage-req-missing1',
      ministry_id: 'triage-min-000001',
      consent_version: 'consent-v1',
      shared_fields: ['parish_id']
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await referralTotal(), 0);
  const created = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-http-0001',
      triage_request_id: 'triage-req-ref-0001',
      ministry_id: 'triage-min-000001',
      consent_version: 'consent-v1',
      shared_fields: ['parish_id']
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await referralTotal(), 1);
  const replay = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-http-0001',
      triage_request_id: 'triage-req-ref-0001',
      ministry_id: 'triage-min-000001',
      consent_version: 'consent-v1',
      shared_fields: ['parish_id']
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await referralTotal(), 1);
  const changedConsent = await call(env, '/api/app/assistance-triage/referrals', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-http-0001',
      triage_request_id: 'triage-req-ref-0001',
      ministry_id: 'triage-min-000001',
      consent_version: 'consent-v2',
      shared_fields: ['parish_id']
    }
  });
  assert.equal(changedConsent.response.status, 409);
  assert.equal(await referralTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-ref-buyer-001',
      handle: 'triage-ref-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'triage-ref-blogin-01', handle: 'triage-ref-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'triage-ref-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/assistance-triage/referrals/recorded?request_id=triage-ref-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/assistance-triage/referrals/recorded?request_id=triage-ref-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/assistance-triage/referrals/recorded?request_id=triage-ref-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/assistance-triage/referrals/recorded?request_id=triage-ref-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/assistance-triage/referrals/recorded?request_id=triage-ref-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'PENDING_CONSENT');
  assert.equal(read.payload.consent_version, 'consent-v1');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.aid_promised, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'triage-ref-http-0001');
  assert.equal(read.payload.referral_id, undefined);
  assert.equal(read.payload.triage_request_id, undefined);
  assert.equal(read.payload.ministry_id, undefined);
  assert.equal(read.payload.shared_fields, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox need'), false);
  assert.equal(text.includes('Sandbox contact'), false);
  assert.equal(text.includes('Sandbox ministry'), false);
  assert.equal(text.includes('Sandbox area'), false);
  assert.equal(text.includes('triage-req-'), false);
  assert.equal(text.includes('triage-min-'), false);
  assert.equal(text.includes('triage-parish-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/assistance-triage/referrals/command?request_id=triage-ref-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'CREATE_REFERRAL');
  assert.equal(commandStill.payload.status, 'PENDING_CONSENT');
  assert.equal(commandStill.payload.aid_promised, false);
  const stored = await env.DB.prepare(
    `SELECT status, consent_version, faith_scope, shared_fields_json FROM assistance_triage_referrals WHERE request_id=?`
  ).bind('triage-req-ref-0001').first();
  assert.equal(stored.status, 'PENDING_CONSENT');
  assert.equal(stored.consent_version, 'consent-v1');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.shared_fields_json.includes('triage-parish-02'), true);
});

test('recorded triage decision is read after the decision POST', async () => {
  const {env} = await fixture();
  const decisionTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM triage_decisions`
  ).first())?.n || 0);
  const hash = 'e'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO assistance_triage_requests(
      id, requester_subject, parish_id, need_summary, safe_contact_preference,
      risk_screen, status, faith_scope, content_hash
    ) VALUES(?, 'triage-subject-01', 'triage-parish-01', 'Sandbox need', 'Sandbox contact', 'CLEAR', 'SUBMITTED', 'CATHOLIC', ?)`
  ).bind('triage-req-000001', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'triage-dec-boot-001', handle: 'triage-dec-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'triage-dec-login-01', handle: 'triage-dec-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-hebrew-01',
      triage_request_id: 'triage-req-000001',
      rationale: 'Sandbox rationale',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await decisionTotal(), 0);
  const yiddish = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-yid-0001',
      triage_request_id: 'triage-req-000001',
      rationale: 'Sandbox rationale',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await decisionTotal(), 0);
  const photo = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-photo-001',
      triage_request_id: 'triage-req-000001',
      rationale: 'Sandbox rationale',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await decisionTotal(), 0);
  const missing = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-absent-01',
      triage_request_id: 'triage-req-absent1',
      rationale: 'Sandbox rationale'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await decisionTotal(), 0);
  const created = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-http-0001',
      triage_request_id: 'triage-req-000001',
      rationale: 'Sandbox rationale'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await decisionTotal(), 1);
  const replay = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-http-0001',
      triage_request_id: 'triage-req-000001',
      rationale: 'Sandbox rationale'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await decisionTotal(), 1);
  const changedRationale = await call(env, '/api/app/assistance-triage/decisions', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-http-0001',
      triage_request_id: 'triage-req-000001',
      rationale: 'Changed rationale'
    }
  });
  assert.equal(changedRationale.response.status, 409);
  assert.equal(await decisionTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'triage-dec-buyer-001',
      handle: 'triage-dec-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'triage-dec-blogin-01', handle: 'triage-dec-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'triage-dec-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/assistance-triage/decisions/recorded?request_id=triage-dec-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/assistance-triage/decisions/recorded?request_id=triage-dec-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/assistance-triage/decisions/recorded?request_id=triage-dec-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/assistance-triage/decisions/recorded?request_id=triage-dec-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/assistance-triage/decisions/recorded?request_id=triage-dec-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'RECORDED');
  assert.equal(read.payload.autonomous, false);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.aid_promised, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'triage-dec-http-0001');
  assert.equal(read.payload.rationale, undefined);
  assert.equal(read.payload.decision_id, undefined);
  assert.equal(read.payload.triage_request_id, undefined);
  assert.equal(read.payload.ministry_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox rationale'), false);
  assert.equal(text.includes('Sandbox need'), false);
  assert.equal(text.includes('Sandbox contact'), false);
  assert.equal(text.includes('triage-req-'), false);
  assert.equal(text.includes('triage-parish-'), false);
  assert.equal(text.includes('triage-subject-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/assistance-triage/decisions/command?request_id=triage-dec-http-0001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'RECORD_TRIAGE');
  assert.equal(commandStill.payload.status, 'RECORDED');
  assert.equal(commandStill.payload.autonomous, false);
  const stored = await env.DB.prepare(
    `SELECT status, autonomous, faith_scope, rationale FROM triage_decisions WHERE request_id=?`
  ).bind('triage-req-000001').first();
  assert.equal(stored.status, 'RECORDED');
  assert.equal(Number(stored.autonomous), 0);
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.rationale, 'Sandbox rationale');
});

test('recorded sacramental slot offer is read after the offer POST', async () => {
  const {env} = await fixture();
  const offerTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM sacramental_appointment_offers`
  ).first())?.n || 0);
  const hash = 'd'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO sacrament_offerings(
      id, parish_id, public_slug, sacrament_type, title, preparation_version, preparation_summary,
      capacity_per_slot, status, faith_scope, content_hash
    ) VALUES(?, ?, 'sandbox-slot', 'BAPTISM', 'Sandbox baptism', 'v1', 'Sandbox packet', 2, 'PUBLISHED', 'CATHOLIC', ?)`
  ).bind('sac-slot-off-00001', 'sac-slot-parish-01', hash).run();
  await env.DB.prepare(
    `INSERT INTO sacramental_appointment_requests(
      id, requester_subject, offering_id, candidate_given_name, candidate_family_name,
      preference_window, authority_basis, status, faith_scope, content_hash
    ) VALUES(?, 'sac-slot-subject1', ?, 'Sandbox given', 'Sandbox family', 'Sandbox window', 'PARENT_GUARDIAN', 'SUBMITTED', 'CATHOLIC', ?)`
  ).bind('sac-slot-req-00001', 'sac-slot-off-00001', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sac-slot-boot-00001', handle: 'sac-slot-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sac-slot-login-0001', handle: 'sac-slot-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-hebrew-001',
      appointment_request_id: 'sac-slot-req-00001',
      slot_start_at: 1800007200,
      expires_at: 1800010800,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const yiddish = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-yiddish-01',
      appointment_request_id: 'sac-slot-req-00001',
      slot_start_at: 1800007200,
      expires_at: 1800010800,
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await offerTotal(), 0);
  const photo = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-photo-0001',
      appointment_request_id: 'sac-slot-req-00001',
      slot_start_at: 1800007200,
      expires_at: 1800010800,
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await offerTotal(), 0);
  const missing = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-absent-001',
      appointment_request_id: 'sac-slot-req-absent',
      slot_start_at: 1800007200,
      expires_at: 1800010800
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await offerTotal(), 0);
  const created = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-http-00001',
      appointment_request_id: 'sac-slot-req-00001',
      slot_start_at: 1800007200,
      expires_at: 1800010800
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await offerTotal(), 1);
  const replay = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-http-00001',
      appointment_request_id: 'sac-slot-req-00001',
      slot_start_at: 1800007200,
      expires_at: 1800010800
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await offerTotal(), 1);
  const changedExpiry = await call(env, '/api/app/sacramental-scheduling/offers', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-http-00001',
      appointment_request_id: 'sac-slot-req-00001',
      slot_start_at: 1800007200,
      expires_at: 1800014400
    }
  });
  assert.equal(changedExpiry.response.status, 409);
  assert.equal(await offerTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-slot-buyer-0001',
      handle: 'sac-slot-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sac-slot-blogin-0001', handle: 'sac-slot-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sac-slot-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/sacramental-scheduling/offers/recorded?request_id=sac-slot-http-00001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/sacramental-scheduling/offers/recorded?request_id=sac-slot-absent-001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/sacramental-scheduling/offers/recorded?request_id=sac-slot-http-00001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/sacramental-scheduling/offers/recorded?request_id=sac-slot-http-00001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/sacramental-scheduling/offers/recorded?request_id=sac-slot-http-00001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'OFFERED');
  assert.equal(read.payload.notification_status, 'QUEUED');
  assert.equal(read.payload.slot_start_at, 1800007200);
  assert.equal(read.payload.expires_at, 1800010800);
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.live_email, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'sac-slot-http-00001');
  assert.equal(read.payload.offer_id, undefined);
  assert.equal(read.payload.appointment_request_id, undefined);
  assert.equal(read.payload.offering_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox given'), false);
  assert.equal(text.includes('Sandbox family'), false);
  assert.equal(text.includes('Sandbox window'), false);
  assert.equal(text.includes('Sandbox baptism'), false);
  assert.equal(text.includes('sac-slot-req-'), false);
  assert.equal(text.includes('sac-slot-off-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/sacramental-scheduling/offers/command?request_id=sac-slot-http-00001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'OFFERED');
  assert.equal(commandStill.payload.notification_status, 'QUEUED');
  const stored = await env.DB.prepare(
    `SELECT status, notification_status, slot_start_at, expires_at, faith_scope
     FROM sacramental_appointment_offers WHERE request_id=?`
  ).bind('sac-slot-req-00001').first();
  assert.equal(stored.status, 'OFFERED');
  assert.equal(stored.notification_status, 'QUEUED');
  assert.equal(Number(stored.slot_start_at), 1800007200);
  assert.equal(Number(stored.expires_at), 1800010800);
  assert.equal(stored.faith_scope, 'CATHOLIC');
});

test('recorded sacramental preparation item is read after the request POST', async () => {
  const {env} = await fixture();
  const prepTotal = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM sacramental_preparation_items`
  ).first())?.n || 0);
  const hash = 'c'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO sacrament_offerings(
      id, parish_id, public_slug, sacrament_type, title, preparation_version, preparation_summary,
      capacity_per_slot, status, faith_scope, content_hash
    ) VALUES(?, ?, 'sandbox-baptism', 'BAPTISM', 'Sandbox baptism', 'v1', 'Sandbox packet', 1, 'PUBLISHED', 'CATHOLIC', ?)`
  ).bind('sac-prep-off-00001', 'sac-prep-parish-01', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sac-prep-boot-00001', handle: 'sac-prep-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sac-prep-login-0001', handle: 'sac-prep-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-hebrew-001',
      offering_id: 'sac-prep-off-00001',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Sandbox family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await prepTotal(), 0);
  const yiddish = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-yiddish-01',
      offering_id: 'sac-prep-off-00001',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Sandbox family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await prepTotal(), 0);
  const photo = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-photo-0001',
      offering_id: 'sac-prep-off-00001',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Sandbox family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await prepTotal(), 0);
  const missing = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-absent-001',
      offering_id: 'sac-prep-off-absent',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Sandbox family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await prepTotal(), 0);
  const created = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-http-00001',
      offering_id: 'sac-prep-off-00001',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Sandbox family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await prepTotal(), 1);
  const replay = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-http-00001',
      offering_id: 'sac-prep-off-00001',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Sandbox family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await prepTotal(), 1);
  const changedName = await call(env, '/api/app/sacramental-scheduling/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-http-00001',
      offering_id: 'sac-prep-off-00001',
      candidate_given_name: 'Sandbox given',
      candidate_family_name: 'Changed family',
      preference_window: 'Sandbox window',
      authority_basis: 'PARENT_GUARDIAN'
    }
  });
  assert.equal(changedName.response.status, 409);
  assert.equal(await prepTotal(), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sac-prep-buyer-0001',
      handle: 'sac-prep-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sac-prep-blogin-001', handle: 'sac-prep-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sac-prep-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/sacramental-scheduling/requests/recorded?request_id=sac-prep-http-00001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/sacramental-scheduling/requests/recorded?request_id=sac-prep-absent-001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/sacramental-scheduling/requests/recorded?request_id=sac-prep-http-00001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/sacramental-scheduling/requests/recorded?request_id=sac-prep-http-00001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/sacramental-scheduling/requests/recorded?request_id=sac-prep-http-00001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.item_code, 'PARISH_PACKET');
  assert.equal(read.payload.status, 'MISSING');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.evidence_private, true);
  assert.equal(read.payload.eligibility_implied, false);
  assert.equal(read.payload.appointment_implied, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'sac-prep-http-00001');
  assert.equal(read.payload.label, undefined);
  assert.equal(read.payload.preparation_item_id, undefined);
  assert.equal(read.payload.appointment_request_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox given'), false);
  assert.equal(text.includes('Sandbox family'), false);
  assert.equal(text.includes('Sandbox window'), false);
  assert.equal(text.includes('Sandbox baptism'), false);
  assert.equal(text.includes('Sandbox packet'), false);
  assert.equal(text.includes('Complete v1'), false);
  assert.equal(text.includes('sac-prep-off-'), false);
  assert.equal(text.includes('sac-prep-parish-'), false);
  assert.equal(text.includes('sac-req-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/sacramental-scheduling/requests/command?request_id=sac-prep-http-00001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'SUBMITTED');
  assert.equal(commandStill.payload.sacrament_type, 'BAPTISM');
  assert.equal(commandStill.payload.authority_basis, 'PARENT_GUARDIAN');
  const stored = await env.DB.prepare(
    `SELECT i.status, i.item_code, i.label, i.faith_scope
     FROM sacramental_preparation_items i
     JOIN sacramental_scheduling_commands c
       ON i.request_id = json_extract(c.result_json, '$.request_id')
     WHERE c.request_id=? AND c.action='SUBMIT_REQUEST'`
  ).bind('sac-prep-http-00001').first();
  assert.equal(stored.status, 'MISSING');
  assert.equal(stored.item_code, 'PARISH_PACKET');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.label, 'Complete v1 preparation packet');
});

test('recorded artisan schedule change is read after the change POST', async () => {
  const {env} = await fixture();
  const changeCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_schedule_change_requests WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'artn-sch-boot-000001', handle: 'artn-sch-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'artn-sch-login-00001', handle: 'artn-sch-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const owner = await env.DB.prepare(
    `SELECT account_subject FROM member_accounts WHERE handle=?`
  ).bind('artn-sch-owner').first();
  const hash = 'b'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO artisan_participants(
      id, account_subject, display_name, preferred_language, communication_preference, privacy_level, content_hash
    ) VALUES(?, ?, 'Sandbox maker', 'en', 'email', 'PRIVATE', ?)`
  ).bind('artn-sch-part-0001', owner.account_subject, hash).run();
  await env.DB.prepare(
    `INSERT INTO artisan_schedule_entries(
      id, participant_id, timezone, starts_at, ends_at, category, status, note, content_hash
    ) VALUES(?, ?, 'UTC', 1800000000, 1800003600, 'WORK', 'SCHEDULED', 'Sandbox note', ?)`
  ).bind('artn-sch-entry-001', 'artn-sch-part-0001', hash).run();
  const hebrew = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-hebrew-0001',
      schedule_id: 'artn-sch-entry-001',
      proposed_starts_at: 1800007200,
      proposed_ends_at: 1800010800,
      reason: 'Sandbox reason',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await changeCount('artn-sch-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-yiddish-001',
      schedule_id: 'artn-sch-entry-001',
      proposed_starts_at: 1800007200,
      proposed_ends_at: 1800010800,
      reason: 'Sandbox reason',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await changeCount('artn-sch-yiddish-001'), 0);
  const photo = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-photo-00001',
      schedule_id: 'artn-sch-entry-001',
      proposed_starts_at: 1800007200,
      proposed_ends_at: 1800010800,
      reason: 'Sandbox reason',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await changeCount('artn-sch-photo-00001'), 0);
  const missing = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-absent-0001',
      schedule_id: 'artn-sch-entry-404',
      proposed_starts_at: 1800007200,
      proposed_ends_at: 1800010800,
      reason: 'Sandbox reason'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await changeCount('artn-sch-absent-0001'), 0);
  const created = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-http-000001',
      schedule_id: 'artn-sch-entry-001',
      proposed_starts_at: 1800007200,
      proposed_ends_at: 1800010800,
      reason: 'Sandbox reason'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await changeCount('artn-sch-http-000001'), 1);
  const replay = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-http-000001',
      schedule_id: 'artn-sch-entry-001',
      proposed_starts_at: 1800007200,
      proposed_ends_at: 1800010800,
      reason: 'Sandbox reason'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await changeCount('artn-sch-http-000001'), 1);
  const changedReason = await call(env, '/api/app/artisan/schedules/changes', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-http-000001',
      schedule_id: 'artn-sch-entry-001',
      proposed_starts_at: 1800007200,
      proposed_ends_at: 1800010800,
      reason: 'Changed reason'
    }
  });
  assert.equal(changedReason.response.status, 409);
  assert.equal(await changeCount('artn-sch-http-000001'), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-sch-buyer-0001',
      handle: 'artn-sch-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'artn-sch-blogin-0001', handle: 'artn-sch-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'artn-sch-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/artisan/schedules/changes/recorded?request_id=artn-sch-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/schedules/changes/recorded?request_id=artn-sch-absent-0001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/schedules/changes/recorded?request_id=artn-sch-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/artisan/schedules/changes/recorded?request_id=artn-sch-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/artisan/schedules/changes/recorded?request_id=artn-sch-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.status, 'REQUESTED');
  assert.equal(read.payload.proposed_starts_at, 1800007200);
  assert.equal(read.payload.proposed_ends_at, 1800010800);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'artn-sch-http-000001');
  assert.equal(read.payload.reason, undefined);
  assert.equal(read.payload.change_id, undefined);
  assert.equal(read.payload.schedule_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox reason'), false);
  assert.equal(text.includes('Sandbox maker'), false);
  assert.equal(text.includes('Sandbox note'), false);
  assert.equal(text.includes('artn-sch-entry-'), false);
  assert.equal(text.includes('artn-sch-part-'), false);
  assert.equal(text.includes(owner.account_subject), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/schedules/changes/command?request_id=artn-sch-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.action, 'REQUEST_CHANGE');
  assert.equal(commandStill.payload.status, 'REQUESTED');
  const stored = await env.DB.prepare(
    `SELECT status, reason, proposed_starts_at, proposed_ends_at FROM artisan_schedule_change_requests WHERE request_id=?`
  ).bind('artn-sch-http-000001').first();
  assert.equal(stored.status, 'REQUESTED');
  assert.equal(stored.reason, 'Sandbox reason');
  assert.equal(Number(stored.proposed_starts_at), 1800007200);
  assert.equal(Number(stored.proposed_ends_at), 1800010800);
});

test('recorded artisan QC review is read after the review POST', async () => {
  const {env} = await fixture();
  const reviewCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM artisan_qc_reviews WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const hash = 'a'.repeat(64);
  await env.DB.prepare(
    `INSERT INTO artisan_participants(
      id, display_name, preferred_language, communication_preference, privacy_level, content_hash
    ) VALUES(?, 'Sandbox maker', 'en', 'email', 'PRIVATE', ?)`
  ).bind('artn-qc-part-0001', hash).run();
  await env.DB.prepare(
    `INSERT INTO artisan_assignments(
      id, participant_id, title, status, content_hash
    ) VALUES(?, ?, 'Sandbox task', 'ACCEPTED', ?)`
  ).bind('artn-qc-asg-00001', 'artn-qc-part-0001', hash).run();
  await env.DB.prepare(
    `INSERT INTO artisan_submissions(
      id, assignment_id, participant_id, version, status, note, media_scan_state, content_hash
    ) VALUES(?, ?, ?, 1, 'RECEIVED', 'Sandbox note', 'UNAVAILABLE', ?)`
  ).bind('artn-qc-sub-00001', 'artn-qc-asg-00001', 'artn-qc-part-0001', hash).run();
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'artn-qc-boot-000001', handle: 'artn-qc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'artn-qc-login-00001', handle: 'artn-qc-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-hebrew-0001',
      submission_id: 'artn-qc-sub-00001',
      decision: 'CHANGES_REQUIRED',
      feedback: 'Sandbox feedback',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await reviewCount('artn-qc-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-yiddish-001',
      submission_id: 'artn-qc-sub-00001',
      decision: 'CHANGES_REQUIRED',
      feedback: 'Sandbox feedback',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await reviewCount('artn-qc-yiddish-001'), 0);
  const photo = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-photo-00001',
      submission_id: 'artn-qc-sub-00001',
      decision: 'CHANGES_REQUIRED',
      feedback: 'Sandbox feedback',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await reviewCount('artn-qc-photo-00001'), 0);
  const missing = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-absent-0001',
      submission_id: 'artn-qc-sub-absent',
      decision: 'CHANGES_REQUIRED',
      feedback: 'Sandbox feedback'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await reviewCount('artn-qc-absent-0001'), 0);
  const created = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-http-000001',
      submission_id: 'artn-qc-sub-00001',
      decision: 'CHANGES_REQUIRED',
      feedback: 'Sandbox feedback'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await reviewCount('artn-qc-http-000001'), 1);
  const replay = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-http-000001',
      submission_id: 'artn-qc-sub-00001',
      decision: 'CHANGES_REQUIRED',
      feedback: 'Sandbox feedback'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await reviewCount('artn-qc-http-000001'), 1);
  const changedDecision = await call(env, '/api/app/artisan/reviews', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-http-000001',
      submission_id: 'artn-qc-sub-00001',
      decision: 'REJECT',
      feedback: 'Sandbox feedback'
    }
  });
  assert.equal(changedDecision.response.status, 409);
  assert.equal(await reviewCount('artn-qc-http-000001'), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'artn-qc-buyer-0001',
      handle: 'artn-qc-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'artn-qc-blogin-0001', handle: 'artn-qc-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'artn-qc-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/artisan/reviews/recorded?request_id=artn-qc-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/artisan/reviews/recorded?request_id=artn-qc-absent-0001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/artisan/reviews/recorded?request_id=artn-qc-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/artisan/reviews/recorded?request_id=artn-qc-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/artisan/reviews/recorded?request_id=artn-qc-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.decision, 'CHANGES_REQUIRED');
  assert.equal(read.payload.rubric_version, 'qc-rubric-v1');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.catalog_published, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.file_uploaded, false);
  assert.equal(read.payload.request_id, 'artn-qc-http-000001');
  assert.equal(read.payload.feedback, undefined);
  assert.equal(read.payload.review_id, undefined);
  assert.equal(read.payload.submission_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox feedback'), false);
  assert.equal(text.includes('Sandbox maker'), false);
  assert.equal(text.includes('Sandbox task'), false);
  assert.equal(text.includes('Sandbox note'), false);
  assert.equal(text.includes('artn-qc-sub-'), false);
  assert.equal(text.includes('artn-qc-part-'), false);
  assert.equal(text.includes('artn-qc-asg-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/artisan/reviews?request_id=artn-qc-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.decision, 'CHANGES_REQUIRED');
  assert.equal(commandStill.payload.status, 'CHANGES_REQUIRED');
  const stored = await env.DB.prepare(
    `SELECT decision, feedback, rubric_version FROM artisan_qc_reviews WHERE request_id=?`
  ).bind('artn-qc-http-000001').first();
  assert.equal(stored.decision, 'CHANGES_REQUIRED');
  assert.equal(stored.feedback, 'Sandbox feedback');
  assert.equal(stored.rubric_version, 'qc-rubric-v1');
});

test('recorded parish cancellation event is read after the cancel POST', async () => {
  const {env} = await fixture();
  const eventCount = async (assistanceRequestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM parish_request_status_events WHERE request_id=?`
  ).bind(assistanceRequestId).first())?.n || 0);
  const category = await createParishServiceCategory(env.DB, {
    requestId: 'parish-evt-cat-000001',
    publicCode: 'sandbox-visit',
    displayName: 'Sandbox visit',
    sortOrder: 1
  }, {
    subject: 'parish-evt-seed-owner-0001',
    ownerSubject: 'parish-evt-seed-owner-0001'
  });
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'parish-evt-boot-00001', handle: 'parish-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'parish-evt-login-0001', handle: 'parish-evt-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-hebrew-001',
      assistance_request_id: 'parish-evt-absent-0001',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await eventCount('parish-evt-absent-0001'), 0);
  const yiddish = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-yiddish-01',
      assistance_request_id: 'parish-evt-absent-0001',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await eventCount('parish-evt-absent-0001'), 0);
  const photo = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-photo-0001',
      assistance_request_id: 'parish-evt-absent-0001',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await eventCount('parish-evt-absent-0001'), 0);
  const missing = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-missing-01',
      assistance_request_id: 'parish-evt-absent-0001'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await eventCount('parish-evt-absent-0001'), 0);
  const created = await call(env, '/api/app/parish-assistance/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-req-000001',
      category_id: category.category_id,
      summary: 'Sandbox parish summary',
      for_self: true
    }
  });
  assert.equal(created.response.status, 201);
  const other = await call(env, '/api/app/parish-assistance/requests', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-req-000002',
      category_id: category.category_id,
      summary: 'Sandbox parish summary',
      for_self: true
    }
  });
  assert.equal(other.response.status, 201);
  const cancelled = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-http-000001',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(await eventCount(created.payload.request_id), 1);
  const replay = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-http-000001',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await eventCount(created.payload.request_id), 1);
  const conflict = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-http-000001',
      assistance_request_id: other.payload.request_id
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await eventCount(created.payload.request_id), 1);
  assert.equal(await eventCount(other.payload.request_id), 0);
  const later = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-later-0001',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(later.response.status, 409);
  assert.equal(await eventCount(created.payload.request_id), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'parish-evt-buyer-0001',
      handle: 'parish-evt-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'parish-evt-blogin-001', handle: 'parish-evt-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'parish-evt-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/parish-assistance/request/cancel/recorded?request_id=parish-evt-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/parish-assistance/request/cancel/recorded?request_id=parish-evt-absent-01', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/parish-assistance/request/cancel/recorded?request_id=parish-evt-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/parish-assistance/request/cancel/recorded?request_id=parish-evt-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/parish-assistance/request/cancel/recorded?request_id=parish-evt-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.from_status, 'SUBMITTED');
  assert.equal(read.payload.to_status, 'CANCELLED');
  assert.equal(read.payload.faith_scope, 'CATHOLIC');
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.emergency_dispatch, false);
  assert.equal(read.payload.dispatch, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'parish-evt-http-000001');
  assert.equal(read.payload.note, undefined);
  assert.equal(read.payload.actor_subject, undefined);
  assert.equal(read.payload.event_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(created.payload.request_id), false);
  assert.equal(text.includes('Sandbox parish summary'), false);
  assert.equal(text.includes('Cancelled by requester'), false);
  assert.equal(text.includes('Sandbox visit'), false);
  assert.equal(text.includes('parish-req-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-evt-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.to_status, 'CANCELLED');
  assert.equal(commandStill.payload.from_status, 'SUBMITTED');
  const stored = await env.DB.prepare(
    `SELECT from_status, to_status, faith_scope, note FROM parish_request_status_events WHERE request_id=?`
  ).bind(created.payload.request_id).first();
  assert.equal(stored.from_status, 'SUBMITTED');
  assert.equal(stored.to_status, 'CANCELLED');
  assert.equal(stored.faith_scope, 'CATHOLIC');
  assert.equal(stored.note, 'Cancelled by requester');
});

test('recorded contractor availability is read after the availability POST', async () => {
  const {env} = await fixture();
  const availabilityCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM contractor_qualification_availability WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ctr-avl-boot-000001', handle: 'ctr-avl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-avl-login-00001', handle: 'ctr-avl-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-hebrew-0001',
      listing_id: 'ctr-avl-absent-0001',
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await availabilityCount('ctr-avl-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-yiddish-001',
      listing_id: 'ctr-avl-absent-0001',
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await availabilityCount('ctr-avl-yiddish-001'), 0);
  const photo = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-photo-00001',
      listing_id: 'ctr-avl-absent-0001',
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await availabilityCount('ctr-avl-photo-00001'), 0);
  const priced = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-price-00001',
      listing_id: 'ctr-avl-absent-0001',
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note',
      price: 12
    }
  });
  assert.equal(priced.response.status, 400);
  assert.equal(await availabilityCount('ctr-avl-price-00001'), 0);
  const quantity = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-qty-0000001',
      listing_id: 'ctr-avl-absent-0001',
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note',
      quantity: 2
    }
  });
  assert.equal(quantity.response.status, 400);
  assert.equal(await availabilityCount('ctr-avl-qty-0000001'), 0);
  const applied = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-app-0000001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(applied.response.status, 201);
  const storefront = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-sft-0000001',
      application_id: applied.payload.application_id,
      display_name: 'Draft stall',
      slug: 'sandbox-avail'
    }
  });
  assert.equal(storefront.response.status, 201);
  const listing = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-lst-0000001',
      storefront_id: storefront.payload.storefront_id,
      title: 'Draft listing',
      body: 'Sandbox description'
    }
  });
  assert.equal(listing.response.status, 201);
  const missing = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-missing-001',
      listing_id: 'ctr-avl-absent-0001',
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await availabilityCount('ctr-avl-missing-001'), 0);
  const created = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-http-000001',
      listing_id: listing.payload.listing_id,
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await availabilityCount('ctr-avl-http-000001'), 1);
  const replay = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-http-000001',
      listing_id: listing.payload.listing_id,
      availability_status: 'MADE_TO_ORDER',
      note: 'Sandbox note'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await availabilityCount('ctr-avl-http-000001'), 1);
  const conflict = await call(env, '/api/app/contractor/availabilities', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-http-000001',
      listing_id: listing.payload.listing_id,
      availability_status: 'UNAVAILABLE',
      note: 'Sandbox note'
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await availabilityCount('ctr-avl-http-000001'), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-avl-buyer-00001',
      handle: 'ctr-avl-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-avl-blogin-0001', handle: 'ctr-avl-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ctr-avl-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/contractor/availabilities/recorded?request_id=ctr-avl-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/contractor/availabilities/recorded?request_id=ctr-avl-absent-001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/contractor/availabilities/recorded?request_id=ctr-avl-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/contractor/availabilities/recorded?request_id=ctr-avl-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/contractor/availabilities/recorded?request_id=ctr-avl-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.published, false);
  assert.equal(read.payload.availability_status, 'MADE_TO_ORDER');
  assert.equal(read.payload.photo_uploaded, false);
  assert.equal(read.payload.price_set, false);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.kyc_live, false);
  assert.equal(read.payload.payments_enabled, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'ctr-avl-http-000001');
  assert.equal(read.payload.availability_id, undefined);
  assert.equal(read.payload.listing_id, undefined);
  assert.equal(read.payload.note, undefined);
  assert.equal(read.payload.account_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox note'), false);
  assert.equal(text.includes('Draft listing'), false);
  assert.equal(text.includes('Sandbox description'), false);
  assert.equal(text.includes('Draft stall'), false);
  assert.equal(text.includes('Sandbox merchant'), false);
  assert.equal(text.includes('sandbox-avail'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('COUNSEL_COPY_PLACEHOLDER'), false);
  assert.equal(text.includes('does not constitute legal advice'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/contractor/availabilities/command?request_id=ctr-avl-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.availability_status, 'MADE_TO_ORDER');
  const listingStill = await call(env, '/api/app/contractor/listings/recorded?request_id=ctr-avl-lst-0000001', {
    token: login.payload.token
  });
  assert.equal(listingStill.response.status, 200);
  assert.equal(listingStill.payload.status, 'DRAFT');
  assert.equal(listingStill.payload.published, false);
  const stored = await env.DB.prepare(
    `SELECT status, availability_status, note, photo_uploaded, price_set
     FROM contractor_qualification_availability WHERE request_id=?`
  ).bind('ctr-avl-http-000001').first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(stored.availability_status, 'MADE_TO_ORDER');
  assert.equal(stored.note, 'Sandbox note');
  assert.equal(Number(stored.photo_uploaded), 0);
  assert.equal(Number(stored.price_set), 0);
});

test('recorded contractor customization is read after the customization POST', async () => {
  const {env} = await fixture();
  const customizationCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM contractor_qualification_customizations WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ctr-cst-boot-000001', handle: 'ctr-cst-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-cst-login-00001', handle: 'ctr-cst-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-hebrew-0001',
      listing_id: 'ctr-cst-absent-0001',
      summary: 'Sandbox customization',
      lead_time_days: 14,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await customizationCount('ctr-cst-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-yiddish-001',
      listing_id: 'ctr-cst-absent-0001',
      summary: 'Sandbox customization',
      lead_time_days: 14,
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await customizationCount('ctr-cst-yiddish-001'), 0);
  const photo = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-photo-00001',
      listing_id: 'ctr-cst-absent-0001',
      summary: 'Sandbox customization',
      lead_time_days: 14,
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await customizationCount('ctr-cst-photo-00001'), 0);
  const priced = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-price-00001',
      listing_id: 'ctr-cst-absent-0001',
      summary: 'Sandbox customization',
      lead_time_days: 14,
      price: 12
    }
  });
  assert.equal(priced.response.status, 400);
  assert.equal(await customizationCount('ctr-cst-price-00001'), 0);
  const applied = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-app-0000001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(applied.response.status, 201);
  const storefront = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-sft-0000001',
      application_id: applied.payload.application_id,
      display_name: 'Draft stall',
      slug: 'sandbox-custom'
    }
  });
  assert.equal(storefront.response.status, 201);
  const listing = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-lst-0000001',
      storefront_id: storefront.payload.storefront_id,
      title: 'Draft listing',
      body: 'Sandbox description'
    }
  });
  assert.equal(listing.response.status, 201);
  const missing = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-missing-001',
      listing_id: 'ctr-cst-absent-0001',
      summary: 'Sandbox customization',
      lead_time_days: 14
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await customizationCount('ctr-cst-missing-001'), 0);
  const created = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-http-000001',
      listing_id: listing.payload.listing_id,
      summary: 'Sandbox customization',
      lead_time_days: 14
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await customizationCount('ctr-cst-http-000001'), 1);
  const replay = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-http-000001',
      listing_id: listing.payload.listing_id,
      summary: 'Sandbox customization',
      lead_time_days: 14
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await customizationCount('ctr-cst-http-000001'), 1);
  const conflict = await call(env, '/api/app/contractor/customizations', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-http-000001',
      listing_id: listing.payload.listing_id,
      summary: 'Sandbox customization',
      lead_time_days: 21
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await customizationCount('ctr-cst-http-000001'), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-cst-buyer-00001',
      handle: 'ctr-cst-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-cst-blogin-0001', handle: 'ctr-cst-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ctr-cst-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/contractor/customizations/recorded?request_id=ctr-cst-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/contractor/customizations/recorded?request_id=ctr-cst-absent-001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/contractor/customizations/recorded?request_id=ctr-cst-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/contractor/customizations/recorded?request_id=ctr-cst-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/contractor/customizations/recorded?request_id=ctr-cst-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.published, false);
  assert.equal(read.payload.lead_time_days, 14);
  assert.equal(read.payload.photo_uploaded, false);
  assert.equal(read.payload.price_set, false);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.kyc_live, false);
  assert.equal(read.payload.payments_enabled, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'ctr-cst-http-000001');
  assert.equal(read.payload.customization_id, undefined);
  assert.equal(read.payload.listing_id, undefined);
  assert.equal(read.payload.summary, undefined);
  assert.equal(read.payload.account_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox customization'), false);
  assert.equal(text.includes('Draft listing'), false);
  assert.equal(text.includes('Sandbox description'), false);
  assert.equal(text.includes('Draft stall'), false);
  assert.equal(text.includes('Sandbox merchant'), false);
  assert.equal(text.includes('sandbox-custom'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('COUNSEL_COPY_PLACEHOLDER'), false);
  assert.equal(text.includes('does not constitute legal advice'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/contractor/customizations/command?request_id=ctr-cst-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.lead_time_days, 14);
  const listingStill = await call(env, '/api/app/contractor/listings/recorded?request_id=ctr-cst-lst-0000001', {
    token: login.payload.token
  });
  assert.equal(listingStill.response.status, 200);
  assert.equal(listingStill.payload.status, 'DRAFT');
  assert.equal(listingStill.payload.published, false);
  const stored = await env.DB.prepare(
    `SELECT status, lead_time_days, summary, photo_uploaded, price_set
     FROM contractor_qualification_customizations WHERE request_id=?`
  ).bind('ctr-cst-http-000001').first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(Number(stored.lead_time_days), 14);
  assert.equal(stored.summary, 'Sandbox customization');
  assert.equal(Number(stored.photo_uploaded), 0);
  assert.equal(Number(stored.price_set), 0);
});

test('recorded contractor listing is read after the listing POST', async () => {
  const {env} = await fixture();
  const listingCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM contractor_qualification_listings WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ctr-lst-boot-000001', handle: 'ctr-lst-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-lst-login-00001', handle: 'ctr-lst-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-hebrew-0001',
      storefront_id: 'ctr-lst-absent-0001',
      title: 'Draft listing',
      body: 'Sandbox description',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await listingCount('ctr-lst-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-yiddish-001',
      storefront_id: 'ctr-lst-absent-0001',
      title: 'Draft listing',
      body: 'Sandbox description',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await listingCount('ctr-lst-yiddish-001'), 0);
  const photo = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-photo-00001',
      storefront_id: 'ctr-lst-absent-0001',
      title: 'Draft listing',
      body: 'Sandbox description',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await listingCount('ctr-lst-photo-00001'), 0);
  const priced = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-price-00001',
      storefront_id: 'ctr-lst-absent-0001',
      title: 'Draft listing',
      body: 'Sandbox description',
      price: 12
    }
  });
  assert.equal(priced.response.status, 400);
  assert.equal(await listingCount('ctr-lst-price-00001'), 0);
  const applied = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-app-0000001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(applied.response.status, 201);
  const storefront = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-sft-0000001',
      application_id: applied.payload.application_id,
      display_name: 'Draft stall',
      slug: 'sandbox-listing'
    }
  });
  assert.equal(storefront.response.status, 201);
  const missing = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-missing-001',
      storefront_id: 'ctr-lst-absent-0001',
      title: 'Draft listing',
      body: 'Sandbox description'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await listingCount('ctr-lst-missing-001'), 0);
  const created = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-http-000001',
      storefront_id: storefront.payload.storefront_id,
      title: 'Draft listing',
      body: 'Sandbox description'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await listingCount('ctr-lst-http-000001'), 1);
  const replay = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-http-000001',
      storefront_id: storefront.payload.storefront_id,
      title: 'Draft listing',
      body: 'Sandbox description'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await listingCount('ctr-lst-http-000001'), 1);
  const conflict = await call(env, '/api/app/contractor/listings', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-http-000001',
      storefront_id: storefront.payload.storefront_id,
      title: 'Changed listing',
      body: 'Sandbox description'
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await listingCount('ctr-lst-http-000001'), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-lst-buyer-00001',
      handle: 'ctr-lst-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-lst-blogin-0001', handle: 'ctr-lst-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ctr-lst-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/contractor/listings/recorded?request_id=ctr-lst-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/contractor/listings/recorded?request_id=ctr-lst-absent-001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/contractor/listings/recorded?request_id=ctr-lst-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/contractor/listings/recorded?request_id=ctr-lst-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/contractor/listings/recorded?request_id=ctr-lst-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.published, false);
  assert.equal(read.payload.photo_uploaded, false);
  assert.equal(read.payload.price_set, false);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.kyc_live, false);
  assert.equal(read.payload.payments_enabled, false);
  assert.equal(read.payload.live, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'ctr-lst-http-000001');
  assert.equal(read.payload.listing_id, undefined);
  assert.equal(read.payload.storefront_id, undefined);
  assert.equal(read.payload.title, undefined);
  assert.equal(read.payload.body, undefined);
  assert.equal(read.payload.account_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Draft listing'), false);
  assert.equal(text.includes('Sandbox description'), false);
  assert.equal(text.includes('Draft stall'), false);
  assert.equal(text.includes('Sandbox merchant'), false);
  assert.equal(text.includes('sandbox-listing'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('COUNSEL_COPY_PLACEHOLDER'), false);
  assert.equal(text.includes('does not constitute legal advice'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/contractor/listings/command?request_id=ctr-lst-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.photo_uploaded, false);
  assert.equal(commandStill.payload.price_set, false);
  const storefrontStill = await call(env, '/api/app/contractor/storefronts/recorded?request_id=ctr-lst-sft-0000001', {
    token: login.payload.token
  });
  assert.equal(storefrontStill.response.status, 200);
  assert.equal(storefrontStill.payload.status, 'DRAFT');
  assert.equal(storefrontStill.payload.published, false);
  const applicationStill = await call(env, '/api/app/contractor/applications/recorded?request_id=ctr-lst-app-0000001', {
    token: login.payload.token
  });
  assert.equal(applicationStill.response.status, 200);
  assert.equal(applicationStill.payload.status, 'APPLIED');
  assert.equal(applicationStill.payload.seller_type, 'MERCHANT');
  const stored = await env.DB.prepare(
    `SELECT status, published, title, photo_uploaded, price_set FROM contractor_qualification_listings WHERE request_id=?`
  ).bind('ctr-lst-http-000001').first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(Number(stored.published), 0);
  assert.equal(stored.title, 'Draft listing');
  assert.equal(Number(stored.photo_uploaded), 0);
  assert.equal(Number(stored.price_set), 0);
});

test('recorded contractor storefront is read after the storefront POST', async () => {
  const {env} = await fixture();
  const storefrontCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM contractor_qualification_storefronts WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ctr-sft-boot-000001', handle: 'ctr-sft-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-sft-login-00001', handle: 'ctr-sft-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-hebrew-0001',
      application_id: 'ctr-sft-missing-001',
      display_name: 'Draft stall',
      slug: 'sandbox-merchant',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await storefrontCount('ctr-sft-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-yiddish-001',
      application_id: 'ctr-sft-missing-001',
      display_name: 'Draft stall',
      slug: 'sandbox-merchant',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await storefrontCount('ctr-sft-yiddish-001'), 0);
  const photo = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-photo-00001',
      application_id: 'ctr-sft-missing-001',
      display_name: 'Draft stall',
      slug: 'sandbox-merchant',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await storefrontCount('ctr-sft-photo-00001'), 0);
  const applied = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-app-0000001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(applied.response.status, 201);
  const missing = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-missing-001',
      application_id: 'ctr-sft-absent-0001',
      display_name: 'Draft stall',
      slug: 'sandbox-merchant'
    }
  });
  assert.equal(missing.response.status, 404);
  assert.equal(await storefrontCount('ctr-sft-missing-001'), 0);
  const created = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-http-000001',
      application_id: applied.payload.application_id,
      display_name: 'Draft stall',
      slug: 'sandbox-merchant'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await storefrontCount('ctr-sft-http-000001'), 1);
  const replay = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-http-000001',
      application_id: applied.payload.application_id,
      display_name: 'Draft stall',
      slug: 'sandbox-merchant'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await storefrontCount('ctr-sft-http-000001'), 1);
  const conflict = await call(env, '/api/app/contractor/storefronts', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-http-000001',
      application_id: applied.payload.application_id,
      display_name: 'Draft stall',
      slug: 'sandbox-artist'
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await storefrontCount('ctr-sft-http-000001'), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-sft-buyer-00001',
      handle: 'ctr-sft-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-sft-blogin-0001', handle: 'ctr-sft-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ctr-sft-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/contractor/storefronts/recorded?request_id=ctr-sft-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const absent = await call(env, '/api/app/contractor/storefronts/recorded?request_id=ctr-sft-absent-001', {
    token: login.payload.token
  });
  assert.equal(absent.response.status, 404);
  const extra = await call(env, '/api/app/contractor/storefronts/recorded?request_id=ctr-sft-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/contractor/storefronts/recorded?request_id=ctr-sft-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/contractor/storefronts/recorded?request_id=ctr-sft-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.status, 'DRAFT');
  assert.equal(read.payload.published, false);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.kyc_live, false);
  assert.equal(read.payload.payments_enabled, false);
  assert.equal(read.payload.live, false);
  assert.equal(read.payload.hebrew_invented, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'ctr-sft-http-000001');
  assert.equal(read.payload.storefront_id, undefined);
  assert.equal(read.payload.application_id, undefined);
  assert.equal(read.payload.display_name, undefined);
  assert.equal(read.payload.slug, undefined);
  assert.equal(read.payload.account_id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Draft stall'), false);
  assert.equal(text.includes('sandbox-merchant'), false);
  assert.equal(text.includes('Sandbox merchant'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('COUNSEL_COPY_PLACEHOLDER'), false);
  assert.equal(text.includes('does not constitute legal advice'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/contractor/storefronts/command?request_id=ctr-sft-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'DRAFT');
  assert.equal(commandStill.payload.published, false);
  const applicationStill = await call(env, '/api/app/contractor/applications/recorded?request_id=ctr-sft-app-0000001', {
    token: login.payload.token
  });
  assert.equal(applicationStill.response.status, 200);
  assert.equal(applicationStill.payload.status, 'APPLIED');
  assert.equal(applicationStill.payload.seller_type, 'MERCHANT');
  const stored = await env.DB.prepare(
    `SELECT status, published, slug FROM contractor_qualification_storefronts WHERE request_id=?`
  ).bind('ctr-sft-http-000001').first();
  assert.equal(stored.status, 'DRAFT');
  assert.equal(Number(stored.published), 0);
  assert.equal(stored.slug, 'sandbox-merchant');
});

test('recorded contractor application is read after the application POST', async () => {
  const {env} = await fixture();
  const applicationCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM contractor_qualification_applications WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'ctr-app-boot-000001', handle: 'ctr-app-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-app-login-00001', handle: 'ctr-app-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-hebrew-0001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await applicationCount('ctr-app-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-yiddish-001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true,
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await applicationCount('ctr-app-yiddish-001'), 0);
  const photo = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-photo-00001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true,
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await applicationCount('ctr-app-photo-00001'), 0);
  const unattested = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-attest-0001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: false
    }
  });
  assert.equal(unattested.response.status, 400);
  assert.equal(await applicationCount('ctr-app-attest-0001'), 0);
  const created = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-http-000001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await applicationCount('ctr-app-http-000001'), 1);
  const replay = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-http-000001',
      display_name: 'Sandbox merchant',
      seller_type: 'MERCHANT',
      catholic_attestation: true
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await applicationCount('ctr-app-http-000001'), 1);
  const conflict = await call(env, '/api/app/contractor/applications', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-http-000001',
      display_name: 'Sandbox merchant',
      seller_type: 'ARTIST',
      catholic_attestation: true
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await applicationCount('ctr-app-http-000001'), 1);
  const buyer = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'ctr-app-buyer-00001',
      handle: 'ctr-app-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(buyer.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'ctr-app-blogin-0001', handle: 'ctr-app-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'ctr-app-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/contractor/applications/recorded?request_id=ctr-app-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/contractor/applications/recorded?request_id=ctr-app-absent-001', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/contractor/applications/recorded?request_id=ctr-app-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/contractor/applications/recorded?request_id=ctr-app-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/contractor/applications/recorded?request_id=ctr-app-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.status, 'APPLIED');
  assert.equal(read.payload.seller_type, 'MERCHANT');
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.catholic_attestation, true);
  assert.equal(read.payload.kyc_live, false);
  assert.equal(read.payload.payments_enabled, false);
  assert.equal(read.payload.live, false);
  assert.equal(read.payload.hebrew_invented, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.mark_paid, false);
  assert.equal(read.payload.request_id, 'ctr-app-http-000001');
  assert.equal(read.payload.application_id, undefined);
  assert.equal(read.payload.display_name, undefined);
  assert.equal(read.payload.account_id, undefined);
  assert.equal(read.payload.id, undefined);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Sandbox merchant'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('COUNSEL_COPY_PLACEHOLDER'), false);
  assert.equal(text.includes('does not constitute legal advice'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const commandStill = await call(env, '/api/app/contractor/applications/command?request_id=ctr-app-http-000001', {
    token: login.payload.token
  });
  assert.equal(commandStill.response.status, 200);
  assert.equal(commandStill.payload.status, 'APPLIED');
  assert.equal(await applicationCount('ctr-app-http-000001'), 1);
  const stored = await env.DB.prepare(
    `SELECT status, seller_type FROM contractor_qualification_applications WHERE request_id=?`
  ).bind('ctr-app-http-000001').first();
  assert.equal(stored.status, 'APPLIED');
  assert.equal(stored.seller_type, 'MERCHANT');
});

test('recorded sandbox cart line is read after the member line POST', async () => {
  const {sqlite, env} = await fixture();
  const listing = seedCatholicListing(sqlite);
  const lineCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_sandbox_cart_lines WHERE request_id=?`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'sbx-line-boot-00001', handle: 'sbx-line-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sbx-line-login-0001', handle: 'sbx-line-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sbx-line-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sbx-line-buyer-0001',
      handle: 'sbx-line-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'sbx-line-blogin-001', handle: 'sbx-line-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'sbx-line-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const hebrew = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sbx-line-hebrew-0001',
      membership_id: listing.membershipId,
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 403);
  assert.equal(await lineCount('sbx-line-hebrew-0001'), 0);
  const yiddish = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sbx-line-yiddish-001',
      membership_id: listing.membershipId,
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 403);
  assert.equal(await lineCount('sbx-line-yiddish-001'), 0);
  const photo = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sbx-line-photo-00001',
      membership_id: listing.membershipId,
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await lineCount('sbx-line-photo-00001'), 0);
  const missingItem = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sbx-line-missing-001', membership_id: 'missing-member-item'}
  });
  assert.equal(missingItem.response.status, 404);
  assert.equal(await lineCount('sbx-line-missing-001'), 0);
  const added = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sbx-line-http-000001', membership_id: listing.membershipId}
  });
  assert.equal(added.response.status, 201);
  assert.equal(added.payload.quantity, 1);
  assert.equal(added.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(await lineCount('sbx-line-http-000001'), 1);
  const replay = await call(env, '/api/app/cart/lines', {
    method: 'POST',
    token: login.payload.token,
    body: {request_id: 'sbx-line-http-000001', membership_id: listing.membershipId}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await lineCount('sbx-line-http-000001'), 1);
  const buyerRead = await call(env, '/api/app/cart/lines/recorded?request_id=sbx-line-http-000001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/cart/lines/recorded?request_id=sbx-line-absent-001', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/cart/lines/recorded?request_id=sbx-line-http-000001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const hebrewQuery = await call(env, '/api/app/cart/lines/recorded?request_id=sbx-line-http-000001&storefront_key=HEBREW_JEWISH', {
    token: login.payload.token
  });
  assert.equal(hebrewQuery.response.status, 404);
  const paid = await call(env, '/api/app/cart/lines/recorded?request_id=sbx-line-http-000001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/cart/lines/recorded?request_id=sbx-line-http-000001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.quantity, 1);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.hebrew_inventory, false);
  assert.equal(read.payload.charged, false);
  assert.equal(read.payload.live_payment, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('Cart listing'), false);
  assert.equal(text.includes(listing.membershipId), false);
  assert.equal(text.includes(added.payload.line_id), false);
  assert.equal(text.includes(added.payload.cart_id), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const guestAdd = await call(env, '/api/app/cart/lines/add/command?idempotency_key=sbx-line-http-000001', {
    token: login.payload.token
  });
  assert.equal(guestAdd.response.status, 404);
  const quantity = await call(env, '/api/app/cart/lines/quantity', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'sbx-line-qty-0000001',
      line_id: added.payload.line_id,
      quantity: 3
    }
  });
  assert.equal(quantity.response.status, 200);
  assert.equal(await lineCount('sbx-line-http-000001'), 1);
  const quantityRead = await call(env, '/api/app/cart/lines/quantity/command?request_id=sbx-line-qty-0000001', {
    token: login.payload.token
  });
  assert.equal(quantityRead.response.status, 200);
  assert.equal(quantityRead.payload.quantity, 3);
  const still = await call(env, '/api/app/cart/lines/recorded?request_id=sbx-line-http-000001', {
    token: login.payload.token
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.quantity, 3);
  assert.equal(still.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(still.payload.hebrew_inventory, false);
  assert.equal(JSON.stringify(still.payload).includes('Cart listing'), false);
});

test('recorded bootstrap audit is read after the bootstrap POST', async () => {
  const {env} = await fixture();
  const bootstrapAuditCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_audit_events WHERE request_id=? AND action='BOOTSTRAP'`
  ).bind(requestId).first())?.n || 0);
  const hebrew = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {
      request_id: 'audit-boot-hebrew-01',
      handle: 'audit-boot-owner',
      password: 'CorrectHorseBattery-1',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await bootstrapAuditCount('audit-boot-hebrew-01'), 0);
  const yiddish = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {
      request_id: 'audit-boot-yiddish-1',
      handle: 'audit-boot-owner',
      password: 'CorrectHorseBattery-1',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await bootstrapAuditCount('audit-boot-yiddish-1'), 0);
  const photo = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {
      request_id: 'audit-boot-photo-001',
      handle: 'audit-boot-owner',
      password: 'CorrectHorseBattery-1',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await bootstrapAuditCount('audit-boot-photo-001'), 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-boot-http-0001', handle: 'audit-boot-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  assert.equal(await bootstrapAuditCount('audit-boot-http-0001'), 1);
  const replay = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-boot-http-0001', handle: 'audit-boot-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await bootstrapAuditCount('audit-boot-http-0001'), 1);
  const conflict = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-boot-http-0001', handle: 'audit-boot-other', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await bootstrapAuditCount('audit-boot-http-0001'), 1);
  const later = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-boot-later-001', handle: 'audit-boot-later', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(later.response.status, 409);
  assert.equal(await bootstrapAuditCount('audit-boot-later-001'), 0);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-boot-login-001', handle: 'audit-boot-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-boot-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-boot-buyer-001',
      handle: 'audit-boot-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-boot-blogin-01', handle: 'audit-boot-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'audit-boot-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/bootstrap/audit?request_id=audit-boot-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/bootstrap/audit?request_id=audit-boot-absent-1', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/bootstrap/audit?request_id=audit-boot-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/bootstrap/audit?request_id=audit-boot-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/bootstrap/audit?request_id=audit-boot-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'BOOTSTRAP');
  assert.equal(read.payload.role, 'OWNER_SUPERADMIN');
  assert.equal(read.payload.provider, 'LOCAL_ARGON2ID');
  assert.equal(read.payload.managed_identity_linked, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('audit-boot-owner'), false);
  assert.equal(text.includes('CorrectHorseBattery-1'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const memberOnBootstrap = await call(env, '/api/app/members/audit?request_id=audit-boot-http-0001', {
    token: login.payload.token
  });
  assert.equal(memberOnBootstrap.response.status, 404);
  const bootstrapStill = await call(env, '/api/app/bootstrap/command?request_id=audit-boot-http-0001', {
    token: login.payload.token
  });
  assert.equal(bootstrapStill.response.status, 200);
  assert.equal(bootstrapStill.payload.action, 'BOOTSTRAP');
  assert.equal(bootstrapStill.payload.must_change_password, true);
  const signInAudit = await call(env, '/api/app/session/sign-in/audit?request_id=audit-boot-login-001', {
    token: login.payload.token
  });
  assert.equal(signInAudit.response.status, 200);
  assert.equal(signInAudit.payload.action, 'SIGN_IN');
  const still = await call(env, '/api/app/bootstrap/audit?request_id=audit-boot-http-0001', {
    token: login.payload.token
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.action, 'BOOTSTRAP');
  assert.equal(still.payload.role, 'OWNER_SUPERADMIN');
  assert.equal(still.payload.managed_identity_linked, false);
});

test('recorded member creation audit is read after the member POST', async () => {
  const {env} = await fixture();
  const memberAuditCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_audit_events WHERE request_id=? AND action='CREATE_MEMBER'`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-member-boot-01', handle: 'audit-member-own', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-member-login1', handle: 'audit-member-own', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-member-pw-0001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const hebrew = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-member-hebrew1',
      handle: 'audit-member-buy',
      password: 'TemporaryPass-12',
      role: 'BUYER',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await memberAuditCount('audit-member-hebrew1'), 0);
  const yiddish = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-member-yidd001',
      handle: 'audit-member-buy',
      password: 'TemporaryPass-12',
      role: 'BUYER',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await memberAuditCount('audit-member-yidd001'), 0);
  const photo = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-member-photo01',
      handle: 'audit-member-buy',
      password: 'TemporaryPass-12',
      role: 'BUYER',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await memberAuditCount('audit-member-photo01'), 0);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-member-http-01',
      handle: 'audit-member-buy',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(await memberAuditCount('audit-member-http-01'), 1);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-member-blogin1', handle: 'audit-member-buy', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'audit-member-bpw-001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/members/audit?request_id=audit-member-http-01', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/members/audit?request_id=audit-member-absent', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/members/audit?request_id=audit-member-http-01&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/members/audit?request_id=audit-member-http-01&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/members/audit?request_id=audit-member-http-01', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'CREATE_MEMBER');
  assert.equal(read.payload.role, 'BUYER');
  assert.equal(read.payload.provider, 'LOCAL_ARGON2ID');
  assert.equal(read.payload.managed_identity_linked, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('audit-member-buy'), false);
  assert.equal(text.includes('TemporaryPass-12'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const memberStill = await call(env, '/api/app/members/command?request_id=audit-member-http-01', {
    token: login.payload.token
  });
  assert.equal(memberStill.response.status, 200);
  assert.equal(memberStill.payload.action, 'CREATE_MEMBER');
  assert.equal(memberStill.payload.role, 'BUYER');
  const replay = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-member-http-01',
      handle: 'audit-member-buy',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await memberAuditCount('audit-member-http-01'), 1);
  const conflict = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-member-http-01',
      handle: 'audit-member-buy',
      password: 'TemporaryPass-12',
      role: 'MAKER'
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await memberAuditCount('audit-member-http-01'), 1);
  const still = await call(env, '/api/app/members/audit?request_id=audit-member-http-01', {
    token: login.payload.token
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.action, 'CREATE_MEMBER');
  assert.equal(still.payload.role, 'BUYER');
  assert.equal(still.payload.managed_identity_linked, false);
});

test('recorded sign-out audit is read after the session DELETE', async () => {
  const {env} = await fixture();
  const signOutAuditCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_audit_events WHERE request_id=? AND action='SIGN_OUT'`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-out-boot-00001', handle: 'audit-out-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-out-login-0001', handle: 'audit-out-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-out-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-out-buyer-0001',
      handle: 'audit-out-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-out-blogin-001', handle: 'audit-out-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'audit-out-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const hebrew = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: login.payload.token,
    body: {request_id: 'audit-out-hebrew-01', storefront_key: 'HEBREW_JEWISH'}
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await signOutAuditCount('audit-out-hebrew-01'), 0);
  const yiddish = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: login.payload.token,
    body: {request_id: 'audit-out-yiddish-1', storefront_key: 'yiddish'}
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await signOutAuditCount('audit-out-yiddish-1'), 0);
  const photo = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: login.payload.token,
    body: {request_id: 'audit-out-photo-001', photo: 'portrait.png'}
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await signOutAuditCount('audit-out-photo-001'), 0);
  const signedOut = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: login.payload.token,
    body: {request_id: 'audit-out-http-00001'}
  });
  assert.equal(signedOut.response.status, 200);
  assert.equal(await signOutAuditCount('audit-out-http-00001'), 1);
  const again = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: login.payload.token,
    body: {request_id: 'audit-out-http-00001'}
  });
  assert.equal(again.response.status, 409);
  assert.equal(await signOutAuditCount('audit-out-http-00001'), 1);
  const revokedRead = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-http-00001', {
    token: login.payload.token
  });
  assert.equal(revokedRead.response.status, 401);
  const buyerRead = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-http-00001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const secondLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-out-login-0002', handle: 'audit-out-owner', password: 'CorrectHorseBattery-9'}
  });
  assert.equal(secondLogin.response.status, 201);
  const missing = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-absent-01', {
    token: secondLogin.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-http-00001&foo=1', {
    token: secondLogin.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-http-00001&payment_executed=true', {
    token: secondLogin.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-http-00001', {
    token: secondLogin.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'SIGN_OUT');
  assert.equal(read.payload.revoked, true);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('session_id'), false);
  assert.equal(text.includes(login.payload.token), false);
  assert.equal(text.includes('audit-out-owner'), false);
  assert.equal(text.includes('CorrectHorseBattery'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const signInAudit = await call(env, '/api/app/session/sign-in/audit?request_id=audit-out-login-0001', {
    token: secondLogin.payload.token
  });
  assert.equal(signInAudit.response.status, 200);
  assert.equal(signInAudit.payload.action, 'SIGN_IN');
  const passwordAudit = await call(env, '/api/app/password-change/audit?request_id=audit-out-pw-0000001', {
    token: secondLogin.payload.token
  });
  assert.equal(passwordAudit.response.status, 200);
  assert.equal(passwordAudit.payload.action, 'PASSWORD_CHANGE');
  const passwordOnSignOut = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-pw-0000001', {
    token: secondLogin.payload.token
  });
  assert.equal(passwordOnSignOut.response.status, 404);
  const signOutStill = await call(env, '/api/app/session/sign-out/command?request_id=audit-out-http-00001', {
    token: secondLogin.payload.token
  });
  assert.equal(signOutStill.response.status, 200);
  assert.equal(signOutStill.payload.action, 'SIGN_OUT');
  assert.equal(JSON.stringify(signOutStill.payload).includes('session_id'), false);
  const later = await call(env, '/api/app/session', {
    method: 'DELETE',
    token: secondLogin.payload.token,
    body: {request_id: 'audit-out-later-0001'}
  });
  assert.equal(later.response.status, 200);
  assert.equal(await signOutAuditCount('audit-out-later-0001'), 1);
  assert.equal(await signOutAuditCount('audit-out-http-00001'), 1);
  const thirdLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-out-login-0003', handle: 'audit-out-owner', password: 'CorrectHorseBattery-9'}
  });
  assert.equal(thirdLogin.response.status, 201);
  const still = await call(env, '/api/app/session/sign-out/audit?request_id=audit-out-http-00001', {
    token: thirdLogin.payload.token
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.action, 'SIGN_OUT');
  assert.equal(still.payload.revoked, true);
});

test('recorded password change audit is read after the password POST', async () => {
  const {env} = await fixture();
  const passwordAuditCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_audit_events WHERE request_id=? AND action='PASSWORD_CHANGE'`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-pw-boot-000001', handle: 'audit-pw-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-pw-login-0001', handle: 'audit-pw-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const hebrew = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-hebrew-001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await passwordAuditCount('audit-pw-hebrew-001'), 0);
  const yiddish = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-yiddish-01',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await passwordAuditCount('audit-pw-yiddish-01'), 0);
  const photo = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-photo-0001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await passwordAuditCount('audit-pw-photo-0001'), 0);
  const wrong = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-wrong-0001',
      current_password: 'WrongPassword-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(wrong.response.status, 401);
  assert.equal(await passwordAuditCount('audit-pw-wrong-0001'), 0);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-http-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  assert.equal(await passwordAuditCount('audit-pw-http-00001'), 1);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-buyer-0001',
      handle: 'audit-pw-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-pw-blogin-001', handle: 'audit-pw-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'audit-pw-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/password-change/audit?request_id=audit-pw-http-00001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/password-change/audit?request_id=audit-pw-absent-01', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/password-change/audit?request_id=audit-pw-http-00001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const paid = await call(env, '/api/app/password-change/audit?request_id=audit-pw-http-00001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/password-change/audit?request_id=audit-pw-http-00001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'PASSWORD_CHANGE');
  assert.equal(read.payload.password_rotated, true);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('audit-pw-owner'), false);
  assert.equal(text.includes('CorrectHorseBattery-1'), false);
  assert.equal(text.includes('CorrectHorseBattery-9'), false);
  assert.equal(text.includes('member-acct-'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const signInAudit = await call(env, '/api/app/session/sign-in/audit?request_id=audit-pw-login-0001', {
    token: login.payload.token
  });
  assert.equal(signInAudit.response.status, 200);
  assert.equal(signInAudit.payload.action, 'SIGN_IN');
  assert.equal(signInAudit.payload.rotation_required, true);
  const signInOnPassword = await call(env, '/api/app/session/sign-in/audit?request_id=audit-pw-http-00001', {
    token: login.payload.token
  });
  assert.equal(signInOnPassword.response.status, 404);
  const passwordStill = await call(env, '/api/app/password-change/command?request_id=audit-pw-http-00001', {
    token: login.payload.token
  });
  assert.equal(passwordStill.response.status, 200);
  assert.equal(passwordStill.payload.action, 'PASSWORD_CHANGE');
  assert.equal(JSON.stringify(passwordStill.payload).includes('member-acct-'), false);
  const replay = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-http-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(await passwordAuditCount('audit-pw-http-00001'), 1);
  const later = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-pw-later-0001',
      current_password: 'CorrectHorseBattery-9',
      next_password: 'CorrectHorseBattery-3'
    }
  });
  assert.equal(later.response.status, 200);
  assert.equal(await passwordAuditCount('audit-pw-later-0001'), 1);
  const still = await call(env, '/api/app/password-change/audit?request_id=audit-pw-http-00001', {
    token: login.payload.token
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.action, 'PASSWORD_CHANGE');
  assert.equal(still.payload.password_rotated, true);
});

test('recorded sign-in audit is read after the session POST', async () => {
  const {env} = await fixture();
  const signInAuditCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM member_audit_events WHERE request_id=? AND action='SIGN_IN'`
  ).bind(requestId).first())?.n || 0);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'audit-sign-boot-0001', handle: 'audit-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const hebrew = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'audit-sign-hebrew-1',
      handle: 'missing-member',
      password: 'WrongPassword-1',
      storefront_key: 'HEBREW_JEWISH'
    }
  });
  assert.equal(hebrew.response.status, 400);
  assert.equal(await signInAuditCount('audit-sign-hebrew-1'), 0);
  const yiddish = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'audit-sign-yiddish1',
      handle: 'missing-member',
      password: 'WrongPassword-1',
      storefront_key: 'yiddish'
    }
  });
  assert.equal(yiddish.response.status, 400);
  assert.equal(await signInAuditCount('audit-sign-yiddish1'), 0);
  const photo = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'audit-sign-photo-001',
      handle: 'missing-member',
      password: 'WrongPassword-1',
      photo: 'portrait.png'
    }
  });
  assert.equal(photo.response.status, 400);
  assert.equal(await signInAuditCount('audit-sign-photo-001'), 0);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-sign-http-0001', handle: 'audit-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  assert.equal(await signInAuditCount('audit-sign-http-0001'), 1);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-sign-pw-000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'audit-sign-buyer-001',
      handle: 'audit-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-sign-blogin-01', handle: 'audit-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'audit-sign-bpw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/session/sign-in/audit?request_id=audit-sign-http-0001', {
    token: buyerLogin.payload.token
  });
  assert.equal(buyerRead.response.status, 403);
  const missing = await call(env, '/api/app/session/sign-in/audit?request_id=audit-sign-absent-1', {
    token: login.payload.token
  });
  assert.equal(missing.response.status, 404);
  const extra = await call(env, '/api/app/session/sign-in/audit?request_id=audit-sign-http-0001&foo=1', {
    token: login.payload.token
  });
  assert.equal(extra.response.status, 404);
  const hebrewQuery = await call(env, '/api/app/session/sign-in/audit?request_id=audit-sign-http-0001&storefront_key=HEBREW_JEWISH', {
    token: login.payload.token
  });
  assert.equal(hebrewQuery.response.status, 404);
  const paid = await call(env, '/api/app/session/sign-in/audit?request_id=audit-sign-http-0001&payment_executed=true', {
    token: login.payload.token
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/session/sign-in/audit?request_id=audit-sign-http-0001', {
    token: login.payload.token
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.action, 'SIGN_IN');
  assert.equal(read.payload.session_issued, true);
  assert.equal(read.payload.rotation_required, true);
  assert.equal(read.payload.authentication_failed, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes('audit-owner'), false);
  assert.equal(text.includes('CorrectHorseBattery-1'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const deniedOnAudit = await call(env, '/api/app/session/denied/command?request_id=audit-sign-http-0001', {
    token: login.payload.token
  });
  assert.equal(deniedOnAudit.response.status, 404);
  const signInStill = await call(env, '/api/app/session/command?request_id=audit-sign-http-0001', {
    token: login.payload.token
  });
  assert.equal(signInStill.response.status, 200);
  assert.equal(signInStill.payload.action, 'SIGN_IN');
  const again = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-sign-http-0001', handle: 'audit-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(again.response.status, 401);
  assert.equal(await signInAuditCount('audit-sign-http-0001'), 1);
  const conflict = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'audit-sign-http-0001', handle: 'audit-owner-b', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await signInAuditCount('audit-sign-http-0001'), 1);
  const still = await call(env, '/api/app/session/sign-in/audit?request_id=audit-sign-http-0001', {
    token: login.payload.token
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.action, 'SIGN_IN');
  assert.equal(still.payload.rotation_required, true);
});

test('recorded guest cart open command is read after the public cart POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch {}
  const entrypoint = await import('../src/entrypoint.js');
  const {env} = await fixture();
  env.STAGING_ENABLED = 'yes';
  entrypoint.resetEntrypointReadinessForTest();
  const capability = Buffer.alloc(32, 7).toString('base64url');
  const otherCapability = Buffer.alloc(32, 9).toString('base64url');
  const openCount = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_server_cart_commands WHERE operation='OPEN_CART'`
  ).first())?.n || 0);
  const openCart = (key, extra = {}) => entrypoint.default.fetch(new Request(ORIGIN + '/api/storefronts/catholic-christian/cart', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Nyahsark-Cart-Capability': capability
    },
    body: JSON.stringify({idempotency_key: key, ...extra})
  }), env);
  assert.equal(await openCount(), 0);
  const hebrew = await openCart('guest-open-hebrew-01', {storefront_key: 'HEBREW_JEWISH'});
  assert.equal(hebrew.status, 400);
  assert.equal(await openCount(), 0);
  const yiddish = await openCart('guest-open-yiddish-1', {storefront_key: 'yiddish'});
  assert.equal(yiddish.status, 400);
  assert.equal(await openCount(), 0);
  const photo = await openCart('guest-open-photo-001', {photo: 'portrait.png'});
  assert.equal(photo.status, 400);
  assert.equal(await openCount(), 0);
  const opened = await openCart('guest-open-http-0001');
  assert.equal(opened.status, 201);
  const openedBody = await opened.json();
  assert.equal(openedBody.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(await openCount(), 1);
  const replay = await openCart('guest-open-http-0001');
  assert.equal(replay.status, 200);
  assert.equal(await openCount(), 1);
  const secondKey = await openCart('guest-open-other-0001');
  assert.equal(secondKey.status, 200);
  assert.equal(await openCount(), 1);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cart-open-boot-00001', handle: 'cart-open-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-open-login-0001', handle: 'cart-open-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changed = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-open-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changed.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-open-buyer-0001',
      handle: 'cart-open-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-open-blogin-001', handle: 'cart-open-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cart-open-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-http-0001', {
    token: buyerLogin.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(buyerRead.response.status, 403);
  const missingCapability = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-http-0001', {
    token: login.payload.token
  });
  assert.equal(missingCapability.response.status, 404);
  const otherGuest = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-http-0001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': otherCapability}
  });
  assert.equal(otherGuest.response.status, 404);
  const secondRead = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-other-0001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(secondRead.response.status, 404);
  const extra = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-http-0001&foo=1', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(extra.response.status, 404);
  const hebrewQuery = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-http-0001&storefront_key=HEBREW_JEWISH', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(hebrewQuery.response.status, 404);
  const paid = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-http-0001&payment_executed=true', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(paid.response.status, 400);
  const read = await call(env, '/api/app/cart/open/command?idempotency_key=guest-open-http-0001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.operation, 'OPEN_CART');
  assert.equal(read.payload.expected_version, 0);
  assert.equal(read.payload.target_version, 1);
  assert.equal(read.payload.expiration_policy_version, 'guest-cart-fixed-v1');
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.live_email_sent, false);
  assert.equal(read.payload.faith_inferred, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(openedBody.cart_id), false);
  assert.equal(text.includes(capability), false);
  assert.equal(text.includes('guest-open-http-0001'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  assert.equal(await openCount(), 1);
});

function seedCatholicListing(sqlite) {
  const artworkId = 'cart-artwork-line';
  const revisionId = 'cart-revision-line';
  const membershipId = 'cart-member-line';
  const revisionHash = 'a'.repeat(64);
  const membershipHash = 'b'.repeat(64);
  const configurationId = 'cart-config-line';
  sqlite.prepare('INSERT INTO catalog_artworks(id,stable_id) VALUES(?,?)').run(artworkId, 'art-001');
  sqlite.prepare(`INSERT INTO catalog_artwork_revisions(
    id,artwork_id,revision_number,title,base_price_cents,width_eighths,height_eighths,offered_for_sale,
    snapshot_json,content_hash,actor
  ) VALUES(?,?,1,'Cart listing',2500,80,120,1,?,?, 'cart-test')`).run(
    revisionId, artworkId, JSON.stringify({offered_for_sale: true, base_price_cents: 2500, width_eighths: 80, height_eighths: 120}), revisionHash
  );
  sqlite.prepare(`INSERT INTO catalog_packing_profiles(
    id,label,length_value,width_value,height_value,dimension_unit,weight_value,weight_unit,enabled
  ) VALUES(?, 'Cart profile',10,8,4,'in',12,'oz',1)`).run('cart-packing-line');
  sqlite.prepare('INSERT INTO catalog_configurations(id,artwork_id) VALUES(?,?)').run(configurationId, artworkId);
  sqlite.prepare(`INSERT INTO catalog_revision_configurations(
    revision_id,configuration_id,label,enabled,price_add_on_cents,packing_profile_id,position
  ) VALUES(?,?,?,1,0,?,0)`).run(revisionId, configurationId, 'Config 0', 'cart-packing-line');
  sqlite.prepare(`INSERT INTO catalog_artwork_heads(
    artwork_id,working_revision_id,published_revision_id,last_published_revision_id,working_version
  ) VALUES(?,?,?,?,1)`).run(artworkId, revisionId, revisionId, revisionId);
  sqlite.prepare(`INSERT INTO catalog_compliance_assessments(
    id,artwork_id,revision_id,policy_version,decision,source,reason_codes_json,messages_json,citations_json,actor,created_at
  ) VALUES(?,?,?,'canonical-listing-v1','allow','deterministic','[]','[]','[]','cart-test',1900000000)`).run(
    'cart-assessment-line', artworkId, revisionId
  );
  sqlite.prepare(`INSERT INTO catalog_memberships(
    id,artwork_id,storefront_id,storefront_slug,public_title,public_description,publication_state,
    offered_for_sale,locale,direction,approval_ref,content_version,content_hash,published_at
  ) VALUES(?,?,?,?,?,'','PUBLISHED',1,'en','ltr','legacy-catholic-baseline-v1',1,?,1900000000)`).run(
    membershipId, artworkId, '00000000-0000-5100-8000-000000000001', 'cart-line', 'Cart listing', membershipHash
  );
  sqlite.prepare(`INSERT INTO catalog_audit_events(artwork_id,actor,action,details_json)
    VALUES(?,'system:storefront-backfill','storefront_backfill',?)`).run(
    artworkId, JSON.stringify({storefront_key: 'CATHOLIC_CHRISTIAN', content_hash: membershipHash})
  );
  sqlite.prepare(`INSERT INTO catalog_membership_revision_bindings(
    membership_id,storefront_id,artwork_revision_id,artwork_revision_hash,
    membership_content_version,membership_content_hash,approval_command_id,approved_at
  ) VALUES(?,?,?,?,1,?,NULL,1900000000)`).run(
    membershipId, '00000000-0000-5100-8000-000000000001', revisionId, revisionHash, membershipHash
  );
  return {artworkId, revisionId, membershipId, revisionHash, membershipHash, configurationId};
}

test('recorded guest cart line command is read after the public line POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch {}
  const entrypoint = await import('../src/entrypoint.js');
  const {sqlite, env} = await fixture();
  env.STAGING_ENABLED = 'yes';
  entrypoint.resetEntrypointReadinessForTest();
  const listing = seedCatholicListing(sqlite);
  const capability = Buffer.alloc(32, 7).toString('base64url');
  const lineCount = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_server_cart_commands WHERE operation='ADD_LINE'`
  ).first())?.n || 0);
  const opened = await entrypoint.default.fetch(new Request(ORIGIN + '/api/storefronts/catholic-christian/cart', {
    method: 'POST',
    headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
    body: JSON.stringify({idempotency_key: 'guest-line-open-0001'})
  }), env);
  assert.equal(opened.status, 201);
  const openedBody = await opened.json();
  const lineBody = (key, extra = {}) => ({
    idempotency_key: key,
    expected_version: 1,
    line_id: 'cart-line-http-0001',
    artwork_id: listing.artworkId,
    membership_id: listing.membershipId,
    membership_content_version: 1,
    membership_content_hash: listing.membershipHash,
    artwork_revision_id: listing.revisionId,
    artwork_revision_hash: listing.revisionHash,
    configuration_id: listing.configurationId,
    quantity: 1,
    ...extra
  });
  const addLine = (key, extra = {}) => entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify(lineBody(key, extra))
    }
  ), env);
  assert.equal(await lineCount(), 0);
  const hebrew = await addLine('guest-line-hebrew-01', {storefront_key: 'HEBREW_JEWISH'});
  assert.equal(hebrew.status, 400);
  assert.equal(await lineCount(), 0);
  const yiddish = await addLine('guest-line-yiddish-1', {storefront_key: 'yiddish'});
  assert.equal(yiddish.status, 400);
  assert.equal(await lineCount(), 0);
  const photo = await addLine('guest-line-photo-001', {photo: 'portrait.png'});
  assert.equal(photo.status, 400);
  assert.equal(await lineCount(), 0);
  const added = await addLine('guest-line-http-0001');
  assert.equal(added.status, 201);
  const addedBody = await added.json();
  assert.equal(addedBody.operation, 'ADD_LINE');
  assert.equal(await lineCount(), 1);
  const replay = await addLine('guest-line-http-0001');
  assert.equal(replay.status, 200);
  assert.equal(await lineCount(), 1);
  const changed = await addLine('guest-line-http-0001', {quantity: 2});
  assert.equal(changed.status, 409);
  assert.equal(await lineCount(), 1);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cart-line-boot-00001', handle: 'cart-line-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-line-login-0001', handle: 'cart-line-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changedPassword = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-line-pw-0000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changedPassword.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-line-buyer-0001',
      handle: 'cart-line-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-line-blogin-001', handle: 'cart-line-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cart-line-bpw-000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/cart/lines/add/command?idempotency_key=guest-line-http-0001', {
    token: buyerLogin.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(buyerRead.response.status, 403);
  const read = await call(env, '/api/app/cart/lines/add/command?idempotency_key=guest-line-http-0001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.operation, 'ADD_LINE');
  assert.equal(read.payload.quantity, 1);
  assert.equal(read.payload.expected_version, 1);
  assert.equal(read.payload.target_version, 2);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(openedBody.cart_id), false);
  assert.equal(text.includes(addedBody.line_id), false);
  assert.equal(text.includes(listing.artworkId), false);
  assert.equal(text.includes(listing.membershipId), false);
  assert.equal(text.includes('Cart listing'), false);
  assert.equal(text.includes(capability), false);
  assert.equal(text.includes('guest-line-http-0001'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const later = await entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines/${encodeURIComponent('cart-line-http-0001')}/quantity`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify({idempotency_key: 'guest-line-later-0001', expected_version: 2, quantity: 3})
    }
  ), env);
  assert.equal(later.status, 201);
  const still = await call(env, '/api/app/cart/lines/add/command?idempotency_key=guest-line-http-0001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.operation, 'ADD_LINE');
  assert.equal(still.payload.quantity, 1);
  const openStill = await call(env, '/api/app/cart/open/command?idempotency_key=guest-line-open-0001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(openStill.response.status, 200);
  assert.equal(openStill.payload.operation, 'OPEN_CART');
  assert.equal(await lineCount(), 1);
});

test('recorded guest cart quantity command is read after the public quantity POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch {}
  const entrypoint = await import('../src/entrypoint.js');
  const {sqlite, env} = await fixture();
  env.STAGING_ENABLED = 'yes';
  entrypoint.resetEntrypointReadinessForTest();
  const listing = seedCatholicListing(sqlite);
  const capability = Buffer.alloc(32, 7).toString('base64url');
  const quantityCount = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_server_cart_commands WHERE operation='SET_QUANTITY'`
  ).first())?.n || 0);
  const opened = await entrypoint.default.fetch(new Request(ORIGIN + '/api/storefronts/catholic-christian/cart', {
    method: 'POST',
    headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
    body: JSON.stringify({idempotency_key: 'guest-qty-open-00001'})
  }), env);
  assert.equal(opened.status, 201);
  const openedBody = await opened.json();
  const added = await entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify({
        idempotency_key: 'guest-qty-line-00001',
        expected_version: 1,
        line_id: 'cart-qty-line-000001',
        artwork_id: listing.artworkId,
        membership_id: listing.membershipId,
        membership_content_version: 1,
        membership_content_hash: listing.membershipHash,
        artwork_revision_id: listing.revisionId,
        artwork_revision_hash: listing.revisionHash,
        configuration_id: listing.configurationId,
        quantity: 1
      })
    }
  ), env);
  assert.equal(added.status, 201);
  const setQuantity = (key, extra = {}) => entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines/${encodeURIComponent('cart-qty-line-000001')}/quantity`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify({idempotency_key: key, expected_version: 2, quantity: 3, ...extra})
    }
  ), env);
  assert.equal(await quantityCount(), 0);
  const hebrew = await setQuantity('guest-qty-hebrew-001', {storefront_key: 'HEBREW_JEWISH'});
  assert.equal(hebrew.status, 400);
  assert.equal(await quantityCount(), 0);
  const yiddish = await setQuantity('guest-qty-yiddish-01', {storefront_key: 'yiddish'});
  assert.equal(yiddish.status, 400);
  assert.equal(await quantityCount(), 0);
  const photo = await setQuantity('guest-qty-photo-0001', {photo: 'portrait.png'});
  assert.equal(photo.status, 400);
  assert.equal(await quantityCount(), 0);
  const updated = await setQuantity('guest-qty-http-00001');
  assert.equal(updated.status, 201);
  const updatedBody = await updated.json();
  assert.equal(updatedBody.operation, 'SET_QUANTITY');
  assert.equal(updatedBody.quantity, 3);
  assert.equal(await quantityCount(), 1);
  const replay = await setQuantity('guest-qty-http-00001');
  assert.equal(replay.status, 200);
  assert.equal(await quantityCount(), 1);
  const changed = await setQuantity('guest-qty-http-00001', {quantity: 4});
  assert.equal(changed.status, 409);
  assert.equal(await quantityCount(), 1);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cart-qty-boot-000001', handle: 'cart-qty-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-qty-login-00001', handle: 'cart-qty-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changedPassword = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-qty-pw-00000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changedPassword.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-qty-buyer-00001',
      handle: 'cart-qty-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-qty-blogin-0001', handle: 'cart-qty-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cart-qty-bpw-0000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/cart/lines/set-quantity/command?idempotency_key=guest-qty-http-00001', {
    token: buyerLogin.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(buyerRead.response.status, 403);
  const read = await call(env, '/api/app/cart/lines/set-quantity/command?idempotency_key=guest-qty-http-00001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.operation, 'SET_QUANTITY');
  assert.equal(read.payload.quantity, 3);
  assert.equal(read.payload.expected_version, 2);
  assert.equal(read.payload.target_version, 3);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(openedBody.cart_id), false);
  assert.equal(text.includes('cart-qty-line-000001'), false);
  assert.equal(text.includes(capability), false);
  assert.equal(text.includes('guest-qty-http-00001'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const removed = await entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines/${encodeURIComponent('cart-qty-line-000001')}/remove`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify({idempotency_key: 'guest-qty-remove-001', expected_version: 3})
    }
  ), env);
  assert.equal(removed.status, 201);
  const still = await call(env, '/api/app/cart/lines/set-quantity/command?idempotency_key=guest-qty-http-00001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.operation, 'SET_QUANTITY');
  assert.equal(still.payload.quantity, 3);
  const lineStill = await call(env, '/api/app/cart/lines/add/command?idempotency_key=guest-qty-line-00001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(lineStill.response.status, 200);
  assert.equal(lineStill.payload.operation, 'ADD_LINE');
  assert.equal(lineStill.payload.quantity, 1);
  assert.equal(await quantityCount(), 1);
});

test('recorded guest cart removal command is read after the public remove POST', async () => {
  const {register} = await import('node:module');
  try { register(new URL('./sql-text-loader.mjs', import.meta.url)); } catch {}
  const entrypoint = await import('../src/entrypoint.js');
  const {sqlite, env} = await fixture();
  env.STAGING_ENABLED = 'yes';
  entrypoint.resetEntrypointReadinessForTest();
  const listing = seedCatholicListing(sqlite);
  const capability = Buffer.alloc(32, 7).toString('base64url');
  const removeCount = async () => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM commerce_server_cart_commands WHERE operation='REMOVE_LINE'`
  ).first())?.n || 0);
  const opened = await entrypoint.default.fetch(new Request(ORIGIN + '/api/storefronts/catholic-christian/cart', {
    method: 'POST',
    headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
    body: JSON.stringify({idempotency_key: 'guest-rm-open-000001'})
  }), env);
  assert.equal(opened.status, 201);
  const openedBody = await opened.json();
  const added = await entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify({
        idempotency_key: 'guest-rm-line-000001',
        expected_version: 1,
        line_id: 'cart-rm-line-0000001',
        artwork_id: listing.artworkId,
        membership_id: listing.membershipId,
        membership_content_version: 1,
        membership_content_hash: listing.membershipHash,
        artwork_revision_id: listing.revisionId,
        artwork_revision_hash: listing.revisionHash,
        configuration_id: listing.configurationId,
        quantity: 1
      })
    }
  ), env);
  assert.equal(added.status, 201);
  const updated = await entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines/${encodeURIComponent('cart-rm-line-0000001')}/quantity`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify({idempotency_key: 'guest-rm-qty-0000001', expected_version: 2, quantity: 3})
    }
  ), env);
  assert.equal(updated.status, 201);
  const removeLine = (key, extra = {}) => entrypoint.default.fetch(new Request(
    ORIGIN + `/api/storefronts/catholic-christian/cart/${encodeURIComponent(openedBody.cart_id)}/lines/${encodeURIComponent('cart-rm-line-0000001')}/remove`,
    {
      method: 'POST',
      headers: {'content-type': 'application/json', 'X-Nyahsark-Cart-Capability': capability},
      body: JSON.stringify({idempotency_key: key, expected_version: 3, ...extra})
    }
  ), env);
  assert.equal(await removeCount(), 0);
  const hebrew = await removeLine('guest-rm-hebrew-0001', {storefront_key: 'HEBREW_JEWISH'});
  assert.equal(hebrew.status, 400);
  assert.equal(await removeCount(), 0);
  const yiddish = await removeLine('guest-rm-yiddish-001', {storefront_key: 'yiddish'});
  assert.equal(yiddish.status, 400);
  assert.equal(await removeCount(), 0);
  const photo = await removeLine('guest-rm-photo-00001', {photo: 'portrait.png'});
  assert.equal(photo.status, 400);
  assert.equal(await removeCount(), 0);
  const removed = await removeLine('guest-rm-http-000001');
  assert.equal(removed.status, 201);
  const removedBody = await removed.json();
  assert.equal(removedBody.operation, 'REMOVE_LINE');
  assert.equal(await removeCount(), 1);
  const replay = await removeLine('guest-rm-http-000001');
  assert.equal(replay.status, 200);
  assert.equal(await removeCount(), 1);
  const changed = await removeLine('guest-rm-http-000001', {expected_version: 4});
  assert.equal(changed.status, 409);
  assert.equal(await removeCount(), 1);
  const boot = await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {request_id: 'cart-rm-boot-0000001', handle: 'cart-rm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(boot.response.status, 201);
  const login = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-rm-login-000001', handle: 'cart-rm-owner', password: 'CorrectHorseBattery-1'}
  });
  assert.equal(login.response.status, 201);
  const changedPassword = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-rm-pw-000000001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(changedPassword.response.status, 200);
  const created = await call(env, '/api/app/members', {
    method: 'POST',
    token: login.payload.token,
    body: {
      request_id: 'cart-rm-buyer-000001',
      handle: 'cart-rm-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  assert.equal(created.response.status, 201);
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {request_id: 'cart-rm-blogin-00001', handle: 'cart-rm-buyer', password: 'TemporaryPass-12'}
  });
  assert.equal(buyerLogin.response.status, 201);
  const buyerChanged = await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'cart-rm-bpw-00000001',
      current_password: 'TemporaryPass-12',
      next_password: 'TemporaryPass-19'
    }
  });
  assert.equal(buyerChanged.response.status, 200);
  const buyerRead = await call(env, '/api/app/cart/lines/remove/command?idempotency_key=guest-rm-http-000001', {
    token: buyerLogin.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(buyerRead.response.status, 403);
  const read = await call(env, '/api/app/cart/lines/remove/command?idempotency_key=guest-rm-http-000001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(read.response.status, 200);
  assert.equal(read.payload.operation, 'REMOVE_LINE');
  assert.equal(read.payload.quantity, null);
  assert.equal(read.payload.expected_version, 3);
  assert.equal(read.payload.target_version, 4);
  assert.equal(read.payload.storefront_key, 'CATHOLIC_CHRISTIAN');
  assert.equal(read.payload.payment_executed, false);
  assert.equal(read.payload.mark_paid, false);
  const text = JSON.stringify(read.payload);
  assert.equal(text.includes(openedBody.cart_id), false);
  assert.equal(text.includes('cart-rm-line-0000001'), false);
  assert.equal(text.includes(removedBody.line_id || 'cart-rm-line-0000001'), false);
  assert.equal(text.includes(capability), false);
  assert.equal(text.includes('guest-rm-http-000001'), false);
  assert.equal(text.includes('HEBREW_JEWISH'), false);
  const later = await removeLine('guest-rm-later-00001');
  assert.equal(later.status, 409);
  assert.equal(await removeCount(), 1);
  const still = await call(env, '/api/app/cart/lines/remove/command?idempotency_key=guest-rm-http-000001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(still.response.status, 200);
  assert.equal(still.payload.operation, 'REMOVE_LINE');
  const quantityStill = await call(env, '/api/app/cart/lines/set-quantity/command?idempotency_key=guest-rm-qty-0000001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(quantityStill.response.status, 200);
  assert.equal(quantityStill.payload.operation, 'SET_QUANTITY');
  assert.equal(quantityStill.payload.quantity, 3);
  const lineStill = await call(env, '/api/app/cart/lines/add/command?idempotency_key=guest-rm-line-000001', {
    token: login.payload.token,
    headers: {'X-Nyahsark-Cart-Capability': capability}
  });
  assert.equal(lineStill.response.status, 200);
  assert.equal(lineStill.payload.operation, 'ADD_LINE');
  assert.equal(lineStill.payload.quantity, 1);
});
