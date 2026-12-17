import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';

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
