import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';

import {ensureSchema, resetSchemaReadinessForTest} from '../src/schema.js';
import {handleMemberAppRequest} from '../src/member-identity-http.js';
import {createMyWorksParticipatingChurch} from '../src/myworks-church-service.js';
import {
  createMyWorksMercyOpportunity,
  createPrivateMyWorksVolunteerSignup
} from '../src/myworks-mercy-opportunity-service.js';
import {publishMyWorksOpportunityPublic} from '../src/myworks-opportunity-public-service.js';
import {createMyWorksPastoralRequest} from '../src/myworks-pastoral-request-service.js';
import {createMyWorksPrayerIntention} from '../src/myworks-prayer-intention-service.js';
import {createOffertoryParish} from '../src/offertory-parish-service.js';
import {submitPastoralRequest} from '../src/offertory-pastoral-resource-service.js';
import {createRosaryAccount} from '../src/rosary-account-service.js';
import {createParishServiceCategory} from '../src/parish-assistance-category-service.js';
import {createParishAssistanceRequest} from '../src/parish-assistance-request-service.js';
import {recordParishRequestStatus} from '../src/parish-assistance-status-service.js';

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

async function call(env, path, {
  method = 'GET',
  body,
  token,
  cookieToken,
  bootstrap,
  origin = true,
  headers = {}
} = {}) {
  const requestHeaders = {...headers};
  if (origin) requestHeaders.Origin = ORIGIN;
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  if (token) requestHeaders.Authorization = `Bearer ${token}`;
  if (cookieToken) requestHeaders.Cookie = `nyahsark_member_session=${cookieToken}`;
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

async function readyBuyer(env) {
  await call(env, '/api/app/bootstrap', {
    method: 'POST',
    bootstrap: BOOTSTRAP,
    body: {
      request_id: 'myworks-http-owner-boot-0001',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-1'
    }
  });
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'myworks-http-owner-login-001',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-1'
    }
  });
  await call(env, '/api/app/password-change', {
    method: 'POST',
    token: ownerLogin.payload.token,
    body: {
      request_id: 'myworks-http-owner-pw-00001',
      current_password: 'CorrectHorseBattery-1',
      next_password: 'CorrectHorseBattery-9'
    }
  });
  await call(env, '/api/app/members', {
    method: 'POST',
    token: ownerLogin.payload.token,
    body: {
      request_id: 'myworks-http-buyer-create-01',
      handle: 'myworks-http-buyer',
      password: 'TemporaryPass-12',
      role: 'BUYER'
    }
  });
  const buyerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'myworks-http-buyer-login-001',
      handle: 'myworks-http-buyer',
      password: 'TemporaryPass-12'
    }
  });
  await call(env, '/api/app/password-change', {
    method: 'POST',
    token: buyerLogin.payload.token,
    body: {
      request_id: 'myworks-http-buyer-pw-00001',
      current_password: 'TemporaryPass-12',
      next_password: 'BuyerPassphrase-12'
    }
  });
  const session = await call(env, '/api/app/session', {token: buyerLogin.payload.token});
  return {token: buyerLogin.payload.token, subject: session.payload.account_subject};
}

test('authenticated MyWorks member routes own profile identity and expose only verified published browse data', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);

  assert.equal((await call(env, '/api/app/myworks/profile')).response.status, 401);
  assert.equal((await call(env, '/api/app/myworks/churches')).response.status, 401);
  const rejectedBearer = await call(env, '/api/app/myworks/profile', {
    token: 'release-probe.invalid'
  });
  assert.equal(rejectedBearer.response.status, 401);
  assert.equal(rejectedBearer.payload.error, 'Authentication rejected');
  assert.equal(rejectedBearer.payload.details?.code, 'AUTHENTICATION_REJECTED');

  const injected = await call(env, '/api/app/myworks/profile', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-http-profile-bad-001',
      display_name: 'Pat',
      account_subject: 'attacker-selected-subject-0001'
    }
  });
  assert.equal(injected.response.status, 400);

  const created = await call(env, '/api/app/myworks/profile', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'myworks-http-profile-create-1', display_name: 'Pat'}
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.account_subject, buyer.subject);
  assert.equal(created.payload.privacy_level, 'PRIVATE');
  assert.equal(created.payload.storefront_inferred, false);

  const cookieWithoutOrigin = await call(env, '/api/app/myworks/profile', {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {request_id: 'myworks-http-profile-create-2', display_name: 'Pat'}
  });
  assert.equal(cookieWithoutOrigin.response.status, 403);

  const me = await call(env, '/api/app/myworks/profile', {token: buyer.token});
  assert.equal(me.response.status, 200);
  assert.equal(me.payload.profile_id, created.payload.profile_id);
  const detail = await call(
    env,
    `/api/app/myworks/profile/detail?profile_id=${encodeURIComponent(created.payload.profile_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.account_subject, buyer.subject);
  assert.equal((await call(
    env,
    '/api/app/myworks/profile/detail?profile_id=myworks-prof-not-owned-0001',
    {token: buyer.token}
  )).response.status, 404);

  const seedOwner = {subject: 'myworks-seed-owner-0001', ownerSubject: 'myworks-seed-owner-0001'};
  await createMyWorksParticipatingChurch(env.DB, {
    requestId: 'myworks-http-church-hidden-01',
    publicSlug: 'st-hidden',
    displayName: 'St Hidden',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'UNVERIFIED',
    sourceLabel: 'Test source',
    sourceAsOf: 1_700_000_000
  }, seedOwner);
  const church = await createMyWorksParticipatingChurch(env.DB, {
    requestId: 'myworks-http-church-public-01',
    publicSlug: 'st-joseph',
    displayName: 'St Joseph',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Test source',
    sourceAsOf: 1_700_000_000
  }, seedOwner);

  const churches = await call(
    env,
    '/api/app/myworks/churches?city=Albany&region=NY&country=US',
    {token: buyer.token}
  );
  assert.equal(churches.response.status, 200);
  assert.deepEqual(churches.payload.items.map((item) => item.church_id), [church.church_id]);
  const churchDetail = await call(env, '/api/app/myworks/church?slug=st-joseph', {token: buyer.token});
  assert.equal(churchDetail.response.status, 200);
  assert.equal(churchDetail.payload.directory_status, 'DIRECTORY_VERIFIED');

  const opportunity = await createMyWorksMercyOpportunity(env.DB, {
    requestId: 'myworks-http-opportunity-create-1',
    publicSlug: 'feed-the-hungry',
    title: 'Feed the hungry',
    workCategory: 'CORPORAL',
    summary: 'Prepare meals with parish partners.',
    capacity: 12
  }, seedOwner);
  await publishMyWorksOpportunityPublic(env.DB, {
    requestId: 'myworks-http-opportunity-publish-1',
    opportunityId: opportunity.opportunity_id
  }, seedOwner);

  const opportunities = await call(
    env,
    '/api/app/myworks/opportunities?work_category=CORPORAL&limit=5',
    {token: buyer.token}
  );
  assert.equal(opportunities.response.status, 200);
  assert.deepEqual(opportunities.payload.items.map((item) => item.opportunity_id), [opportunity.opportunity_id]);
  assert.equal(opportunities.payload.volunteer_subjects_exposed, false);
  assert.equal(opportunities.payload.accommodation_notes_exposed, false);
  const opportunityById = await call(
    env,
    `/api/app/myworks/opportunity?opportunity_id=${encodeURIComponent(opportunity.opportunity_id)}`,
    {token: buyer.token}
  );
  assert.equal(opportunityById.response.status, 200);
  assert.equal(opportunityById.payload.public_slug, 'feed-the-hungry');
  const opportunityBySlug = await call(
    env,
    '/api/app/myworks/opportunity?public_slug=feed-the-hungry',
    {token: buyer.token}
  );
  assert.equal(opportunityBySlug.response.status, 200);
  assert.equal(opportunityBySlug.payload.opportunity_id, opportunity.opportunity_id);

  assert.equal((await call(
    env,
    '/api/app/myworks/churches?subject=forged-subject-0001',
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(
    env,
    '/api/app/myworks/opportunity?opportunity_id=one&public_slug=two',
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(
    env,
    '/api/app/myworks/opportunities?limit=5&limit=6',
    {token: buyer.token}
  )).response.status, 404);

  const profileCommandCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM myworks_profile_commands WHERE request_id=? AND action='CREATE'`
  ).bind(requestId).first()).total);
  for (const [requestId, extra] of [
    ['myworks-profile-hebrew-0001', {storefront: 'HEBREW_JEWISH'}],
    ['myworks-profile-yiddish-001', {storefront_key: 'ייִדיש'}],
    ['myworks-profile-photo-00001', {photo: 'portrait'}]
  ]) {
    const refused = await call(env, '/api/app/myworks/profile', {
      method: 'POST',
      token: buyer.token,
      body: {request_id: requestId, display_name: 'Pat', ...extra}
    });
    assert.equal(refused.response.status, 400, requestId);
    assert.equal(await profileCommandCount(requestId), 0, requestId);
  }
  const renamed = await call(env, '/api/app/myworks/profile', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'myworks-http-profile-create-1', display_name: 'Patricia'}
  });
  assert.equal(renamed.response.status, 409);
  const second = await call(env, '/api/app/myworks/profile', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'myworks-http-profile-create-3', display_name: 'Pat'}
  });
  assert.equal(second.response.status, 409);
  assert.equal(await profileCommandCount('myworks-http-profile-create-1'), 1);
  assert.equal(await profileCommandCount('myworks-http-profile-create-2'), 0);
  assert.equal(await profileCommandCount('myworks-http-profile-create-3'), 0);
  assert.equal(await profileCommandCount('myworks-http-profile-bad-001'), 0);
  assert.equal((await call(env, '/api/app/myworks/profile/command?request_id=myworks-http-profile-create-1', {
    token: buyer.token
  })).response.status, 403);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'myworks-profile-owner-read1',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/myworks/profile/command?request_id=myworks-http-church-public-01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/profile/command?request_id=myworks-http-profile-create-1&foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/profile?request_id=myworks-http-profile-create-1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/profile/command?request_id=myworks-http-profile-create-1&photo=1', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/profile/command?request_id=myworks-http-profile-create-1&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const command = await call(env, '/api/app/myworks/profile/command?request_id=myworks-http-profile-create-1', {
    token: ownerToken
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(command.payload, {
    found: true,
    request_id: 'myworks-http-profile-create-1',
    action: 'CREATE',
    status: 'ACTIVE',
    privacy_level: 'PRIVATE',
    preferred_language: 'en',
    faith_scope: 'CATHOLIC',
    storefront_inferred: false,
    live_email_sent: false,
    payment_executed: false,
    catalog_published: false,
    mark_paid: false,
    emergency_dispatch: false,
    faith_inferred: false,
    photo_attached: false,
    identity_verified: false
  });
  const commandText = JSON.stringify(command.payload);
  assert.equal(commandText.includes(created.payload.profile_id), false);
  assert.equal(commandText.includes(buyer.subject), false);
  assert.equal(commandText.includes('Pat'), false);
  assert.equal(commandText.includes('content_hash'), false);
  assert.equal(commandText.includes('HEBREW_JEWISH'), false);
});

test('authenticated MyWorks assistance requests remain member-owned and human-routed through cancellation', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);

  assert.equal((await call(env, '/api/app/myworks/requests')).response.status, 401);

  const identityInjection = await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-request-inject-01',
      category: 'PRIEST_ASSISTANCE',
      summary: 'A pastoral assistance request',
      for_self: true,
      requester_subject: 'another-member-subject-0001'
    }
  });
  assert.equal(identityInjection.response.status, 400);

  const authorityInjection = await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-request-inject-02',
      category: 'PRIEST_ASSISTANCE',
      summary: 'A pastoral assistance request',
      for_self: true,
      dispatch: true,
      routing: 'AUTOMATIC',
      ai_eligibility: true,
      clergy_subject: 'claimed-clergy-0001'
    }
  });
  assert.equal(authorityInjection.response.status, 400);

  const created = await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-request-create-01',
      category: 'URGENT_DISPATCH',
      summary: 'Need urgent pastoral visit guidance',
      for_self: true
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.requester_subject, buyer.subject);
  assert.equal(created.payload.status, 'SUBMITTED');
  assert.equal(created.payload.urgency, 'URGENT');
  assert.equal(created.payload.emergency_guidance_shown, true);
  assert.match(created.payload.emergency_guidance, /911/);
  assert.equal(created.payload.immediate_availability_promised, false);
  assert.equal(created.payload.dispatch, false);
  assert.equal(created.payload.routing, 'HUMAN');

  const listed = await call(env, '/api/app/myworks/requests', {token: buyer.token});
  assert.equal(listed.response.status, 200);
  assert.deepEqual(listed.payload.items.map((item) => item.request_id), [created.payload.request_id]);
  assert.equal(listed.payload.dispatch, false);
  assert.equal(listed.payload.routing, 'HUMAN');
  assert.equal(listed.payload.items[0].dispatch, false);

  const detail = await call(
    env,
    `/api/app/myworks/request?request_id=${encodeURIComponent(created.payload.request_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.requester_subject, buyer.subject);
  assert.equal(detail.payload.routing, 'HUMAN');

  const otherSubject = 'myworks-other-requester-0001';
  const other = await createMyWorksPastoralRequest(env.DB, {
    requestId: 'myworks-other-request-create-01',
    category: 'NONEMERGENCY_APPOINTMENT',
    summary: 'Another member request',
    forSelf: true
  }, {subject: otherSubject});
  assert.equal((await call(
    env,
    `/api/app/myworks/request?request_id=${encodeURIComponent(other.request_id)}`,
    {token: buyer.token}
  )).response.status, 404);

  const foreignCancel = await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-foreign-cancel-01',
      assistance_request_id: other.request_id
    }
  });
  assert.equal(foreignCancel.response.status, 404);

  const forgedHeaderList = await call(env, '/api/app/myworks/requests', {
    token: buyer.token,
    headers: {
      'X-Nyahsark-App-Subject': otherSubject,
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    }
  });
  assert.deepEqual(forgedHeaderList.payload.items.map((item) => item.request_id), [created.payload.request_id]);

  const cookieCancelWithoutOrigin = await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-cancel-cookie-01',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(cookieCancelWithoutOrigin.response.status, 403);

  const cancelInjection = await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-cancel-inject-01',
      assistance_request_id: created.payload.request_id,
      subject: otherSubject,
      dispatch: true
    }
  });
  assert.equal(cancelInjection.response.status, 400);

  const cancelled = await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-request-cancel-01',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(cancelled.payload.status, 'CANCELLED');
  assert.equal(cancelled.payload.requester_subject, buyer.subject);
  assert.equal(cancelled.payload.dispatch, false);
  assert.equal(cancelled.payload.routing, 'HUMAN');
  assert.equal(cancelled.payload.immediate_availability_promised, false);
  assert.match(cancelled.payload.emergency_guidance, /911/);

  const replay = await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-request-cancel-01',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  for (const path of [
    `/api/app/myworks/requests?requester_subject=${encodeURIComponent(otherSubject)}`,
    `/api/app/myworks/request?request_id=${encodeURIComponent(created.payload.request_id)}&subject=${encodeURIComponent(otherSubject)}`,
    `/api/app/myworks/request?request_id=${encodeURIComponent(created.payload.request_id)}&request_id=${encodeURIComponent(other.request_id)}`,
    '/api/app/myworks/request?role=OWNER_SUPERADMIN',
    '/api/app/myworks/request?storefront=HEBREW_JEWISH',
    '/api/app/myworks/request/cancel?dispatch=true'
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404);
  }
  assert.equal((await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-request-hebr01',
      category: 'URGENT_DISPATCH',
      summary: 'A pastoral assistance request',
      for_self: true,
      storefront: 'HEBREW_JEWISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-request-yidd01',
      category: 'URGENT_DISPATCH',
      summary: 'A pastoral assistance request',
      for_self: true,
      storefront_key: 'YIDDISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-request-photo1',
      category: 'URGENT_DISPATCH',
      summary: 'A pastoral assistance request',
      for_self: true,
      photo: 'visit.jpg'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-request-create-01',
      category: 'URGENT_DISPATCH',
      summary: 'A different private summary',
      for_self: true
    }
  })).response.status, 409);
  for (const requestId of [
    'myworks-member-request-inject-01',
    'myworks-member-request-inject-02',
    'myworks-member-request-hebr01',
    'myworks-member-request-yidd01',
    'myworks-member-request-photo1'
  ]) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM myworks_pastoral_request_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM myworks_pastoral_request_commands
     WHERE request_id=? AND action='CREATE'`
  ).bind('myworks-member-request-create-01').first()).n, 1);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'myworks-request-owner-login',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/myworks/requests/command', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-request-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/requests?request_id=myworks-member-request-create-01', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-cancel-01', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01&faith_inferred=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01&emergency_dispatch=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01&photo=1', {token: ownerToken})).response.status, 400);
  const readRequest = await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01', {token: ownerToken});
  assert.equal(readRequest.response.status, 200);
  assert.equal(readRequest.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(readRequest.payload.found, true);
  assert.equal(readRequest.payload.action, 'CREATE');
  assert.equal(readRequest.payload.category, 'URGENT_DISPATCH');
  assert.equal(readRequest.payload.status, 'SUBMITTED');
  assert.equal(readRequest.payload.urgency, 'URGENT');
  assert.equal(readRequest.payload.for_self, true);
  assert.equal(readRequest.payload.faith_scope, 'CATHOLIC');
  assert.equal(readRequest.payload.emergency_guidance_shown, true);
  assert.equal(readRequest.payload.immediate_availability_promised, false);
  assert.equal(readRequest.payload.dispatch, false);
  assert.equal(readRequest.payload.routing, 'HUMAN');
  assert.equal(readRequest.payload.emergency_dispatch, false);
  assert.equal(readRequest.payload.payment_executed, false);
  assert.equal(readRequest.payload.mark_paid, false);
  const readText = JSON.stringify(readRequest.payload);
  assert.equal(readText.includes('Need urgent pastoral visit guidance'), false);
  assert.equal(readText.includes('911'), false);
  assert.equal(readText.includes(buyer.subject), false);
  assert.equal(readText.includes(created.payload.request_id), false);
  assert.equal(readText.includes('summary'), false);
  assert.equal(readText.includes('content_hash'), false);
  assert.equal(readText.includes('HEBREW_JEWISH'), false);
  const live = await call(
    env,
    `/api/app/myworks/request?request_id=${encodeURIComponent(created.payload.request_id)}`,
    {token: buyer.token}
  );
  assert.equal(live.response.status, 200);
  assert.equal(live.payload.status, 'CANCELLED');
  const second = await call(env, '/api/app/myworks/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-request-create-02',
      category: 'PRIEST_ASSISTANCE',
      summary: 'A second private request',
      for_self: true
    }
  });
  assert.equal(second.response.status, 201);
  assert.equal((await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-request-cancel-01',
      assistance_request_id: second.payload.request_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-cancel-hebr01',
      assistance_request_id: created.payload.request_id,
      storefront: 'HEBREW_JEWISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-cancel-yidd01',
      assistance_request_id: created.payload.request_id,
      storefront_key: 'YIDDISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/request/cancel', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-member-cancel-photo1',
      assistance_request_id: created.payload.request_id,
      photo: 'visit.jpg'
    }
  })).response.status, 400);
  for (const requestId of ['myworks-member-cancel-hebr01', 'myworks-member-cancel-yidd01', 'myworks-member-cancel-photo1']) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM myworks_pastoral_request_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM myworks_pastoral_request_commands
     WHERE request_id=? AND action='CANCEL'`
  ).bind('myworks-member-request-cancel-01').first()).n, 1);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-create-01', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/request/cancel?request_id=myworks-member-request-cancel-01', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01&faith_inferred=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01&emergency_dispatch=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01&photo=1', {token: ownerToken})).response.status, 400);
  const readCancel = await call(env, '/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01', {token: ownerToken});
  assert.equal(readCancel.response.status, 200);
  assert.equal(readCancel.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(readCancel.payload.action, 'CANCEL');
  assert.equal(readCancel.payload.status, 'CANCELLED');
  assert.equal(readCancel.payload.category, 'URGENT_DISPATCH');
  assert.equal(readCancel.payload.urgency, 'URGENT');
  assert.equal(readCancel.payload.dispatch, false);
  assert.equal(readCancel.payload.routing, 'HUMAN');
  assert.equal(readCancel.payload.emergency_dispatch, false);
  assert.equal(readCancel.payload.mark_paid, false);
  const cancelText = JSON.stringify(readCancel.payload);
  assert.equal(cancelText.includes('Need urgent pastoral visit guidance'), false);
  assert.equal(cancelText.includes('911'), false);
  assert.equal(cancelText.includes(buyer.subject), false);
  assert.equal(cancelText.includes(created.payload.request_id), false);
  assert.equal(cancelText.includes('summary'), false);
  assert.equal(cancelText.includes('HEBREW_JEWISH'), false);
  const createStill = await call(env, '/api/app/myworks/requests/command?request_id=myworks-member-request-create-01', {token: ownerToken});
  assert.equal(createStill.payload.status, 'SUBMITTED');
  const secondLive = await call(
    env,
    `/api/app/myworks/request?request_id=${encodeURIComponent(second.payload.request_id)}`,
    {token: buyer.token}
  );
  assert.equal(secondLive.payload.status, 'SUBMITTED');
});

test('authenticated MyWorks prayer intentions remain private, principal-owned, and undispatched', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);

  assert.equal((await call(env, '/api/app/myworks/intentions')).response.status, 401);

  const identityInjection = await call(env, '/api/app/myworks/intentions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-intention-inject-01',
      intention_text: 'Please pray for a private family need.',
      owner_subject: 'another-member-subject-0001'
    }
  });
  assert.equal(identityInjection.response.status, 400);

  const authorityInjection = await call(env, '/api/app/myworks/intentions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-intention-inject-02',
      intention_text: 'Please publish and dispatch this request.',
      privacy_scope: 'PARISH_MODERATED',
      dispatch: true,
      ai_processing: true,
      clergy_subject: 'claimed-clergy-subject-0001'
    }
  });
  assert.equal(authorityInjection.response.status, 400);

  const created = await call(env, '/api/app/myworks/intentions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-intention-create-01',
      intention_text: 'Please pray for a private family need.'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.owner_subject, buyer.subject);
  assert.equal(created.payload.privacy_scope, 'PRIVATE');
  assert.equal(created.payload.moderation_state, 'PRIVATE_ONLY');
  assert.equal(created.payload.consent_recorded, true);
  assert.equal(created.payload.dispatch, false);
  assert.equal(created.payload.published, false);
  assert.equal(created.payload.shared, false);
  assert.equal(created.payload.moderation_requested, false);
  assert.equal(created.payload.ai_processing, false);
  assert.equal(created.payload.clergy_review_requested, false);
  assert.equal('content_hash' in created.payload, false);

  const cookieWithoutOrigin = await call(env, '/api/app/myworks/intentions', {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-intention-cookie-01',
      intention_text: 'This cookie write must retain browser origin checks.'
    }
  });
  assert.equal(cookieWithoutOrigin.response.status, 403);

  const replay = await call(env, '/api/app/myworks/intentions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-intention-create-01',
      intention_text: 'Please pray for a private family need.'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  const listed = await call(env, '/api/app/myworks/intentions', {token: buyer.token});
  assert.equal(listed.response.status, 200);
  assert.deepEqual(listed.payload.items.map((item) => item.intention_id), [created.payload.intention_id]);
  assert.equal(listed.payload.privacy_scope, 'PRIVATE');
  assert.equal(listed.payload.dispatch, false);
  assert.equal(listed.payload.items[0].published, false);

  const detail = await call(
    env,
    `/api/app/myworks/intention?intention_id=${encodeURIComponent(created.payload.intention_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.owner_subject, buyer.subject);
  assert.equal(detail.payload.privacy_scope, 'PRIVATE');

  const otherSubject = 'myworks-other-intention-owner-0001';
  const other = await createMyWorksPrayerIntention(env.DB, {
    requestId: 'myworks-other-intention-create-01',
    ownerSubject: otherSubject,
    intentionText: 'Another member private intention.',
    privacyScope: 'PRIVATE',
    consentRecorded: true
  }, {subject: otherSubject, ownerSubject: otherSubject});
  assert.equal((await call(
    env,
    `/api/app/myworks/intention?intention_id=${encodeURIComponent(other.intention_id)}`,
    {token: buyer.token}
  )).response.status, 404);

  const moderated = await createMyWorksPrayerIntention(env.DB, {
    requestId: 'myworks-moderated-intention-create-01',
    ownerSubject: buyer.subject,
    intentionText: 'An existing moderation request must not enter the private member projection.',
    privacyScope: 'PARISH_MODERATED',
    consentRecorded: true
  }, {subject: buyer.subject, ownerSubject: buyer.subject});
  const privateOnly = await call(env, '/api/app/myworks/intentions', {token: buyer.token});
  assert.deepEqual(privateOnly.payload.items.map((item) => item.intention_id), [created.payload.intention_id]);
  assert.equal((await call(
    env,
    `/api/app/myworks/intention?intention_id=${encodeURIComponent(moderated.intention_id)}`,
    {token: buyer.token}
  )).response.status, 404);

  const forgedHeaders = await call(env, '/api/app/myworks/intentions', {
    token: buyer.token,
    headers: {
      'X-Nyahsark-App-Subject': otherSubject,
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    }
  });
  assert.deepEqual(forgedHeaders.payload.items.map((item) => item.intention_id), [created.payload.intention_id]);

  for (const path of [
    '/api/app/myworks/intentions?owner_subject=myworks-other-intention-owner-0001',
    '/api/app/myworks/intentions?privacy_scope=PARISH_MODERATED',
    '/api/app/myworks/intention',
    '/api/app/myworks/intention?intention_id=short',
    `/api/app/myworks/intention?intention_id=${encodeURIComponent(created.payload.intention_id)}&subject=other`,
    `/api/app/myworks/intention?intention_id=${encodeURIComponent(created.payload.intention_id)}&intention_id=${encodeURIComponent(other.intention_id)}`,
    '/api/app/myworks/intention?role=OWNER_SUPERADMIN'
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404, path);
  }

  const intentionCommandCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM myworks_prayer_intention_commands WHERE request_id=? AND action='CREATE'`
  ).bind(requestId).first()).total);
  for (const [requestId, extra] of [
    ['myworks-intention-hebrew-0001', {storefront: 'HEBREW_JEWISH'}],
    ['myworks-intention-yiddish-001', {storefront_key: 'ייִדיש'}],
    ['myworks-intention-photo-00001', {photo: 'portrait'}]
  ]) {
    const refused = await call(env, '/api/app/myworks/intentions', {
      method: 'POST',
      token: buyer.token,
      origin: false,
      body: {request_id: requestId, intention_text: 'Please pray for a private family need.', ...extra}
    });
    assert.equal(refused.response.status, 400, requestId);
    assert.equal(await intentionCommandCount(requestId), 0, requestId);
  }
  const reworded = await call(env, '/api/app/myworks/intentions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-member-intention-create-01',
      intention_text: 'Please pray for a different private need.'
    }
  });
  assert.equal(reworded.response.status, 409);
  assert.equal(await intentionCommandCount('myworks-member-intention-create-01'), 1);
  assert.equal(await intentionCommandCount('myworks-member-intention-inject-01'), 0);
  assert.equal(await intentionCommandCount('myworks-member-intention-cookie-01'), 0);
  assert.equal((await call(env, '/api/app/myworks/intentions/command?request_id=myworks-member-intention-create-01', {
    token: buyer.token
  })).response.status, 403);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'myworks-intention-owner-read1',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/myworks/intentions/command?request_id=myworks-moderated-intention-create-01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/intentions/command?request_id=myworks-member-intention-create-01&foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/intentions?request_id=myworks-member-intention-create-01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/intentions/command?request_id=myworks-member-intention-create-01&photo=1', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/intentions/command?request_id=myworks-member-intention-create-01&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const command = await call(env, '/api/app/myworks/intentions/command?request_id=myworks-member-intention-create-01', {
    token: ownerToken
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(command.payload, {
    found: true,
    request_id: 'myworks-member-intention-create-01',
    action: 'CREATE',
    privacy_scope: 'PRIVATE',
    moderation_state: 'PRIVATE_ONLY',
    consent_recorded: true,
    faith_scope: 'CATHOLIC',
    dispatch: false,
    published: false,
    shared: false,
    live_email_sent: false,
    payment_executed: false,
    catalog_published: false,
    mark_paid: false,
    emergency_dispatch: false,
    faith_inferred: false,
    photo_attached: false,
    identity_verified: false
  });
  const commandText = JSON.stringify(command.payload);
  assert.equal(commandText.includes(created.payload.intention_id), false);
  assert.equal(commandText.includes(buyer.subject), false);
  assert.equal(commandText.includes('Please pray for a private family need.'), false);
  assert.equal(commandText.includes('content_hash'), false);
  assert.equal(commandText.includes('HEBREW_JEWISH'), false);
});

test('authenticated MyWorks volunteer interests are principal-owned, safely projected, replayable, and terminally cancellable', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);
  const seedOwner = {
    subject: 'myworks-volunteer-seed-owner-0001',
    ownerSubject: 'myworks-volunteer-seed-owner-0001'
  };
  const opportunity = await createMyWorksMercyOpportunity(env.DB, {
    requestId: 'myworks-volunteer-http-opportunity-01',
    publicSlug: 'visit-the-homebound',
    title: 'Visit the homebound',
    workCategory: 'CORPORAL',
    summary: 'Express interest for human review by the parish team.',
    capacity: 3
  }, seedOwner);
  await publishMyWorksOpportunityPublic(env.DB, {
    requestId: 'myworks-volunteer-http-publish-0001',
    opportunityId: opportunity.opportunity_id
  }, seedOwner);

  assert.equal((await call(env, '/api/app/myworks/volunteer-signups')).response.status, 401);
  const injected = await call(env, '/api/app/myworks/volunteer-signups', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-volunteer-injected-0001',
      opportunity_id: opportunity.opportunity_id,
      volunteer_subject: 'another-member-subject-0001',
      accommodation_note: 'private data',
      eligibility: 'ELIGIBLE',
      assignment: true,
      payment_intent_id: 'payment-0001'
    }
  });
  assert.equal(injected.response.status, 400);

  const cookieWithoutOrigin = await call(env, '/api/app/myworks/volunteer-signups', {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-volunteer-cookie-0001',
      opportunity_id: opportunity.opportunity_id
    }
  });
  assert.equal(cookieWithoutOrigin.response.status, 403);

  const body = {
    request_id: 'myworks-volunteer-create-0001',
    opportunity_id: opportunity.opportunity_id
  };
  const created = await call(env, '/api/app/myworks/volunteer-signups', {
    method: 'POST', token: buyer.token, origin: false, body
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.status, 'REQUESTED');
  assert.equal(created.payload.self, true);
  assert.equal(created.payload.privacy_visibility, 'PRIVATE');
  assert.equal(created.payload.interest_only, true);
  assert.equal(created.payload.human_review_required, true);
  assert.equal(created.payload.dispatch, false);
  assert.equal(created.payload.automatic_assignment, false);
  assert.equal(created.payload.eligibility_decision_exposed, false);
  assert.equal(created.payload.external_contact_sent, false);
  assert.equal(created.payload.notification_sent, false);
  assert.equal(created.payload.live_payment_executed, false);
  for (const forbidden of [
    'volunteer_subject',
    'accommodation_note',
    'content_hash',
    'reviewer_subject',
    'review_note',
    'eligibility',
    'assignment',
    'contact',
    'payment_intent_id'
  ]) assert.equal(forbidden in created.payload, false, forbidden);

  const replay = await call(env, '/api/app/myworks/volunteer-signups', {
    method: 'POST', token: buyer.token, origin: false, body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);
  assert.equal(replay.payload.signup_id, created.payload.signup_id);

  const listed = await call(env, '/api/app/myworks/volunteer-signups', {token: buyer.token});
  assert.equal(listed.response.status, 200);
  assert.deepEqual(listed.payload.items.map((item) => item.signup_id), [created.payload.signup_id]);
  assert.equal(listed.payload.privacy_visibility, 'PRIVATE');
  assert.equal(listed.payload.interest_only, true);
  assert.equal(listed.payload.items[0].title, 'Visit the homebound');
  const detail = await call(
    env,
    `/api/app/myworks/volunteer-signup?signup_id=${encodeURIComponent(created.payload.signup_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  const {idempotent: _createdIdempotent, ...createdProjection} = created.payload;
  assert.deepEqual(detail.payload, createdProjection, 'detail remains the same safe projection');

  const otherSubject = 'myworks-other-volunteer-subject-0001';
  const other = await createPrivateMyWorksVolunteerSignup(env.DB, {
    requestId: 'myworks-other-volunteer-create-0001',
    opportunityId: opportunity.opportunity_id
  }, {subject: otherSubject});
  const forgedList = await call(env, '/api/app/myworks/volunteer-signups', {
    token: buyer.token,
    headers: {
      'X-Nyahsark-App-Subject': otherSubject,
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    }
  });
  assert.deepEqual(forgedList.payload.items.map((item) => item.signup_id), [created.payload.signup_id]);
  assert.equal((await call(
    env,
    `/api/app/myworks/volunteer-signup?signup_id=${encodeURIComponent(other.signup_id)}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signup/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'myworks-cross-cancel-0001', signup_id: other.signup_id}
  })).response.status, 404);

  const cancelInjected = await call(env, '/api/app/myworks/volunteer-signup/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-volunteer-cancel-inject-01',
      signup_id: created.payload.signup_id,
      subject: otherSubject,
      reviewer_subject: 'reviewer-0001'
    }
  });
  assert.equal(cancelInjected.response.status, 400);

  const cancelBody = {
    request_id: 'myworks-volunteer-cancel-0001',
    signup_id: created.payload.signup_id
  };
  const cancelled = await call(env, '/api/app/myworks/volunteer-signup/cancel', {
    method: 'POST', token: buyer.token, origin: false, body: cancelBody
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(cancelled.payload.status, 'CANCELLED');
  assert.equal(cancelled.payload.cancelled, true);
  assert.equal(cancelled.payload.idempotent, false);
  const cancelReplay = await call(env, '/api/app/myworks/volunteer-signup/cancel', {
    method: 'POST', token: buyer.token, origin: false, body: cancelBody
  });
  assert.equal(cancelReplay.response.status, 200);
  assert.equal(cancelReplay.payload.idempotent, true);
  assert.equal(cancelReplay.payload.status, 'CANCELLED');
  const alreadyCancelled = await call(env, '/api/app/myworks/volunteer-signup/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'myworks-volunteer-cancel-0002',
      signup_id: created.payload.signup_id
    }
  });
  assert.equal(alreadyCancelled.response.status, 409);

  for (const path of [
    '/api/app/myworks/volunteer-signups?subject=another-member-subject-0001',
    '/api/app/myworks/volunteer-signup',
    '/api/app/myworks/volunteer-signup?signup_id=short',
    `/api/app/myworks/volunteer-signup?signup_id=${encodeURIComponent(created.payload.signup_id)}&subject=${encodeURIComponent(otherSubject)}`,
    `/api/app/myworks/volunteer-signup?signup_id=${encodeURIComponent(created.payload.signup_id)}&signup_id=${encodeURIComponent(other.signup_id)}`,
    '/api/app/myworks/volunteer-signup/cancel?role=OWNER_SUPERADMIN'
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404, path);
  }

  const signupCommandCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM myworks_mercy_commands WHERE request_id=? AND action='CREATE_SIGNUP'`
  ).bind(requestId).first()).total);
  for (const [requestId, extra] of [
    ['myworks-volunteer-hebrew-0001', {storefront: 'HEBREW_JEWISH'}],
    ['myworks-volunteer-yiddish-0001', {storefront_key: 'ייִדיש'}],
    ['myworks-volunteer-photo-00001', {photo: 'portrait'}]
  ]) {
    const refused = await call(env, '/api/app/myworks/volunteer-signups', {
      method: 'POST',
      token: buyer.token,
      body: {request_id: requestId, opportunity_id: opportunity.opportunity_id, ...extra}
    });
    assert.equal(refused.response.status, 400, requestId);
    assert.equal(await signupCommandCount(requestId), 0, requestId);
  }
  const conflict = await call(env, '/api/app/myworks/volunteer-signups', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'myworks-volunteer-create-0001',
      opportunity_id: 'myworks-other-opportunity-0001'
    }
  });
  assert.equal(conflict.response.status, 409);
  assert.equal(await signupCommandCount('myworks-volunteer-create-0001'), 1);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001', {
    token: buyer.token
  })).response.status, 403);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'myworks-volunteer-owner-read-1',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-cancel-0001', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001&foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signups?request_id=myworks-volunteer-create-0001', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001&photo=1', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const command = await call(env, '/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001', {
    token: ownerToken
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(command.payload, {
    found: true,
    request_id: 'myworks-volunteer-create-0001',
    action: 'CREATE_SIGNUP',
    status: 'REQUESTED',
    faith_scope: 'CATHOLIC',
    accommodation_recorded: false,
    live_email_sent: false,
    payment_executed: false,
    catalog_published: false,
    mark_paid: false,
    emergency_dispatch: false,
    faith_inferred: false,
    photo_attached: false,
    identity_verified: false,
    assignment_made: false
  });
  const commandText = JSON.stringify(command.payload);
  assert.equal(commandText.includes(created.payload.signup_id), false);
  assert.equal(commandText.includes(opportunity.opportunity_id), false);
  assert.equal(commandText.includes(buyer.subject), false);
  assert.equal(commandText.includes('Visit the homebound'), false);
  assert.equal(commandText.includes('content_hash'), false);
  assert.equal(commandText.includes('HEBREW_JEWISH'), false);
  const stillCancelled = await call(env, `/api/app/myworks/volunteer-signup?signup_id=${encodeURIComponent(created.payload.signup_id)}`, {
    token: buyer.token
  });
  assert.equal(stillCancelled.payload.status, 'CANCELLED');

  const withdrawalCommandCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM myworks_volunteer_review_commands
     WHERE request_id=? AND action='WITHDRAW_INTEREST' AND result_json<>'{}'`
  ).bind(requestId).first()).total);
  for (const [requestId, extra] of [
    ['myworks-volunteer-cancel-hebrew1', {storefront: 'HEBREW_JEWISH'}],
    ['myworks-volunteer-cancel-yiddish1', {storefront_key: 'ייִדיש'}],
    ['myworks-volunteer-cancel-photo01', {photo: 'portrait'}]
  ]) {
    const refused = await call(env, '/api/app/myworks/volunteer-signup/cancel', {
      method: 'POST',
      token: buyer.token,
      body: {request_id: requestId, signup_id: created.payload.signup_id, ...extra}
    });
    assert.equal(refused.response.status, 400, requestId);
    assert.equal(await withdrawalCommandCount(requestId), 0, requestId);
  }
  assert.equal(await withdrawalCommandCount('myworks-volunteer-cancel-0001'), 1);
  assert.equal(await withdrawalCommandCount('myworks-volunteer-cancel-0002'), 0);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-cancel-0001', {
    token: buyer.token
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-create-0001', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-cancel-0001&foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signup/cancel?request_id=myworks-volunteer-cancel-0001', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-cancel-0001&photo=1', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-cancel-0001&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const withdrawal = await call(env, '/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-cancel-0001', {
    token: ownerToken
  });
  assert.equal(withdrawal.response.status, 200);
  assert.equal(withdrawal.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(withdrawal.payload, {
    found: true,
    request_id: 'myworks-volunteer-cancel-0001',
    action: 'WITHDRAW_INTEREST',
    decision: 'WITHDRAWN',
    signup_status: 'CANCELLED',
    future_interest_cancelled: true,
    live_email_sent: false,
    payment_executed: false,
    catalog_published: false,
    mark_paid: false,
    emergency_dispatch: false,
    faith_inferred: false,
    photo_attached: false,
    identity_verified: false,
    assignment_made: false
  });
  const withdrawalText = JSON.stringify(withdrawal.payload);
  assert.equal(withdrawalText.includes(created.payload.signup_id), false);
  assert.equal(withdrawalText.includes(opportunity.opportunity_id), false);
  assert.equal(withdrawalText.includes(buyer.subject), false);
  assert.equal(withdrawalText.includes('Visit the homebound'), false);
  assert.equal(withdrawalText.includes('content_hash'), false);
  assert.equal(withdrawalText.includes('HEBREW_JEWISH'), false);
  const signupStillRequested = await call(env, '/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001', {
    token: ownerToken
  });
  assert.equal(signupStillRequested.payload.status, 'REQUESTED');
  assert.equal(signupStillRequested.payload.action, 'CREATE_SIGNUP');
});

test('authenticated Parish Assistance requests stay private, principal-owned, and human-routed through cancellation', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);
  const seedOwner = {
    subject: 'parish-member-seed-owner-0001',
    ownerSubject: 'parish-member-seed-owner-0001'
  };
  const category = await createParishServiceCategory(env.DB, {
    requestId: 'parish-member-category-create-01',
    publicCode: 'homebound-visit',
    displayName: 'Homebound visit',
    sortOrder: 1
  }, seedOwner);

  assert.equal((await call(env, '/api/app/parish-assistance/categories')).response.status, 401);
  assert.equal((await call(env, '/api/app/parish-assistance/requests')).response.status, 401);

  const identityInjection = await call(env, '/api/app/parish-assistance/requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-member-inject-command-01',
      category_id: category.category_id,
      summary: 'Please ask a parish responder to contact me.',
      for_self: true,
      requester_subject: 'another-member-subject-0001'
    }
  });
  assert.equal(identityInjection.response.status, 400);

  const authorityInjection = await call(env, '/api/app/parish-assistance/requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-member-inject-command-02',
      category_id: category.category_id,
      summary: 'Please dispatch someone immediately.',
      for_self: true,
      dispatch: true,
      routing: 'AUTOMATIC',
      ai_eligibility: true,
      clergy_subject: 'claimed-clergy-subject-0001'
    }
  });
  assert.equal(authorityInjection.response.status, 400);

  const created = await call(env, '/api/app/parish-assistance/requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-member-create-command-001',
      category_id: category.category_id,
      summary: 'Please ask a parish responder to contact me.',
      for_self: true
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.requester_subject, buyer.subject);
  assert.equal(created.payload.status, 'SUBMITTED');
  assert.equal(created.payload.privacy_level, 'PRIVATE');
  assert.equal(created.payload.dispatch, false);
  assert.equal(created.payload.routing, 'HUMAN');
  assert.equal(created.payload.automatic_assignment, false);
  assert.equal(created.payload.emergency_services_dispatched, false);
  assert.equal(created.payload.immediate_availability_promised, false);

  const cookieWithoutOrigin = await call(env, '/api/app/parish-assistance/requests', {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-member-cookie-command-01',
      category_id: category.category_id,
      summary: 'Cookie write without origin must fail.',
      for_self: true
    }
  });
  assert.equal(cookieWithoutOrigin.response.status, 403);

  const listed = await call(env, '/api/app/parish-assistance/requests', {token: buyer.token});
  assert.equal(listed.response.status, 200);
  assert.deepEqual(listed.payload.items.map((item) => item.request_id), [created.payload.request_id]);
  assert.equal(listed.payload.privacy_level, 'PRIVATE');
  assert.equal(listed.payload.dispatch, false);
  assert.equal(listed.payload.items[0].routing, 'HUMAN');

  const detail = await call(
    env,
    `/api/app/parish-assistance/request?request_id=${encodeURIComponent(created.payload.request_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.requester_subject, buyer.subject);
  assert.equal(detail.payload.privacy_level, 'PRIVATE');

  await recordParishRequestStatus(env.DB, {
    requestId: 'parish-member-status-command-01',
    assistanceRequestId: created.payload.request_id,
    toStatus: 'ASSIGNED',
    note: 'A human coordinator accepted the request for review.'
  }, seedOwner);
  const timelinePath = `/api/app/parish-assistance/request/status-events?request_id=${encodeURIComponent(created.payload.request_id)}`;
  assert.equal((await call(env, timelinePath)).response.status, 401);
  const timeline = await call(env, timelinePath, {token: buyer.token});
  assert.equal(timeline.response.status, 200);
  assert.equal(timeline.payload.request_id, created.payload.request_id);
  assert.equal(timeline.payload.current_status, 'ASSIGNED');
  assert.equal(timeline.payload.privacy_level, 'PRIVATE');
  assert.equal(timeline.payload.human_review_only, true);
  assert.equal(timeline.payload.actor_identity_exposed, false);
  assert.equal(timeline.payload.note_exposed, false);
  assert.equal(timeline.payload.dispatch, false);
  assert.equal(timeline.payload.automatic_assignment, false);
  assert.equal(timeline.payload.notification_sent, false);
  assert.equal(timeline.payload.live_email, false);
  assert.equal(timeline.payload.items.length, 1);
  assert.equal(timeline.payload.items[0].to_status, 'ASSIGNED');
  assert.equal('actor_subject' in timeline.payload.items[0], false);
  assert.equal('note' in timeline.payload.items[0], false);

  const other = await createParishAssistanceRequest(env.DB, {
    requestId: 'parish-other-member-command-01',
    categoryId: category.category_id,
    requesterSubject: 'parish-other-member-subject-0001',
    forSelf: true,
    summary: 'Another member request.'
  }, seedOwner);
  assert.equal((await call(
    env,
    `/api/app/parish-assistance/request?request_id=${encodeURIComponent(other.request_id)}`,
    {token: buyer.token}
  )).response.status, 404);
  assert.equal((await call(
    env,
    `/api/app/parish-assistance/request/status-events?request_id=${encodeURIComponent(other.request_id)}`,
    {token: buyer.token}
  )).response.status, 404);

  const forgedHeaders = await call(env, '/api/app/parish-assistance/requests', {
    token: buyer.token,
    headers: {
      'X-Nyahsark-App-Subject': 'parish-other-member-subject-0001',
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    }
  });
  assert.deepEqual(forgedHeaders.payload.items.map((item) => item.request_id), [created.payload.request_id]);

  const cancellationInjection = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-member-cancel-inject-01',
      assistance_request_id: created.payload.request_id,
      subject: 'parish-other-member-subject-0001',
      dispatch: true
    }
  });
  assert.equal(cancellationInjection.response.status, 400);

  const otherCancellation = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-other-cancel-command-01',
      assistance_request_id: other.request_id
    }
  });
  assert.equal(otherCancellation.response.status, 404);

  const cancelled = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-member-cancel-command-01',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(cancelled.payload.status, 'CANCELLED');
  assert.equal(cancelled.payload.requester_subject, buyer.subject);
  assert.equal(cancelled.payload.dispatch, false);
  assert.equal(cancelled.payload.routing, 'HUMAN');

  const replay = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'parish-member-cancel-command-01',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);
  const cancelledDetail = await call(
    env,
    `/api/app/parish-assistance/request?request_id=${encodeURIComponent(created.payload.request_id)}`,
    {token: buyer.token}
  );
  assert.equal(cancelledDetail.payload.status, 'CANCELLED');

  for (const path of [
    '/api/app/parish-assistance/categories?role=OWNER_SUPERADMIN',
    '/api/app/parish-assistance/requests?requester_subject=parish-other-member-subject-0001',
    '/api/app/parish-assistance/request',
    '/api/app/parish-assistance/request?request_id=short',
    `/api/app/parish-assistance/request?request_id=${encodeURIComponent(created.payload.request_id)}&subject=other`,
    `/api/app/parish-assistance/request?request_id=${encodeURIComponent(created.payload.request_id)}&request_id=${encodeURIComponent(other.request_id)}`,
    '/api/app/parish-assistance/request/status-events',
    '/api/app/parish-assistance/request/status-events?request_id=short',
    `/api/app/parish-assistance/request/status-events?request_id=${encodeURIComponent(created.payload.request_id)}&subject=other`,
    `/api/app/parish-assistance/request/status-events?request_id=${encodeURIComponent(created.payload.request_id)}&request_id=${encodeURIComponent(other.request_id)}`,
    '/api/app/parish-assistance/request/cancel?dispatch=true'
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404, path);
  }

  const assistanceCommandCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM parish_assistance_request_commands WHERE request_id=? AND action='CREATE'`
  ).bind(requestId).first()).total);
  for (const [requestId, extra] of [
    ['parish-assist-hebrew-00001', {storefront: 'HEBREW_JEWISH'}],
    ['parish-assist-yiddish-0001', {storefront_key: 'ייִדיש'}],
    ['parish-assist-photo-000001', {photo: 'portrait'}]
  ]) {
    const refused = await call(env, '/api/app/parish-assistance/requests', {
      method: 'POST',
      token: buyer.token,
      body: {
        request_id: requestId,
        category_id: category.category_id,
        summary: 'Please ask a parish responder to contact me.',
        for_self: true,
        ...extra
      }
    });
    assert.equal(refused.response.status, 400, requestId);
    assert.equal(await assistanceCommandCount(requestId), 0, requestId);
  }
  const summaryConflict = await call(env, '/api/app/parish-assistance/requests', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'parish-member-create-command-001',
      category_id: category.category_id,
      summary: 'A different recorded summary.',
      for_self: true
    }
  });
  assert.equal(summaryConflict.response.status, 409);
  assert.equal(await assistanceCommandCount('parish-member-create-command-001'), 1);
  assert.equal(await assistanceCommandCount('parish-member-inject-command-01'), 0);
  assert.equal((await call(env, '/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001', {
    token: buyer.token
  })).response.status, 403);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'parish-assist-owner-read-01',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/parish-assistance/requests/command?request_id=parish-member-cancel-command-01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001&foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/parish-assistance/requests?request_id=parish-member-create-command-001', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001&photo=1', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const command = await call(env, '/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001', {
    token: ownerToken
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(command.payload, {
    found: true,
    request_id: 'parish-member-create-command-001',
    action: 'CREATE',
    status: 'SUBMITTED',
    for_self: true,
    faith_scope: 'CATHOLIC',
    authority_recorded: false,
    live_email_sent: false,
    payment_executed: false,
    catalog_published: false,
    mark_paid: false,
    emergency_dispatch: false,
    faith_inferred: false,
    photo_attached: false,
    identity_verified: false,
    dispatch: false
  });
  const commandText = JSON.stringify(command.payload);
  assert.equal(commandText.includes(created.payload.request_id), false);
  assert.equal(commandText.includes(category.category_id), false);
  assert.equal(commandText.includes(buyer.subject), false);
  assert.equal(commandText.includes('Please ask a parish responder to contact me.'), false);
  assert.equal(commandText.includes('Homebound visit'), false);
  assert.equal(commandText.includes('content_hash'), false);
  assert.equal(commandText.includes('HEBREW_JEWISH'), false);
  assert.equal(cancelledDetail.payload.status, 'CANCELLED');

  const cancelCommandCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM parish_status_commands WHERE request_cmd_id=? AND action='RECORD_STATUS'`
  ).bind(requestId).first()).total);
  for (const [requestId, extra] of [
    ['parish-cancel-hebrew-00001', {storefront: 'HEBREW_JEWISH'}],
    ['parish-cancel-yiddish-0001', {storefront_key: 'ייִדיש'}],
    ['parish-cancel-photo-000001', {photo: 'portrait'}]
  ]) {
    const refused = await call(env, '/api/app/parish-assistance/request/cancel', {
      method: 'POST',
      token: buyer.token,
      body: {request_id: requestId, assistance_request_id: created.payload.request_id, ...extra}
    });
    assert.equal(refused.response.status, 400, requestId);
    assert.equal(await cancelCommandCount(requestId), 0, requestId);
  }
  const laterCancel = await call(env, '/api/app/parish-assistance/request/cancel', {
    method: 'POST',
    token: buyer.token,
    body: {
      request_id: 'parish-member-cancel-command-02',
      assistance_request_id: created.payload.request_id
    }
  });
  assert.equal(laterCancel.response.status, 409);
  assert.equal(await cancelCommandCount('parish-member-cancel-command-01'), 1);
  assert.equal(await cancelCommandCount('parish-member-cancel-command-02'), 0);
  assert.equal((await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-member-cancel-command-01', {
    token: buyer.token
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-member-create-command-001', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-member-status-command-01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-member-cancel-command-01&foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/parish-assistance/request/cancel?request_id=parish-member-cancel-command-01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-member-cancel-command-01&photo=1', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-member-cancel-command-01&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const cancellation = await call(env, '/api/app/parish-assistance/request/cancel/command?request_id=parish-member-cancel-command-01', {
    token: ownerToken
  });
  assert.equal(cancellation.response.status, 200);
  assert.equal(cancellation.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(cancellation.payload, {
    found: true,
    request_id: 'parish-member-cancel-command-01',
    action: 'RECORD_STATUS',
    from_status: 'ASSIGNED',
    to_status: 'CANCELLED',
    faith_scope: 'CATHOLIC',
    live_email_sent: false,
    payment_executed: false,
    catalog_published: false,
    mark_paid: false,
    emergency_dispatch: false,
    faith_inferred: false,
    photo_attached: false,
    identity_verified: false,
    dispatch: false
  });
  const cancellationText = JSON.stringify(cancellation.payload);
  assert.equal(cancellationText.includes(created.payload.request_id), false);
  assert.equal(cancellationText.includes(buyer.subject), false);
  assert.equal(cancellationText.includes('Cancelled by requester'), false);
  assert.equal(cancellationText.includes('Please ask a parish responder to contact me.'), false);
  assert.equal(cancellationText.includes('content_hash'), false);
  assert.equal(cancellationText.includes('HEBREW_JEWISH'), false);
  const createStillSubmitted = await call(env, '/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001', {
    token: ownerToken
  });
  assert.equal(createStillSubmitted.payload.action, 'CREATE');
  assert.equal(createStillSubmitted.payload.status, 'SUBMITTED');
});

test('authenticated Offertory members own the complete private saved and home parish lifecycle', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);

  assert.equal((await call(env, '/api/app/offertory/saved-parishes')).response.status, 401);
  assert.equal((await call(env, '/api/app/offertory/home-parish')).response.status, 401);

  const owner = {
    subject: 'offertory-member-owner-0001',
    ownerSubject: 'offertory-member-owner-0001'
  };
  const parish = await createOffertoryParish(env.DB, {
    requestId: 'offertory-member-parish-create-01',
    publicSlug: 'st-member-parish',
    displayName: 'St Member Parish',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Member route fixture',
    sourceAsOf: 1_700_000_000
  }, owner);

  const injectedSave = await call(env, '/api/app/offertory/saved-parishes', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-save-inject-01',
      parish_id: parish.parish_id,
      account_subject: 'another-member-0001'
    }
  });
  assert.equal(injectedSave.response.status, 400);

  const savedResult = await call(env, '/api/app/offertory/saved-parishes', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-parish-save-0001',
      parish_id: parish.parish_id
    }
  });
  assert.equal(savedResult.response.status, 201);
  assert.equal(savedResult.payload.account_subject, buyer.subject);
  assert.equal(savedResult.payload.saved, true);
  assert.equal(savedResult.payload.grants_staff_access, false);

  const saved = await call(env, '/api/app/offertory/saved-parishes', {token: buyer.token});
  assert.equal(saved.response.status, 200);
  assert.equal(saved.payload.account_subject, buyer.subject);
  assert.equal(saved.payload.faith_scope, 'CATHOLIC');
  assert.equal(saved.payload.grants_staff_access, false);
  assert.deepEqual(saved.payload.items.map((item) => item.parish_id), [parish.parish_id]);
  assert.equal(saved.payload.items[0].is_home, false);

  const detail = await call(
    env,
    `/api/app/offertory/saved-parish?parish_id=${encodeURIComponent(parish.parish_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.parish_id, parish.parish_id);
  assert.equal(detail.payload.faith_scope, 'CATHOLIC');
  assert.equal(detail.payload.grants_staff_access, false);
  assert.equal(detail.payload.canonical_registration, false);

  const injectedPrivacy = await call(env, '/api/app/offertory/home-parish', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-home-inject-01',
      parish_id: parish.parish_id,
      privacy_visibility: 'PUBLIC_ANONYMOUS'
    }
  });
  assert.equal(injectedPrivacy.response.status, 400);

  const setHome = await call(env, '/api/app/offertory/home-parish', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-home-set-00001',
      parish_id: parish.parish_id
    }
  });
  assert.equal(setHome.response.status, 201);
  assert.equal(setHome.payload.account_subject, buyer.subject);
  assert.equal(setHome.payload.privacy_visibility, 'PRIVATE');

  const home = await call(env, '/api/app/offertory/home-parish', {token: buyer.token});
  assert.equal(home.response.status, 200);
  assert.equal(home.payload.account_subject, buyer.subject);
  assert.equal(home.payload.home_parish_id, parish.parish_id);
  assert.equal(home.payload.privacy_visibility, 'PRIVATE');
  assert.equal(home.payload.grants_staff_access, false);

  const cookieRemoveWithoutOrigin = await call(env, '/api/app/offertory/saved-parishes/remove', {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-remove-cookie-1',
      parish_id: parish.parish_id
    }
  });
  assert.equal(cookieRemoveWithoutOrigin.response.status, 403);

  const clearHome = await call(env, '/api/app/offertory/home-parish/clear', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-member-home-clear-001'}
  });
  assert.equal(clearHome.response.status, 201);
  assert.equal(clearHome.payload.account_subject, buyer.subject);
  assert.equal(clearHome.payload.home_parish_id, null);
  assert.equal(clearHome.payload.privacy_visibility, 'PRIVATE');

  const removeSaved = await call(env, '/api/app/offertory/saved-parishes/remove', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-parish-remove-01',
      parish_id: parish.parish_id
    }
  });
  assert.equal(removeSaved.response.status, 201);
  assert.equal(removeSaved.payload.account_subject, buyer.subject);
  assert.equal(removeSaved.payload.saved, false);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes', {
    token: buyer.token
  })).payload.items.length, 0);
  assert.equal((await call(
    env,
    `/api/app/offertory/saved-parish?parish_id=${encodeURIComponent(parish.parish_id)}`,
    {token: buyer.token}
  )).response.status, 404);

  for (const path of [
    '/api/app/offertory/saved-parishes?account_subject=another-member-0001',
    `/api/app/offertory/saved-parish?parish_id=${encodeURIComponent(parish.parish_id)}&subject=another-member-0001`,
    `/api/app/offertory/saved-parish?parish_id=${encodeURIComponent(parish.parish_id)}&parish_id=another-parish-0001`,
    '/api/app/offertory/home-parish?subject=another-member-0001',
    '/api/app/offertory/home-parish?role=OWNER_SUPERADMIN'
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404);
  }
  const otherParish = await createOffertoryParish(env.DB, {
    requestId: 'offertory-member-parish-create-02',
    publicSlug: 'st-member-parish-two',
    displayName: 'St Member Parish Two',
    city: 'Albany',
    region: 'NY',
    countryCode: 'US',
    directoryStatus: 'DIRECTORY_VERIFIED',
    sourceLabel: 'Member route fixture',
    sourceAsOf: 1_700_000_000
  }, owner);
  const replayedSave = await call(env, '/api/app/offertory/saved-parishes', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-parish-save-0001',
      parish_id: parish.parish_id
    }
  });
  assert.equal(replayedSave.response.status, 200);
  assert.equal(replayedSave.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-parish-save-0001',
      parish_id: otherParish.parish_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-save-hebr01',
      parish_id: parish.parish_id,
      storefront: 'HEBREW_JEWISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-save-yidd01',
      parish_id: parish.parish_id,
      storefront_key: 'YIDDISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-save-photo1',
      parish_id: parish.parish_id,
      photo: 'parish.jpg'
    }
  })).response.status, 400);
  for (const requestId of [
    'offertory-member-save-inject-01',
    'offertory-member-save-hebr01',
    'offertory-member-save-yidd01',
    'offertory-member-save-photo1'
  ]) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM offertory_preference_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_preference_commands
     WHERE request_id=? AND action='SAVE_PARISH'`
  ).bind('offertory-member-parish-save-0001').first()).n, 1);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'offertory-save-owner-login',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-save-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes?request_id=offertory-member-parish-save-0001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-home-set-00001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001&faith_inferred=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001&emergency_dispatch=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readSave = await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001', {token: ownerToken});
  assert.equal(readSave.response.status, 200);
  assert.equal(readSave.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(readSave.payload.action, 'SAVE_PARISH');
  assert.equal(readSave.payload.saved, true);
  assert.equal(readSave.payload.is_home, false);
  assert.equal(readSave.payload.grants_staff_access, false);
  assert.equal(readSave.payload.canonical_registration, false);
  assert.equal(readSave.payload.faith_scope, 'CATHOLIC');
  assert.equal(readSave.payload.mark_paid, false);
  const saveText = JSON.stringify(readSave.payload);
  assert.equal(saveText.includes(parish.parish_id), false);
  assert.equal(saveText.includes(buyer.subject), false);
  assert.equal(saveText.includes('St Member Parish'), false);
  assert.equal(saveText.includes('st-member-parish'), false);
  assert.equal(saveText.includes('parish_id'), false);
  assert.equal(saveText.includes('account_subject'), false);
  assert.equal(saveText.includes('HEBREW_JEWISH'), false);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes', {token: buyer.token})).payload.items.length, 0);
  const replayedHome = await call(env, '/api/app/offertory/home-parish', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-home-set-00001',
      parish_id: parish.parish_id
    }
  });
  assert.equal(replayedHome.response.status, 200);
  assert.equal(replayedHome.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/offertory/home-parish', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-home-set-00001',
      parish_id: otherParish.parish_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/offertory/home-parish', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-home-hebr01',
      parish_id: parish.parish_id,
      storefront: 'HEBREW_JEWISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-home-yidd01',
      parish_id: parish.parish_id,
      storefront_key: 'YIDDISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-home-photo1',
      parish_id: parish.parish_id,
      photo: 'parish.jpg'
    }
  })).response.status, 400);
  for (const requestId of [
    'offertory-member-home-inject-01',
    'offertory-member-home-hebr01',
    'offertory-member-home-yidd01',
    'offertory-member-home-photo1'
  ]) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM offertory_preference_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_preference_commands
     WHERE request_id=? AND action='SET_HOME'`
  ).bind('offertory-member-home-set-00001').first()).n, 1);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-parish-save-0001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-clear-001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/home-parish?request_id=offertory-member-home-set-00001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001&faith_inferred=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001&emergency_dispatch=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001&photo=1', {token: ownerToken})).response.status, 400);
  const readHome = await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001', {token: ownerToken});
  assert.equal(readHome.response.status, 200);
  assert.equal(readHome.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(readHome.payload.action, 'SET_HOME');
  assert.equal(readHome.payload.privacy_visibility, 'PRIVATE');
  assert.equal(readHome.payload.grants_staff_access, false);
  assert.equal(readHome.payload.canonical_registration, false);
  assert.equal(readHome.payload.faith_scope, 'CATHOLIC');
  assert.equal(readHome.payload.mark_paid, false);
  const homeText = JSON.stringify(readHome.payload);
  assert.equal(homeText.includes(parish.parish_id), false);
  assert.equal(homeText.includes(buyer.subject), false);
  assert.equal(homeText.includes('St Member Parish'), false);
  assert.equal(homeText.includes('home_parish_id'), false);
  assert.equal(homeText.includes('content_hash'), false);
  assert.equal(homeText.includes('evidence_hash'), false);
  assert.equal(homeText.includes('HEBREW_JEWISH'), false);
  const liveHome = await call(env, '/api/app/offertory/home-parish', {token: buyer.token});
  assert.equal(liveHome.payload.home_parish_id, null);
  const replayedClear = await call(env, '/api/app/offertory/home-parish/clear', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-member-home-clear-001'}
  });
  assert.equal(replayedClear.response.status, 200);
  assert.equal(replayedClear.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-member-clear-hebr01', storefront: 'HEBREW_JEWISH'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-member-clear-yidd01', storefront_key: 'YIDDISH'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-member-clear-photo1', photo: 'parish.jpg'}
  })).response.status, 400);
  for (const requestId of ['offertory-member-clear-hebr01', 'offertory-member-clear-yidd01', 'offertory-member-clear-photo1']) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM offertory_preference_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_preference_commands
     WHERE request_id=? AND action='CLEAR_HOME'`
  ).bind('offertory-member-home-clear-001').first()).n, 1);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-clear-001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-set-00001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-clear-001&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear?request_id=offertory-member-home-clear-001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-clear-001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-clear-001&photo=1', {token: ownerToken})).response.status, 400);
  const readClear = await call(env, '/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-clear-001', {token: ownerToken});
  assert.equal(readClear.response.status, 200);
  assert.equal(readClear.payload.action, 'CLEAR_HOME');
  assert.equal(readClear.payload.privacy_visibility, 'PRIVATE');
  assert.equal(readClear.payload.home_cleared, true);
  assert.equal(readClear.payload.grants_staff_access, false);
  assert.equal(readClear.payload.mark_paid, false);
  const clearText = JSON.stringify(readClear.payload);
  assert.equal(clearText.includes(buyer.subject), false);
  assert.equal(clearText.includes(parish.parish_id), false);
  assert.equal(clearText.includes('content_hash'), false);
  assert.equal(clearText.includes('HEBREW_JEWISH'), false);
  const homeStill = await call(env, '/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001', {token: ownerToken});
  assert.equal(homeStill.payload.action, 'SET_HOME');
  assert.equal(homeStill.payload.privacy_visibility, 'PRIVATE');
  const replayedRemove = await call(env, '/api/app/offertory/saved-parishes/remove', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-parish-remove-01',
      parish_id: parish.parish_id
    }
  });
  assert.equal(replayedRemove.response.status, 200);
  assert.equal(replayedRemove.payload.idempotent, true);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-parish-remove-01',
      parish_id: otherParish.parish_id
    }
  })).response.status, 409);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-remove-hebr01',
      parish_id: parish.parish_id,
      storefront: 'HEBREW_JEWISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-remove-yidd01',
      parish_id: parish.parish_id,
      storefront_key: 'YIDDISH'
    }
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-member-remove-photo1',
      parish_id: parish.parish_id,
      photo: 'parish.jpg'
    }
  })).response.status, 400);
  for (const requestId of [
    'offertory-member-remove-cookie-1',
    'offertory-member-remove-hebr01',
    'offertory-member-remove-yidd01',
    'offertory-member-remove-photo1'
  ]) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM offertory_preference_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_preference_commands
     WHERE request_id=? AND action='REMOVE_PARISH'`
  ).bind('offertory-member-parish-remove-01').first()).n, 1);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-remove-01', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-save-0001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-remove-01&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove?request_id=offertory-member-parish-remove-01', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-remove-01&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-remove-01&photo=1', {token: ownerToken})).response.status, 400);
  const readRemove = await call(env, '/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-remove-01', {token: ownerToken});
  assert.equal(readRemove.response.status, 200);
  assert.equal(readRemove.payload.action, 'REMOVE_PARISH');
  assert.equal(readRemove.payload.saved, false);
  assert.equal(readRemove.payload.cleared_home, false);
  assert.equal(readRemove.payload.grants_staff_access, false);
  assert.equal(readRemove.payload.mark_paid, false);
  const removeText = JSON.stringify(readRemove.payload);
  assert.equal(removeText.includes(parish.parish_id), false);
  assert.equal(removeText.includes(buyer.subject), false);
  assert.equal(removeText.includes('St Member Parish'), false);
  assert.equal(removeText.includes('parish_id'), false);
  assert.equal(removeText.includes('HEBREW_JEWISH'), false);
  const saveStill = await call(env, '/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001', {token: ownerToken});
  assert.equal(saveStill.payload.action, 'SAVE_PARISH');
  assert.equal(saveStill.payload.saved, true);
  assert.equal((await call(env, '/api/app/offertory/saved-parishes', {token: buyer.token})).payload.items.length, 0);
});

test('authenticated Offertory privacy preferences are principal-owned, private, and email-free', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);
  const path = '/api/app/offertory/privacy-preferences';

  assert.equal((await call(env, path)).response.status, 401);
  const empty = await call(env, path, {token: buyer.token});
  assert.equal(empty.response.status, 200);
  assert.equal(empty.payload.exists, false);
  assert.equal(empty.payload.content_version, 0);
  assert.equal(empty.payload.privacy_visibility, 'PRIVATE');
  assert.equal(empty.payload.channel_preference, 'IN_APP');
  assert.equal(empty.payload.directory_display, false);
  assert.equal(empty.payload.marketing_opt_in, false);
  assert.equal(empty.payload.export_consent, false);
  assert.equal(empty.payload.live_email_enabled, false);
  assert.equal(empty.payload.live_email_sent, false);
  assert.equal(empty.payload.email_delivery_enabled, false);
  assert.equal('account_subject' in empty.payload, false);
  assert.equal('content_hash' in empty.payload, false);

  const injected = await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-privacy-inject-0001',
      expected_version: 0,
      account_subject: 'other-member-subject-0001',
      privacy_visibility: 'PUBLIC_ANONYMOUS',
      marketing_opt_in: true
    }
  });
  assert.equal(injected.response.status, 400);

  const cookieWithoutOrigin = await call(env, path, {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-cookie-0001', expected_version: 0}
  });
  assert.equal(cookieWithoutOrigin.response.status, 403);

  const created = await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-save-00001', expected_version: 0}
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.content_version, 1);
  assert.equal(created.payload.privacy_visibility, 'PRIVATE');
  assert.equal(created.payload.channel_preference, 'IN_APP');
  assert.equal(created.payload.directory_display, false);
  assert.equal(created.payload.marketing_opt_in, false);
  assert.equal(created.payload.export_consent, false);
  assert.equal(created.payload.faith_scope, 'CATHOLIC');
  assert.equal(created.payload.live_email_enabled, false);
  assert.equal(created.payload.email_delivery_enabled, false);
  assert.equal('account_subject' in created.payload, false);
  assert.equal('content_hash' in created.payload, false);

  const replay = await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-save-00001', expected_version: 0}
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  const changedReplay = await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-save-00001', expected_version: 1}
  });
  assert.equal(changedReplay.response.status, 409);
  const stale = await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-stale-0001', expected_version: 0}
  });
  assert.equal(stale.response.status, 409);

  const forgedRead = await call(env, path, {
    token: buyer.token,
    headers: {
      'X-Nyahsark-App-Subject': 'other-member-subject-0001',
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    }
  });
  assert.equal(forgedRead.payload.content_version, 1);
  assert.equal('account_subject' in forgedRead.payload, false);

  const revoked = await call(env, `${path}/revoke`, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-revoke-001'}
  });
  assert.equal(revoked.response.status, 201);
  assert.equal(revoked.payload.revoked, true);
  assert.equal(revoked.payload.channel_preference, 'NONE');
  assert.equal(revoked.payload.content_version, 2);
  assert.equal(revoked.payload.directory_display, false);
  assert.equal(revoked.payload.marketing_opt_in, false);
  assert.equal(revoked.payload.export_consent, false);
  assert.equal(revoked.payload.live_email_sent, false);
  assert.equal('account_subject' in revoked.payload, false);
  assert.equal('content_hash' in revoked.payload, false);

  const revokeReplay = await call(env, `${path}/revoke`, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-revoke-001'}
  });
  assert.equal(revokeReplay.response.status, 200);
  assert.equal(revokeReplay.payload.idempotent, true);

  for (const denied of [
    `${path}?account_subject=other-member-subject-0001`,
    `${path}?role=OWNER_SUPERADMIN`,
    `${path}/revoke?subject=other-member-subject-0001`
  ]) {
    assert.equal((await call(env, denied, {token: buyer.token})).response.status, 404, denied);
  }
  assert.equal((await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-hebr0001', expected_version: 2, storefront: 'HEBREW_JEWISH'}
  })).response.status, 400);
  assert.equal((await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-yidd0001', expected_version: 2, storefront_key: 'YIDDISH'}
  })).response.status, 400);
  assert.equal((await call(env, path, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-photo0001', expected_version: 2, photo: 'note.jpg'}
  })).response.status, 400);
  for (const requestId of [
    'offertory-privacy-inject-0001',
    'offertory-privacy-cookie-0001',
    'offertory-privacy-stale-0001',
    'offertory-privacy-hebr0001',
    'offertory-privacy-yidd0001',
    'offertory-privacy-photo0001'
  ]) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM offertory_privacy_preference_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_privacy_preference_commands
     WHERE request_id=? AND action='UPDATE_PRIVACY'`
  ).bind('offertory-privacy-save-00001').first()).n, 1);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'offertory-privacy-owner-login',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-revoke-001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences?request_id=offertory-privacy-save-00001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001&photo=1', {token: ownerToken})).response.status, 400);
  const readPrivacy = await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001', {token: ownerToken});
  assert.equal(readPrivacy.response.status, 200);
  assert.equal(readPrivacy.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(readPrivacy.payload.action, 'UPDATE_PRIVACY');
  assert.equal(readPrivacy.payload.privacy_visibility, 'PRIVATE');
  assert.equal(readPrivacy.payload.channel_preference, 'IN_APP');
  assert.equal(readPrivacy.payload.directory_display, false);
  assert.equal(readPrivacy.payload.marketing_opt_in, false);
  assert.equal(readPrivacy.payload.export_consent, false);
  assert.equal(readPrivacy.payload.content_version, 1);
  assert.equal(readPrivacy.payload.faith_scope, 'CATHOLIC');
  assert.equal(readPrivacy.payload.live_email_sent, false);
  assert.equal(readPrivacy.payload.mark_paid, false);
  const privacyText = JSON.stringify(readPrivacy.payload);
  assert.equal(privacyText.includes(buyer.subject), false);
  assert.equal(privacyText.includes('account_subject'), false);
  assert.equal(privacyText.includes('content_hash'), false);
  assert.equal(privacyText.includes('HEBREW_JEWISH'), false);
  const livePrivacy = await call(env, path, {token: buyer.token});
  assert.equal(livePrivacy.payload.channel_preference, 'NONE');
  assert.equal(livePrivacy.payload.content_version, 2);
  const replayedRevoke = await call(env, `${path}/revoke`, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-privacy-revoke-001'}
  });
  assert.equal(replayedRevoke.response.status, 200);
  assert.equal(replayedRevoke.payload.idempotent, true);
  assert.equal((await call(env, `${path}/revoke`, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-revoke-hebr0001', storefront: 'HEBREW_JEWISH'}
  })).response.status, 400);
  assert.equal((await call(env, `${path}/revoke`, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-revoke-yidd0001', storefront_key: 'YIDDISH'}
  })).response.status, 400);
  assert.equal((await call(env, `${path}/revoke`, {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {request_id: 'offertory-revoke-photo0001', photo: 'note.jpg'}
  })).response.status, 400);
  for (const requestId of ['offertory-revoke-hebr0001', 'offertory-revoke-yidd0001', 'offertory-revoke-photo0001']) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM offertory_privacy_preference_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM offertory_privacy_preference_commands
     WHERE request_id=? AND action='REVOKE_PRIVACY'`
  ).bind('offertory-privacy-revoke-001').first()).n, 1);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-save-00001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/revoke?request_id=offertory-privacy-revoke-001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001&photo=1', {token: ownerToken})).response.status, 400);
  const readRevoke = await call(env, '/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001', {token: ownerToken});
  assert.equal(readRevoke.response.status, 200);
  assert.equal(readRevoke.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(readRevoke.payload.action, 'REVOKE_PRIVACY');
  assert.equal(readRevoke.payload.revoked, true);
  assert.equal(readRevoke.payload.channel_preference, 'NONE');
  assert.equal(readRevoke.payload.privacy_visibility, 'PRIVATE');
  assert.equal(readRevoke.payload.content_version, 2);
  assert.equal(readRevoke.payload.live_email_sent, false);
  assert.equal(readRevoke.payload.mark_paid, false);
  const revokeText = JSON.stringify(readRevoke.payload);
  assert.equal(revokeText.includes(buyer.subject), false);
  assert.equal(revokeText.includes('account_subject'), false);
  assert.equal(revokeText.includes('content_hash'), false);
  assert.equal(revokeText.includes('consents revoked'), false);
  assert.equal(revokeText.includes('HEBREW_JEWISH'), false);
  const updateStill = await call(env, '/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001', {token: ownerToken});
  assert.equal(updateStill.payload.action, 'UPDATE_PRIVACY');
  assert.equal(updateStill.payload.content_version, 1);
  assert.equal(updateStill.payload.channel_preference, 'IN_APP');
});

test('authenticated Offertory pastoral requests stay private, member-owned, and human-routed through cancellation', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);

  assert.equal((await call(env, '/api/app/offertory/pastoral-requests')).response.status, 401);

  const injection = await call(env, '/api/app/offertory/pastoral-requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-pastoral-inject-0001',
      request_kind: 'PASTORAL',
      summary: 'Please contact me.',
      account_subject: 'offertory-other-subject-0001',
      parish_id: 'attacker-parish-0001',
      dispatch: true,
      clergy_subject: 'claimed-clergy-0001',
      donation_required: true
    }
  });
  assert.equal(injection.response.status, 400);

  const created = await call(env, '/api/app/offertory/pastoral-requests', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-pastoral-create-0001',
      request_kind: 'PASTORAL',
      summary: 'Please ask a pastoral team member to contact me.'
    }
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.status, 'SUBMITTED');
  assert.equal(created.payload.privacy_visibility, 'PRIVATE');
  assert.equal(created.payload.human_follow_up_only, true);
  assert.equal(created.payload.routing, 'HUMAN');
  assert.equal(created.payload.dispatch, false);
  assert.equal(created.payload.automatic_assignment, false);
  assert.equal(created.payload.clergy_assignment_promised, false);
  assert.equal(created.payload.emergency_services_dispatched, false);
  assert.equal(created.payload.immediate_availability_promised, false);
  assert.equal(created.payload.payment_fields, false);
  assert.equal(created.payload.donation_prerequisite, false);
  assert.equal(created.payload.parish_id, null);

  const cookieWithoutOrigin = await call(env, '/api/app/offertory/pastoral-requests', {
    method: 'POST',
    cookieToken: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-pastoral-cookie-0001',
      request_kind: 'PASTORAL',
      summary: 'Cookie request without origin must fail.'
    }
  });
  assert.equal(cookieWithoutOrigin.response.status, 403);

  const listed = await call(env, '/api/app/offertory/pastoral-requests', {token: buyer.token});
  assert.equal(listed.response.status, 200);
  assert.equal(listed.payload.privacy_visibility, 'PRIVATE');
  assert.deepEqual(listed.payload.items.map((item) => item.pastoral_request_id), [created.payload.pastoral_request_id]);
  assert.equal(listed.payload.items[0].dispatch, false);

  const detail = await call(
    env,
    `/api/app/offertory/pastoral-request?pastoral_request_id=${encodeURIComponent(created.payload.pastoral_request_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.pastoral_request_id, created.payload.pastoral_request_id);
  assert.equal(detail.payload.privacy_visibility, 'PRIVATE');

  const otherSubject = 'offertory-other-member-subject-0001';
  const other = await submitPastoralRequest(env.DB, {
    requestId: 'offertory-other-pastoral-create-01',
    requestKind: 'SACRAMENTAL',
    summary: 'Another member request.'
  }, {subject: otherSubject, ownerSubject: otherSubject});
  assert.equal((await call(
    env,
    `/api/app/offertory/pastoral-request?pastoral_request_id=${encodeURIComponent(other.pastoral_request_id)}`,
    {token: buyer.token}
  )).response.status, 404);

  const forgedHeaders = await call(env, '/api/app/offertory/pastoral-requests', {
    token: buyer.token,
    headers: {
      'X-Nyahsark-App-Subject': otherSubject,
      'X-Nyahsark-Role': 'AUTHORIZED_CLERGY'
    }
  });
  assert.deepEqual(forgedHeaders.payload.items.map((item) => item.pastoral_request_id), [created.payload.pastoral_request_id]);

  const cancelInjection = await call(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-pastoral-cancel-inject-01',
      pastoral_request_id: created.payload.pastoral_request_id,
      dispatch: true,
      status: 'ASSIGNED'
    }
  });
  assert.equal(cancelInjection.response.status, 400);

  const cancelled = await call(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-pastoral-cancel-0001',
      pastoral_request_id: created.payload.pastoral_request_id
    }
  });
  assert.equal(cancelled.response.status, 201);
  assert.equal(cancelled.payload.status, 'CANCELLED');
  assert.equal(cancelled.payload.dispatch, false);
  assert.equal(cancelled.payload.routing, 'HUMAN');

  const replay = await call(env, '/api/app/offertory/pastoral-request/cancel', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'offertory-pastoral-cancel-0001',
      pastoral_request_id: created.payload.pastoral_request_id
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  const cancelledDetail = await call(
    env,
    `/api/app/offertory/pastoral-request?pastoral_request_id=${encodeURIComponent(created.payload.pastoral_request_id)}`,
    {token: buyer.token}
  );
  assert.equal(cancelledDetail.payload.status, 'CANCELLED');

  for (const path of [
    '/api/app/offertory/pastoral-requests?account_subject=offertory-other-member-subject-0001',
    '/api/app/offertory/pastoral-request',
    '/api/app/offertory/pastoral-request?pastoral_request_id=short',
    `/api/app/offertory/pastoral-request?pastoral_request_id=${encodeURIComponent(created.payload.pastoral_request_id)}&subject=other`,
    `/api/app/offertory/pastoral-request?pastoral_request_id=${encodeURIComponent(created.payload.pastoral_request_id)}&pastoral_request_id=${encodeURIComponent(other.pastoral_request_id)}`,
    '/api/app/offertory/pastoral-request/cancel?dispatch=true'
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404, path);
  }
});

test('authenticated Rosary account verification is bound only to the verified member subject', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);

  assert.equal((await call(env, '/api/app/rosary/account')).response.status, 401);

  const created = await createRosaryAccount(env.DB, {
    requestId: 'rosary-member-account-create-01',
    accountSubject: buyer.subject,
    displayName: 'Rosary Member',
    preferredLanguage: 'en'
  }, {subject: buyer.subject});
  const otherSubject = 'rosary-other-member-0001';
  const other = await createRosaryAccount(env.DB, {
    requestId: 'rosary-other-account-create-001',
    accountSubject: otherSubject,
    displayName: 'Other Rosary Member',
    preferredLanguage: 'en'
  }, {subject: otherSubject});

  const account = await call(env, '/api/app/rosary/account', {token: buyer.token});
  assert.equal(account.response.status, 200);
  assert.equal(account.payload.account_id, created.account_id);
  assert.equal(account.payload.account_subject, buyer.subject);
  assert.notEqual(account.payload.account_id, other.account_id);
  assert.equal(account.payload.faith_scope, 'CATHOLIC');
  assert.equal(account.payload.storefront_inferred, false);

  const forgedHeaders = await call(env, '/api/app/rosary/account', {
    token: buyer.token,
    headers: {
      'X-Nyahsark-App-Subject': otherSubject,
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    }
  });
  assert.equal(forgedHeaders.response.status, 200);
  assert.equal(forgedHeaders.payload.account_id, created.account_id);
  assert.equal(forgedHeaders.payload.account_subject, buyer.subject);

  for (const path of [
    `/api/app/rosary/account?account_subject=${encodeURIComponent(otherSubject)}`,
    `/api/app/rosary/account?subject=${encodeURIComponent(otherSubject)}`,
    '/api/app/rosary/account?role=OWNER_SUPERADMIN',
    '/api/app/rosary/account?storefront=HEBREW_JEWISH'
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404);
  }

  assert.equal((await call(env, '/api/app/rosary/prayer-sessions')).response.status, 401);
  const rejectedAuthority = await call(env, '/api/app/rosary/prayer-sessions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'rosary-member-prayer-bad-001',
      mystery_set: 'JOYFUL',
      account_id: other.account_id
    }
  });
  assert.equal(rejectedAuthority.response.status, 400);

  const started = await call(env, '/api/app/rosary/prayer-sessions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    headers: {
      'X-Nyahsark-App-Subject': otherSubject,
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    },
    body: {
      request_id: 'rosary-member-prayer-start-001',
      mystery_set: 'SORROWFUL'
    }
  });
  assert.equal(started.response.status, 201);
  assert.equal(started.payload.mystery_set, 'SORROWFUL');
  assert.equal(started.payload.privacy_scope, 'PRIVATE');
  assert.equal(started.payload.hardware_control, false);
  assert.equal(started.payload.notification_delivery, false);
  assert.equal(started.payload.remote_progress_writes, false);
  assert.equal('account_id' in started.payload, false);
  assert.equal('account_subject' in started.payload, false);
  assert.equal('content_hash' in started.payload, false);

  const replay = await call(env, '/api/app/rosary/prayer-sessions', {
    method: 'POST',
    token: buyer.token,
    origin: false,
    body: {
      request_id: 'rosary-member-prayer-start-001',
      mystery_set: 'SORROWFUL'
    }
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.idempotent, true);

  const listed = await call(env, '/api/app/rosary/prayer-sessions', {token: buyer.token});
  assert.equal(listed.response.status, 200);
  assert.equal(listed.payload.items.length, 1);
  assert.equal(listed.payload.items[0].session_id, started.payload.session_id);
  const detail = await call(
    env,
    `/api/app/rosary/prayer-session?session_id=${encodeURIComponent(started.payload.session_id)}`,
    {token: buyer.token}
  );
  assert.equal(detail.response.status, 200);
  assert.equal(detail.payload.session_id, started.payload.session_id);

  for (const path of [
    '/api/app/rosary/prayer-sessions?account_id=rosary-account-0001',
    '/api/app/rosary/prayer-session',
    '/api/app/rosary/prayer-session?session_id=short',
    `/api/app/rosary/prayer-session?session_id=${encodeURIComponent(started.payload.session_id)}&subject=${encodeURIComponent(otherSubject)}`,
    `/api/app/rosary/prayer-session?session_id=${encodeURIComponent(started.payload.session_id)}&session_id=${encodeURIComponent(started.payload.session_id)}`
  ]) {
    assert.equal((await call(env, path, {token: buyer.token})).response.status, 404, path);
  }

  const startCommandCount = async (requestId) => Number((await env.DB.prepare(
    `SELECT COUNT(*) AS total FROM rosary_prayer_commands
     WHERE request_id=? AND action='START' AND result_json<>'{}'`
  ).bind(requestId).first()).total);
  for (const [requestId, extra] of [
    ['rosary-prayer-hebrew-0001', {storefront: 'HEBREW_JEWISH'}],
    ['rosary-prayer-yiddish-0001', {storefront_key: 'ייִדיש'}],
    ['rosary-prayer-photo-000001', {photo: 'portrait'}]
  ]) {
    const refused = await call(env, '/api/app/rosary/prayer-sessions', {
      method: 'POST',
      token: buyer.token,
      body: {request_id: requestId, mystery_set: 'SORROWFUL', ...extra}
    });
    assert.equal(refused.response.status, 400, requestId);
    assert.equal(await startCommandCount(requestId), 0, requestId);
  }
  const mysteryConflict = await call(env, '/api/app/rosary/prayer-sessions', {
    method: 'POST',
    token: buyer.token,
    body: {request_id: 'rosary-member-prayer-start-001', mystery_set: 'JOYFUL'}
  });
  assert.equal(mysteryConflict.response.status, 409);
  assert.equal(await startCommandCount('rosary-member-prayer-start-001'), 1);
  assert.equal((await call(env, '/api/app/rosary/prayer-sessions/command?request_id=rosary-member-prayer-start-001', {
    token: buyer.token
  })).response.status, 403);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'rosary-prayer-owner-read-01',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  assert.equal((await call(env, '/api/app/rosary/prayer-sessions/command?request_id=rosary-member-account-create-01', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/rosary/prayer-sessions/command?request_id=rosary-member-prayer-start-001&foo=1', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/rosary/prayer-sessions?request_id=rosary-member-prayer-start-001', {
    token: ownerToken
  })).response.status, 404);
  assert.equal((await call(env, '/api/app/rosary/prayer-sessions/command?request_id=rosary-member-prayer-start-001&photo=1', {
    token: ownerToken
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/rosary/prayer-sessions/command?request_id=rosary-member-prayer-start-001&payment_executed=true', {
    token: ownerToken
  })).response.status, 400);
  const command = await call(env, '/api/app/rosary/prayer-sessions/command?request_id=rosary-member-prayer-start-001', {
    token: ownerToken
  });
  assert.equal(command.response.status, 200);
  assert.equal(command.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(command.payload, {
    found: true,
    request_id: 'rosary-member-prayer-start-001',
    action: 'START',
    mystery_set: 'SORROWFUL',
    status: 'ACTIVE',
    bead_index: 0,
    illuminated: false,
    offline_checkpoint: false,
    live_email_sent: false,
    payment_executed: false,
    catalog_published: false,
    mark_paid: false,
    emergency_dispatch: false,
    faith_inferred: false,
    photo_attached: false,
    identity_verified: false,
    hardware_control: false
  });
  const commandText = JSON.stringify(command.payload);
  assert.equal(commandText.includes(started.payload.session_id), false);
  assert.equal(commandText.includes(created.account_id), false);
  assert.equal(commandText.includes(buyer.subject), false);
  assert.equal(commandText.includes('Rosary Member'), false);
  assert.equal(commandText.includes('content_hash'), false);
  assert.equal(commandText.includes('HEBREW_JEWISH'), false);
});

test('owner publishes a Catholic educational guide with no media file and no doctrine answer', async () => {
  const {env} = await fixture();
  const buyer = await readyBuyer(env);
  const ownerLogin = await call(env, '/api/app/session', {
    method: 'POST',
    body: {
      request_id: 'myworks-edu-owner-login',
      handle: 'myworks-http-owner',
      password: 'CorrectHorseBattery-9'
    }
  });
  assert.equal(ownerLogin.response.status, 201);
  const ownerToken = ownerLogin.payload.token;
  const body = {
    request_id: 'myworks-edu-0001',
    public_slug: 'http-guide',
    title: 'HTTP Catholic guide',
    summary: 'A short recorded guide.',
    resource_kind: 'ARTICLE'
  };

  assert.equal((await call(env, '/api/app/myworks/resources')).response.status, 401);
  assert.equal((await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: buyer.token,
    body
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body: {...body, request_id: 'myworks-edu-hebr1', storefront: 'HEBREW_JEWISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body: {...body, request_id: 'myworks-edu-mail1', live_email_sent: true}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body: {...body, request_id: 'myworks-edu-video', resource_kind: 'VIDEO'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body: {...body, media_ref: 'media-ref-0001'}
  })).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/resources?foo=1', {
    method: 'POST',
    token: ownerToken,
    body
  })).response.status, 404);

  const empty = await call(env, '/api/app/myworks/resources', {token: buyer.token});
  assert.equal(empty.response.status, 200);
  assert.equal(empty.payload.state, 'empty');
  assert.equal(empty.payload.doctrine_answered, false);
  assert.equal(empty.payload.media_attached, false);

  const created = await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.public_slug, 'http-guide');
  assert.equal(created.payload.resource_kind, 'ARTICLE');
  assert.equal(created.payload.status, 'PUBLISHED');
  assert.equal(created.payload.faith_scope, 'CATHOLIC');
  assert.equal(created.payload.media_attached, false);
  assert.equal(created.payload.doctrine_answered, false);
  assert.equal(created.payload.live_email_sent, false);
  assert.equal(created.payload.idempotent, false);
  assert.equal(JSON.stringify(created.payload).includes('price'), false);
  assert.equal(JSON.stringify(created.payload).includes('content_hash'), false);

  const replay = await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body
  });
  assert.equal(replay.response.status, 200);
  assert.equal(replay.payload.resource_id, created.payload.resource_id);
  assert.equal(replay.payload.idempotent, true);

  const conflict = await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body: {...body, title: 'A different recorded guide'}
  });
  assert.equal(conflict.response.status, 409);

  const listed = await call(env, '/api/app/myworks/resources', {token: buyer.token});
  assert.equal(listed.response.status, 200);
  assert.equal(listed.payload.state, 'ready');
  assert.equal(listed.payload.items.length, 1);
  assert.equal(listed.payload.items[0].title, 'HTTP Catholic guide');
  assert.equal(JSON.stringify(listed.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(listed.payload).includes('price'), false);
  assert.equal((await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body: {...body, request_id: 'myworks-edu-yidd1', storefront: 'YIDDISH'}
  })).response.status, 403);
  assert.equal((await call(env, '/api/app/myworks/resources', {
    method: 'POST',
    token: ownerToken,
    body: {...body, request_id: 'myworks-edu-photo', photo: 'cover.jpg'}
  })).response.status, 400);
  for (const requestId of ['myworks-edu-hebr1', 'myworks-edu-mail1', 'myworks-edu-video', 'myworks-edu-yidd1', 'myworks-edu-photo']) {
    assert.equal((await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM myworks_learn_commands WHERE request_id=?'
    ).bind(requestId).first()).n, 0);
  }
  assert.equal((await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM myworks_learn_commands WHERE request_id=?'
  ).bind('myworks-edu-0001').first()).n, 1);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001', {token: buyer.token})).response.status, 403);
  assert.equal((await call(env, '/api/app/myworks/resources/command', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-missing', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001&foo=1', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/resources?request_id=myworks-edu-0001', {token: ownerToken})).response.status, 404);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001&payment_executed=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001&live_email_sent=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001&faith_inferred=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001&emergency_dispatch=true', {token: ownerToken})).response.status, 400);
  assert.equal((await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001&photo=1', {token: ownerToken})).response.status, 400);
  const readResource = await call(env, '/api/app/myworks/resources/command?request_id=myworks-edu-0001', {token: ownerToken});
  assert.equal(readResource.response.status, 200);
  assert.equal(readResource.response.headers.get('X-Storefront-Scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(readResource.payload.found, true);
  assert.equal(readResource.payload.action, 'CREATE_RESOURCE');
  assert.equal(readResource.payload.resource_kind, 'ARTICLE');
  assert.equal(readResource.payload.status, 'PUBLISHED');
  assert.equal(readResource.payload.faith_scope, 'CATHOLIC');
  assert.equal(readResource.payload.media_attached, false);
  assert.equal(readResource.payload.doctrine_answered, false);
  assert.equal(readResource.payload.live_email_sent, false);
  assert.equal(readResource.payload.payment_executed, false);
  assert.equal(readResource.payload.catalog_published, false);
  assert.equal(readResource.payload.mark_paid, false);
  assert.equal(JSON.stringify(readResource.payload).includes('HTTP Catholic guide'), false);
  assert.equal(JSON.stringify(readResource.payload).includes('A short recorded guide'), false);
  assert.equal(JSON.stringify(readResource.payload).includes('http-guide'), false);
  assert.equal(JSON.stringify(readResource.payload).includes('public_slug'), false);
  assert.equal(JSON.stringify(readResource.payload).includes('resource_id'), false);
  assert.equal(JSON.stringify(readResource.payload).includes('content_hash'), false);
  assert.equal(JSON.stringify(readResource.payload).includes('HEBREW_JEWISH'), false);
  const listedStill = await call(env, '/api/app/myworks/resources', {token: buyer.token});
  assert.equal(listedStill.payload.items[0].title, 'HTTP Catholic guide');
});
