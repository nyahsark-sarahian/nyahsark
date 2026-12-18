import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {proxyPublicRequest} from '../gallery-worker.js';

const origin = 'https://nyahsark.com';

function request(path, init = {}) {
  return new Request(origin + path, init);
}

function environment(handler) {
  return {
    GALLERY_ORIGIN: origin,
    CATALOG_PUBLIC_ORIGIN: origin,
    CATHOLIC_STOREFRONT_MODE: 'active',
    HEBREW_JEWISH_STOREFRONT_MODE: 'active',
    PUBLISHED_CATALOG: {fetch: handler}
  };
}

test('member app APIs forward session credentials and keep catalog credential stripping', async () => {
  let observed;
  const env = environment(async (req) => {
    observed = req;
    return Response.json({state: 'empty', roles: ['BUYER']}, {
      headers: {'Set-Cookie': 'nyahsark_member_session=nya1.abc; HttpOnly; Secure; SameSite=Strict; Path=/'}
    });
  });
  const response = await proxyPublicRequest(request('/api/app/home', {
    headers: {
      Authorization: 'Bearer nya1.local-session-token-value',
      Cookie: 'nyahsark_member_session=nya1.local-session-token-value',
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    }
  }), env);
  assert.equal(response.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/home');
  assert.equal(observed.headers.get('authorization'), 'Bearer nya1.local-session-token-value');
  assert.equal(observed.headers.get('cookie'), 'nyahsark_member_session=nya1.local-session-token-value');
  assert.equal(observed.headers.get('x-nyahsark-role'), null);
  assert.match(response.headers.get('set-cookie') || '', /HttpOnly/i);
  assert.equal((await proxyPublicRequest(request('/api/app/session/auth-readiness?foo=1', {
    headers: {Authorization: 'Bearer nya1.local-session-token-value'}
  }), env)).status, 404);
  const authReadiness = await proxyPublicRequest(request('/api/app/session/auth-readiness', {
    headers: {Authorization: 'Bearer nya1.local-session-token-value'}
  }), env);
  assert.equal(authReadiness.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/session/auth-readiness');
  assert.equal(new URL(observed.url).search, '');

  let catalogObserved;
  const catalogEnv = environment(async (req) => {
    catalogObserved = req;
    return Response.json({items: []}, {headers: {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN', 'Set-Cookie': 'secret=bad'}});
  });
  const catalog = await proxyPublicRequest(request('/api/catalog', {
    headers: {Authorization: 'Bearer secret', Cookie: 'private=yes'}
  }), catalogEnv);
  assert.equal(catalog.status, 200);
  assert.equal(catalogObserved.headers.get('authorization'), null);
  assert.equal(catalogObserved.headers.get('cookie'), null);
  assert.equal(catalog.headers.get('set-cookie'), null);
});

test('member bootstrap and unknown member routes fail closed', async () => {
  let observed;
  const env = environment(async (req) => {
    observed = req;
    return Response.json({ok: true}, {status: 201});
  });
  const boot = await proxyPublicRequest(request('/api/app/bootstrap', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
      'X-Nyahsark-Bootstrap': 'local-member-bootstrap-secret-32chars'
    },
    body: JSON.stringify({request_id: 'member-proxy-boot-0001', handle: 'sandbox-owner', password: 'CorrectHorseBattery-1'})
  }), env);
  assert.equal(boot.status, 201);
  assert.equal(observed.headers.get('x-nyahsark-bootstrap'), 'local-member-bootstrap-secret-32chars');
  assert.equal(observed.headers.get('origin'), origin);
  assert.equal((await proxyPublicRequest(request('/api/app/unknown'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/admin/artworks'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/customer/orders/DEMO-ORDER-0001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/customer/orders/DEMO-ORDER-0001/return-reviews', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const cart = await proxyPublicRequest(request('/api/app/cart', {
    headers: {Authorization: 'Bearer nya1.local-session-token-value'}
  }), env);
  assert.equal(cart.status, 201);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart');
  assert.equal(observed.headers.get('authorization'), 'Bearer nya1.local-session-token-value');
});

test('FamilyTies bootstrap reads cross the public proxy only with canonical scoped queries', async () => {
  const observed = [];
  const env = environment(async (req) => {
    observed.push(req);
    return Response.json({state: 'ready'});
  });
  const familyId = 'family-space-000000000001';
  const householdId = 'household-0123456789abcdef0123456789abcdef';
  const headers = {Authorization: 'Bearer nya1.local-session-token-value'};
  const paths = [
    '/api/app/family',
    `/api/app/family/space?family_id=${familyId}`,
    `/api/app/family/households?family_id=${familyId}&page=1&page_size=50`,
    `/api/app/family/household?family_id=${familyId}&household_id=${householdId}`,
    `/api/app/family/household/calendar?family_id=${familyId}&household_id=${householdId}&page=1&page_size=100`,
    `/api/app/family/household/members?family_id=${familyId}&household_id=${householdId}&page=2&page_size=25`,
    `/api/app/family/household/memories?family_id=${familyId}&household_id=${householdId}&page=1&page_size=100`
  ];
  for (const path of paths) {
    const response = await proxyPublicRequest(request(path, {headers}), env);
    assert.equal(response.status, 200);
  }
  assert.deepEqual(observed.map((entry) => new URL(entry.url).pathname + new URL(entry.url).search), paths);
  assert.equal(observed.every((entry) => (
    entry.headers.get('authorization') === 'Bearer nya1.local-session-token-value'
  )), true);
  const observedCount = observed.length;
  assert.equal((await proxyPublicRequest(request('/api/app/family?family_id=caller-selected', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(`/api/app/family/space?family_id=${familyId}&subject=other`, {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/household?family_id=${familyId}&household_id=${householdId}&subject=other`,
    {headers}
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/households?family_id=${familyId}&page=1&page_size=51`,
    {headers}
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/household/calendar?family_id=${familyId}&household_id=${householdId}&page=1&page_size=101`,
    {headers}
  ), env)).status, 404);
  const householdEventCommand = await proxyPublicRequest(request(
    '/api/app/family/household/calendar?request_id=http-family-household-event-0001',
    {headers}
  ), env);
  assert.equal(householdEventCommand.status, 200);
  assert.equal(new URL(observed.at(-1).url).pathname, '/api/app/family/household/calendar');
  assert.equal(new URL(observed.at(-1).url).search, '?request_id=http-family-household-event-0001');
  const householdMemoryCommand = await proxyPublicRequest(request(
    '/api/app/family/household/memories?request_id=http-family-household-memory-0001',
    {headers}
  ), env);
  assert.equal(householdMemoryCommand.status, 200);
  assert.equal(new URL(observed.at(-1).url).pathname, '/api/app/family/household/memories');
  assert.equal(new URL(observed.at(-1).url).search, '?request_id=http-family-household-memory-0001');
  assert.equal((await proxyPublicRequest(request(
    '/api/app/family/household/memories?request_id=http-family-household-memory-0001&foo=1',
    {headers}
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(
    '/api/app/family/household/calendar?request_id=http-family-household-event-0001&foo=1',
    {headers}
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/household/members?family_id=${familyId}&household_id=${householdId}&household_id=${householdId}`,
    {headers}
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/household/memories?family_id=${familyId}`,
    {headers}
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/household?family_id=${familyId}&household_id=${householdId}`,
    {method: 'POST', headers}
  ), env)).status, 404);
  assert.equal(observed.length, observedCount + 2);
});

test('FamilyTies household calendar writes forward only bounded bearer JSON without query authority', async () => {
  const observed = [];
  const env = environment(async (req) => {
    observed.push(req);
    return Response.json({
      state: 'ready',
      family_id: 'family-space-000000000001',
      household_id: 'household-0123456789abcdef0123456789abcdef',
      event_id: 'family-event-000000000000000001',
      privacy_visibility: 'PRIVATE'
    }, {status: 201});
  });
  const body = {
    request_id: 'family-mobile-event-00000001',
    family_id: 'family-space-000000000001',
    household_id: 'household-0123456789abcdef0123456789abcdef',
    title: 'Private supper',
    starts_at: 1_800_000_000,
    timezone: 'America/New_York'
  };
  const response = await proxyPublicRequest(request('/api/app/family/household/calendar', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer nya1.local-session-token-value',
      'Content-Type': 'application/json',
      'X-Nyahsark-App-Subject': 'caller-controlled-subject',
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    },
    body: JSON.stringify(body)
  }), env);
  assert.equal(response.status, 201);
  assert.equal(observed.length, 1);
  assert.equal(new URL(observed[0].url).pathname, '/api/app/family/household/calendar');
  assert.equal(new URL(observed[0].url).search, '');
  assert.equal(observed[0].headers.get('authorization'), 'Bearer nya1.local-session-token-value');
  assert.equal(observed[0].headers.get('x-nyahsark-app-subject'), null);
  assert.equal(observed[0].headers.get('x-nyahsark-role'), null);
  assert.deepEqual(await observed[0].json(), body);

  const count = observed.length;
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/household/calendar?family_id=${body.family_id}&household_id=${body.household_id}`,
    {
      method: 'POST',
      headers: {Authorization: 'Bearer nya1.local-session-token-value', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/calendar', {
    method: 'PUT',
    headers: {Authorization: 'Bearer nya1.local-session-token-value', 'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/calendar', {
    method: 'POST',
    headers: {Authorization: 'Bearer nya1.local-session-token-value', 'Content-Type': 'application/json'},
    body: JSON.stringify({...body, title: 'x'.repeat(9_000)})
  }), env)).status, 413);
  assert.equal(observed.length, count);
});

test('FamilyTies household memory writes forward only bounded bearer JSON without identity or media authority', async () => {
  const observed = [];
  const env = environment(async (req) => {
    observed.push(req);
    return Response.json({
      state: 'ready',
      family_id: 'family-space-000000000001',
      household_id: 'household-0123456789abcdef0123456789abcdef',
      record_id: 'family-memory-0000000000000001',
      record_type: 'ACCOMPLISHMENT',
      metadata_only: true,
      privacy_visibility: 'PRIVATE'
    }, {status: 201});
  });
  const body = {
    request_id: 'family-mobile-memory-0000001',
    family_id: 'family-space-000000000001',
    household_id: 'household-0123456789abcdef0123456789abcdef',
    title: 'Graduation day',
    note: 'We celebrated together after the ceremony.'
  };
  const response = await proxyPublicRequest(request('/api/app/family/household/memories', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer nya1.local-session-token-value',
      'Content-Type': 'application/json',
      'X-Nyahsark-App-Subject': 'caller-controlled-subject',
      'X-Nyahsark-Role': 'OWNER_SUPERADMIN'
    },
    body: JSON.stringify(body)
  }), env);
  assert.equal(response.status, 201);
  assert.equal(observed.length, 1);
  assert.equal(new URL(observed[0].url).pathname, '/api/app/family/household/memories');
  assert.equal(new URL(observed[0].url).search, '');
  assert.equal(observed[0].headers.get('authorization'), 'Bearer nya1.local-session-token-value');
  assert.equal(observed[0].headers.get('x-nyahsark-app-subject'), null);
  assert.equal(observed[0].headers.get('x-nyahsark-role'), null);
  assert.deepEqual(await observed[0].json(), body);

  const count = observed.length;
  assert.equal((await proxyPublicRequest(request(
    `/api/app/family/household/memories?family_id=${body.family_id}&household_id=${body.household_id}`,
    {
      method: 'POST',
      headers: {Authorization: 'Bearer nya1.local-session-token-value', 'Content-Type': 'application/json'},
      body: JSON.stringify(body)
    }
  ), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/memories', {
    method: 'PUT',
    headers: {Authorization: 'Bearer nya1.local-session-token-value', 'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/memories', {
    method: 'POST',
    headers: {Authorization: 'Bearer nya1.local-session-token-value', 'Content-Type': 'application/json'},
    body: JSON.stringify({...body, note: 'x'.repeat(9_000)})
  }), env)).status, 413);
  assert.equal(observed.length, count);
});

test('member app HTML exposes empty, loading, error, and success states', () => {
  const html = readFileSync(new URL('../../public/app/index.html', import.meta.url), 'utf8');
  const js = readFileSync(new URL('../../public/app/app.js', import.meta.url), 'utf8');
  const cart = readFileSync(new URL('../../public/app/cart/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/cart/cart.js', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/cart/sandbox-cart-quantity.js', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/cart/sandbox-cart-remove.js', import.meta.url), 'utf8');
  const family = readFileSync(new URL('../../public/app/family/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/family/family.js', import.meta.url), 'utf8');
  const artisan = readFileSync(new URL('../../public/app/artisans/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/artisans/artisans.js', import.meta.url), 'utf8');
  const contractor = readFileSync(new URL('../../public/app/contractors/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/contractors/contractors.js', import.meta.url), 'utf8');
  const market = readFileSync(new URL('../../public/catholic/marketplace/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/catholic/marketplace/marketplace.js', import.meta.url), 'utf8');
  const vault = readFileSync(new URL('../../public/app/vault/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/vault/vault.js', import.meta.url), 'utf8');
  const verified = readFileSync(new URL('../../public/app/verified/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/verified/verified.js', import.meta.url), 'utf8');
  const accessibility = readFileSync(new URL('../../public/app/accessibility/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/accessibility/accessibility.js', import.meta.url), 'utf8');
  const safeguarding = readFileSync(new URL('../../public/app/safeguarding/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/safeguarding/safeguarding.js', import.meta.url), 'utf8');
  const sacramental = readFileSync(new URL('../../public/app/sacramental-records/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/sacramental-records/sacramental-records.js', import.meta.url), 'utf8');
  const charities = readFileSync(new URL('../../public/app/catholic-charities/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/catholic-charities/catholic-charities.js', import.meta.url), 'utf8');
  const cyber = readFileSync(new URL('../../public/app/cyber-coach/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/cyber-coach/cyber-coach.js', import.meta.url), 'utf8');
  const toolkit = readFileSync(new URL('../../public/app/support-toolkit/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/support-toolkit/support-toolkit.js', import.meta.url), 'utf8');
  const volunteer = readFileSync(new URL('../../public/app/volunteer/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/volunteer/volunteer.js', import.meta.url), 'utf8');
  const factChecker = readFileSync(new URL('../../public/app/fact-checker/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/fact-checker/fact-checker.js', import.meta.url), 'utf8');
  const ethics = readFileSync(new URL('../../public/app/ethics-research/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/ethics-research/ethics-research.js', import.meta.url), 'utf8');
  const scheduling = readFileSync(new URL('../../public/app/sacramental-scheduling/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/sacramental-scheduling/sacramental-scheduling.js', import.meta.url), 'utf8');
  const tribunal = readFileSync(new URL('../../public/app/tribunal-tracker/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/tribunal-tracker/tribunal-tracker.js', import.meta.url), 'utf8');
  const translation = readFileSync(new URL('../../public/app/ecclesiastical-translation/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/ecclesiastical-translation/ecclesiastical-translation.js', import.meta.url), 'utf8');
  const healthcare = readFileSync(new URL('../../public/app/healthcare-ethics/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/healthcare-ethics/healthcare-ethics.js', import.meta.url), 'utf8');
  const ocia = readFileSync(new URL('../../public/app/seeker-ocia/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/seeker-ocia/seeker-ocia.js', import.meta.url), 'utf8');
  const triage = readFileSync(new URL('../../public/app/assistance-triage/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/assistance-triage/assistance-triage.js', import.meta.url), 'utf8');
  const accommodate = readFileSync(new URL('../../public/app/disability-accommodation/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/disability-accommodation/disability-accommodation.js', import.meta.url), 'utf8');
  const finance = readFileSync(new URL('../../public/app/financial-integrity/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/financial-integrity/financial-integrity.js', import.meta.url), 'utf8');
  const ecumenical = readFileSync(new URL('../../public/app/ecumenical-research/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/ecumenical-research/ecumenical-research.js', import.meta.url), 'utf8');
  const literacy = readFileSync(new URL('../../public/app/ai-literacy/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/ai-literacy/ai-literacy.js', import.meta.url), 'utf8');
  const institute = readFileSync(new URL('../../public/app/institute-knowledge/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/institute-knowledge/institute-knowledge.js', import.meta.url), 'utf8');
  const crisis = readFileSync(new URL('../../public/app/crisis-coordination/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/crisis-coordination/crisis-coordination.js', import.meta.url), 'utf8');
  const clergy = readFileSync(new URL('../../public/app/clergy-office/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/clergy-office/clergy-office.js', import.meta.url), 'utf8');
  const seminary = readFileSync(new URL('../../public/app/seminary-formation/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/seminary-formation/seminary-formation.js', import.meta.url), 'utf8');
  const archive = readFileSync(new URL('../../public/app/archive-verification/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/archive-verification/archive-verification.js', import.meta.url), 'utf8');
  const heritage = readFileSync(new URL('../../public/app/heritage-preservation/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/heritage-preservation/heritage-preservation.js', import.meta.url), 'utf8');
  const curia = readFileSync(new URL('../../public/app/curial-drafting/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/curial-drafting/curial-drafting.js', import.meta.url), 'utf8');
  const rights = readFileSync(new URL('../../public/app/archive-rights/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/archive-rights/archive-rights.js', import.meta.url), 'utf8');
  const dossiers = readFileSync(new URL('../../public/app/appointment-dossiers/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/appointment-dossiers/appointment-dossiers.js', import.meta.url), 'utf8');
  const synodPages = readFileSync(new URL('../../public/app/synodal-consultation/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/synodal-consultation/synodal-consultation.js', import.meta.url), 'utf8');
  const canonPages = readFileSync(new URL('../../public/app/canon-law/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/canon-law/canon-law.js', import.meta.url), 'utf8');
  const homilyPages = readFileSync(new URL('../../public/app/homily-research/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/homily-research/homily-research.js', import.meta.url), 'utf8');
  const liturgyPages = readFileSync(new URL('../../public/app/liturgical-rubrics/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/liturgical-rubrics/liturgical-rubrics.js', import.meta.url), 'utf8');
  const musicPages = readFileSync(new URL('../../public/app/sacred-music/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/sacred-music/sacred-music.js', import.meta.url), 'utf8');
  const journalPages = readFileSync(new URL('../../public/app/formation-journal/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/formation-journal/formation-journal.js', import.meta.url), 'utf8');
  const evangelPages = readFileSync(new URL('../../public/app/evangelization/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/evangelization/evangelization.js', import.meta.url), 'utf8');
  const vocationPages = readFileSync(new URL('../../public/app/vocation-resources/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/vocation-resources/vocation-resources.js', import.meta.url), 'utf8');
  const adorationPages = readFileSync(new URL('../../public/app/adoration-scheduler/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/adoration-scheduler/adoration-scheduler.js', import.meta.url), 'utf8');
  const facilitiesPages = readFileSync(new URL('../../public/app/facilities-management/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/facilities-management/facilities-management.js', import.meta.url), 'utf8');
  const manuscriptPages = readFileSync(new URL('../../public/app/manuscript-transcription/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/manuscript-transcription/manuscript-transcription.js', import.meta.url), 'utf8');
  const languagePreservePages = readFileSync(new URL('../../public/app/language-preservation/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/language-preservation/language-preservation.js', import.meta.url), 'utf8');
  const orders = readFileSync(new URL('../../public/app/orders/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/orders/orders.js', import.meta.url), 'utf8');
  const privacy = readFileSync(new URL('../../public/app/privacy/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/privacy/privacy.js', import.meta.url), 'utf8');
  const opsHealth = readFileSync(new URL('../../public/app/ops-health/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/app/ops-health/ops-health.js', import.meta.url), 'utf8');
  const site = html + js + cart + family + artisan + contractor + market + vault + verified + accessibility + safeguarding + sacramental + charities + cyber + toolkit + volunteer + factChecker + ethics + scheduling + tribunal + translation + healthcare + ocia + triage + accommodate + finance + ecumenical + literacy + institute + crisis + clergy + seminary + archive + heritage + curia + rights + dossiers + synodPages + canonPages + homilyPages + liturgyPages + musicPages + journalPages + evangelPages + vocationPages + adorationPages + facilitiesPages + manuscriptPages + languagePreservePages + orders + privacy + opsHealth;
  assert.match(html, /data-app-state="empty"/);
  assert.match(html, /data-app-state="loading"/);
  assert.match(html, /data-app-state="error"/);
  assert.match(html, /data-app-state="ready"/);
  assert.match(html, /id="sign-in-form"/);
  assert.match(html, /id="auth-readiness-form"/);
  assert.match(html, /\/api\/app\/session\/auth-readiness/);
  const memberCommand = readFileSync(new URL('../../public/app/member-command.js', import.meta.url), 'utf8');
  assert.match(html, /id="member-create-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/members\/command\?request_id=/);
  assert.match(html, /id="member-audit-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/members\/audit\?request_id=/);
  assert.match(html, /id="sign-out-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/session\/sign-out\/command\?request_id=/);
  assert.match(html, /id="sign-out-audit-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/session\/sign-out\/audit\?request_id=/);
  assert.match(html, /id="password-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/password-change\/command\?request_id=/);
  assert.match(html, /id="password-audit-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/password-change\/audit\?request_id=/);
  assert.match(html, /id="bootstrap-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/bootstrap\/command\?request_id=/);
  assert.match(html, /id="bootstrap-audit-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/bootstrap\/audit\?request_id=/);
  assert.match(html, /id="sign-in-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/session\/command\?request_id=/);
  assert.match(html, /id="denied-sign-in-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/session\/denied\/command\?request_id=/);
  assert.match(html, /id="sign-in-audit-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/session\/sign-in\/audit\?request_id=/);
  assert.match(html, /id="cart-open-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/cart\/open\/command\?idempotency_key=/);
  assert.match(html, /id="cart-line-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/cart\/lines\/add\/command\?idempotency_key=/);
  assert.match(html, /id="guest-cart-quantity-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/cart\/lines\/set-quantity\/command\?idempotency_key=/);
  assert.match(html, /id="guest-cart-remove-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/cart\/lines\/remove\/command\?idempotency_key=/);
  assert.match(html, /id="sandbox-cart-line-command-read-form"/);
  assert.match(memberCommand, /\/api\/app\/cart\/lines\/recorded\?request_id=/);
  assert.match(html, /href="\/app\/orders"/);
  assert.match(html, /href="\/app\/privacy"/);
  assert.match(html, /href="\/app\/ops-health"/);
  assert.match(privacy, /revoke-command-read-form/);
  assert.match(privacy, /\/api\/app\/privacy\/preferences\/revoke\/command\?request_id=/);
  assert.match(privacy, /The ready preference command stays ready/);
  assert.match(privacy, /preference-command-read-form/);
  assert.match(privacy, /\/api\/app\/privacy\/preferences\/command\?request_id=/);
  assert.match(privacy, /The account subject stays hidden/);
  assert.match(privacy, /\/api\/app\/privacy\/preferences/);
  assert.match(privacy, /\/api\/app\/privacy\/accessibility/);
  assert.match(privacy, /\/api\/app\/privacy\/preferences\/revoke/);
  assert.match(privacy, /never skips \//);
  assert.match(privacy, /Faith is never inferred/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/status/);
  assert.match(opsHealth, /calibration-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/calibration/);
  assert.match(opsHealth, /ops-snapshot-recorded-read-form/);
  assert.match(opsHealth, /snapshot-command-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/snapshots\/command\?request_id=/);
  assert.match(opsHealth, /The summary stays hidden/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/snapshots/);
  assert.match(opsHealth, /ops-snapshot-open-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/snapshots\/open/);
  assert.match(opsHealth, /ops-alert-open-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/alerts\/open/);
  assert.match(opsHealth, /ops-alert-recorded-read-form/);
  assert.match(opsHealth, /alert-command-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/alerts\/command\?request_id=/);
  assert.match(opsHealth, /The alert summary stays hidden/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/alerts/);
  assert.match(opsHealth, /ops-status-flags-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/status\/flags/);
  assert.match(opsHealth, /ops-rollback-open-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/rollback-smoke\/open/);
  assert.match(opsHealth, /ops-rollback-latest-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/rollback-smoke\/latest/);
  assert.match(opsHealth, /ops-rollback-recorded-read-form/);
  assert.match(opsHealth, /rollback-command-read-form/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/rollback-smoke\/command\?request_id=/);
  assert.match(opsHealth, /The smoke summary stays hidden/);
  assert.match(opsHealth, /\/api\/app\/ops-health\/rollback-smoke/);
  assert.match(opsHealth, /Religious profiling stays off/);
  assert.match(opsHealth, /dual entry/);
  assert.match(js, /\/api\/app\/home/);
  assert.match(js, /\/api\/app\/session/);
  assert.match(orders, /\/api\/app\/orders\/item/);
  assert.match(orders, /engraving-validate-command-read-form/);
  assert.match(orders, /\/api\/app\/orders\/engraving\/validate\/command\?request_id=/);
  assert.match(orders, /The inscription stays hidden/);
  assert.match(orders, /engraving-validate-form/);
  assert.match(orders, /review-escalation-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/review-escalations\/open\?stage=/);
  assert.match(orders, /review-escalation-form/);
  assert.match(orders, /review-escalation-read-form/);
  assert.match(orders, /\/api\/app\/orders\/review-escalations/);
  assert.match(orders, /assessment-review-form/);
  assert.match(orders, /assessment-review-read-form/);
  assert.match(orders, /active-assessment-form/);
  assert.match(orders, /\/api\/app\/orders\/assessments\/active/);
  assert.match(orders, /\/api\/app\/orders\/assessments\/review/);
  assert.match(orders, /disclosure-form/);
  assert.match(orders, /\/api\/app\/orders\/disclosures/);
  assert.match(orders, /archive-form/);
  assert.match(orders, /archive-recorded-read-form/);
  assert.match(orders, /archive-read-form/);
  assert.match(orders, /\/api\/app\/orders\/archive/);
  assert.match(orders, /restore-form/);
  assert.match(orders, /\/api\/app\/orders\/archive\/restore/);
  assert.match(orders, /restore-recorded-read-form/);
  assert.match(orders, /restore-read-form/);
  assert.match(orders, /preview-form/);
  assert.match(orders, /\/api\/app\/orders\/archive\/preview/);
  assert.match(orders, /draft-list-form/);
  assert.match(orders, /\/api\/app\/orders\/archive\/list/);
  assert.match(orders, /draft-save-form/);
  assert.match(orders, /draft-save-read-form/);
  assert.match(orders, /\/api\/app\/orders\/archive\/draft/);
  assert.match(orders, /reconciliation-form/);
  assert.match(orders, /\/api\/app\/orders\/reconciliation/);
  assert.match(orders, /store-order-form/);
  assert.match(orders, /\/api\/app\/orders\/store-order/);
  assert.match(orders, /store-order-recorded-read-form/);
  assert.match(orders, /store-order-read-form/);
  assert.match(orders, /draft-check-form/);
  assert.match(orders, /\/api\/app\/orders\/draft-check/);
  assert.match(orders, /draft-check-read-form/);
  assert.match(orders, /legacy-catalog-count-form/);
  assert.match(orders, /\/api\/app\/catalog\/legacy-count/);
  assert.match(orders, /legacy-catalog-item-form/);
  assert.match(orders, /\/api\/app\/catalog\/legacy-item/);
  assert.match(orders, /catalog-public-scope-form/);
  assert.match(orders, /\/api\/app\/catalog\/public-scope/);
  assert.match(orders, /catalog-membership-count-form/);
  assert.match(orders, /\/api\/app\/catalog\/membership-count/);
  assert.match(orders, /catalog-search-scope-form/);
  assert.match(orders, /\/api\/app\/catalog\/search-scope/);
  assert.match(orders, /commerce-storefront-form/);
  assert.match(orders, /\/api\/app\/orders\/commerce-storefront/);
  assert.match(orders, /ai-budget-form/);
  assert.match(orders, /\/api\/app\/orders\/ai-budget/);
  assert.match(orders, /ai-budget-policy-form/);
  assert.match(orders, /\/api\/app\/orders\/ai-budget\/policy/);
  assert.match(orders, /ai-budget-month-form/);
  assert.match(orders, /\/api\/app\/orders\/ai-budget\/month/);
  assert.match(orders, /ai-assist-capabilities-form/);
  assert.match(orders, /\/api\/app\/orders\/ai-assist\/capabilities/);
  assert.match(orders, /ai-budget-fail-form/);
  assert.match(orders, /ai-budget-fail-read-form/);
  assert.match(orders, /\/api\/app\/orders\/ai-budget\/fail/);
  assert.match(orders, /\/api\/app\/orders\/engraving\/validate/);
  assert.match(orders, /\/api\/app\/orders\/engraving/);
  assert.match(orders, /apparel-list/);
  assert.match(orders, /\/api\/app\/orders\/apparel/);
  assert.match(orders, /lead-time-list/);
  assert.match(orders, /stock-policy-form/);
  assert.match(orders, /\/api\/app\/orders\/stock-policies/);
  assert.match(orders, /\/api\/app\/orders\/lead-times/);
  assert.match(orders, /Not a delivery guarantee/);
  assert.match(orders, /product-kind-command-read-form/);
  assert.match(orders, /\/api\/app\/orders\/product-kinds\/command\?request_id=/);
  assert.match(orders, /The membership and the kind label stay hidden/);
  assert.match(orders, /product-kind-list/);
  assert.match(orders, /\/api\/app\/orders\/product-kinds/);
  assert.match(orders, /variant-command-read-form/);
  assert.match(orders, /\/api\/app\/orders\/variants\/command\?request_id=/);
  assert.match(orders, /The label, the size, the material, and the SKU stay hidden/);
  assert.match(orders, /variant-list/);
  assert.match(orders, /\/api\/app\/orders\/variants/);
  assert.match(orders, /No price is selected/);
  assert.match(orders, /boundary-list/);
  assert.match(orders, /\/api\/app\/orders\/boundaries/);
  assert.match(orders, /Faith is not inferred/);
  assert.match(orders, /delay-list/);
  assert.match(orders, /\/api\/app\/orders\/delays/);
  assert.match(orders, /No email was sent/);
  assert.match(orders, /proof-list/);
  assert.match(orders, /\/api\/app\/orders\/proofs/);
  assert.match(orders, /proof-price-form/);
  assert.match(orders, /\/api\/app\/orders\/proofs\/price/);
  assert.match(orders, /proof-approve-form/);
  assert.match(orders, /\/api\/app\/orders\/proofs\/approve/);
  assert.match(orders, /proof-bind-form/);
  assert.match(orders, /\/api\/app\/orders\/proofs\/bind/);
  assert.match(orders, /shipping-option-form/);
  assert.match(orders, /\/api\/app\/orders\/shipping-options/);
  assert.match(orders, /tax-profile-form/);
  assert.match(orders, /\/api\/app\/orders\/tax-profiles/);
  assert.match(orders, /checkout-context-form/);
  assert.match(orders, /\/api\/app\/orders\/checkout-contexts/);
  assert.match(orders, /The amount stays off this page/);
  assert.match(orders, /No price is set/);
  assert.match(orders, /queue-list/);
  assert.match(orders, /hold-form/);
  assert.match(orders, /\/api\/app\/orders\/holds/);
  assert.match(orders, /\/api\/app\/orders\/queue/);
  assert.match(orders, /Stock counts stay hidden/);
  assert.match(orders, /queue-expire-form/);
  assert.match(orders, /\/api\/app\/orders\/queue\/expire/);
  assert.match(orders, /The hold expired/);
  assert.match(orders, /material-list/);
  assert.match(orders, /material-pool-form/);
  assert.match(orders, /material-pool-read-form/);
  assert.match(orders, /work-date-read-form/);
  assert.match(orders, /stock-policy-read-form/);
  assert.match(orders, /\/api\/app\/orders\/materials/);
  assert.match(orders, /Counts stay hidden/);
  assert.match(orders, /work-date-list/);
  assert.match(orders, /work-date-form/);
  assert.match(orders, /\/api\/app\/orders\/work-dates/);
  assert.match(orders, /Capacity counts stay hidden/);
  assert.match(orders, /target-form/);
  assert.match(orders, /target-open-read-form/);
  assert.match(orders, /target-read-form/);
  assert.match(orders, /apparel-option-read-form/);
  assert.match(orders, /engraving-profile-read-form/);
  assert.match(orders, /delay-open-read-form/);
  assert.match(orders, /delay-read-form/);
  assert.match(orders, /delay-ack-read-form/);
  assert.match(orders, /proof-open-read-form/);
  assert.match(orders, /proof-read-form/);
  assert.match(orders, /proof-price-read-form/);
  assert.match(orders, /proof-approve-read-form/);
  assert.match(orders, /proof-bind-read-form/);
  assert.match(orders, /shipping-option-read-form/);
  assert.match(orders, /tax-profile-read-form/);
  assert.match(orders, /checkout-context-read-form/);
  assert.match(orders, /hold-read-form/);
  assert.match(orders, /queue-release-read-form/);
  assert.match(orders, /boundary-market-read-form/);
  assert.match(orders, /\/api\/app\/orders\/boundaries\/publication-target/);
  assert.match(orders, /Catholic target recorded/);
  assert.match(orders, /review-decision-form/);
  assert.match(orders, /return-review-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/return-reviews\/open\?state=/);
  assert.match(orders, /return-review-command-read-form/);
  assert.match(orders, /review-decision-read-form/);
  assert.match(orders, /\/api\/app\/orders\/return-reviews\/command\?request_id=/);
  assert.match(orders, /\/api\/app\/orders\/return-reviews\/decision/);
  assert.match(orders, /Decision recorded/);
  assert.match(orders, /support-resolve-form/);
  assert.match(orders, /support-resolve-read-form/);
  assert.match(orders, /staff-note-read-form/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/resolve/);
  assert.match(orders, /Support case resolved/);
  assert.match(orders, /staff-fulfillment-recorded-read-form/);
  assert.match(orders, /staff-fulfillment-command-read-form/);
  assert.match(orders, /\/api\/app\/orders\/staff\/fulfillment\/command\?request_id=/);
  assert.match(orders, /The order and the note stay hidden/);
  assert.match(orders, /staff-fulfillment-form/);
  assert.match(orders, /\/api\/app\/orders\/staff\/fulfillment/);
  assert.match(orders, /Fulfillment recorded/);
  assert.match(orders, /refund-request-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/refunds\/open/);
  assert.match(orders, /support-case-record-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/records\/open/);
  assert.match(orders, /support-message-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/messages\/open/);
  assert.match(orders, /support-message-command-read-form/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/messages\/command\?request_id=/);
  assert.match(orders, /The message, the case, and the order stay hidden/);
  assert.match(orders, /staff-export-recorded-read-form/);
  assert.match(orders, /staff-export-command-read-form/);
  assert.match(orders, /\/api\/app\/orders\/staff\/export\/command\?request_id=/);
  assert.match(orders, /The order list stays off this read/);
  assert.match(orders, /staff-audit-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/staff\/audit\/open/);
  assert.match(orders, /staff-export-form/);
  assert.match(orders, /order-snapshot-form/);
  assert.match(orders, /order-snapshot-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/snapshots\/open/);
  assert.match(orders, /order-snapshot-read-form/);
  assert.match(orders, /staff-support-note-form/);
  assert.match(orders, /shipment-message-form/);
  assert.match(orders, /shipment-message-read-form/);
  assert.match(orders, /shipment-case-form/);
  assert.match(orders, /shipment-case-read-form/);
  assert.match(orders, /shipment-intake-form/);
  assert.match(orders, /shipment-intake-read-form/);
  assert.match(orders, /shipment-lookup-form/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/shipment-lookup/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/shipment-intake/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/shipment-cases/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/shipment-messages/);
  assert.match(orders, /owner-support-case-form/);
  assert.match(orders, /owner-case-read-form/);
  assert.match(orders, /support-case-read-form/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/open/);
  assert.match(orders, /\/api\/app\/orders\/support-cases\/staff-notes/);
  assert.match(orders, /\/api\/app\/orders\/snapshots/);
  assert.match(orders, /\/api\/app\/orders\/staff\/export/);
  assert.match(orders, /shipment-form/);
  assert.match(orders, /shipment-record-form/);
  assert.match(orders, /shipment-record-read-form/);
  assert.match(orders, /shipment-status-form/);
  assert.match(orders, /\/api\/app\/orders\/shipment-status/);
  assert.match(orders, /\/api\/app\/orders\/shipment-records/);
  assert.match(orders, /shipment-command-read-form/);
  assert.match(orders, /shipment-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/shipments\/open\?status=/);
  assert.match(orders, /shipment-list-form/);
  assert.match(orders, /\/api\/app\/orders\/shipments\/command\?request_id=/);
  assert.match(orders, /\/api\/app\/orders\/shipments\?order_ref=/);
  assert.match(orders, /confirmation-queue-form/);
  assert.match(orders, /confirmation-open-read-form/);
  assert.match(orders, /\/api\/app\/orders\/confirmations\/open/);
  assert.match(orders, /confirmation-read-form/);
  assert.match(orders, /confirmation-retry-read-form/);
  assert.match(orders, /\/api\/app\/orders\/confirmations/);
  const technology = readFileSync(new URL('../../public/catholic/technology/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/catholic/technology/technology.js', import.meta.url), 'utf8');
  assert.match(technology, /technology-publish-form/);
  assert.match(technology, /technology-open-read-form/);
  assert.match(technology, /\/api\/app\/technology-offerings\/open\?availability=/);
  assert.match(technology, /technology-read-form/);
  assert.match(technology, /\/api\/app\/technology-offerings/);
  assert.match(technology, /No payment was taken/);
  const listShell = readFileSync(new URL('../../public/catholic/list-shell/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/catholic/list-shell/list-shell.js', import.meta.url), 'utf8');
  assert.match(listShell, /id="upload-session-open-read-form"/);
  assert.match(listShell, /\/api\/app\/catalog\/uploads\/open/);
  assert.match(listShell, /id="review-decision-open-read-form"/);
  assert.match(listShell, /\/api\/app\/catalog\/review-decisions\/open/);
  assert.match(listShell, /id="compliance-assessment-open-read-form"/);
  assert.match(listShell, /\/api\/app\/catalog\/compliance-assessments\/open/);
  assert.match(listShell, /id="ai-suggestion-open-read-form"/);
  assert.match(listShell, /\/api\/app\/catalog\/suggestions\/open/);
  assert.match(listShell, /id="asset-observation-open-read-form"/);
  assert.match(listShell, /\/api\/app\/catalog\/observations\/open/);
  assert.match(listShell, /list-shell-form/);
  assert.match(listShell, /\/api\/app\/catalog\/list-shell/);
  assert.match(listShell, /Carts stay separate/);
  assert.match(listShell, /list-shell-withdraw-form/);
  assert.match(listShell, /list-shell-command-read-form/);
  assert.match(listShell, /list-shell-withdraw-read-form/);
  assert.match(listShell, /\/api\/app\/catalog\/list-shell\/command\?request_id=/);
  assert.match(listShell, /\/api\/app\/catalog\/list-shell\/withdraw/);
  assert.match(orders, /\/api\/app\/orders\/shipments/);
  assert.match(orders, /Live carrier tracking is off/);
  assert.match(orders, /Payment stays off/);
  assert.match(orders, /\/api\/app\/orders\/return-reviews/);
  assert.match(orders, /\/api\/app\/orders\/operation/);
  assert.match(orders, /\/api\/app\/orders\/support-case/);
  assert.match(orders, /\/api\/app\/orders\/support-cases/);
  assert.match(orders, /\/api\/app\/orders\/confirmation/);
  assert.match(orders, /\/api\/app\/orders\/shipment/);
  assert.match(orders, /Payment pending — not paid/);
  assert.match(orders, /Live refund no/);
  assert.match(orders, /Live email no/);
  assert.doesNotMatch(orders, /\/api\/customer\//);
  assert.match(cart, /\/api\/app\/cart/);
  assert.match(cart, /\/api\/app\/checkout/);
  assert.match(cart, /\/api\/app\/catalog/);
  assert.match(cart, /\/api\/app\/cart\/quote/);
  assert.match(cart, /\/api\/app\/cart\/switch/);
  assert.match(cart, /\/api\/app\/catalog\/item/);
  assert.match(cart, /\/api\/app\/cart\/lines/);
  assert.match(cart, /\/api\/app\/cart\/lines\/quantity/);
  assert.match(cart, /\/api\/app\/cart\/lines\/remove/);
  assert.match(cart, /configuration-quote-open-read-form/);
  assert.match(cart, /\/api\/app\/cart\/controls\/quotes\/open/);
  assert.match(cart, /checkout-context-open-read-form/);
  assert.match(cart, /\/api\/app\/orders\/checkout-contexts\/open/);
  assert.match(cart, /checkout-open-read-form/);
  assert.match(cart, /checkout-history/);
  assert.match(cart, /checkout-receipt/);
  assert.match(cart, /line-detail/);
  assert.match(cart, /catalog-detail/);
  assert.match(cart, /tag-form/);
  assert.match(cart, /tag-read-form/);
  assert.match(cart, /\/api\/app\/catalog\/tags/);
  assert.match(cart, /Subject labels saved/);
  assert.match(cart, /openCatalogItem/);
  assert.match(cart, /quote-result/);
  assert.match(cart, /\/api\/app\/cart\/quote/);
  assert.match(cart, /Decrease quantity/);
  assert.match(cart, /data-state="empty"/);
  assert.match(cart, /checkout_id/);
  assert.match(cart, /line_id/);
  assert.match(cart, /checkout-command-read-form/);
  assert.match(cart, /\/api\/app\/checkout\/command\?request_id=/);
  assert.match(cart, /The cart, the lines, and the receipt time stay hidden/);
  assert.match(cart, /cart-quantity-command-read-form/);
  assert.match(cart, /\/api\/app\/cart\/lines\/quantity\/command\?request_id=/);
  assert.match(cart, /The line, the title, and the cart stay hidden/);
  assert.match(cart, /control-reconcile-recorded-read-form/);
  assert.match(cart, /control-reconcile-command-read-form/);
  assert.match(cart, /\/api\/app\/cart\/controls\/reconcile\/command\?request_id=/);
  assert.match(cart, /Carts stay separate, no goods are created/);
  assert.match(cart, /control-recovery-recorded-read-form/);
  assert.match(cart, /control-recovery-command-read-form/);
  assert.match(cart, /\/api\/app\/cart\/controls\/recovery\/command\?request_id=/);
  assert.match(cart, /No tracking is invented and no payment is taken/);
  assert.match(cart, /control-event-recorded-read-form/);
  assert.match(cart, /control-event-command-read-form/);
  assert.match(cart, /\/api\/app\/cart\/controls\/event\/command\?request_id=/);
  assert.match(cart, /The reservation and the provider key stay hidden/);
  assert.match(cart, /control-quote-command-read-form/);
  assert.match(cart, /\/api\/app\/cart\/controls\/quote\/command\?request_id=/);
  assert.match(cart, /The configuration label and the SKU stay hidden/);
  assert.match(cart, /control-seed-recorded-read-form/);
  assert.match(cart, /control-seed-command-read-form/);
  assert.match(cart, /\/api\/app\/cart\/controls\/command\?request_id=/);
  assert.match(cart, /Reads a sandbox SKU seed that was already recorded/);
  assert.match(cart, /control-reserve-recorded-read-form/);
  assert.match(cart, /control-reserve-command-read-form/);
  assert.match(cart, /\/api\/app\/cart\/controls\/reserve\/command\?request_id=/);
  assert.match(cart, /The SKU and the reservation stay hidden/);
  assert.match(cart, /control-stock-form/);
  assert.match(cart, /control-list/);
  assert.match(cart, /\/api\/app\/cart\/controls/);
  assert.match(cart, /\/api\/app\/cart\/controls\/reserve/);
  assert.match(cart, /\/api\/app\/cart\/controls\/reconcile/);
  assert.match(cart, /Shared stock and reconciliation/);
  assert.match(cart, /retention-list/);
  assert.match(cart, /retention-mark-recorded-read-form/);
  assert.match(cart, /retention-recorded-read-form/);
  assert.match(cart, /retention-read-form/);
  assert.match(cart, /switch-check-open-read-form/);
  assert.match(cart, /switch-check-read-form/);
  assert.match(cart, /\/api\/app\/cart\/retention/);
  assert.match(cart, /The other cart stays/);
  assert.match(cart, /switch-check-list/);
  assert.match(cart, /\/api\/app\/cart\/switch\/checks/);
  assert.match(cart, /No goods were created/);
  assert.match(cart, /catalog-order-list/);
  assert.match(cart, /catalog-order-form/);
  assert.match(cart, /catalog-order-read-form/);
  assert.match(cart, /catalog-lifecycle-form/);
  assert.match(cart, /catalog-lifecycle-read-form/);
  assert.match(cart, /catalog-seo-form/);
  assert.match(cart, /catalog-seo-event-read-form/);
  assert.match(cart, /catalog-seo-read-form/);
  assert.match(cart, /catalog-seo-update-form/);
  assert.match(cart, /\/api\/app\/catalog\/seo/);
  assert.match(cart, /\/api\/app\/catalog\/lifecycle/);
  assert.match(cart, /No payment was taken/);
  assert.match(cart, /\/api\/app\/catalog\/order/);
  assert.match(family, /\/app\/family/);
  assert.match(family, /id="family-picker"/);
  assert.match(family, /\/api\/app\/family\/people/);
  assert.match(family, /\/api\/app\/family\/forum/);
  assert.match(family, /\/api\/app\/family\/rsvp/);
  assert.match(family, /\/api\/app\/family\/comments/);
  assert.match(family, /\/api\/app\/family\/relationships/);
  assert.match(family, /invitation_id/);
  assert.match(family, /datetime-local/);
  assert.match(family, /\/api\/app\/family\/invitations\/decline/);
  assert.match(family, /\/api\/app\/family\/invitations/);
  assert.match(family, /invitee_handle/);
  assert.match(family, /outgoing/);
  assert.match(family, /\/api\/app\/family\/person/);
  assert.match(family, /\/api\/app\/family\/event/);
  assert.match(family, /\/api\/app\/family\/post/);
  assert.match(family, /\/api\/app\/family\/invitation/);
  assert.match(family, /person-result/);
  assert.match(family, /event-result/);
  assert.match(family, /post-result/);
  assert.match(family, /invitation-result/);
  assert.match(family, /space-result/);
  assert.match(family, /family-space-form/);
  assert.match(family, /family-membership-recorded-read-form/);
  assert.match(family, /family-space-open-read-form/);
  assert.match(family, /\/api\/app\/family\/spaces\/open\?membership_role=ADMIN/);
  assert.match(family, /family-space-recorded-read-form/);
  assert.match(family, /family-space-read-form/);
  assert.match(family, /accept-read-form/);
  assert.match(family, /family-invitation-open-read-form/);
  assert.match(family, /\/api\/app\/family\/invitations\/open\?family_id=/);
  assert.match(family, /family-invitation-recorded-read-form/);
  assert.match(family, /family-invitation-command-read-form/);
  assert.match(family, /family-invitation-decline-read-form/);
  assert.match(family, /family-memorial-open-read-form/);
  assert.match(family, /\/api\/app\/family\/memorials\/open\?family_id=/);
  assert.match(family, /family-household-member-open-read-form/);
  assert.match(family, /\/api\/app\/family\/household\/members\/open\?family_id=/);
  assert.match(family, /family-tree-open-read-form/);
  assert.match(family, /\/api\/app\/family\/tree\/open\?family_id=/);
  assert.match(family, /family-person-open-read-form/);
  assert.match(family, /\/api\/app\/family\/people\/open/);
  assert.match(family, /family-person-recorded-read-form/);
  assert.match(family, /family-person-command-read-form/);
  assert.match(family, /family-relationship-open-read-form/);
  assert.match(family, /\/api\/app\/family\/relationships\/open/);
  assert.match(family, /family-relationship-recorded-read-form/);
  assert.match(family, /family-relationship-command-read-form/);
  assert.match(family, /family-calendar-open-read-form/);
  assert.match(family, /\/api\/app\/family\/calendar\/open\?family_id=/);
  assert.match(family, /family-calendar-recorded-read-form/);
  assert.match(family, /family-calendar-command-read-form/);
  assert.match(family, /family-household-detail-open-read-form/);
  assert.match(family, /\/api\/app\/family\/household\/open\?family_id=/);
  assert.match(family, /family-household-open-read-form/);
  assert.match(family, /\/api\/app\/family\/households\/open\?family_id=/);
  assert.match(family, /family-household-calendar-open-read-form/);
  assert.match(family, /\/api\/app\/family\/household\/calendar\/open\?family_id=/);
  assert.match(family, /family-household-calendar-recorded-read-form/);
  assert.match(family, /family-household-calendar-command-read-form/);
  assert.match(family, /family-household-memory-open-read-form/);
  assert.match(family, /\/api\/app\/family\/household\/memories\/open\?family_id=/);
  assert.match(family, /family-household-memory-recorded-read-form/);
  assert.match(family, /family-household-memory-command-read-form/);
  assert.match(family, /family-rsvp-recorded-read-form/);
  assert.match(family, /family-rsvp-command-read-form/);
  assert.match(family, /family-rsvp-open-read-form/);
  assert.match(family, /\/api\/app\/family\/rsvp\/open/);
  assert.match(family, /family-forum-open-read-form/);
  assert.match(family, /\/api\/app\/family\/forum\/open\?family_id=/);
  assert.match(family, /family-forum-recorded-read-form/);
  assert.match(family, /family-forum-command-read-form/);
  assert.match(family, /family-comment-open-read-form/);
  assert.match(family, /\/api\/app\/family\/comments\/open\?family_id=/);
  assert.match(family, /family-comment-recorded-read-form/);
  assert.match(family, /family-comment-command-read-form/);
  assert.match(family, /family-reunion-open-read-form/);
  assert.match(family, /\/api\/app\/family\/reunions\/open\?family_id=/);
  assert.match(family, /family-reunion-recorded-read-form/);
  assert.match(family, /family-reunion-command-read-form/);
  assert.match(family, /family-reunion-location-recorded-read-form/);
  assert.match(family, /family-reunion-location-read-form/);
  assert.match(family, /family-reunion-location-open-read-form/);
  assert.match(family, /\/api\/app\/family\/reunions\/locations\/open/);
  assert.match(family, /family-reunion-vote-recorded-read-form/);
  assert.match(family, /family-reunion-vote-read-form/);
  assert.match(family, /family-reunion-vote-open-read-form/);
  assert.match(family, /\/api\/app\/family\/reunions\/votes\/open/);
  assert.match(family, /family-reunion-rsvp-recorded-read-form/);
  assert.match(family, /family-reunion-rsvp-read-form/);
  assert.match(family, /family-reunion-expense-open-read-form/);
  assert.match(family, /family-reunion-expense-recorded-read-form/);
  assert.match(family, /family-reunion-expense-read-form/);
  assert.match(family, /family-reunion-share-recorded-read-form/);
  assert.match(family, /family-reunion-distribution-read-form/);
  assert.match(family, /family-proposal-open-read-form/);
  assert.match(family, /\/api\/app\/family\/proposals\/open\?family_id=/);
  assert.match(family, /family-proposal-recorded-read-form/);
  assert.match(family, /family-proposal-command-read-form/);
  assert.match(family, /family-ballot-link-recorded-read-form/);
  assert.match(family, /family-ballot-open-read-form/);
  assert.match(family, /\/api\/app\/family\/ballots\/open\?family_id=/);
  assert.match(family, /family-ballot-recorded-read-form/);
  assert.match(family, /family-ballot-command-read-form/);
  assert.match(family, /family-ballot-vote-recorded-read-form/);
  assert.match(family, /family-ballot-vote-command-read-form/);
  assert.match(family, /family-archive-open-read-form/);
  assert.match(family, /\/api\/app\/family\/archive\/open\?family_id=/);
  assert.match(family, /family-archive-recorded-read-form/);
  assert.match(family, /family-archive-command-read-form/);
  assert.match(family, /family-media-open-read-form/);
  assert.match(family, /\/api\/app\/family\/media\/open\?family_id=/);
  assert.match(family, /family-media-recorded-read-form/);
  assert.match(family, /family-media-command-read-form/);
  assert.match(family, /family-occasion-open-read-form/);
  assert.match(family, /\/api\/app\/family\/occasions\/open\?family_id=/);
  assert.match(family, /family-occasion-recorded-read-form/);
  assert.match(family, /family-occasion-command-read-form/);
  assert.match(family, /family-timeline-open-read-form/);
  assert.match(family, /\/api\/app\/family\/timelines\/open\?family_id=/);
  assert.match(family, /family-timeline-recorded-read-form/);
  assert.match(family, /family-timeline-command-read-form/);
  assert.match(family, /family-tv-room-form/);
  assert.match(family, /family-tv-room-membership-recorded-read-form/);
  assert.match(family, /family-tv-room-recorded-read-form/);
  assert.match(family, /family-tv-room-read-form/);
  assert.match(family, /family-tv-invite-form/);
  assert.match(family, /family-tv-invite-read-form/);
  assert.match(family, /family-tv-join-form/);
  assert.match(family, /family-tv-join-read-form/);
  assert.match(family, /family-tv-admit-form/);
  assert.match(family, /family-tv-admit-read-form/);
  assert.match(family, /family-tv-lock-form/);
  assert.match(family, /family-tv-lock-read-form/);
  assert.match(family, /family-tv-close-form/);
  assert.match(family, /family-tv-close-read-form/);
  assert.match(family, /family-tv-remove-form/);
  assert.match(family, /family-tv-remove-read-form/);
  assert.match(family, /family-tv-snapshot-form/);
  assert.match(family, /family-tv-privacy-form/);
  assert.match(family, /family-tv-privacy-read-form/);
  assert.match(family, /family-tv-privacy-recorded-read-form/);
  assert.match(family, /family-tv-privacy-command-read-form/);
  assert.match(family, /family-tv-caption-form/);
  assert.match(family, /family-tv-caption-recorded-read-form/);
  assert.match(family, /family-tv-caption-read-form/);
  assert.match(family, /family-tv-caption-open-read-form/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/captions\/open/);
  assert.match(family, /family-tv-preview-form/);
  assert.match(family, /family-tv-preview-recorded-read-form/);
  assert.match(family, /family-tv-preview-open-read-form/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/recording-preview\/open/);
  assert.match(family, /family-tv-preview-read-form/);
  assert.match(family, /family-tv-pairing-form/);
  assert.match(family, /family-tv-pairing-command-read-form/);
  assert.match(family, /family-tv-pairing-approve-form/);
  assert.match(family, /family-tv-pairing-approve-read-form/);
  assert.match(family, /family-tv-pairing-revoke-form/);
  assert.match(family, /family-tv-pairing-revoke-read-form/);
  assert.match(family, /family-tv-pairing-status-form/);
  assert.match(family, /family-tv-media-grant-form/);
  assert.match(family, /family-tv-media-grant-recorded-read-form/);
  assert.match(family, /family-tv-media-grant-open-read-form/);
  assert.match(family, /\/api\/app\/family\/tv\/media\/grants\/open/);
  assert.match(family, /family-tv-media-grant-read-form/);
  assert.match(family, /family-tv-media-audio-form/);
  assert.match(family, /family-tv-media-audio-read-form/);
  assert.match(family, /family-tv-media-revoke-form/);
  assert.match(family, /family-tv-media-revoke-read-form/);
  assert.match(family, /\/api\/app\/family\/tv\/media\/revoke/);
  assert.match(family, /\/api\/app\/family\/tv\/media\/audio-route/);
  assert.match(family, /\/api\/app\/family\/tv\/media\/grants/);
  assert.match(family, /\/api\/app\/family\/tv\/pairing\/status/);
  assert.match(family, /\/api\/app\/family\/tv\/pairing\/revoke/);
  assert.match(family, /\/api\/app\/family\/tv\/pairing\/approve/);
  assert.match(family, /\/api\/app\/family\/tv\/pairing/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/recording-preview/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/captions/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/privacy/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/snapshot/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/lock/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/close/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/remove/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/admit/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/join/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms\/invite/);
  assert.match(family, /\/api\/app\/family\/tv\/rooms/);
  const prayerIntentions = readFileSync(new URL('../../public/myworks/intentions/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/myworks/intentions/intentions.js', import.meta.url), 'utf8');
  assert.match(prayerIntentions, /id="intention-open-read-form"/);
  assert.match(prayerIntentions, /\/api\/app\/myworks\/intentions\/open/);
  assert.match(prayerIntentions, /id="intention-command-read-form"/);
  assert.match(prayerIntentions, /\/api\/app\/myworks\/intentions\/command\?request_id=/);
  const profileSettings = readFileSync(new URL('../../public/myworks/settings/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/myworks/settings/settings.js', import.meta.url), 'utf8');
  assert.match(profileSettings, /id="profile-open-read-form"/);
  assert.match(profileSettings, /\/api\/app\/myworks\/profile\/open/);
  assert.match(profileSettings, /id="profile-command-read-form"/);
  assert.match(profileSettings, /\/api\/app\/myworks\/profile\/command\?request_id=/);
  const parishAssistance = readFileSync(new URL('../../public/parish-assistance/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/parish-assistance/assistance.js', import.meta.url), 'utf8');
  assert.match(parishAssistance, /id="category-open-read-form"/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/categories\/open/);
  assert.match(parishAssistance, /id="delegation-recorded-read-form"/);
  assert.match(parishAssistance, /verified-responder-open-read-form/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/verified-responders\/open/);
  assert.match(parishAssistance, /routing-proposal-open-read-form/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/routing-proposals\/open/);
  assert.match(parishAssistance, /disposition-open-read-form/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/dispositions\/open/);
  assert.match(parishAssistance, /credential-open-read-form/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/credentials\/open/);
  assert.match(parishAssistance, /notification-open-read-form/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/notifications\/open/);
  assert.match(parishAssistance, /delegation-open-read-form/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/delegations\/open/);
  assert.match(parishAssistance, /\/api\/app\/parish-assistance\/delegations\/recorded\?request_id=/);
  const assistanceRequest = readFileSync(new URL('../../public/parish-assistance/request/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/parish-assistance/request/request.js', import.meta.url), 'utf8');
  assert.match(assistanceRequest, /id="parish-request-open-read-form"/);
  assert.match(assistanceRequest, /\/api\/app\/parish-assistance\/requests\/open/);
  assert.match(assistanceRequest, /id="parish-request-recorded-read-form"/);
  assert.match(assistanceRequest, /id="assistance-request-command-read-form"/);
  assert.match(assistanceRequest, /id="assistance-cancel-command-read-form"/);
  assert.match(assistanceRequest, /id="assistance-cancel-recorded-read-form"/);
  assert.match(assistanceRequest, /\/api\/app\/parish-assistance\/request\/cancel\/recorded\?request_id=/);
  assert.match(assistanceRequest, /\/api\/app\/parish-assistance\/request\/cancel\/command\?request_id=/);
  assert.match(assistanceRequest, /\/api\/app\/parish-assistance\/requests\/command\?request_id=/);
  const prayer = readFileSync(new URL('../../public/rosary/pray/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/rosary/pray/pray.js', import.meta.url), 'utf8');
  assert.match(prayer, /id="prayer-session-open-read-form"/);
  assert.match(prayer, /\/api\/app\/rosary\/prayer-sessions\/open/);
  assert.match(prayer, /id="prayer-start-command-read-form"/);
  assert.match(prayer, /\/api\/app\/rosary\/prayer-sessions\/command\?request_id=/);
  const rosaryGroups = readFileSync(new URL('../../public/rosary/groups/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/rosary/groups/groups.js', import.meta.url), 'utf8');
  assert.match(rosaryGroups, /id="memorial-campaign-open-read-form"/);
  assert.match(rosaryGroups, /\/api\/app\/rosary\/memorial-campaigns\/open/);
  assert.match(rosaryGroups, /id="rosary-membership-open-read-form"/);
  assert.match(rosaryGroups, /\/api\/app\/rosary\/groups\/memberships\/open/);
  assert.match(rosaryGroups, /id="rosary-role-open-read-form"/);
  assert.match(rosaryGroups, /\/api\/app\/rosary\/organizations\/grants\/open/);
  assert.match(rosaryGroups, /id="rosary-role-recorded-read-form"/);
  assert.match(rosaryGroups, /\/api\/app\/rosary\/organizations\/grants\/recorded\?request_id=/);
  const rosarySettings = readFileSync(new URL('../../public/rosary/settings/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/rosary/settings/settings.js', import.meta.url), 'utf8');
  assert.match(rosarySettings, /id="rosary-reminder-open-read-form"/);
  assert.match(rosarySettings, /\/api\/app\/rosary\/reminders\/open/);
  assert.match(rosarySettings, /id="rosary-capability-open-read-form"/);
  assert.match(rosarySettings, /\/api\/app\/rosary\/capabilities\/open/);
  assert.match(rosarySettings, /id="rosary-account-open-read-form"/);
  assert.match(rosarySettings, /\/api\/app\/rosary\/accounts\/open/);
  assert.match(rosarySettings, /id="rosary-account-recorded-read-form"/);
  assert.match(rosarySettings, /\/api\/app\/rosary\/accounts\/recorded\?request_id=/);
  const rosaryLive = readFileSync(new URL('../../public/rosary/live/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/rosary/live/live.js', import.meta.url), 'utf8');
  assert.match(rosaryLive, /id="rosary-live-open-read-form"/);
  assert.match(rosaryLive, /\/api\/app\/rosary\/coordinated-sessions\/live\?mystery_set=JOYFUL/);
  assert.match(rosaryLive, /id="rosary-live-recorded-read-form"/);
  assert.match(rosaryLive, /\/api\/app\/rosary\/coordinated-sessions\/recorded\?request_id=/);
  const churches = readFileSync(new URL('../../public/myworks/churches/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/myworks/churches/churches.js', import.meta.url), 'utf8');
  assert.match(churches, /id="church-open-read-form"/);
  assert.match(churches, /\/api\/app\/myworks\/churches\/open/);
  assert.match(churches, /id="church-recorded-read-form"/);
  assert.match(churches, /\/api\/app\/myworks\/participating-churches\/recorded\?request_id=/);
  assert.match(churches, /id="participating-church-open-read-form"/);
  assert.match(churches, /\/api\/app\/myworks\/participating-churches\/open/);
  const learn = readFileSync(new URL('../../public/myworks/learn/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/myworks/learn/learn.js', import.meta.url), 'utf8');
  assert.match(learn, /id="testimony-open-read-form"/);
  assert.match(learn, /\/api\/app\/myworks\/testimonies\/open/);
  assert.match(learn, /id="learn-resource-open-read-form"/);
  assert.match(learn, /\/api\/app\/myworks\/resources\/open/);
  assert.match(learn, /id="learn-resource-recorded-read-form"/);
  assert.match(learn, /id="resource-command-read-form"/);
  const volunteerPage = readFileSync(new URL('../../public/myworks/volunteer/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/myworks/volunteer/volunteer.js', import.meta.url), 'utf8');
  assert.match(volunteerPage, /id="volunteer-signup-command-read-form"/);
  assert.match(volunteerPage, /id="mercy-opportunity-open-read-form"/);
  assert.match(volunteerPage, /\/api\/app\/myworks\/mercy-opportunities\/open\?work_category=CORPORAL/);
  assert.match(volunteerPage, /id="mercy-opportunity-recorded-read-form"/);
  assert.match(volunteerPage, /\/api\/app\/myworks\/mercy-opportunities\/recorded\?request_id=/);
  assert.match(volunteerPage, /id="charity-gift-open-read-form"/);
  assert.match(volunteerPage, /\/api\/app\/myworks\/charity-gifts\/open/);
  assert.match(volunteerPage, /id="volunteer-review-open-read-form"/);
  assert.match(volunteerPage, /\/api\/app\/myworks\/volunteer-reviews\/open/);
  assert.match(volunteerPage, /id="volunteer-review-recorded-read-form"/);
  assert.match(volunteerPage, /\/api\/app\/myworks\/volunteer-reviews\/recorded\?request_id=/);
  assert.match(volunteerPage, /id="volunteer-cancel-command-read-form"/);
  assert.match(volunteerPage, /\/api\/app\/myworks\/volunteer-signup\/cancel\/command\?request_id=/);
  assert.match(volunteerPage, /\/api\/app\/myworks\/volunteer-signups\/command\?request_id=/);
  assert.match(learn, /id="resource-form"/);
  assert.match(learn, /\/api\/app\/myworks\/resources\/command\?request_id=/);
  const assistance = readFileSync(new URL('../../public/myworks/assistance/new/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/myworks/assistance/new/assistance.js', import.meta.url), 'utf8');
  const offertoryDirectory = readFileSync(new URL('../../public/offertory/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/offertory/directory.js', import.meta.url), 'utf8');
  assert.match(offertoryDirectory, /id="parish-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/parishes\/open/);
  assert.match(offertoryDirectory, /id="policy-record-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/policy-records\/open/);
  assert.match(offertoryDirectory, /id="recurring-plan-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/recurring-plans\/open/);
  assert.match(offertoryDirectory, /id="memorial-gift-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/memorial-gifts\/open/);
  assert.match(offertoryDirectory, /id="provider-event-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/provider-events\/open/);
  assert.match(offertoryDirectory, /id="settlement-run-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/settlement-runs\/open/);
  assert.match(offertoryDirectory, /id="donation-refund-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/donation-refunds\/open/);
  assert.match(offertoryDirectory, /id="parish-post-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/parish-posts\/open/);
  assert.match(offertoryDirectory, /id="service-time-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/service-times\/open/);
  assert.match(offertoryDirectory, /id="annual-statement-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/annual-statements\/open/);
  assert.match(offertoryDirectory, /id="donation-intent-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/donation-intents\/open/);
  assert.match(offertoryDirectory, /id="publisher-grant-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/publisher-grants\/open/);
  assert.match(offertoryDirectory, /id="pastoral-role-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/pastoral-role-grants\/open/);
  assert.match(offertoryDirectory, /id="support-case-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/support-cases\/open/);
  assert.match(offertoryDirectory, /id="travel-visit-open-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/travel-visits\/open/);
  assert.match(offertoryDirectory, /id="home-clear-command-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/home-parish\/clear\/command\?request_id=/);
  assert.match(offertoryDirectory, /id="home-parish-command-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/home-parish\/command\?request_id=/);
  const offertoryGive = readFileSync(new URL('../../public/offertory/give/index.html', import.meta.url), 'utf8')
    + readFileSync(new URL('../../public/offertory/give/give.js', import.meta.url), 'utf8');
  assert.match(offertoryGive, /id="pastoral-cancel-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/pastoral-request\/cancel\/command\?request_id=/);
  assert.match(offertoryGive, /id="pastoral-request-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/pastoral-requests\/command\?request_id=/);
  assert.match(offertoryGive, /id="support-message-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/support\/cases\/messages\/command\?request_id=/);
  assert.match(offertoryGive, /id="support-case-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/support\/cases\/command\?request_id=/);
  assert.match(offertoryGive, /id="travel-remove-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/travel-visits\/remove\/command\?request_id=/);
  assert.match(offertoryGive, /id="travel-visit-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/travel-visits\/command\?request_id=/);
  assert.match(offertoryGive, /id="memorial-gift-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/memorial-gifts\/command\?request_id=/);
  assert.match(offertoryGive, /id="donation-intent-command-read-form"/);
  assert.match(offertoryGive, /\/api\/app\/offertory\/donation-intents\/command\?request_id=/);
  assert.match(offertoryDirectory, /id="privacy-revoke-command-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/privacy-preferences\/revoke\/command\?request_id=/);
  assert.match(offertoryDirectory, /id="privacy-command-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/privacy-preferences\/command\?request_id=/);
  assert.match(offertoryDirectory, /id="parish-remove-command-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/saved-parishes\/remove\/command\?request_id=/);
  assert.match(offertoryDirectory, /id="saved-parish-command-read-form"/);
  assert.match(offertoryDirectory, /\/api\/app\/offertory\/saved-parishes\/command\?request_id=/);
  assert.match(assistance, /id="cancel-command-read-form"/);
  assert.match(assistance, /id="pastoral-request-open-read-form"/);
  assert.match(assistance, /\/api\/app\/myworks\/requests\/open/);
  assert.match(assistance, /id="request-command-read-form"/);
  assert.match(assistance, /\/api\/app\/myworks\/request\/cancel\/command\?request_id=/);
  assert.match(assistance, /\/api\/app\/myworks\/requests\/command\?request_id=/);
  assert.match(learn, /\/api\/app\/myworks\/resources/);
  assert.match(learn, /No media file is attached/);
  assert.match(learn, /no doctrine is answered/);
  assert.match(family, /relationship-result/);
  assert.match(family, /comment-result/);
  assert.match(family, /\/api\/app\/family\/space/);
  assert.match(family, /\/api\/app\/family\/relationship/);
  assert.match(family, /\/api\/app\/family\/comment/);
  assert.match(family, /\/api\/app\/family\/invitations/);
  assert.match(family, /\/api\/app\/family\/rsvp/);
  assert.match(family, /invitation-list/);
  assert.match(family, /rsvp-result/);
  assert.match(family, /rsvp_id/);
  assert.match(family, /payload.person_id/);
  assert.match(family, /payload.event_id/);
  assert.match(family, /payload.post_id/);
  assert.match(family, /payload.relationship_id/);
  assert.match(family, /payload.comment_id/);
  assert.match(family, /payload.family_id/);
  assert.match(family, /reunion-result/);
  assert.match(family, /location-result/);
  assert.match(family, /vote-result/);
  assert.match(family, /reunion-rsvp-result/);
  assert.match(family, /expense-result/);
  assert.match(family, /proposal-result/);
  assert.match(family, /archive-result/);
  assert.match(family, /archive-type-form/);
  assert.match(family, /\/api\/app\/family\/archive\/by-type/);
  assert.match(family, /media-form/);
  assert.match(family, /media-list/);
  assert.match(family, /media-result/);
  assert.match(family, /\/api\/app\/family\/media/);
  assert.match(family, /\/api\/app\/family\/media\/item/);
  assert.match(family, /YOUTUBE_UNLISTED/);
  assert.match(family, /occasion-form/);
  assert.match(family, /occasion-list/);
  assert.match(family, /occasion-result/);
  assert.match(family, /\/api\/app\/family\/occasions/);
  assert.match(family, /Live email is off/);
  assert.match(family, /memorial-result/);
  assert.match(family, /memorial-list/);
  assert.match(family, /value="DECEASED"/);
  assert.match(family, /\/api\/app\/family\/memorials/);
  assert.match(family, /\/api\/app\/family\/memorial/);
  assert.match(family, /memorial_id/);
  assert.match(family, /timeline-result/);
  assert.match(family, /timeline-list/);
  assert.match(family, /\/api\/app\/family\/timelines/);
  assert.match(family, /\/api\/app\/family\/timeline/);
  assert.match(family, /timeline_person_id/);
  assert.match(family, /Save life event/);
  assert.match(family, /ballot-result/);
  assert.match(family, /ballot-list/);
  assert.match(family, /ballot-vote-result/);
  assert.match(family, /\/api\/app\/family\/ballots/);
  assert.match(family, /\/api\/app\/family\/ballot/);
  assert.match(family, /ballot_vote_id/);
  assert.match(family, /Save family ballot/);
  assert.match(family, /Save ballot vote/);
  assert.match(family, /Six-month window/);
  assert.match(family, /\/api\/app\/family\/reunions/);
  assert.match(family, /\/api\/app\/family\/reunion/);
  assert.match(family, /\/api\/app\/family\/reunions\/expenses/);
  assert.match(family, /\/api\/app\/family\/proposals/);
  assert.match(family, /\/api\/app\/family\/proposal/);
  assert.match(family, /\/api\/app\/family\/archive/);
  assert.match(family, /payload.record_id/);
  assert.match(family, /payload.reunion_id/);
  assert.match(family, /payload.proposal_id/);
  assert.match(family, /payload.vote_id/);
  assert.match(family, /payload.expense_id/);
  assert.match(family, /Save reunion/);
  assert.match(family, /Save location proposal/);
  assert.match(family, /Save reunion RSVP/);
  assert.match(family, /Save reunion expense/);
  assert.match(family, /expense-ledger-form/);
  assert.match(family, /\/api\/app\/family\/reunions\/expenses\/ledger/);
  assert.match(family, /Save family proposal/);
  assert.match(family, /Save family record/);
  assert.match(family, /value="DIPLOMA"/);
  assert.match(family, /value="CERTIFICATE"/);
  assert.match(family, /value="ACCOMPLISHMENT"/);
  assert.match(family, /Metadata only/);
  assert.match(family, /No file is uploaded/);
  assert.match(family, /Charged no/);
  assert.match(family, /Payment is not moved/);
  assert.match(artisan, /Identity verification stays disabled/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments\/respond/);
  assert.match(artisan, /\/api\/app\/artisan\/submissions/);
  assert.match(artisan, /DECLINE/);
  assert.match(artisan, /REQUEST_HELP/);
  assert.match(artisan, /support_needed/);
  assert.match(artisan, /time_entries/);
  assert.match(artisan, /submission-history/);
  assert.match(artisan, /submission-list/);
  assert.match(artisan, /submission-command-read-form/);
  assert.match(artisan, /submission-queue-form/);
  assert.match(artisan, /\/api\/app\/artisan\/submissions\/queue/);
  assert.match(artisan, /review-list/);
  assert.match(artisan, /review-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/reviews\/open\?status=CHANGES_REQUIRED/);
  assert.match(artisan, /review-recorded-read-form/);
  assert.match(artisan, /review-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/reviews/);
  assert.match(artisan, /artifact-form/);
  assert.match(artisan, /submission-received-open-read-form/);
  assert.match(artisan, /submission-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/submissions\/open\?status=APPROVED/);
  assert.match(artisan, /artifact-recorded-read-form/);
  assert.match(artisan, /artifact-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts/);
  assert.match(artisan, /rights-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/rights-clear\/command\?request_id=/);
  assert.match(artisan, /The artifact command stays pending/);
  assert.match(artisan, /rights-clear-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/rights-clear/);
  assert.match(artisan, /publication-draft-form/);
  assert.match(artisan, /publication-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/publications/);
  assert.match(artisan, /content-review-form/);
  assert.match(artisan, /content-review-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/publications\/content-review/);
  assert.match(artisan, /publication-approve-form/);
  assert.match(artisan, /publication-approval-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/publications\/approve/);
  assert.match(artisan, /catalog-approve-form/);
  assert.match(artisan, /catalog-approval-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/publications\/catalog-approve/);
  assert.match(artisan, /Photos stay off/);
  assert.match(artisan, /assignment-list/);
  assert.match(artisan, /assignment-accept-read-form/);
  assert.match(artisan, /assignment-decline-command-read-form/);
  assert.match(artisan, /assignment-help-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments\/help\/command\?request_id=/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments\/decline\/command\?request_id=/);
  assert.match(artisan, /assignment-offer-form/);
  assert.match(artisan, /assignment-offered-open-read-form/);
  assert.match(artisan, /assignment-offer-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments\/open\?status=OFFERED/);
  assert.match(artisan, /assignment-offer-recorded-read-form/);
  assert.match(artisan, /assignment-offer-command-read-form/);
  assert.match(artisan, /assignment-decision-form/);
  assert.match(artisan, /assignment-decision-command-read-form/);
  assert.match(artisan, /assignment-owner-decline-command-read-form/);
  assert.match(artisan, /assignment-owner-help-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments\/owner-help\/command\?request_id=/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments\/owner-decline\/command\?request_id=/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments\/owner-decision/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments/);
  assert.match(artisan, /time-list/);
  assert.match(artisan, /time-draft-open-read-form/);
  assert.match(artisan, /time-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/times\/open\?status=DRAFT/);
  assert.match(artisan, /time-recorded-read-form/);
  assert.match(artisan, /time-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/assignments/);
  assert.match(artisan, /\/api\/app\/artisan\/times/);
  assert.match(artisan, /\/api\/app\/artisan\/submission/);
  assert.match(artisan, /\/api\/app\/artisan\/assignment/);
  assert.match(artisan, /\/api\/app\/artisan\/time/);
  assert.match(artisan, /assignment-history/);
  assert.match(artisan, /time-history/);
  assert.match(artisan, /time-form/);
  assert.match(artisan, /Record working hours/);
  assert.match(artisan, /help-form/);
  assert.match(artisan, /help-acknowledge-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/helps\/acknowledge\/command\?request_id=/);
  assert.match(artisan, /The summary stays hidden/);
  assert.match(artisan, /help-acknowledge-form/);
  assert.match(artisan, /\/api\/app\/artisan\/helps\/acknowledge/);
  assert.match(artisan, /Request coach help/);
  assert.match(artisan, /help-history/);
  assert.match(artisan, /help-list/);
  assert.match(artisan, /help-open-read-form/);
  assert.match(artisan, /help-recorded-read-form/);
  assert.match(artisan, /help-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/helps/);
  assert.match(artisan, /\/api\/app\/artisan\/help/);
  assert.match(artisan, /schedule-form/);
  assert.match(artisan, /Save schedule/);
  assert.match(artisan, /schedule-history/);
  assert.match(artisan, /schedule-list/);
  assert.match(artisan, /schedule-open-read-form/);
  assert.match(artisan, /schedule-recorded-read-form/);
  assert.match(artisan, /schedule-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/schedules/);
  assert.match(artisan, /\/api\/app\/artisan\/schedule/);
  assert.match(artisan, /profile-form/);
  assert.match(artisan, /artisan-profile-command-read-form/);
  assert.match(artisan, /artisan-workspace-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/workspace\/open\?privacy_level=PRIVATE/);
  assert.match(artisan, /artisan-profile-recorded-read-form/);
  assert.match(artisan, /Create private profile/);
  assert.match(artisan, /profile-history/);
  assert.match(artisan, /\/api\/app\/artisan\/profile/);
  assert.match(artisan, /assessment-form/);
  assert.match(artisan, /Save skill assessment/);
  assert.match(artisan, /assessment-history/);
  assert.match(artisan, /assessment-list/);
  assert.match(artisan, /assessment-open-read-form/);
  assert.match(artisan, /assessment-recorded-read-form/);
  assert.match(artisan, /assessment-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/assessments/);
  assert.match(artisan, /\/api\/app\/artisan\/assessment/);
  assert.match(artisan, /instruction-form/);
  assert.match(artisan, /Save instruction pack/);
  assert.match(artisan, /instruction-history/);
  assert.match(artisan, /instruction-list/);
  assert.match(artisan, /instruction-step-recorded-read-form/);
  assert.match(artisan, /instruction-recorded-read-form/);
  assert.match(artisan, /instruction-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/instructions/);
  assert.match(artisan, /\/api\/app\/artisan\/instruction/);
  assert.match(artisan, /assessment-submit-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/assessments\/submit\/command\?request_id=/);
  assert.match(artisan, /The notes stay hidden/);
  assert.match(artisan, /assessment-submit-form/);
  assert.match(artisan, /Submit assessment/);
  assert.match(artisan, /\/api\/app\/artisan\/assessments\/submit/);
  assert.match(artisan, /instruction-publish-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/instructions\/publish\/command\?request_id=/);
  assert.match(artisan, /The title and step text stay hidden/);
  assert.match(artisan, /instruction-publish-form/);
  assert.match(artisan, /Publish instruction pack/);
  assert.match(artisan, /\/api\/app\/artisan\/instructions\/publish/);
  assert.match(artisan, /schedule-change-recorded-read-form/);
  assert.match(artisan, /schedule-change-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/schedules\/changes\/command\?request_id=/);
  assert.match(artisan, /The reason and proposed times stay hidden/);
  assert.match(artisan, /schedule-change-form/);
  assert.match(artisan, /Request schedule change/);
  assert.match(artisan, /schedule-change-history/);
  assert.match(artisan, /\/api\/app\/artisan\/schedules\/changes/);
  assert.match(artisan, /\/api\/app\/artisan\/schedules\/change/);
  assert.match(artisan, /ability-form/);
  assert.match(artisan, /ability-open-read-form/);
  assert.match(artisan, /ability-recorded-read-form/);
  assert.match(artisan, /ability-command-read-form/);
  assert.match(artisan, /Link assignment ability/);
  assert.match(artisan, /ability-history/);
  assert.match(artisan, /\/api\/app\/artisan\/abilities/);
  assert.match(artisan, /\/api\/app\/artisan\/ability/);
  assert.match(artisan, /skills-program-form/);
  assert.match(artisan, /skills-program-open-read-form/);
  assert.match(artisan, /skills-program-recorded-read-form/);
  assert.match(artisan, /skills-program-command-read-form/);
  assert.match(artisan, /Publish skills program/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/programs/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/program/);
  assert.match(artisan, /skills-enroll-form/);
  assert.match(artisan, /skills-enrollment-open-read-form/);
  assert.match(artisan, /skills-enrollment-recorded-read-form/);
  assert.match(artisan, /skills-enrollment-command-read-form/);
  assert.match(artisan, /Enroll in skills program/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/enrollments/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/enrollment/);
  assert.match(artisan, /skills-module-form/);
  assert.match(artisan, /skills-module-open-read-form/);
  assert.match(artisan, /skills-module-recorded-read-form/);
  assert.match(artisan, /skills-module-command-read-form/);
  assert.match(artisan, /Add skills module/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/modules/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/module/);
  assert.match(artisan, /skills-progress-form/);
  assert.match(artisan, /skills-progress-open-read-form/);
  assert.match(artisan, /skills-progress-recorded-read-form/);
  assert.match(artisan, /skills-progress-command-read-form/);
  assert.match(artisan, /Record skills progress/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/progress/);
  assert.match(artisan, /\/api\/app\/artisan\/skills\/progress\/item/);
  assert.match(html, /\/app\/contractors/);
  assert.match(contractor, /\/api\/app\/contractor\/applications/);
  assert.match(contractor, /\/api\/app\/contractor\/application/);
  assert.match(contractor, /does not provide legal advice/);
  assert.match(contractor, /catholic_attestation/);
  assert.match(contractor, /seller_type/);
  assert.match(contractor, /application-result/);
  assert.match(contractor, /application-command-read-form/);
  assert.match(contractor, /application-open-read-form/);
  assert.match(contractor, /application-recorded-read-form/);
  assert.match(contractor, /\/api\/app\/contractor\/applications\/recorded\?request_id=/);
  assert.match(contractor, /data-app-state="empty"/);
  assert.match(contractor, /Live KYC is off/);
  assert.match(contractor, /\/api\/app\/contractor\/storefronts/);
  assert.match(contractor, /\/api\/app\/contractor\/storefront/);
  assert.match(contractor, /storefront-result/);
  assert.match(contractor, /storefront-command-read-form/);
  assert.match(contractor, /storefront-open-read-form/);
  assert.match(contractor, /storefront-recorded-read-form/);
  assert.match(contractor, /\/api\/app\/contractor\/storefronts\/recorded\?request_id=/);
  assert.match(contractor, /Save sandbox storefront/);
  assert.match(contractor, /\/api\/app\/contractor\/listings/);
  assert.match(contractor, /\/api\/app\/contractor\/listing/);
  assert.match(contractor, /listing-result/);
  assert.match(contractor, /listing-command-read-form/);
  assert.match(contractor, /listing-open-read-form/);
  assert.match(contractor, /listing-recorded-read-form/);
  assert.match(contractor, /\/api\/app\/contractor\/listings\/recorded\?request_id=/);
  assert.match(contractor, /Save sandbox description/);
  assert.match(contractor, /Photos and prices stay off/);
  assert.match(contractor, /\/api\/app\/contractor\/customizations/);
  assert.match(contractor, /\/api\/app\/contractor\/customization/);
  assert.match(contractor, /customization-result/);
  assert.match(contractor, /customization-command-read-form/);
  assert.match(contractor, /customization-open-read-form/);
  assert.match(contractor, /customization-recorded-read-form/);
  assert.match(contractor, /\/api\/app\/contractor\/customizations\/recorded\?request_id=/);
  assert.match(contractor, /Save sandbox customization/);
  assert.match(contractor, /\/api\/app\/contractor\/availabilities/);
  assert.match(contractor, /\/api\/app\/contractor\/availability/);
  assert.match(contractor, /availability-result/);
  assert.match(contractor, /availability-command-read-form/);
  assert.match(contractor, /availability-open-read-form/);
  assert.match(contractor, /availability-recorded-read-form/);
  assert.match(contractor, /\/api\/app\/contractor\/availabilities\/recorded\?request_id=/);
  assert.match(contractor, /Save sandbox availability/);
  assert.match(artisan, /payload.assignment_id/);
  assert.match(artisan, /independent-form/);
  assert.match(artisan, /independent-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/independent-agreements\/open\?status=DRAFT/);
  assert.match(artisan, /independent-recorded-read-form/);
  assert.match(artisan, /independent-command-read-form/);
  assert.match(artisan, /independent-catalog-command-read-form/);
  assert.match(artisan, /independent-list/);
  assert.match(artisan, /\/api\/app\/artisan\/independent-agreements/);
  assert.match(artisan, /Separate from employment/);
  assert.match(artisan, /recognition-consent-form/);
  assert.match(artisan, /recognition-consent-command-read-form/);
  assert.match(artisan, /recognition-list/);
  assert.match(artisan, /recognition-open-read-form/);
  assert.match(artisan, /recognition-recorded-read-form/);
  assert.match(artisan, /recognition-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/recognitions/);
  assert.match(artisan, /Ranking stays off/);
  assert.match(artisan, /portfolio-consent-form/);
  assert.match(artisan, /portfolio-consent-command-read-form/);
  assert.match(artisan, /portfolio-list/);
  assert.match(artisan, /portfolio-open-read-form/);
  assert.match(artisan, /portfolio-recorded-read-form/);
  assert.match(artisan, /portfolio-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/portfolio/);
  assert.match(artisan, /Files stay off/);
  assert.match(artisan, /benefits-list/);
  assert.match(artisan, /benefits-open-read-form/);
  assert.match(artisan, /benefits-recorded-read-form/);
  assert.match(artisan, /participant-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/participants\/open/);
  assert.match(artisan, /video-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/videos\/open/);
  assert.match(artisan, /video-recorded-read-form/);
  assert.match(artisan, /video-grant-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/videos\/grants\/open/);
  assert.match(artisan, /video-grant-recorded-read-form/);
  assert.match(artisan, /benefits-command-read-form/);
  assert.match(artisan, /referral-list/);
  assert.match(artisan, /referral-open-read-form/);
  assert.match(artisan, /referral-recorded-read-form/);
  assert.match(artisan, /referral-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/benefits\/referrals/);
  assert.match(artisan, /Eligibility is not decided/);
  assert.match(artisan, /\/api\/app\/artisan\/benefits/);
  assert.match(artisan, /Certainty claims stay off/);
  assert.match(artisan, /support-grant-list/);
  assert.match(artisan, /support-revoke-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/support-grants\/revoke\/command\?request_id=/);
  assert.match(artisan, /The subject stays hidden/);
  assert.match(artisan, /support-grant-recorded-read-form/);
  assert.match(artisan, /support-grant-command-read-form/);
  assert.match(artisan, /support-grants\/revoke/);
  assert.match(artisan, /support-grant-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/support-grants/);
  assert.match(artisan, /support-message-list/);
  assert.match(artisan, /support-message-recorded-read-form/);
  assert.match(artisan, /support-message-command-read-form/);
  assert.match(artisan, /support-message-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/support-messages/);
  assert.match(artisan, /arrangement-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/independent-arrangements\/open/);
  assert.match(artisan, /privacy-incident-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/privacy-incidents\/open/);
  assert.match(artisan, /sandbox-order-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/sandbox-orders\/open/);
  assert.match(artisan, /publication-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/publications\/open/);
  assert.match(artisan, /artifact-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/artifacts\/open/);
  assert.match(artisan, /agreement-open-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/agreements\/open/);
  assert.match(artisan, /agreement-recorded-read-form/);
  assert.match(artisan, /agreement-command-read-form/);
  assert.match(artisan, /earnings-list/);
  assert.match(artisan, /earnings-open-read-form/);
  assert.match(artisan, /earnings-recorded-read-form/);
  assert.match(artisan, /earnings-command-read-form/);
  assert.match(artisan, /earnings-approval-command-read-form/);
  assert.match(artisan, /earnings-approve-form/);
  assert.match(artisan, /earnings-ledger-form/);
  assert.match(artisan, /\/api\/app\/artisan\/earnings\/ledger/);
  assert.match(artisan, /\/api\/app\/artisan\/earnings\/approve/);
  assert.match(artisan, /\/api\/app\/artisan\/earnings/);
  assert.match(artisan, /Live payroll stays off/);
  assert.match(artisan, /template-list/);
  assert.match(artisan, /template-open-read-form/);
  assert.match(artisan, /template-recorded-read-form/);
  assert.match(artisan, /template-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/templates/);
  assert.match(artisan, /material-list/);
  assert.match(artisan, /material-open-read-form/);
  assert.match(artisan, /material-recorded-read-form/);
  assert.match(artisan, /material-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/materials/);
  assert.match(artisan, /incident-list/);
  assert.match(artisan, /incident-open-read-form/);
  assert.match(artisan, /incident-recorded-read-form/);
  assert.match(artisan, /incident-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/incidents/);
  assert.match(artisan, /Human appeal stays available/);
  assert.match(artisan, /application-list/);
  assert.match(artisan, /application-review-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/applications/);
  assert.match(artisan, /application-inquiry-form/);
  assert.match(artisan, /application-inquiry-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/inquiry/);
  assert.match(artisan, /Contact stays encrypted/);
  assert.match(artisan, /settlement-list/);
  assert.match(artisan, /settlement-open-read-form/);
  assert.match(artisan, /settlement-recorded-read-form/);
  assert.match(artisan, /settlement-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/settlements/);
  assert.match(artisan, /Live payment stays off/);
  assert.match(artisan, /progress-list/);
  assert.match(artisan, /work-progress-open-read-form/);
  assert.match(artisan, /work-progress-recorded-read-form/);
  assert.match(artisan, /progress-command-read-form/);
  assert.match(artisan, /\/api\/app\/artisan\/progress/);
  assert.match(artisan, /Public ranking stays off/);
  assert.match(market, /Test mode/);
  assert.match(market, /\/api\/app\/marketplace\/listings/);
  assert.match(market, /\/api\/app\/marketplace\/listing/);
  assert.match(market, /\/api\/app\/marketplace\/interest/);
  assert.match(market, /can_write/);
  assert.match(market, /interests/);
  assert.match(market, /listing-detail/);
  assert.match(market, /data-state="empty"/);
  assert.match(market, /storefront_key/);
  assert.match(market, /marketplace-listing-open-read-form/);
  assert.match(market, /marketplace-interest-open-read-form/);
  assert.match(market, /interest-command-read-form/);
  assert.match(market, /\/api\/app\/marketplace\/interest\/command\?request_id=/);
  assert.match(market, /The listing title and the interest stay hidden/);
  assert.match(market, /interest-detail/);
  assert.match(market, /interest_id/);
  assert.match(market, /Duplicate interest is refused/);
  assert.match(market, /listings-list/);
  assert.match(market, /listing-write/);
  assert.match(market, /Buyer TEST_ONLY write/);
  assert.match(market, /Save TEST_ONLY listing/);
  assert.match(market, /\/api\/app\/marketplace\/listings/);
  assert.match(market, /\/api\/app\/contractor\/catalog/);
  assert.match(market, /\/api\/app\/contractor\/catalog\/item/);
  assert.match(market, /\/api\/app\/contractor\/artists/);
  assert.match(market, /\/api\/app\/contractor\/seller/);
  assert.match(market, /vendor-catalog/);
  assert.match(market, /community-merchandise/);
  assert.match(market, /\/api\/app\/contractor\/community-merchandise/);
  assert.match(market, /Religious-community production is not attested/);
  assert.match(market, /Search independent religious artists/);
  assert.match(market, /Actual seller/);
  assert.match(market, /\/api\/app\/contractor\/protections/);
  assert.match(market, /buyer-protections/);
  assert.match(html, /\/app\/verified/);
  assert.match(html, /\/app\/accessibility/);
  assert.match(html, /\/app\/safeguarding/);
  assert.match(html, /\/app\/sacramental-records/);
  assert.match(html, /\/app\/catholic-charities/);
  assert.match(html, /\/app\/cyber-coach/);
  assert.match(html, /\/app\/support-toolkit/);
  assert.match(html, /\/app\/volunteer/);
  assert.match(verified, /\/api\/app\/verified\/checks/);
  assert.match(verified, /check-open-read-form/);
  assert.match(verified, /check-recorded-read-form/);
  assert.match(verified, /check-command-read-form/);
  assert.match(verified, /\/api\/app\/verified\/check/);
  assert.match(verified, /\/api\/app\/verified\/reviews/);
  assert.match(verified, /review-open-read-form/);
  assert.match(verified, /review-recorded-read-form/);
  assert.match(verified, /review-command-read-form/);
  assert.match(verified, /\/api\/app\/verified\/review/);
  assert.match(verified, /\/api\/app\/verified\/announcements/);
  assert.match(verified, /announcement-open-read-form/);
  assert.match(verified, /announcement-recorded-read-form/);
  assert.match(verified, /announcement-command-read-form/);
  assert.match(verified, /\/api\/app\/verified\/announcement/);
  assert.match(verified, /data-app-state="empty"/);
  assert.match(verified, /submitted_code/);
  assert.match(verified, /suspicion_class/);
  assert.match(verified, /can_register/);
  assert.match(accessibility, /\/api\/app\/accessibility\/parish/);
  assert.match(accessibility, /\/api\/app\/accessibility\/facts/);
  assert.match(accessibility, /fact-open-read-form/);
  assert.match(accessibility, /\/api\/app\/accessibility\/facts\/open\?parish_public_id=acc-parish-01&feature_category=ENTRANCE/);
  assert.match(accessibility, /fact-recorded-read-form/);
  assert.match(accessibility, /fact-command-read-form/);
  assert.match(accessibility, /\/api\/app\/accessibility\/fact/);
  assert.match(accessibility, /\/api\/app\/accessibility\/media/);
  assert.match(accessibility, /media-open-read-form/);
  assert.match(accessibility, /\/api\/app\/accessibility\/captions\/open\?caption_status=PUBLISHED/);
  assert.match(accessibility, /media-open-read-form/);
  assert.match(accessibility, /media-recorded-read-form/);
  assert.match(accessibility, /media-command-read-form/);
  assert.match(accessibility, /\/api\/app\/accessibility\/requests/);
  assert.match(accessibility, /accommodation-open-read-form/);
  assert.match(accessibility, /\/api\/app\/accessibility\/requests\/open\?status=SUBMITTED/);
  assert.match(accessibility, /accommodation-recorded-read-form/);
  assert.match(accessibility, /request-command-read-form/);
  assert.match(accessibility, /\/api\/app\/accessibility\/request/);
  assert.match(accessibility, /data-app-state="empty"/);
  assert.match(accessibility, /fact-result/);
  assert.match(accessibility, /media-result/);
  assert.match(accessibility, /request-result/);
  assert.match(accessibility, /IN_APP/);
  assert.match(accessibility, /Availability is not promised/);
  assert.match(accessibility, /\/api\/app\/accessibility\/parishes/);
  assert.match(accessibility, /\/api\/app\/accessibility\/captions/);
  assert.match(accessibility, /parish-directory/);
  assert.match(accessibility, /caption-catalog/);
  assert.match(accessibility, /This is website remaining PRD, not a listing of the Parish assistance mobile app/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(accessibility), false);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/reports/);
  assert.match(safeguarding, /safeguarding-report-open-read-form/);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/reports\/open\?concern_category=OTHER/);
  assert.match(safeguarding, /safeguarding-recorded-read-form/);
  assert.match(safeguarding, /report-command-read-form/);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/report/);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/resources/);
  assert.match(safeguarding, /safeguarding-resource-open-read-form/);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/resources\/open\?audience=PUBLIC/);
  assert.match(safeguarding, /safeguarding-resource-recorded-read-form/);
  assert.match(safeguarding, /resource-command-read-form/);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/resource/);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/referrals/);
  assert.match(safeguarding, /referral-command-read-form/);
  assert.match(safeguarding, /\/api\/app\/safeguarding\/referral/);
  assert.match(safeguarding, /If anyone is in immediate danger, contact local emergency services now/);
  assert.match(safeguarding, /data-app-state="empty"/);
  assert.match(safeguarding, /This is not the Parish assistance mobile app/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(safeguarding), false);
  assert.match(sacramental, /\/api\/app\/sacramental-records\/custodians/);
  assert.match(sacramental, /custodian-open-read-form/);
  assert.match(sacramental, /\/api\/app\/sacramental-records\/custodians\/open\?register_coverage=BAPTISM/);
  assert.match(sacramental, /custodian-recorded-read-form/);
  assert.match(sacramental, /custodian-command-read-form/);
  assert.match(sacramental, /\/api\/app\/sacramental-records\/custodian/);
  assert.match(sacramental, /\/api\/app\/sacramental-records\/requests/);
  assert.match(sacramental, /record-request-open-read-form/);
  assert.match(sacramental, /record-request-recorded-read-form/);
  assert.match(sacramental, /record-request-command-read-form/);
  assert.match(sacramental, /\/api\/app\/sacramental-records\/request/);
  assert.match(sacramental, /person_match_returned|Person match is not returned/);
  assert.match(sacramental, /data-app-state="empty"/);
  assert.match(sacramental, /Dispatch is not promised/);
  assert.match(sacramental, /Live KYC is off/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(sacramental), false);
  assert.match(charities, /\/api\/app\/catholic-charities/);
  assert.match(charities, /charity-open-read-form/);
  assert.match(charities, /charity-recorded-read-form/);
  assert.match(charities, /charity-command-read-form/);
  assert.match(charities, /\/api\/app\/catholic-charities\/charity/);
  assert.match(charities, /\/api\/app\/catholic-charities\/programs/);
  assert.match(charities, /charity-program-open-read-form/);
  assert.match(charities, /charity-program-recorded-read-form/);
  assert.match(charities, /program-command-read-form/);
  assert.match(charities, /\/api\/app\/catholic-charities\/program/);
  assert.match(charities, /\/api\/app\/catholic-charities\/comparisons/);
  assert.match(charities, /charity-comparison-open-read-form/);
  assert.match(charities, /charity-comparison-recorded-read-form/);
  assert.match(charities, /comparison-command-read-form/);
  assert.match(charities, /\/api\/app\/catholic-charities\/comparison/);
  assert.match(charities, /\/api\/app\/catholic-charities\/inquiries/);
  assert.match(charities, /charity-inquiry-open-read-form/);
  assert.match(charities, /charity-inquiry-recorded-read-form/);
  assert.match(charities, /inquiry-command-read-form/);
  assert.match(charities, /\/api\/app\/catholic-charities\/inquiry/);
  assert.match(charities, /Aid is not promised/);
  assert.match(charities, /Eligibility is not guaranteed/);
  assert.match(charities, /Live payment is off/);
  assert.match(charities, /data-app-state="empty"/);
  assert.match(charities, /IN_APP/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(charities), false);
  assert.match(cyber, /\/api\/app\/cyber-coach\/modules/);
  assert.match(cyber, /cyber-module-open-read-form/);
  assert.match(cyber, /cyber-module-recorded-read-form/);
  assert.match(cyber, /module-command-read-form/);
  assert.match(cyber, /\/api\/app\/cyber-coach\/module/);
  assert.match(cyber, /\/api\/app\/cyber-coach\/guidance/);
  assert.match(cyber, /cyber-guidance-open-read-form/);
  assert.match(cyber, /cyber-guidance-recorded-read-form/);
  assert.match(cyber, /guidance-command-read-form/);
  assert.match(cyber, /\/api\/app\/cyber-coach\/guide/);
  assert.match(cyber, /\/api\/app\/cyber-coach\/checks/);
  assert.match(cyber, /cyber-check-open-read-form/);
  assert.match(cyber, /cyber-check-recorded-read-form/);
  assert.match(cyber, /check-command-read-form/);
  assert.match(cyber, /\/api\/app\/cyber-coach\/check/);
  assert.match(cyber, /This does not guarantee a message is safe/);
  assert.match(cyber, /Live email is off/);
  assert.match(cyber, /Automated account action is off/);
  assert.match(cyber, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(cyber), false);
  assert.match(toolkit, /\/api\/app\/support-toolkit\/resources/);
  assert.match(toolkit, /toolkit-resource-open-read-form/);
  assert.match(toolkit, /toolkit-resource-recorded-read-form/);
  assert.match(toolkit, /resource-command-read-form/);
  assert.match(toolkit, /\/api\/app\/support-toolkit\/resource/);
  assert.match(toolkit, /\/api\/app\/support-toolkit\/guides/);
  assert.match(toolkit, /toolkit-guide-open-read-form/);
  assert.match(toolkit, /toolkit-guide-recorded-read-form/);
  assert.match(toolkit, /guide-command-read-form/);
  assert.match(toolkit, /toolkit-support-open-read-form/);
  assert.match(toolkit, /toolkit-support-recorded-read-form/);
  assert.match(toolkit, /request-command-read-form/);
  assert.match(toolkit, /\/api\/app\/support-toolkit\/guide/);
  assert.match(toolkit, /\/api\/app\/support-toolkit\/requests/);
  assert.match(toolkit, /\/api\/app\/support-toolkit\/request/);
  assert.match(toolkit, /Safety is not guaranteed/);
  assert.match(toolkit, /Dispatch is not promised/);
  assert.match(toolkit, /Live email is off/);
  assert.match(toolkit, /Anonymity is not promised/);
  assert.match(toolkit, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(toolkit, /data-app-state="empty"/);
  assert.match(toolkit, /IN_APP/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(toolkit), false);
  assert.match(volunteer, /\/api\/app\/volunteer\/applications/);
  assert.match(volunteer, /volunteer-application-open-read-form/);
  assert.match(volunteer, /volunteer-application-recorded-read-form/);
  assert.match(volunteer, /application-command-read-form/);
  assert.match(volunteer, /volunteer-training-open-read-form/);
  assert.match(volunteer, /volunteer-training-recorded-read-form/);
  assert.match(volunteer, /training-command-read-form/);
  assert.match(volunteer, /volunteer-completion-open-read-form/);
  assert.match(volunteer, /completion-command-read-form/);
  assert.match(volunteer, /volunteer-notice-open-read-form/);
  assert.match(volunteer, /volunteer-notice-recorded-read-form/);
  assert.match(volunteer, /notification-command-read-form/);
  assert.match(volunteer, /\/api\/app\/volunteer\/application/);
  assert.match(volunteer, /\/api\/app\/volunteer\/training/);
  assert.match(volunteer, /\/api\/app\/volunteer\/module/);
  assert.match(volunteer, /\/api\/app\/volunteer\/completions/);
  assert.match(volunteer, /\/api\/app\/volunteer\/completion/);
  assert.match(volunteer, /\/api\/app\/volunteer\/notifications/);
  assert.match(volunteer, /\/api\/app\/volunteer\/notification/);
  assert.match(volunteer, /Safeguarding is not guaranteed/);
  assert.match(volunteer, /Live email is off/);
  assert.match(volunteer, /Email is not sent/);
  assert.match(volunteer, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(volunteer, /data-app-state="empty"/);
  assert.match(volunteer, /IN_APP/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(volunteer), false);
  assert.match(factChecker, /\/api\/app\/fact-checker\/claims/);
  assert.match(factChecker, /fact-claim-open-read-form/);
  assert.match(factChecker, /fact-claim-recorded-read-form/);
  assert.match(factChecker, /claim-command-read-form/);
  assert.match(factChecker, /\/api\/app\/fact-checker\/claim/);
  assert.match(factChecker, /\/api\/app\/fact-checker\/sources/);
  assert.match(factChecker, /fact-source-open-read-form/);
  assert.match(factChecker, /fact-source-recorded-read-form/);
  assert.match(factChecker, /source-command-read-form/);
  assert.match(factChecker, /\/api\/app\/fact-checker\/source/);
  assert.match(factChecker, /\/api\/app\/fact-checker\/reviews/);
  assert.match(factChecker, /review-command-read-form/);
  assert.match(factChecker, /\/api\/app\/fact-checker\/review/);
  assert.match(factChecker, /This is not autonomous theology/);
  assert.match(factChecker, /Software has no teaching authority/);
  assert.match(factChecker, /AI is not authorized/);
  assert.match(factChecker, /Claims stay private/);
  assert.match(factChecker, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(factChecker, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(factChecker), false);
  assert.match(ethics, /\/api\/app\/ethics\/projects/);
  assert.match(ethics, /ethics-project-open-read-form/);
  assert.match(ethics, /ethics-project-recorded-read-form/);
  assert.match(ethics, /project-command-read-form/);
  assert.match(ethics, /\/api\/app\/ethics\/project/);
  assert.match(ethics, /\/api\/app\/ethics\/documents/);
  assert.match(ethics, /ethics-document-open-read-form/);
  assert.match(ethics, /ethics-document-recorded-read-form/);
  assert.match(ethics, /document-command-read-form/);
  assert.match(ethics, /\/api\/app\/ethics\/document/);
  assert.match(ethics, /\/api\/app\/ethics\/comparisons/);
  assert.match(ethics, /ethics-comparison-open-read-form/);
  assert.match(ethics, /ethics-comparison-recorded-read-form/);
  assert.match(ethics, /comparison-command-read-form/);
  assert.match(ethics, /\/api\/app\/ethics\/comparison/);
  assert.match(ethics, /This is not autonomous theology/);
  assert.match(ethics, /Software has no teaching authority/);
  assert.match(ethics, /Personalized advice is refused/);
  assert.match(ethics, /Unresolved conflict blocks publication/);
  assert.match(ethics, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(ethics, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(ethics), false);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/requests/);
  assert.match(scheduling, /preparation-recorded-read-form/);
  assert.match(scheduling, /scheduling-appointment-recorded-read-form/);
  assert.match(scheduling, /request-command-read-form/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/request/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/offerings/);
  assert.match(scheduling, /scheduling-offering-open-read-form/);
  assert.match(scheduling, /scheduling-offering-recorded-read-form/);
  assert.match(scheduling, /offering-command-read-form/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/offering/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/preparation/);
  assert.match(scheduling, /prep-command-read-form/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/item/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/offers/);
  assert.match(scheduling, /offer-recorded-read-form/);
  assert.match(scheduling, /offer-command-read-form/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/offer/);
  assert.match(scheduling, /\/api\/app\/sacramental-scheduling\/accept/);
  assert.match(scheduling, /accept-command-read-form/);
  assert.match(scheduling, /Appointment is not implied/);
  assert.match(scheduling, /Eligibility is not implied/);
  assert.match(scheduling, /Live email is off/);
  assert.match(scheduling, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(scheduling, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(scheduling), false);
  assert.match(tribunal, /\/api\/app\/tribunal\/cases/);
  assert.match(tribunal, /tribunal-case-open-read-form/);
  assert.match(tribunal, /tribunal-case-recorded-read-form/);
  assert.match(tribunal, /case-command-read-form/);
  assert.match(tribunal, /\/api\/app\/tribunal\/case/);
  assert.match(tribunal, /\/api\/app\/tribunal\/grants/);
  assert.match(tribunal, /tribunal-grant-open-read-form/);
  assert.match(tribunal, /tribunal-grant-recorded-read-form/);
  assert.match(tribunal, /grant-command-read-form/);
  assert.match(tribunal, /\/api\/app\/tribunal\/documents/);
  assert.match(tribunal, /tribunal-document-open-read-form/);
  assert.match(tribunal, /tribunal-document-recorded-read-form/);
  assert.match(tribunal, /document-command-read-form/);
  assert.match(tribunal, /\/api\/app\/tribunal\/document/);
  assert.match(tribunal, /\/api\/app\/tribunal\/events/);
  assert.match(tribunal, /event-recorded-read-form/);
  assert.match(tribunal, /event-command-read-form/);
  assert.match(tribunal, /\/api\/app\/tribunal\/event/);
  assert.match(tribunal, /Filings stay private/);
  assert.match(tribunal, /Canonical outcome is not implied/);
  assert.match(tribunal, /Live email is off/);
  assert.match(tribunal, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(tribunal, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(tribunal), false);
  assert.match(translation, /\/api\/app\/translation\/sources/);
  assert.match(translation, /translation-source-open-read-form/);
  assert.match(translation, /translation-source-recorded-read-form/);
  assert.match(translation, /source-command-read-form/);
  assert.match(translation, /\/api\/app\/translation\/source/);
  assert.match(translation, /\/api\/app\/translation\/projects/);
  assert.match(translation, /project-command-read-form/);
  assert.match(translation, /\/api\/app\/translation\/project/);
  assert.match(translation, /\/api\/app\/translation\/terms/);
  assert.match(translation, /translation-term-open-read-form/);
  assert.match(translation, /translation-term-recorded-read-form/);
  assert.match(translation, /term-command-read-form/);
  assert.match(translation, /\/api\/app\/translation\/issues/);
  assert.match(translation, /issue-command-read-form/);
  assert.match(translation, /\/api\/app\/translation\/resolve/);
  assert.match(translation, /resolve-command-read-form/);
  assert.match(translation, /Machine output is never approved/);
  assert.match(translation, /This is not autonomous theology/);
  assert.match(translation, /Software has no teaching authority/);
  assert.match(translation, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(translation, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(translation), false);
  assert.match(healthcare, /\/api\/app\/healthcare-ethics\/projects/);
  assert.match(healthcare, /health-project-open-read-form/);
  assert.match(healthcare, /health-project-recorded-read-form/);
  assert.match(healthcare, /health-project-command-read-form/);
  assert.match(healthcare, /\/api\/app\/healthcare-ethics\/project/);
  assert.match(healthcare, /\/api\/app\/healthcare-ethics\/directives/);
  assert.match(healthcare, /health-directive-open-read-form/);
  assert.match(healthcare, /health-directive-recorded-read-form/);
  assert.match(healthcare, /directive-command-read-form/);
  assert.match(healthcare, /\/api\/app\/healthcare-ethics\/directive/);
  assert.match(healthcare, /\/api\/app\/healthcare-ethics\/findings/);
  assert.match(healthcare, /finding-command-read-form/);
  assert.match(healthcare, /\/api\/app\/healthcare-ethics\/finding/);
  assert.match(healthcare, /This is not clinical advice/);
  assert.match(healthcare, /This is not autonomous theology/);
  assert.match(healthcare, /Software has no teaching authority/);
  assert.match(healthcare, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(healthcare, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(healthcare), false);
  assert.match(ocia, /\/api\/app\/ocia\/topics/);
  assert.match(ocia, /ocia-topic-open-read-form/);
  assert.match(ocia, /ocia-topic-recorded-read-form/);
  assert.match(ocia, /topic-command-read-form/);
  assert.match(ocia, /\/api\/app\/ocia\/topic/);
  assert.match(ocia, /\/api\/app\/ocia\/programs/);
  assert.match(ocia, /ocia-program-open-read-form/);
  assert.match(ocia, /ocia-program-recorded-read-form/);
  assert.match(ocia, /program-command-read-form/);
  assert.match(ocia, /\/api\/app\/ocia\/program/);
  assert.match(ocia, /\/api\/app\/ocia\/plans/);
  assert.match(ocia, /clear-command-read-form/);
  assert.match(ocia, /\/api\/app\/ocia\/plans\/clear\/command\?request_id=/);
  assert.match(ocia, /The plan command stays active/);
  assert.match(ocia, /ocia-plan-open-read-form/);
  assert.match(ocia, /ocia-plan-recorded-read-form/);
  assert.match(ocia, /plan-command-read-form/);
  assert.match(ocia, /\/api\/app\/ocia\/inquiries/);
  assert.match(ocia, /ocia-inquiry-open-read-form/);
  assert.match(ocia, /ocia-inquiry-recorded-read-form/);
  assert.match(ocia, /inquiry-command-read-form/);
  assert.match(ocia, /Faith is never inferred/);
  assert.match(ocia, /Enrollment is not automatic/);
  assert.match(ocia, /This is not autonomous theology/);
  assert.match(ocia, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(ocia, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(ocia), false);
  assert.match(triage, /\/api\/app\/assistance-triage\/requests/);
  assert.match(triage, /triage-request-open-read-form/);
  assert.match(triage, /triage-request-recorded-read-form/);
  assert.match(triage, /request-command-read-form/);
  assert.match(triage, /\/api\/app\/assistance-triage\/request/);
  assert.match(triage, /\/api\/app\/assistance-triage\/ministries/);
  assert.match(triage, /triage-ministry-open-read-form/);
  assert.match(triage, /triage-ministry-recorded-read-form/);
  assert.match(triage, /ministry-command-read-form/);
  assert.match(triage, /decision-recorded-read-form/);
  assert.match(triage, /decision-command-read-form/);
  assert.match(triage, /\/api\/app\/assistance-triage\/referrals/);
  assert.match(triage, /triage-referral-open-read-form/);
  assert.match(triage, /referral-recorded-read-form/);
  assert.match(triage, /referral-command-read-form/);
  assert.match(triage, /decide-command-read-form/);
  assert.match(triage, /Aid is not promised/);
  assert.match(triage, /This is not emergency dispatch/);
  assert.match(triage, /This is not autonomous theology/);
  assert.match(triage, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(triage, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(triage), false);
  assert.match(accommodate, /\/api\/app\/disability-accommodation\/profiles/);
  assert.match(accommodate, /accommodate-profile-open-read-form/);
  assert.match(accommodate, /accommodate-profile-recorded-read-form/);
  assert.match(accommodate, /profile-command-read-form/);
  assert.match(accommodate, /\/api\/app\/disability-accommodation\/profile/);
  assert.match(accommodate, /\/api\/app\/disability-accommodation\/requests/);
  assert.match(accommodate, /accommodation-request-open-read-form/);
  assert.match(accommodate, /accommodation-request-recorded-read-form/);
  assert.match(accommodate, /request-command-read-form/);
  assert.match(accommodate, /plan-recorded-read-form/);
  assert.match(accommodate, /plan-command-read-form/);
  assert.match(accommodate, /appeal-command-read-form/);
  assert.match(accommodate, /accommodate-resource-open-read-form/);
  assert.match(accommodate, /accommodate-resource-recorded-read-form/);
  assert.match(accommodate, /resource-command-read-form/);
  assert.match(accommodate, /\/api\/app\/disability-accommodation\/resources/);
  assert.match(accommodate, /Diagnosis is not captured/);
  assert.match(accommodate, /This is not autonomous theology/);
  assert.match(accommodate, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(accommodate, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(accommodate), false);
  assert.match(finance, /\/api\/app\/financial-integrity\/funds/);
  assert.match(finance, /finance-fund-open-read-form/);
  assert.match(finance, /finance-fund-recorded-read-form/);
  assert.match(finance, /fund-command-read-form/);
  assert.match(finance, /batch-command-read-form/);
  assert.match(finance, /report-command-read-form/);
  assert.match(finance, /finance-anomaly-open-read-form/);
  assert.match(finance, /finance-anomaly-recorded-read-form/);
  assert.match(finance, /anomaly-command-read-form/);
  assert.match(finance, /resolve-command-read-form/);
  assert.match(finance, /fund-activity-form/);
  assert.match(finance, /\/api\/app\/financial-integrity\/fund\/activity/);
  assert.match(finance, /\/api\/app\/financial-integrity\/batches/);
  assert.match(finance, /\/api\/app\/financial-integrity\/reports/);
  assert.match(finance, /\/api\/app\/financial-integrity\/anomalies/);
  assert.match(finance, /Money is not moved/);
  assert.match(finance, /This is not live payment/);
  assert.match(finance, /This is not autonomous theology/);
  assert.match(finance, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(finance, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(finance), false);
  assert.match(ecumenical, /\/api\/app\/ecumenical-research\/projects/);
  assert.match(ecumenical, /\/api\/app\/ecumenical-research\/project/);
  assert.match(ecumenical, /\/api\/app\/ecumenical-research\/sources/);
  assert.match(ecumenical, /\/api\/app\/ecumenical-research\/reviews/);
  assert.match(ecumenical, /Ranking is not allowed/);
  assert.match(ecumenical, /ecumenical-project-open-read-form/);
  assert.match(ecumenical, /ecumenical-project-recorded-read-form/);
  assert.match(ecumenical, /project-command-read-form/);
  assert.match(ecumenical, /ecumenical-source-open-read-form/);
  assert.match(ecumenical, /ecumenical-source-recorded-read-form/);
  assert.match(ecumenical, /source-command-read-form/);
  assert.match(ecumenical, /review-command-read-form/);
  assert.match(ecumenical, /This is not autonomous theology/);
  assert.match(ecumenical, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(ecumenical, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(ecumenical), false);
  assert.match(literacy, /\/api\/app\/ai-literacy\/courses/);
  assert.match(literacy, /\/api\/app\/ai-literacy\/course/);
  assert.match(literacy, /\/api\/app\/ai-literacy\/lessons/);
  assert.match(literacy, /\/api\/app\/ai-literacy\/exercises/);
  assert.match(literacy, /\/api\/app\/ai-literacy\/attempts/);
  assert.match(literacy, /Synthetic data only/);
  assert.match(literacy, /literacy-course-open-read-form/);
  assert.match(literacy, /literacy-course-recorded-read-form/);
  assert.match(literacy, /course-command-read-form/);
  assert.match(literacy, /literacy-lesson-open-read-form/);
  assert.match(literacy, /literacy-lesson-recorded-read-form/);
  assert.match(literacy, /lesson-command-read-form/);
  assert.match(literacy, /literacy-exercise-open-read-form/);
  assert.match(literacy, /literacy-exercise-recorded-read-form/);
  assert.match(literacy, /exercise-command-read-form/);
  assert.match(literacy, /literacy-attempt-open-read-form/);
  assert.match(literacy, /literacy-attempt-recorded-read-form/);
  assert.match(literacy, /attempt-command-read-form/);
  assert.match(literacy, /This is not autonomous theology/);
  assert.match(literacy, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(literacy, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(literacy), false);
  assert.match(institute, /\/api\/app\/institute-knowledge\/institutes/);
  assert.match(institute, /religious-institute-open-read-form/);
  assert.match(institute, /religious-institute-recorded-read-form/);
  assert.match(institute, /institute-command-read-form/);
  assert.match(institute, /archive-collection-open-read-form/);
  assert.match(institute, /archive-collection-recorded-read-form/);
  assert.match(institute, /collection-command-read-form/);
  assert.match(institute, /archive-record-open-read-form/);
  assert.match(institute, /archive-record-recorded-read-form/);
  assert.match(institute, /record-command-read-form/);
  assert.match(institute, /restricted-record-command-read-form/);
  assert.match(institute, /knowledge-contribution-open-read-form/);
  assert.match(institute, /knowledge-contribution-recorded-read-form/);
  assert.match(institute, /contribution-command-read-form/);
  assert.match(institute, /preservation-recorded-read-form/);
  assert.match(institute, /preservation-command-read-form/);
  assert.match(institute, /\/api\/app\/institute-knowledge\/institute/);
  assert.match(institute, /\/api\/app\/institute-knowledge\/records/);
  assert.match(institute, /\/api\/app\/institute-knowledge\/contributions/);
  assert.match(institute, /\/api\/app\/institute-knowledge\/preservation/);
  assert.match(institute, /Text metadata only/);
  assert.match(institute, /This is not vault storage/);
  assert.match(institute, /This is not autonomous theology/);
  assert.match(institute, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(institute, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(institute), false);
  assert.match(crisis, /\/api\/app\/crisis-coordination\/reports/);
  assert.match(crisis, /crisis-report-open-read-form/);
  assert.match(crisis, /crisis-report-recorded-read-form/);
  assert.match(crisis, /report-command-read-form/);
  assert.match(crisis, /incident-command-read-form/);
  assert.match(crisis, /crisis-alert-open-read-form/);
  assert.match(crisis, /alert-command-read-form/);
  assert.match(crisis, /crisis-task-open-read-form/);
  assert.match(crisis, /task-command-read-form/);
  assert.match(crisis, /\/api\/app\/crisis-coordination\/report/);
  assert.match(crisis, /\/api\/app\/crisis-coordination\/incidents/);
  assert.match(crisis, /\/api\/app\/crisis-coordination\/alerts/);
  assert.match(crisis, /\/api\/app\/crisis-coordination\/tasks/);
  assert.match(crisis, /This system does not dispatch responders/);
  assert.match(crisis, /This is not live email/);
  assert.match(crisis, /This is not autonomous theology/);
  assert.match(crisis, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(crisis, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(crisis), false);
  assert.match(clergy, /\/api\/app\/clergy-office\/offices/);
  assert.match(clergy, /clergy-office-open-read-form/);
  assert.match(clergy, /clergy-office-recorded-read-form/);
  assert.match(clergy, /office-command-read-form/);
  assert.match(clergy, /clergy-appointment-open-read-form/);
  assert.match(clergy, /clergy-appointment-recorded-read-form/);
  assert.match(clergy, /appointment-command-read-form/);
  assert.match(clergy, /offer-recorded-read-form/);
  assert.match(clergy, /offer-command-read-form/);
  assert.match(clergy, /accept-command-read-form/);
  assert.match(clergy, /clergy-correspondence-open-read-form/);
  assert.match(clergy, /clergy-correspondence-recorded-read-form/);
  assert.match(clergy, /correspondence-command-read-form/);
  assert.match(clergy, /draft-command-read-form/);
  assert.match(clergy, /clergy-task-open-read-form/);
  assert.match(clergy, /clergy-task-recorded-read-form/);
  assert.match(clergy, /task-command-read-form/);
  assert.match(clergy, /\/api\/app\/clergy-office\/office/);
  assert.match(clergy, /\/api\/app\/clergy-office\/appointments/);
  assert.match(clergy, /\/api\/app\/clergy-office\/offers/);
  assert.match(clergy, /\/api\/app\/clergy-office\/correspondence/);
  assert.match(clergy, /\/api\/app\/clergy-office\/drafts/);
  assert.match(clergy, /Confession content is not collected/);
  assert.match(clergy, /Drafts cannot send autonomously/);
  assert.match(clergy, /This is not live email/);
  assert.match(clergy, /This is not autonomous theology/);
  assert.match(clergy, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(clergy, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(clergy), false);
  assert.match(seminary, /\/api\/app\/seminary-formation\/programs/);
  assert.match(seminary, /seminary-program-open-read-form/);
  assert.match(seminary, /seminary-program-recorded-read-form/);
  assert.match(seminary, /program-command-read-form/);
  assert.match(seminary, /seminary-enrollment-open-read-form/);
  assert.match(seminary, /seminary-enrollment-recorded-read-form/);
  assert.match(seminary, /enrollment-command-read-form/);
  assert.match(seminary, /seminary-module-open-read-form/);
  assert.match(seminary, /seminary-module-recorded-read-form/);
  assert.match(seminary, /module-command-read-form/);
  assert.match(seminary, /seminary-assignment-open-read-form/);
  assert.match(seminary, /seminary-assignment-recorded-read-form/);
  assert.match(seminary, /assignment-command-read-form/);
  assert.match(seminary, /submission-command-read-form/);
  assert.match(seminary, /review-command-read-form/);
  assert.match(seminary, /seminary-resource-open-read-form/);
  assert.match(seminary, /seminary-resource-recorded-read-form/);
  assert.match(seminary, /resource-command-read-form/);
  assert.match(seminary, /\/api\/app\/seminary-formation\/program/);
  assert.match(seminary, /\/api\/app\/seminary-formation\/enrollments/);
  assert.match(seminary, /\/api\/app\/seminary-formation\/assignments/);
  assert.match(seminary, /\/api\/app\/seminary-formation\/submissions/);
  assert.match(seminary, /\/api\/app\/seminary-formation\/reviews/);
  assert.match(seminary, /id="seminary-review-open-read-form"/);
  assert.match(seminary, /\/api\/app\/seminary-formation\/reviews\/open/);
  assert.match(seminary, /\/api\/app\/seminary-formation\/resources/);
  assert.match(seminary, /Confession, spiritual-direction, and vocation-score content is not collected/);
  assert.match(seminary, /AI cannot complete formation evaluation/);
  assert.match(seminary, /This is not live email/);
  assert.match(seminary, /This is not autonomous theology/);
  assert.match(seminary, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(seminary, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(seminary), false);
  assert.match(archive, /\/api\/app\/archive-verification\/archives/);
  assert.match(archive, /archive-open-read-form/);
  assert.match(archive, /archive-recorded-read-form/);
  assert.match(archive, /archive-command-read-form/);
  assert.match(archive, /archive-document-open-read-form/);
  assert.match(archive, /archive-document-recorded-read-form/);
  assert.match(archive, /document-command-read-form/);
  assert.match(archive, /archive-segment-recorded-read-form/);
  assert.match(archive, /archive-segment-open-read-form/);
  assert.match(archive, /segment-command-read-form/);
  assert.match(archive, /verify-command-read-form/);
  assert.match(archive, /inconsistency-open-read-form/);
  assert.match(archive, /inconsistency-command-read-form/);
  assert.match(archive, /classify-command-read-form/);
  assert.match(archive, /\/api\/app\/archive-verification\/archive/);
  assert.match(archive, /\/api\/app\/archive-verification\/documents/);
  assert.match(archive, /\/api\/app\/archive-verification\/segments/);
  assert.match(archive, /\/api\/app\/archive-verification\/verify/);
  assert.match(archive, /\/api\/app\/archive-verification\/inconsistencies/);
  assert.match(archive, /OCR drafts cannot publish/);
  assert.match(archive, /Restricted records do not leak/);
  assert.match(archive, /never presented as fact before review/);
  assert.match(archive, /This is not live email/);
  assert.match(archive, /This is not autonomous theology/);
  assert.match(archive, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(archive, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(archive), false);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/sites/);
  assert.match(heritage, /heritage-site-open-read-form/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/sites\/open\?status=DRAFT/);
  assert.match(heritage, /heritage-site-recorded-read-form/);
  assert.match(heritage, /site-command-read-form/);
  assert.match(heritage, /heritage-artifact-open-read-form/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/artifacts\/open\?status=DRAFT/);
  assert.match(heritage, /heritage-artifact-recorded-read-form/);
  assert.match(heritage, /artifact-command-read-form/);
  assert.match(heritage, /heritage-need-open-read-form/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/needs\/open\?status=REPORTED/);
  assert.match(heritage, /heritage-need-recorded-read-form/);
  assert.match(heritage, /need-command-read-form/);
  assert.match(heritage, /transition-command-read-form/);
  assert.match(heritage, /heritage-inventory-open-read-form/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/inventories\/open\?status=OPEN/);
  assert.match(heritage, /heritage-inventory-recorded-read-form/);
  assert.match(heritage, /inventory-command-read-form/);
  assert.match(heritage, /heritage-entry-open-read-form/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/entries\/open\?custody_state=PRESENT/);
  assert.match(heritage, /heritage-entry-recorded-read-form/);
  assert.match(heritage, /entry-command-read-form/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/site/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/artifacts/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/needs/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/transition/);
  assert.match(heritage, /\/api\/app\/heritage-preservation\/inventories/);
  assert.match(heritage, /Restricted locations do not leak/);
  assert.match(heritage, /Models cannot determine treatment or safety/);
  assert.match(heritage, /Snapshots are never rewritten/);
  assert.match(heritage, /This is not live email/);
  assert.match(heritage, /This is not autonomous theology/);
  assert.match(heritage, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(heritage, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(heritage), false);
  assert.match(curia, /\/api\/app\/curial-drafting\/matters/);
  assert.match(curia, /curial-matter-open-read-form/);
  assert.match(curia, /\/api\/app\/curial-drafting\/matters\/open\?status=OPEN/);
  assert.match(curia, /curial-matter-recorded-read-form/);
  assert.match(curia, /matter-command-read-form/);
  assert.match(curia, /curial-draft-open-read-form/);
  assert.match(curia, /\/api\/app\/curial-drafting\/drafts\/open\?status=DRAFT/);
  assert.match(curia, /draft-command-read-form/);
  assert.match(curia, /curial-revision-open-read-form/);
  assert.match(curia, /\/api\/app\/curial-drafting\/revisions\/open\?status=RECORDED/);
  assert.match(curia, /curial-revision-recorded-read-form/);
  assert.match(curia, /revision-command-read-form/);
  assert.match(curia, /curial-precedent-open-read-form/);
  assert.match(curia, /\/api\/app\/curial-drafting\/precedents\/open\?status=PUBLISHED/);
  assert.match(curia, /curial-precedent-recorded-read-form/);
  assert.match(curia, /precedent-command-read-form/);
  assert.match(curia, /finding-open-read-form/);
  assert.match(curia, /\/api\/app\/curial-drafting\/findings\/open\?status=OPEN/);
  assert.match(curia, /finding-recorded-read-form/);
  assert.match(curia, /finding-command-read-form/);
  assert.match(curia, /resolve-command-read-form/);
  assert.match(curia, /\/api\/app\/curial-drafting\/matter/);
  assert.match(curia, /\/api\/app\/curial-drafting\/drafts/);
  assert.match(curia, /\/api\/app\/curial-drafting\/revisions/);
  assert.match(curia, /\/api\/app\/curial-drafting\/precedents/);
  assert.match(curia, /\/api\/app\/curial-drafting\/findings/);
  assert.match(curia, /Drafts are never represented as issued/);
  assert.match(curia, /Precedents are never a binding determination/);
  assert.match(curia, /This is not live email/);
  assert.match(curia, /This is not autonomous theology/);
  assert.match(curia, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(curia, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(curia), false);
  assert.match(rights, /archive-rights-work-open-read-form/);
  assert.match(rights, /\/api\/app\/archive-rights\/works\/open\?status=REGISTERED/);
  assert.match(rights, /archive-rights-work-recorded-read-form/);
  assert.match(rights, /work-command-read-form/);
  assert.match(rights, /assertion-command-read-form/);
  assert.match(rights, /evidence-open-read-form/);
  assert.match(rights, /\/api\/app\/archive-rights\/evidence\/open\?status=RECORDED/);
  assert.match(rights, /evidence-recorded-read-form/);
  assert.match(rights, /evidence-command-read-form/);
  assert.match(rights, /review-command-read-form/);
  assert.match(rights, /permission-open-read-form/);
  assert.match(rights, /\/api\/app\/archive-rights\/permissions\/open\?status=SUBMITTED/);
  assert.match(rights, /permission-recorded-read-form/);
  assert.match(rights, /permission-command-read-form/);
  assert.match(rights, /message-recorded-read-form/);
  assert.match(rights, /message-command-read-form/);
  assert.match(rights, /decide-command-read-form/);
  assert.match(rights, /archive-rights-license-open-read-form/);
  assert.match(rights, /\/api\/app\/archive-rights\/licenses\/open\?status=DRAFT/);
  assert.match(rights, /archive-rights-license-recorded-read-form/);
  assert.match(rights, /license-command-read-form/);
  assert.match(rights, /archive-rights-term-open-read-form/);
  assert.match(rights, /\/api\/app\/archive-rights\/terms\/open\?status=RECORDED/);
  assert.match(rights, /archive-rights-term-recorded-read-form/);
  assert.match(rights, /term-command-read-form/);
  assert.match(rights, /archive-rights-check-open-read-form/);
  assert.match(rights, /\/api\/app\/archive-rights\/checks\/open\?status=RECORDED/);
  assert.match(rights, /archive-rights-check-recorded-read-form/);
  assert.match(rights, /check-command-read-form/);
  assert.match(rights, /\/api\/app\/archive-rights\/works/);
  assert.match(rights, /\/api\/app\/archive-rights\/work/);
  assert.match(rights, /\/api\/app\/archive-rights\/assertions/);
  assert.match(rights, /\/api\/app\/archive-rights\/permissions/);
  assert.match(rights, /\/api\/app\/archive-rights\/licenses/);
  assert.match(rights, /\/api\/app\/archive-rights\/checks/);
  assert.match(rights, /Ownership assertions are never legal ownership/);
  assert.match(rights, /Use checks never provide a legal guarantee/);
  assert.match(rights, /This is not live email/);
  assert.match(rights, /This is not autonomous theology/);
  assert.match(rights, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(rights, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(rights), false);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/dossiers/);
  assert.match(dossiers, /dossier-open-read-form/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/dossiers\/open\?status=/);
  assert.match(dossiers, /appointment-dossier-recorded-read-form/);
  assert.match(dossiers, /dossier-command-read-form/);
  assert.match(dossiers, /document-command-read-form/);
  assert.match(dossiers, /grant-open-read-form/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/grants\/open\?status=/);
  assert.match(dossiers, /appointment-grant-recorded-read-form/);
  assert.match(dossiers, /grant-command-read-form/);
  assert.match(dossiers, /stage-open-read-form/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/stages\/open\?status=ASSIGNED/);
  assert.match(dossiers, /finding-open-read-form/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/findings\/open\?status=RECORDED/);
  assert.match(dossiers, /appointment-set-open-read-form/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/requirement-sets\/open\?status=APPROVED/);
  assert.match(dossiers, /appointment-set-recorded-read-form/);
  assert.match(dossiers, /set-command-read-form/);
  assert.match(dossiers, /finding-command-read-form/);
  assert.match(dossiers, /stage-command-read-form/);
  assert.match(dossiers, /transition-command-read-form/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/dossier/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/documents/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/findings/);
  assert.match(dossiers, /\/api\/app\/appointment-dossiers\/queue/);
  assert.match(dossiers, /Completeness is never suitability/);
  assert.match(dossiers, /does not rank candidates or decide appointments/);
  assert.match(dossiers, /This is not live email/);
  assert.match(dossiers, /This is not autonomous theology/);
  assert.match(dossiers, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(dossiers, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(dossiers), false);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/consultations/);
  assert.match(synodPages, /synod-consultation-open-read-form/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/consultations\/open\?status=OPEN/);
  assert.match(synodPages, /synod-consultation-recorded-read-form/);
  assert.match(synodPages, /consultation-command-read-form/);
  assert.match(synodPages, /synod-grant-open-read-form/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/grants\/open\?status=ACTIVE/);
  assert.match(synodPages, /synod-grant-recorded-read-form/);
  assert.match(synodPages, /grant-command-read-form/);
  assert.match(synodPages, /synod-response-open-read-form/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/responses\/open\?status=SUBMITTED/);
  assert.match(synodPages, /synod-response-recorded-read-form/);
  assert.match(synodPages, /response-command-read-form/);
  assert.match(synodPages, /withdraw-command-read-form/);
  assert.match(synodPages, /synod-material-recorded-read-form/);
  assert.match(synodPages, /material-command-read-form/);
  assert.match(synodPages, /progress-command-read-form/);
  assert.match(synodPages, /synthesis-command-read-form/);
  assert.match(synodPages, /approve-command-read-form/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/consultation/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/responses/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/materials/);
  assert.match(synodPages, /synod-material-open-read-form/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/materials\/open\?status=APPROVED/);
  assert.match(synodPages, /progress-open-read-form/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/progress\/open\?status=RECORDED/);
  assert.match(synodPages, /synthesis-open-read-form/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/synthesis\/open\?status=DRAFT/);
  assert.match(synodPages, /\/api\/app\/synodal-consultation\/synthesis/);
  assert.match(synodPages, /AI cannot author a final consultation conclusion/);
  assert.match(synodPages, /Faith is never inferred/);
  assert.match(synodPages, /This is not live email/);
  assert.match(synodPages, /This is not autonomous theology/);
  assert.match(synodPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(synodPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(synodPages), false);
  assert.match(canonPages, /\/api\/app\/canon-law\/sources/);
  assert.match(canonPages, /canon-source-open-read-form/);
  assert.match(canonPages, /\/api\/app\/canon-law\/sources\/open\?status=VERIFIED/);
  assert.match(canonPages, /canon-source-recorded-read-form/);
  assert.match(canonPages, /source-command-read-form/);
  assert.match(canonPages, /canon-provision-open-read-form/);
  assert.match(canonPages, /\/api\/app\/canon-law\/provisions\/open\?status=ACTIVE/);
  assert.match(canonPages, /canon-provision-recorded-read-form/);
  assert.match(canonPages, /provision-command-read-form/);
  assert.match(canonPages, /canon-search-open-read-form/);
  assert.match(canonPages, /\/api\/app\/canon-law\/search\/open\?status=RECORDED/);
  assert.match(canonPages, /canon-search-recorded-read-form/);
  assert.match(canonPages, /search-command-read-form/);
  assert.match(canonPages, /canon-jurisprudence-open-read-form/);
  assert.match(canonPages, /\/api\/app\/canon-law\/jurisprudence\/open\?status=PUBLISHED/);
  assert.match(canonPages, /canon-jurisprudence-recorded-read-form/);
  assert.match(canonPages, /jurisprudence-command-read-form/);
  assert.match(canonPages, /canon-matter-open-read-form/);
  assert.match(canonPages, /\/api\/app\/canon-law\/matters\/open\?status=OPEN/);
  assert.match(canonPages, /canon-matter-recorded-read-form/);
  assert.match(canonPages, /matter-command-read-form/);
  assert.match(canonPages, /canon-flag-open-read-form/);
  assert.match(canonPages, /\/api\/app\/canon-law\/flags\/open\?status=OPEN/);
  assert.match(canonPages, /canon-flag-recorded-read-form/);
  assert.match(canonPages, /flag-command-read-form/);
  assert.match(canonPages, /dispose-command-read-form/);
  assert.match(canonPages, /\/api\/app\/canon-law\/source/);
  assert.match(canonPages, /\/api\/app\/canon-law\/search/);
  assert.match(canonPages, /\/api\/app\/canon-law\/jurisprudence/);
  assert.match(canonPages, /\/api\/app\/canon-law\/flags/);
  assert.match(canonPages, /Issue flags are never findings/);
  assert.match(canonPages, /This is not legal advice/);
  assert.match(canonPages, /This is not live email/);
  assert.match(canonPages, /This is not autonomous theology/);
  assert.match(canonPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(canonPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(canonPages), false);
  assert.match(homilyPages, /\/api\/app\/homily-research\/editions/);
  assert.match(homilyPages, /homily-edition-open-read-form/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/editions\/open\?status=AUTHORIZED/);
  assert.match(homilyPages, /homily-edition-recorded-read-form/);
  assert.match(homilyPages, /edition-command-read-form/);
  assert.match(homilyPages, /homily-passage-open-read-form/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/passages\/open\?status=ACTIVE/);
  assert.match(homilyPages, /homily-passage-recorded-read-form/);
  assert.match(homilyPages, /passage-command-read-form/);
  assert.match(homilyPages, /homily-work-open-read-form/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/works\/open\?status=PUBLISHED/);
  assert.match(homilyPages, /homily-work-recorded-read-form/);
  assert.match(homilyPages, /work-command-read-form/);
  assert.match(homilyPages, /homily-patristic-open-read-form/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/patristic-passages\/open\?status=ACTIVE/);
  assert.match(homilyPages, /homily-patristic-recorded-read-form/);
  assert.match(homilyPages, /patristic-command-read-form/);
  assert.match(homilyPages, /homily-context-open-read-form/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/context\/open\?status=REVIEWED/);
  assert.match(homilyPages, /homily-context-recorded-read-form/);
  assert.match(homilyPages, /context-command-read-form/);
  assert.match(homilyPages, /homily-packet-open-read-form/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/packets\/open\?status=REVIEWED/);
  assert.match(homilyPages, /homily-packet-recorded-read-form/);
  assert.match(homilyPages, /packet-command-read-form/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/edition/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/scripture-search/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/patristics-search/);
  assert.match(homilyPages, /\/api\/app\/homily-research\/packets/);
  assert.match(homilyPages, /Scripture is never invented/);
  assert.match(homilyPages, /Assistance is never doctrine/);
  assert.match(homilyPages, /This is not live email/);
  assert.match(homilyPages, /This is not autonomous theology/);
  assert.match(homilyPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(homilyPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(homilyPages), false);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/norms/);
  assert.match(liturgyPages, /liturgy-norm-open-read-form/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/norms\/open\?status=VERIFIED/);
  assert.match(liturgyPages, /liturgy-norm-recorded-read-form/);
  assert.match(liturgyPages, /norm-command-read-form/);
  assert.match(liturgyPages, /liturgy-passage-open-read-form/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/passages\/open\?status=ACTIVE/);
  assert.match(liturgyPages, /liturgy-passage-recorded-read-form/);
  assert.match(liturgyPages, /passage-command-read-form/);
  assert.match(liturgyPages, /liturgy-applicability-open-read-form/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/applicability\/open\?status=CANDIDATE/);
  assert.match(liturgyPages, /liturgy-applicability-recorded-read-form/);
  assert.match(liturgyPages, /applicability-command-read-form/);
  assert.match(liturgyPages, /confirm-command-read-form/);
  assert.match(liturgyPages, /liturgy-plan-open-read-form/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/plans\/open\?status=DRAFT/);
  assert.match(liturgyPages, /liturgy-plan-recorded-read-form/);
  assert.match(liturgyPages, /plan-command-read-form/);
  assert.match(liturgyPages, /liturgy-item-open-read-form/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/items\/open\?status=PENDING/);
  assert.match(liturgyPages, /liturgy-item-recorded-read-form/);
  assert.match(liturgyPages, /item-command-read-form/);
  assert.match(liturgyPages, /approve-command-read-form/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/norm/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/search/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/applicability/);
  assert.match(liturgyPages, /\/api\/app\/liturgical-rubrics\/plans/);
  assert.match(liturgyPages, /Jurisdiction is never chosen silently/);
  assert.match(liturgyPages, /Approval is never a validity guarantee/);
  assert.match(liturgyPages, /This is not live email/);
  assert.match(liturgyPages, /This is not autonomous theology/);
  assert.match(liturgyPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(liturgyPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(liturgyPages), false);
  assert.match(musicPages, /\/api\/app\/sacred-music\/works/);
  assert.match(musicPages, /sacred-music-work-open-read-form/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/works\/open\?status=CATALOGED/);
  assert.match(musicPages, /sacred-music-work-recorded-read-form/);
  assert.match(musicPages, /work-command-read-form/);
  assert.match(musicPages, /sacred-music-plan-open-read-form/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/plans\/open\?status=APPROVED/);
  assert.match(musicPages, /sacred-music-plan-recorded-read-form/);
  assert.match(musicPages, /plan-command-read-form/);
  assert.match(musicPages, /sacred-music-resource-open-read-form/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/resources\/open\?status=READY/);
  assert.match(musicPages, /sacred-music-resource-recorded-read-form/);
  assert.match(musicPages, /resource-command-read-form/);
  assert.match(musicPages, /sacred-music-ensemble-open-read-form/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/ensembles\/open\?status=ACTIVE/);
  assert.match(musicPages, /sacred-music-ensemble-recorded-read-form/);
  assert.match(musicPages, /ensemble-command-read-form/);
  assert.match(musicPages, /sacred-music-rehearsal-open-read-form/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/rehearsals\/open\?status=OPEN/);
  assert.match(musicPages, /sacred-music-rehearsal-recorded-read-form/);
  assert.match(musicPages, /rehearsal-command-read-form/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/work/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/plans/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/resources/);
  assert.match(musicPages, /\/api\/app\/sacred-music\/ensembles/);
  assert.match(musicPages, /Choir rosters are never public/);
  assert.match(musicPages, /Preparation is never scored/);
  assert.match(musicPages, /This is not live email/);
  assert.match(musicPages, /This is not autonomous theology/);
  assert.match(musicPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(musicPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(musicPages), false);
  assert.match(journalPages, /\/api\/app\/formation-journal\/entries/);
  assert.match(journalPages, /formation-entry-open-read-form/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/entries\/open\?status=ACTIVE/);
  assert.match(journalPages, /formation-journal-entry-recorded-read-form/);
  assert.match(journalPages, /entry-command-read-form/);
  assert.match(journalPages, /seal-command-read-form/);
  assert.match(journalPages, /formation-reading-open-read-form/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/reading\/open\?status=IN_PROGRESS/);
  assert.match(journalPages, /formation-journal-reading-recorded-read-form/);
  assert.match(journalPages, /reading-command-read-form/);
  assert.match(journalPages, /formation-progress-open-read-form/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/progress\/open\?reading_status=IN_PROGRESS/);
  assert.match(journalPages, /progress-command-read-form/);
  assert.match(journalPages, /formation-goal-open-read-form/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/goals\/open\?status=ACTIVE/);
  assert.match(journalPages, /formation-journal-goal-recorded-read-form/);
  assert.match(journalPages, /goal-command-read-form/);
  assert.match(journalPages, /formation-checkin-open-read-form/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/checkins\/open\?status=RECORDED/);
  assert.match(journalPages, /formation-checkin-recorded-read-form/);
  assert.match(journalPages, /checkin-command-read-form/);
  assert.match(journalPages, /status-command-read-form/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/entry/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/reading/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/goals/);
  assert.match(journalPages, /\/api\/app\/formation-journal\/checkins/);
  assert.match(journalPages, /The server cannot read plaintext/);
  assert.match(journalPages, /Spiritual state is never inferred/);
  assert.match(journalPages, /This is not live email/);
  assert.match(journalPages, /This is not autonomous theology/);
  assert.match(journalPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(journalPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(journalPages), false);
  assert.match(evangelPages, /\/api\/app\/evangelization\/resources/);
  assert.match(evangelPages, /evangel-resource-open-read-form/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/resources\/open\?status=APPROVED/);
  assert.match(evangelPages, /evangel-resource-recorded-read-form/);
  assert.match(evangelPages, /resource-command-read-form/);
  assert.match(evangelPages, /evangelization-question-open-read-form/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/questions\/open\?status=OPEN/);
  assert.match(evangelPages, /evangelization-question-recorded-read-form/);
  assert.match(evangelPages, /question-command-read-form/);
  assert.match(evangelPages, /packet-command-read-form/);
  assert.match(evangelPages, /publish-command-read-form/);
  assert.match(evangelPages, /contact-open-read-form/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/contacts\/open\?status=/);
  assert.match(evangelPages, /evangelization-contact-recorded-read-form/);
  assert.match(evangelPages, /contact-command-read-form/);
  assert.match(evangelPages, /referral-open-read-form/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/referrals\/open\?status=/);
  assert.match(evangelPages, /evangelization-referral-recorded-read-form/);
  assert.match(evangelPages, /referral-command-read-form/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/resource/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/questions/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/packets/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/contacts/);
  assert.match(evangelPages, /\/api\/app\/evangelization\/referrals/);
  assert.match(evangelPages, /Ranking is never inferred/);
  assert.match(evangelPages, /Answers are never fabricated/);
  assert.match(evangelPages, /This is not emergency dispatch/);
  assert.match(evangelPages, /This is not live email/);
  assert.match(evangelPages, /This is not autonomous theology/);
  assert.match(evangelPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(evangelPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(evangelPages), false);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/paths/);
  assert.match(vocationPages, /vocation-path-open-read-form/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/paths\/open\?status=APPROVED/);
  assert.match(vocationPages, /vocation-path-recorded-read-form/);
  assert.match(vocationPages, /path-command-read-form/);
  assert.match(vocationPages, /vocation-community-open-read-form/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/communities\/open\?status=ACTIVE/);
  assert.match(vocationPages, /vocation-community-recorded-read-form/);
  assert.match(vocationPages, /community-command-read-form/);
  assert.match(vocationPages, /director-open-read-form/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/directors\/open\?status=/);
  assert.match(vocationPages, /vocation-director-recorded-read-form/);
  assert.match(vocationPages, /director-command-read-form/);
  assert.match(vocationPages, /vocation-inquiry-open-read-form/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/inquiries\/open\?status=QUEUED/);
  assert.match(vocationPages, /vocation-inquiry-recorded-read-form/);
  assert.match(vocationPages, /inquiry-command-read-form/);
  assert.match(vocationPages, /acknowledge-command-read-form/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/path/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/communities/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/directors/);
  assert.match(vocationPages, /\/api\/app\/vocation-resources\/inquiries/);
  assert.match(vocationPages, /Suitability is never recommended/);
  assert.match(vocationPages, /Outcomes are never promised/);
  assert.match(vocationPages, /This is not emergency dispatch/);
  assert.match(vocationPages, /This is not live email/);
  assert.match(vocationPages, /This is not autonomous theology/);
  assert.match(vocationPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(vocationPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(vocationPages), false);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/schedules/);
  assert.match(adorationPages, /adoration-schedule-open-read-form/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/schedules\/open\?status=OPEN/);
  assert.match(adorationPages, /adoration-schedule-recorded-read-form/);
  assert.match(adorationPages, /schedule-command-read-form/);
  assert.match(adorationPages, /adoration-commitment-open-read-form/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/commitments\/open\?status=RESERVED/);
  assert.match(adorationPages, /adoration-commitment-recorded-read-form/);
  assert.match(adorationPages, /commitment-command-read-form/);
  assert.match(adorationPages, /adoration-preference-open-read-form/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/preferences\/open\?status=ACTIVE/);
  assert.match(adorationPages, /adoration-preference-recorded-read-form/);
  assert.match(adorationPages, /preference-command-read-form/);
  assert.match(adorationPages, /reminder-open-read-form/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/reminders\/open\?status=/);
  assert.match(adorationPages, /adoration-reminder-recorded-read-form/);
  assert.match(adorationPages, /reminder-command-read-form/);
  assert.match(adorationPages, /adoration-substitute-open-read-form/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/substitutes\/open\?status=OPEN/);
  assert.match(adorationPages, /adoration-substitute-recorded-read-form/);
  assert.match(adorationPages, /substitute-command-read-form/);
  assert.match(adorationPages, /offer-recorded-read-form/);
  assert.match(adorationPages, /offer-command-read-form/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/schedule/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/commitments/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/preferences/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/reminders/);
  assert.match(adorationPages, /\/api\/app\/adoration-scheduler\/substitutes/);
  assert.match(adorationPages, /Capacity is one/);
  assert.match(adorationPages, /Public rosters are never shown/);
  assert.match(adorationPages, /This is not emergency dispatch/);
  assert.match(adorationPages, /This is not live email/);
  assert.match(adorationPages, /This is not autonomous theology/);
  assert.match(adorationPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(adorationPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(adorationPages), false);
  assert.match(facilitiesPages, /facilities-report-open-read-form/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/reports\/open\?status=SUBMITTED/);
  assert.match(facilitiesPages, /facilities-report-recorded-read-form/);
  assert.match(facilitiesPages, /report-command-read-form/);
  assert.match(facilitiesPages, /work-order-command-read-form/);
  assert.match(facilitiesPages, /transition-command-read-form/);
  assert.match(facilitiesPages, /facilities-meter-open-read-form/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/meters\/open\?status=ACTIVE/);
  assert.match(facilitiesPages, /facilities-meter-recorded-read-form/);
  assert.match(facilitiesPages, /meter-command-read-form/);
  assert.match(facilitiesPages, /facilities-reading-open-read-form/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/readings\/open\?status=RECORDED/);
  assert.match(facilitiesPages, /facilities-reading-recorded-read-form/);
  assert.match(facilitiesPages, /reading-command-read-form/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/reports/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/report/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/work-orders/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/meters/);
  assert.match(facilitiesPages, /\/api\/app\/facilities-management\/readings/);
  assert.match(facilitiesPages, /Human triage is required/);
  assert.match(facilitiesPages, /Surveillance and control are off/);
  assert.match(facilitiesPages, /This is not emergency dispatch/);
  assert.match(facilitiesPages, /This is not live email/);
  assert.match(facilitiesPages, /This is not autonomous theology/);
  assert.match(facilitiesPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(facilitiesPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(facilitiesPages), false);
  assert.match(manuscriptPages, /manuscript-work-open-read-form/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/works\/open\?status=INGESTING/);
  assert.match(manuscriptPages, /manuscript-page-open-read-form/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/pages\/open\?status=CAPTURED/);
  assert.match(manuscriptPages, /manuscript-work-recorded-read-form/);
  assert.match(manuscriptPages, /work-command-read-form/);
  assert.match(manuscriptPages, /page-command-read-form/);
  assert.match(manuscriptPages, /manuscript-transcription-open-read-form/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/transcriptions\/open\?status=DRAFT/);
  assert.match(manuscriptPages, /manuscript-transcription-recorded-read-form/);
  assert.match(manuscriptPages, /transcription-command-read-form/);
  assert.match(manuscriptPages, /verify-command-read-form/);
  assert.match(manuscriptPages, /manuscript-translation-open-read-form/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/translations\/open\?status=REVIEWED/);
  assert.match(manuscriptPages, /manuscript-translation-recorded-read-form/);
  assert.match(manuscriptPages, /translation-command-read-form/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/works/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/work/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/pages/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/transcriptions/);
  assert.match(manuscriptPages, /\/api\/app\/manuscript-transcription\/translations/);
  assert.match(manuscriptPages, /Source files stay unaltered/);
  assert.match(manuscriptPages, /Machine text is suggestion-only/);
  assert.match(manuscriptPages, /This is not emergency dispatch/);
  assert.match(manuscriptPages, /This is not live email/);
  assert.match(manuscriptPages, /This is not autonomous theology/);
  assert.match(manuscriptPages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(manuscriptPages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(manuscriptPages), false);
  assert.match(languagePreservePages, /language-resource-open-read-form/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/resources\/open\?status=PRESERVED/);
  assert.match(languagePreservePages, /language-resource-recorded-read-form/);
  assert.match(languagePreservePages, /resource-command-read-form/);
  assert.match(languagePreservePages, /language-publication-open-read-form/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/publications\/open\?status=APPROVED/);
  assert.match(languagePreservePages, /publication-command-read-form/);
  assert.match(languagePreservePages, /language-contribution-open-read-form/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/contributions\/open\?status=SUBMITTED/);
  assert.match(languagePreservePages, /language-contribution-recorded-read-form/);
  assert.match(languagePreservePages, /contribution-command-read-form/);
  assert.match(languagePreservePages, /language-review-open-read-form/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/reviews\/open\?decision=APPROVE/);
  assert.match(languagePreservePages, /review-command-read-form/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/resources/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/resource/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/publications/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/contributions/);
  assert.match(languagePreservePages, /\/api\/app\/language-preservation\/reviews/);
  assert.match(languagePreservePages, /Resources are not public by default/);
  assert.match(languagePreservePages, /Coverage stays honest/);
  assert.match(languagePreservePages, /This is not emergency dispatch/);
  assert.match(languagePreservePages, /This is not live email/);
  assert.match(languagePreservePages, /This is not autonomous theology/);
  assert.match(languagePreservePages, /This is website remaining PRD, not the Parish assistance mobile app/);
  assert.match(languagePreservePages, /data-app-state="empty"/);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(languagePreservePages), false);
  assert.match(vault, /Private objects/);
  assert.match(vault, /\/api\/app\/vault\/folders/);
  assert.match(vault, /\/api\/app\/vault\/documents/);
  assert.match(vault, /folder_id/);
  assert.match(vault, /\/api\/app\/vault\/document/);
  assert.match(vault, /\/api\/app\/vault\/folder/);
  assert.match(vault, /folder-result/);
  assert.match(vault, /document-result/);
  assert.match(vault, /version-result/);
  assert.match(vault, /project-result/);
  assert.match(vault, /folder-list/);
  assert.match(vault, /vault-folder-open-read-form/);
  assert.match(vault, /vault-folder-recorded-read-form/);
  assert.match(vault, /folder-command-read-form/);
  assert.match(vault, /document-list/);
  assert.match(vault, /document-command-read-form/);
  assert.match(vault, /\/api\/app\/vault\/document\/versions/);
  assert.match(vault, /\/api\/app\/vault\/document\/version/);
  assert.match(vault, /\/api\/app\/vault\/project/);
  assert.match(vault, /\/api\/app\/vault\/folders/);
  assert.match(vault, /\/api\/app\/vault\/documents/);
  assert.match(vault, /version_id/);
  assert.match(vault, /submit-result/);
  assert.match(vault, /\/api\/app\/vault\/document\/submit/);
  assert.match(vault, /Submit draft for approval/);
  assert.match(vault, /submit-command-read-form/);
  assert.match(vault, /archive-form/);
  assert.match(vault, /archive-command-read-form/);
  assert.match(vault, /Archive metadata/);
  assert.match(vault, /archive-list/);
  assert.match(vault, /archive-result/);
  assert.match(vault, /\/api\/app\/vault\/document\/archive/);
  assert.match(vault, /\/api\/app\/vault\/archives/);
  assert.match(vault, /\/api\/app\/vault\/archive/);
  assert.match(vault, /restore-form/);
  assert.match(vault, /restore-command-read-form/);
  assert.match(vault, /Restore metadata/);
  assert.match(vault, /\/api\/app\/vault\/document\/restore/);
  assert.match(vault, /backup-form/);
  assert.match(vault, /vault-backup-open-read-form/);
  assert.match(vault, /vault-backup-recorded-read-form/);
  assert.match(vault, /backup-command-read-form/);
  assert.match(vault, /Record manifest/);
  assert.match(vault, /\/api\/app\/vault\/backups/);
  assert.match(vault, /\/api\/app\/vault\/backup/);
  assert.match(vault, /approval-list/);
  assert.match(vault, /approval-result/);
  assert.match(vault, /Open approval run/);
  assert.match(vault, /approval-command-read-form/);
  assert.match(vault, /\/api\/app\/vault\/approvals/);
  assert.match(vault, /\/api\/app\/vault\/approval/);
  assert.match(vault, /verify-form/);
  assert.match(vault, /verify-command-read-form/);
  assert.match(vault, /Verify manifest/);
  assert.match(vault, /\/api\/app\/vault\/backups\/verify/);
  assert.match(vault, /decide-form/);
  assert.match(vault, /decision-command-read-form/);
  assert.match(vault, /Record decision/);
  assert.match(vault, /\/api\/app\/vault\/approvals\/decide/);
  assert.match(vault, /search-form/);
  assert.match(vault, /Search titles/);
  assert.match(vault, /\/api\/app\/vault\/search\/index/);
  assert.match(vault, /\/api\/app\/vault\/search\/hit/);
  assert.match(vault, /\/api\/app\/vault\/search/);
  assert.match(vault, /index-form/);
  assert.match(vault, /index-command-read-form/);
  assert.match(vault, /Index title/);
  assert.match(vault, /ip-form/);
  assert.match(vault, /vault-ip-open-read-form/);
  assert.match(vault, /\/api\/app\/vault\/ip\/records\/open\?project_id=/);
  assert.match(vault, /vault-ip-recorded-read-form/);
  assert.match(vault, /ip-command-read-form/);
  assert.match(vault, /Save IP metadata/);
  assert.match(vault, /\/api\/app\/vault\/ip\/records/);
  assert.match(vault, /\/api\/app\/vault\/ip\/record/);
  assert.match(vault, /Live storage is off/);
  assert.equal(/role['"]?\s*:/.test(js), false);
  assert.equal(/\/offertory|\/rosary|\/myworks|\/parish-assistance/.test(site), false);
});

test('member listing, folder, and submission searches fail closed except exact TEST_ONLY listing storefront', async () => {
  let observed;
  const headers = {Authorization: 'Bearer nya1.local-session-token-value'};
  const env = environment(async (req) => {
    observed = req;
    const scopedContractorApplication = req.method === 'POST'
      && new URL(req.url).pathname.startsWith('/api/app/');
    return Response.json({ok: true}, {
      headers: scopedContractorApplication
        ? {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'}
        : {}
    });
  });
  const hebrew = await proxyPublicRequest(
    request('/api/app/marketplace/listing?listing_id=mkt-test-listing-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrew.status, 200);
  assert.equal(new URL(observed.url).search, '?listing_id=mkt-test-listing-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(
    request('/api/app/marketplace/listing?listing_id=mkt-test-listing-00000001&storefront_key=UNKNOWN'),
    env
  )).status, 404);
  const folder = await proxyPublicRequest(
    request('/api/app/vault/folder?folder_id=vault-fld-folder-000000001'),
    env
  );
  assert.equal(folder.status, 200);
  assert.equal(new URL(observed.url).search, '?folder_id=vault-fld-folder-000000001');
  const submission = await proxyPublicRequest(
    request('/api/app/artisan/submission?submission_id=artisan-sub-00000000000001'),
    env
  );
  assert.equal(submission.status, 200);
  assert.equal(new URL(observed.url).search, '?submission_id=artisan-sub-00000000000001');
  const qcReview = await proxyPublicRequest(
    request('/api/app/artisan/review?review_id=artisan-qc-0000000000000001'),
    env
  );
  assert.equal(qcReview.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=artisan-qc-0000000000000001');
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/reviews', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 200);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/reviews?foo=1'),
    env
  )).status, 404);
  const reviewRecord = await proxyPublicRequest(
    request('/api/app/artisan/reviews/recorded?request_id=artn-qc-http-000001'),
    env
  );
  assert.equal(reviewRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/reviews/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=artn-qc-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/reviews/recorded?request_id=artn-qc-http-000001&foo=1'), env)).status, 404);
  const artisanReviewOpen = await proxyPublicRequest(request('/api/app/artisan/reviews/open?status=CHANGES_REQUIRED'), env);
  assert.equal(artisanReviewOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/reviews/open');
  assert.equal(new URL(observed.url).search, '?status=CHANGES_REQUIRED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/reviews/open?status=CHANGES_REQUIRED&foo=1'), env)).status, 404);
  const reviewCommand = await proxyPublicRequest(
    request('/api/app/artisan/reviews?request_id=http-artisan-qc-0001'),
    env
  );
  assert.equal(reviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/reviews');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-qc-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/reviews?request_id=http-artisan-qc-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 200);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts?foo=1', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 404);
  const artisanArtifactOpen = await proxyPublicRequest(request('/api/app/artisan/artifacts/open?status=PENDING'), env);
  assert.equal(artisanArtifactOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/open');
  assert.equal(new URL(observed.url).search, '?status=PENDING');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/open?foo=1'), env)).status, 404);
  const artisanArtifactRecord = await proxyPublicRequest(
    request('/api/app/artisan/artifacts/recorded?request_id=arf-art-http01'),
    env
  );
  assert.equal(artisanArtifactRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=arf-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/recorded?request_id=arf-art-http01&foo=1'), env)).status, 404);
  const artisanSubmissionReceived = await proxyPublicRequest(request('/api/app/artisan/submissions/open?status=RECEIVED'), env);
  assert.equal(artisanSubmissionReceived.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/submissions/open');
  assert.equal(new URL(observed.url).search, '?status=RECEIVED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/submissions/open?status=RECEIVED&foo=1'), env)).status, 404);
  const artisanSubmissionOpen = await proxyPublicRequest(request('/api/app/artisan/submissions/open?status=APPROVED'), env);
  assert.equal(artisanSubmissionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/submissions/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/submissions/open?status=APPROVED&foo=1'), env)).status, 404);
  const artifactCommand = await proxyPublicRequest(
    request('/api/app/artisan/artifacts?request_id=http-artisan-artf-0001'),
    env
  );
  assert.equal(artifactCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-artf-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts?request_id=http-artisan-artf-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts'), env)).status, 404);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 200);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications?foo=1', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 404);
  const arrangementOpen = await proxyPublicRequest(request('/api/app/artisan/independent-arrangements/open?status=DRAFT'), env);
  assert.equal(arrangementOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/independent-arrangements/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-arrangements/open?foo=1'), env)).status, 404);
  const privacyIncidentOpen = await proxyPublicRequest(request('/api/app/artisan/privacy-incidents/open?status=ROUTED'), env);
  assert.equal(privacyIncidentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/privacy-incidents/open');
  assert.equal(new URL(observed.url).search, '?status=ROUTED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/privacy-incidents/open?foo=1'), env)).status, 404);
  const sandboxOrderOpen = await proxyPublicRequest(request('/api/app/artisan/artifacts/sandbox-orders/open?status=SANDBOX_PREPARED'), env);
  assert.equal(sandboxOrderOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/sandbox-orders/open');
  assert.equal(new URL(observed.url).search, '?status=SANDBOX_PREPARED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/sandbox-orders/open?foo=1'), env)).status, 404);
  const publicationOpen = await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/open?status=DRAFT'), env);
  assert.equal(publicationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/publications/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/open?foo=1'), env)).status, 404);
  const publicationCommand = await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications?request_id=http-artisan-pub-0001'),
    env
  );
  assert.equal(publicationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/publications');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-pub-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications?request_id=http-artisan-pub-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications'), env)).status, 404);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/content-review', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 200);
  const contentReviewCommand = await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/content-review?request_id=http-artisan-review-0001'),
    env
  );
  assert.equal(contentReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/publications/content-review');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-review-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/content-review?request_id=http-artisan-review-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/content-review'), env)).status, 404);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/content-review?foo=1', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 404);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/approve', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 200);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/approve?foo=1', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 404);
  const publicationApprovalCommand = await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/approve?request_id=http-artisan-approve-0001'),
    env
  );
  assert.equal(publicationApprovalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/publications/approve');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-approve-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/approve?request_id=http-artisan-approve-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/approve'), env)).status, 404);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/catalog-approve', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 200);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/catalog-approve?foo=1', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 404);
  const catalogApprovalCommand = await proxyPublicRequest(
    request('/api/app/artisan/artifacts/publications/catalog-approve?request_id=http-artisan-catalog-0001'),
    env
  );
  assert.equal(catalogApprovalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/publications/catalog-approve');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-catalog-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/catalog-approve?request_id=http-artisan-catalog-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/publications/catalog-approve'), env)).status, 404);
  const rightsCommand = await proxyPublicRequest(
    request('/api/app/artisan/artifacts/rights-clear/command?request_id=http-rights-clear-0001'),
    env
  );
  assert.equal(rightsCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/artifacts/rights-clear/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rights-clear-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/artifacts/rights-clear/command?request_id=http-rights-clear-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/rights-clear', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 200);
  assert.equal((await proxyPublicRequest(
    request('/api/app/artisan/artifacts/rights-clear?foo=1', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: '{}'
    }),
    env
  )).status, 404);
  const person = await proxyPublicRequest(
    request('/api/app/family/person?person_id=family-person-0000000001'),
    env
  );
  assert.equal(person.status, 200);
  assert.equal(new URL(observed.url).search, '?person_id=family-person-0000000001');
  const familyPersonOpen = await proxyPublicRequest(request('/api/app/family/people/open?status=UNKNOWN'), env);
  assert.equal(familyPersonOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/people/open');
  assert.equal(new URL(observed.url).search, '?status=UNKNOWN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/people/open?foo=1'), env)).status, 404);
  const familyPersonRecord = await proxyPublicRequest(
    request('/api/app/family/people/recorded?request_id=per-fam-http01'),
    env
  );
  assert.equal(familyPersonRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/people/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=per-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/people/recorded?request_id=per-fam-http01&foo=1'), env)).status, 404);
  const familyTreeOpen = await proxyPublicRequest(
    request('/api/app/family/tree/open?family_id=per-fam-http01&living_status=UNKNOWN'),
    env
  );
  assert.equal(familyTreeOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tree/open');
  assert.equal(new URL(observed.url).search, '?family_id=per-fam-http01&living_status=UNKNOWN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tree/open?family_id=per-fam-http01&living_status=UNKNOWN&foo=1'), env)).status, 404);
  const familyMemorialOpen = await proxyPublicRequest(
    request('/api/app/family/memorials/open?family_id=per-fam-http01&privacy_level=FAMILY_ONLY'),
    env
  );
  assert.equal(familyMemorialOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/memorials/open');
  assert.equal(new URL(observed.url).search, '?family_id=per-fam-http01&privacy_level=FAMILY_ONLY');
  assert.equal((await proxyPublicRequest(request('/api/app/family/memorials/open?family_id=per-fam-http01&privacy_level=FAMILY_ONLY&foo=1'), env)).status, 404);
  const familyHouseholdMemberOpen = await proxyPublicRequest(
    request('/api/app/family/household/members/open?family_id=per-fam-http01&living_status=UNKNOWN'),
    env
  );
  assert.equal(familyHouseholdMemberOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/household/members/open');
  assert.equal(new URL(observed.url).search, '?family_id=per-fam-http01&living_status=UNKNOWN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/members/open?family_id=per-fam-http01&living_status=UNKNOWN&foo=1'), env)).status, 404);
  const personCommand = await proxyPublicRequest(
    request('/api/app/family/people?request_id=http-family-person-0001'),
    env
  );
  assert.equal(personCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/people');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-person-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/people?request_id=http-family-person-0001&foo=1'), env)).status, 404);
  const familyRelationshipOpen = await proxyPublicRequest(request('/api/app/family/relationships/open?status=PROPOSED'), env);
  assert.equal(familyRelationshipOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/relationships/open');
  assert.equal(new URL(observed.url).search, '?status=PROPOSED');
  assert.equal((await proxyPublicRequest(request('/api/app/family/relationships/open?foo=1'), env)).status, 404);
  const familyRelationshipRecord = await proxyPublicRequest(
    request('/api/app/family/relationships/recorded?request_id=rel-fam-http01'),
    env
  );
  assert.equal(familyRelationshipRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/relationships/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rel-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/relationships/recorded?request_id=rel-fam-http01&foo=1'), env)).status, 404);
  const relationshipCommand = await proxyPublicRequest(
    request('/api/app/family/relationships?request_id=http-family-rel-00001'),
    env
  );
  assert.equal(relationshipCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/relationships');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-rel-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/relationships?request_id=http-family-rel-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/relationships?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/person?request_id=http-family-person-0001'), env)).status, 404);
  const householdCalendarRecord = await proxyPublicRequest(
    request('/api/app/family/household/calendar/recorded?request_id=hcal-art-http1'),
    env
  );
  assert.equal(householdCalendarRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/household/calendar/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hcal-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/calendar/recorded?request_id=hcal-art-http1&foo=1'), env)).status, 404);
  const familyHouseholdCalendarOpen = await proxyPublicRequest(
    request('/api/app/family/household/calendar/open?family_id=hcal-art-http1&timezone=America%2FNew_York'),
    env
  );
  assert.equal(familyHouseholdCalendarOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/household/calendar/open');
  assert.equal(new URL(observed.url).search, '?family_id=hcal-art-http1&timezone=America%2FNew_York');
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/calendar/open?family_id=hcal-art-http1&timezone=America%2FNew_York&foo=1'), env)).status, 404);
  const familyHouseholdDetailOpen = await proxyPublicRequest(
    request('/api/app/family/household/open?family_id=hcal-art-http1&household_kind=FAMILY_PRIMARY'),
    env
  );
  assert.equal(familyHouseholdDetailOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/household/open');
  assert.equal(new URL(observed.url).search, '?family_id=hcal-art-http1&household_kind=FAMILY_PRIMARY');
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/open?family_id=hcal-art-http1&household_kind=FAMILY_PRIMARY&foo=1'), env)).status, 404);
  const familySpaceOpen = await proxyPublicRequest(request('/api/app/family/spaces/open?membership_role=ADMIN'), env);
  assert.equal(familySpaceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/spaces/open');
  assert.equal(new URL(observed.url).search, '?membership_role=ADMIN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/spaces/open?membership_role=ADMIN&foo=1'), env)).status, 404);
  const calendarEventRecord = await proxyPublicRequest(
    request('/api/app/family/calendar/recorded?request_id=fam-cal-http-0001'),
    env
  );
  assert.equal(calendarEventRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/calendar/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fam-cal-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/calendar/recorded?request_id=fam-cal-http-0001&foo=1'), env)).status, 404);
  const familyCalendarOpen = await proxyPublicRequest(
    request('/api/app/family/calendar/open?family_id=fam-cal-000001&timezone=America%2FNew_York'),
    env
  );
  assert.equal(familyCalendarOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/calendar/open');
  assert.equal(new URL(observed.url).search, '?family_id=fam-cal-000001&timezone=America%2FNew_York');
  assert.equal((await proxyPublicRequest(request('/api/app/family/calendar/open?family_id=fam-cal-000001&timezone=America%2FNew_York&foo=1'), env)).status, 404);
  const eventCommand = await proxyPublicRequest(
    request('/api/app/family/calendar?request_id=http-family-event-00001'),
    env
  );
  assert.equal(eventCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/calendar');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-event-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/calendar?request_id=http-family-event-00001&foo=1'), env)).status, 404);
  const familyForumRecord = await proxyPublicRequest(
    request('/api/app/family/forum/recorded?request_id=pst-fam-http01'),
    env
  );
  assert.equal(familyForumRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/forum/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=pst-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/forum/recorded?request_id=pst-fam-http01&foo=1'), env)).status, 404);
  const familyForumOpen = await proxyPublicRequest(
    request('/api/app/family/forum/open?family_id=pst-fam-http01&post_kind=DISCUSSION'),
    env
  );
  assert.equal(familyForumOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/forum/open');
  assert.equal(new URL(observed.url).search, '?family_id=pst-fam-http01&post_kind=DISCUSSION');
  assert.equal((await proxyPublicRequest(request('/api/app/family/forum/open?family_id=pst-fam-http01&post_kind=DISCUSSION&foo=1'), env)).status, 404);
  const forumCommand = await proxyPublicRequest(
    request('/api/app/family/forum?request_id=http-family-forum-00001'),
    env
  );
  assert.equal(forumCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/forum');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-forum-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/forum?request_id=http-family-forum-00001&foo=1'), env)).status, 404);
  const familyCommentRecord = await proxyPublicRequest(
    request('/api/app/family/comments/recorded?request_id=cmt-fam-http01'),
    env
  );
  assert.equal(familyCommentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/comments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cmt-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/comments/recorded?request_id=cmt-fam-http01&foo=1'), env)).status, 404);
  const familyCommentOpen = await proxyPublicRequest(
    request('/api/app/family/comments/open?family_id=cmt-fam-http01&moderation_state=VISIBLE'),
    env
  );
  assert.equal(familyCommentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/comments/open');
  assert.equal(new URL(observed.url).search, '?family_id=cmt-fam-http01&moderation_state=VISIBLE');
  assert.equal((await proxyPublicRequest(request('/api/app/family/comments/open?family_id=cmt-fam-http01&moderation_state=VISIBLE&foo=1'), env)).status, 404);
  const commentCommand = await proxyPublicRequest(
    request('/api/app/family/comments?request_id=http-family-cmt-00001'),
    env
  );
  assert.equal(commentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/comments');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-cmt-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/comments?request_id=http-family-cmt-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/comment?request_id=http-family-cmt-00001'), env)).status, 404);
  const versions = await proxyPublicRequest(
    request('/api/app/vault/document/versions?document_id=vault-doc-document-0000001'),
    env
  );
  assert.equal(versions.status, 200);
  const interest = await proxyPublicRequest(
    request('/api/app/marketplace/interest?interest_id=mkt-int-interest-000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(interest.status, 200);
  assert.equal(new URL(observed.url).search, '?interest_id=mkt-int-interest-000000001&storefront_key=HEBREW_JEWISH');
  const marketListingOpen = await proxyPublicRequest(request('/api/app/marketplace/listings/open?status=TEST_ONLY'), env);
  assert.equal(marketListingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/marketplace/listings/open');
  assert.equal(new URL(observed.url).search, '?status=TEST_ONLY');
  assert.equal((await proxyPublicRequest(request('/api/app/marketplace/listings/open?status=TEST_ONLY&foo=1'), env)).status, 404);
  const marketInterestOpen = await proxyPublicRequest(request('/api/app/marketplace/interests/open?status=TEST_ONLY'), env);
  assert.equal(marketInterestOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/marketplace/interests/open');
  assert.equal(new URL(observed.url).search, '?status=TEST_ONLY');
  assert.equal((await proxyPublicRequest(request('/api/app/marketplace/interests/open?status=TEST_ONLY&foo=1'), env)).status, 404);
  const marketInterestCommand = await proxyPublicRequest(
    request('/api/app/marketplace/interest/command?request_id=http-market-int-00001'),
    env
  );
  assert.equal(marketInterestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/marketplace/interest/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-market-int-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/marketplace/interest/command?request_id=http-market-int-00001&foo=1'), env)).status, 404);
  const checkoutOpen = await proxyPublicRequest(request('/api/app/checkouts/open?status=SANDBOX_RECORDED'), env);
  assert.equal(checkoutOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/checkouts/open');
  assert.equal(new URL(observed.url).search, '?status=SANDBOX_RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/checkouts/open?status=SANDBOX_RECORDED&foo=1'), env)).status, 404);
  const checkoutCommand = await proxyPublicRequest(
    request('/api/app/checkout/command?request_id=http-sandbox-checkout-01'),
    env
  );
  assert.equal(checkoutCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/checkout/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sandbox-checkout-01');
  assert.equal((await proxyPublicRequest(request('/api/app/checkout/command?request_id=http-sandbox-checkout-01&foo=1'), env)).status, 404);
  const quantityCommand = await proxyPublicRequest(
    request('/api/app/cart/lines/quantity/command?request_id=http-cart-qty-line-0001'),
    env
  );
  assert.equal(quantityCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/lines/quantity/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cart-qty-line-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/quantity/command?request_id=http-cart-qty-line-0001&foo=1'), env)).status, 404);
  const cartOpenCommand = await proxyPublicRequest(
    request('/api/app/cart/open/command?idempotency_key=guest-open-http-0001', {
      headers: {'X-Nyahsark-Cart-Capability': 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'}
    }),
    env
  );
  assert.equal(cartOpenCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/open/command');
  assert.equal(new URL(observed.url).search, '?idempotency_key=guest-open-http-0001');
  assert.equal(observed.headers.get('x-nyahsark-cart-capability'), 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/open/command?idempotency_key=guest-open-http-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cart/open/command?idempotency_key=guest-open-http-0001&storefront_key=HEBREW_JEWISH'), env)).status, 404);
  const guestCartLineCommand = await proxyPublicRequest(
    request('/api/app/cart/lines/add/command?idempotency_key=guest-line-http-0001', {
      headers: {'X-Nyahsark-Cart-Capability': 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'}
    }),
    env
  );
  assert.equal(guestCartLineCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/lines/add/command');
  assert.equal(new URL(observed.url).search, '?idempotency_key=guest-line-http-0001');
  assert.equal(observed.headers.get('x-nyahsark-cart-capability'), 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/add/command?idempotency_key=guest-line-http-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/add/command?idempotency_key=guest-line-http-0001&storefront_key=HEBREW_JEWISH'), env)).status, 404);
  const guestCartQuantityCommand = await proxyPublicRequest(
    request('/api/app/cart/lines/set-quantity/command?idempotency_key=guest-qty-http-00001', {
      headers: {'X-Nyahsark-Cart-Capability': 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'}
    }),
    env
  );
  assert.equal(guestCartQuantityCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/lines/set-quantity/command');
  assert.equal(new URL(observed.url).search, '?idempotency_key=guest-qty-http-00001');
  assert.equal(observed.headers.get('x-nyahsark-cart-capability'), 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/set-quantity/command?idempotency_key=guest-qty-http-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/set-quantity/command?idempotency_key=guest-qty-http-00001&storefront_key=HEBREW_JEWISH'), env)).status, 404);
  const guestCartRemoveCommand = await proxyPublicRequest(
    request('/api/app/cart/lines/remove/command?idempotency_key=guest-rm-http-000001', {
      headers: {'X-Nyahsark-Cart-Capability': 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'}
    }),
    env
  );
  assert.equal(guestCartRemoveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/lines/remove/command');
  assert.equal(new URL(observed.url).search, '?idempotency_key=guest-rm-http-000001');
  assert.equal(observed.headers.get('x-nyahsark-cart-capability'), 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/remove/command?idempotency_key=guest-rm-http-000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/remove/command?idempotency_key=guest-rm-http-000001&storefront_key=HEBREW_JEWISH'), env)).status, 404);
  const sandboxCartLineCommand = await proxyPublicRequest(request('/api/app/cart/lines/recorded?request_id=sbx-line-http-000001'), env);
  assert.equal(sandboxCartLineCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/lines/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sbx-line-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/lines/recorded?request_id=sbx-line-http-000001&foo=1'), env)).status, 404);
  const cartLine = await proxyPublicRequest(
    request('/api/app/cart/lines?line_id=sbx-line-cart-line-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(cartLine.status, 200);
  assert.equal(new URL(observed.url).search, '?line_id=sbx-line-cart-line-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(
    request('/api/app/cart/lines?line_id=sbx-line-cart-line-00000001&storefront_key=UNKNOWN'),
    env
  )).status, 404);
  const space = await proxyPublicRequest(
    request('/api/app/family/space?family_id=family-space-000000000001'),
    env
  );
  assert.equal(space.status, 200);
  const familyMembershipRecord = await proxyPublicRequest(
    request('/api/app/family/space/membership/recorded?request_id=fam-mem-http-01'),
    env
  );
  assert.equal(familyMembershipRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/space/membership/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fam-mem-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/space/membership/recorded?request_id=fam-mem-http-01&foo=1'), env)).status, 404);
  const familySpaceRecord = await proxyPublicRequest(
    request('/api/app/family/space/recorded?request_id=fam-spc-http-01'),
    env
  );
  assert.equal(familySpaceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/space/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fam-spc-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/space/recorded?request_id=fam-spc-http-01&foo=1'), env)).status, 404);
  const familyHouseholdOpen = await proxyPublicRequest(
    request('/api/app/family/households/open?family_id=fam-spc-http01&household_kind=FAMILY_PRIMARY'),
    env
  );
  assert.equal(familyHouseholdOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/households/open');
  assert.equal(new URL(observed.url).search, '?family_id=fam-spc-http01&household_kind=FAMILY_PRIMARY');
  assert.equal((await proxyPublicRequest(request('/api/app/family/households/open?family_id=fam-spc-http01&household_kind=FAMILY_PRIMARY&foo=1'), env)).status, 404);
  const familySpaceRead = await proxyPublicRequest(
    request('/api/app/family/space?request_id=http-fam-space-0001'),
    env
  );
  assert.equal(familySpaceRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/space');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-space-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/space', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/space?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const familyTvRoomMembership = await proxyPublicRequest(
    request('/api/app/family/tv/rooms/membership/recorded?request_id=mem-fam-http01'),
    env
  );
  assert.equal(familyTvRoomMembership.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/membership/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mem-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/membership/recorded?request_id=mem-fam-http01&foo=1'), env)).status, 404);
  const familyTvRoomRecord = await proxyPublicRequest(
    request('/api/app/family/tv/rooms/recorded?request_id=rom-fam-http01'),
    env
  );
  assert.equal(familyTvRoomRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rom-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/recorded?request_id=rom-fam-http01&foo=1'), env)).status, 404);
  const roomRead = await proxyPublicRequest(request('/api/app/family/tv/rooms?request_id=http-fam-tv-0001'), env);
  assert.equal(roomRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/invite', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const inviteRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/invite?request_id=http-fam-tv-invite-01'), env);
  assert.equal(inviteRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/invite');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-invite-01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/invite?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/join', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const joinRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/join?request_id=http-fam-tv-join-0001'), env);
  assert.equal(joinRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/join');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-join-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/join?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/admit', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const admitRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/admit?request_id=http-fam-tv-admit-001'), env);
  assert.equal(admitRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/admit');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-admit-001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/admit?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/lock', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const lockRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/lock?request_id=http-fam-tv-lock-0001'), env);
  assert.equal(lockRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/lock');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-lock-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/lock?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/close', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const closeRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/close?request_id=http-fam-tv-close-001'), env);
  assert.equal(closeRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/close');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-close-001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/close?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/remove', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const removeRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/remove?request_id=http-fam-tv-remove-01'), env);
  assert.equal(removeRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/remove');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-remove-01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/remove?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/snapshot?room_id=family-tv-room-000000000001'), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/snapshot?room_id=family-tv-room-000000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/snapshot'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy?room_id=family-tv-room-000000000001'), env)).status, 200);
  const familyTvPrivacyRecord = await proxyPublicRequest(
    request('/api/app/family/tv/rooms/privacy/recorded?request_id=prv-fam-http01'),
    env
  );
  assert.equal(familyTvPrivacyRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/privacy/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=prv-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy/recorded?request_id=prv-fam-http01&foo=1'), env)).status, 404);
  const privacyCommandRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy?request_id=http-fam-tv-priv-0001'), env);
  assert.equal(privacyCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/privacy');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-priv-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy?request_id=http-fam-tv-priv-0001&room_id=family-tv-room-000000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy?room_id=family-tv-room-000000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/privacy'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/captions', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/captions?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const familyTvCaptionRecord = await proxyPublicRequest(
    request('/api/app/family/tv/rooms/captions/recorded?request_id=cap-fam-http01'),
    env
  );
  assert.equal(familyTvCaptionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/captions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cap-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/captions/recorded?request_id=cap-fam-http01&foo=1'), env)).status, 404);
  const captionOpen = await proxyPublicRequest(request('/api/app/family/tv/rooms/captions/open?status=PUBLISHED'), env);
  assert.equal(captionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/captions/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/captions/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const captionRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/captions?request_id=http-fam-tv-cap-0001'), env);
  assert.equal(captionRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/captions');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-cap-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/captions?request_id=http-fam-tv-cap-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/captions'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const familyTvPreviewOpen = await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview/open?status=PREVIEW_ONLY'), env);
  assert.equal(familyTvPreviewOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/recording-preview/open');
  assert.equal(new URL(observed.url).search, '?status=PREVIEW_ONLY');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview/open?foo=1'), env)).status, 404);
  const familyTvPreviewRecord = await proxyPublicRequest(
    request('/api/app/family/tv/rooms/recording-preview/recorded?request_id=pre-fam-http01'),
    env
  );
  assert.equal(familyTvPreviewRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/recording-preview/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=pre-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview/recorded?request_id=pre-fam-http01&foo=1'), env)).status, 404);
  const previewRead = await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview?request_id=http-fam-tv-prev-0001'), env);
  assert.equal(previewRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/rooms/recording-preview');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-prev-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview?request_id=http-fam-tv-prev-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/rooms/recording-preview'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const pairingRead = await proxyPublicRequest(request('/api/app/family/tv/pairing?request_id=http-fam-tv-pair-0001'), env);
  assert.equal(pairingRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/pairing');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-pair-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing?request_id=http-fam-tv-pair-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/approve', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/approve?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const approvalRead = await proxyPublicRequest(request('/api/app/family/tv/pairing/approve?request_id=http-fam-tv-appr-0001'), env);
  assert.equal(approvalRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/pairing/approve');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-appr-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/approve?request_id=http-fam-tv-appr-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/approve'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/revoke', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/revoke?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const revokeRead = await proxyPublicRequest(request('/api/app/family/tv/pairing/revoke?request_id=http-fam-tv-revk-0001'), env);
  assert.equal(revokeRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/pairing/revoke');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-revk-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/revoke?request_id=http-fam-tv-revk-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/revoke'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/status?challenge_id=fttvchal-000000000000000000000001'), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/status?challenge_id=fttvchal-000000000000000000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/pairing/status'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/grants', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/grants?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const familyTvMediaOpen = await proxyPublicRequest(request('/api/app/family/tv/media/grants/open?status=ACTIVE'), env);
  assert.equal(familyTvMediaOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/media/grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/grants/open?foo=1'), env)).status, 404);
  const familyTvMediaRecord = await proxyPublicRequest(
    request('/api/app/family/tv/media/grants/recorded?request_id=mgr-fam-http01'),
    env
  );
  assert.equal(familyTvMediaRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/media/grants/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mgr-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/grants/recorded?request_id=mgr-fam-http01&foo=1'), env)).status, 404);
  const mediaGrantRead = await proxyPublicRequest(request('/api/app/family/tv/media/grants?request_id=http-fam-tv-media-0001'), env);
  assert.equal(mediaGrantRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/media/grants');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-media-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/grants?request_id=http-fam-tv-media-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/grants'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/audio-route', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/audio-route?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const audioRead = await proxyPublicRequest(request('/api/app/family/tv/media/audio-route?request_id=http-fam-tv-audio-0001'), env);
  assert.equal(audioRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/media/audio-route');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-audio-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/audio-route?request_id=http-fam-tv-audio-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/audio-route'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/revoke', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/revoke?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const mediaRevokeRead = await proxyPublicRequest(request('/api/app/family/tv/media/revoke?request_id=http-fam-tv-mrev-0001'), env);
  assert.equal(mediaRevokeRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/tv/media/revoke');
  assert.equal(new URL(observed.url).search, '?request_id=http-fam-tv-mrev-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/revoke?request_id=http-fam-tv-mrev-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/tv/media/revoke'), env)).status, 404);
  const spaceRead = await proxyPublicRequest(
    request('/api/app/family/space?family_id=family-space-000000000001'),
    env
  );
  assert.equal(spaceRead.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/resources', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/resources?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/resources'), env)).status, 200);
  const signOutCommand = await proxyPublicRequest(request('/api/app/session/sign-out/command?request_id=member-http-signout-0001'), env);
  assert.equal(signOutCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/session/sign-out/command');
  assert.equal(new URL(observed.url).search, '?request_id=member-http-signout-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/session/sign-out/command?request_id=member-http-signout-0001&foo=1'), env)).status, 404);
  const signOutAuditCommand = await proxyPublicRequest(request('/api/app/session/sign-out/audit?request_id=audit-out-http-00001'), env);
  assert.equal(signOutAuditCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/session/sign-out/audit');
  assert.equal(new URL(observed.url).search, '?request_id=audit-out-http-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/session/sign-out/audit?request_id=audit-out-http-00001&foo=1'), env)).status, 404);
  const passwordCommand = await proxyPublicRequest(request('/api/app/password-change/command?request_id=member-http-pw-0000001'), env);
  assert.equal(passwordCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/password-change/command');
  assert.equal(new URL(observed.url).search, '?request_id=member-http-pw-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/password-change/command?request_id=member-http-pw-0000001&foo=1'), env)).status, 404);
  const passwordAuditCommand = await proxyPublicRequest(request('/api/app/password-change/audit?request_id=audit-pw-http-00001'), env);
  assert.equal(passwordAuditCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/password-change/audit');
  assert.equal(new URL(observed.url).search, '?request_id=audit-pw-http-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/password-change/audit?request_id=audit-pw-http-00001&foo=1'), env)).status, 404);
  const bootstrapCommand = await proxyPublicRequest(request('/api/app/bootstrap/command?request_id=member-http-boot-0001'), env);
  assert.equal(bootstrapCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/bootstrap/command');
  assert.equal(new URL(observed.url).search, '?request_id=member-http-boot-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/bootstrap/command?request_id=member-http-boot-0001&foo=1'), env)).status, 404);
  const bootstrapAuditCommand = await proxyPublicRequest(request('/api/app/bootstrap/audit?request_id=audit-boot-http-0001'), env);
  assert.equal(bootstrapAuditCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/bootstrap/audit');
  assert.equal(new URL(observed.url).search, '?request_id=audit-boot-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/bootstrap/audit?request_id=audit-boot-http-0001&foo=1'), env)).status, 404);
  const memberSignInCommand = await proxyPublicRequest(request('/api/app/session/command?request_id=member-http-login-0001'), env);
  assert.equal(memberSignInCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/session/command');
  assert.equal(new URL(observed.url).search, '?request_id=member-http-login-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/session/command?request_id=member-http-login-0001&foo=1'), env)).status, 404);
  const deniedSignInCommand = await proxyPublicRequest(request('/api/app/session/denied/command?request_id=member-deny-http-0001'), env);
  assert.equal(deniedSignInCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/session/denied/command');
  assert.equal(new URL(observed.url).search, '?request_id=member-deny-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/session/denied/command?request_id=member-deny-http-0001&foo=1'), env)).status, 404);
  const signInAuditCommand = await proxyPublicRequest(request('/api/app/session/sign-in/audit?request_id=audit-sign-http-0001'), env);
  assert.equal(signInAuditCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/session/sign-in/audit');
  assert.equal(new URL(observed.url).search, '?request_id=audit-sign-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/session/sign-in/audit?request_id=audit-sign-http-0001&foo=1'), env)).status, 404);
  const memberCreateCommand = await proxyPublicRequest(request('/api/app/members/command?request_id=member-http-buyer-0001'), env);
  assert.equal(memberCreateCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/members/command');
  assert.equal(new URL(observed.url).search, '?request_id=member-http-buyer-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/members/command?request_id=member-http-buyer-0001&foo=1'), env)).status, 404);
  const memberAuditCommand = await proxyPublicRequest(request('/api/app/members/audit?request_id=audit-member-http-01'), env);
  assert.equal(memberAuditCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/members/audit');
  assert.equal(new URL(observed.url).search, '?request_id=audit-member-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/members/audit?request_id=audit-member-http-01&foo=1'), env)).status, 404);
  const homeClearCommand = await proxyPublicRequest(request('/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-clear-001'), env);
  assert.equal(homeClearCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/home-parish/clear/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-member-home-clear-001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/home-parish/clear/command?request_id=offertory-member-home-clear-001&foo=1'), env)).status, 404);
  const homeParishCommand = await proxyPublicRequest(request('/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001'), env);
  assert.equal(homeParishCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/home-parish/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-member-home-set-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/home-parish/command?request_id=offertory-member-home-set-00001&foo=1'), env)).status, 404);
  const offertoryPastoralCancel = await proxyPublicRequest(request('/api/app/offertory/pastoral-request/cancel/command?request_id=offertory-pastoral-can-0001'), env);
  assert.equal(offertoryPastoralCancel.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/pastoral-request/cancel/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-pastoral-can-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/pastoral-request/cancel/command?request_id=offertory-pastoral-can-0001&foo=1'), env)).status, 404);
  const offertoryPastoralCommand = await proxyPublicRequest(request('/api/app/offertory/pastoral-requests/command?request_id=offertory-pastoral-pub-0001'), env);
  assert.equal(offertoryPastoralCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/pastoral-requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-pastoral-pub-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/pastoral-requests/command?request_id=offertory-pastoral-pub-0001&foo=1'), env)).status, 404);
  const supportMessageCommand = await proxyPublicRequest(request('/api/app/offertory/support/cases/messages/command?request_id=offsup-http-msg-0001'), env);
  assert.equal(supportMessageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/support/cases/messages/command');
  assert.equal(new URL(observed.url).search, '?request_id=offsup-http-msg-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/support/cases/messages/command?request_id=offsup-http-msg-0001&foo=1'), env)).status, 404);
  const supportCaseCommand = await proxyPublicRequest(request('/api/app/offertory/support/cases/command?request_id=offsup-http-open-0001'), env);
  assert.equal(supportCaseCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/support/cases/command');
  assert.equal(new URL(observed.url).search, '?request_id=offsup-http-open-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/support/cases/command?request_id=offsup-http-open-0001&foo=1'), env)).status, 404);
  const travelRemoveCommand = await proxyPublicRequest(request('/api/app/offertory/travel-visits/remove/command?request_id=offertory-travel-rm-http01'), env);
  assert.equal(travelRemoveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/travel-visits/remove/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-travel-rm-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/travel-visits/remove/command?request_id=offertory-travel-rm-http01&foo=1'), env)).status, 404);
  const publisherGrantOpen = await proxyPublicRequest(request('/api/app/offertory/publisher-grants/open?status=ACTIVE'), env);
  assert.equal(publisherGrantOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/publisher-grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/publisher-grants/open?foo=1'), env)).status, 404);
  const pastoralRoleOpen = await proxyPublicRequest(request('/api/app/offertory/pastoral-role-grants/open?status=ACTIVE'), env);
  assert.equal(pastoralRoleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/pastoral-role-grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/pastoral-role-grants/open?foo=1'), env)).status, 404);
  const supportCaseOpen = await proxyPublicRequest(request('/api/app/offertory/support-cases/open?status=OPEN'), env);
  assert.equal(supportCaseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/support-cases/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/support-cases/open?foo=1'), env)).status, 404);
  const travelOpen = await proxyPublicRequest(request('/api/app/offertory/travel-visits/open?status=ACTIVE'), env);
  assert.equal(travelOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/travel-visits/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/travel-visits/open?foo=1'), env)).status, 404);
  const travelVisitCommand = await proxyPublicRequest(request('/api/app/offertory/travel-visits/command?request_id=offertory-travel-http-0001'), env);
  assert.equal(travelVisitCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/travel-visits/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-travel-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/travel-visits/command?request_id=offertory-travel-http-0001&foo=1'), env)).status, 404);
  const parishOpen = await proxyPublicRequest(request('/api/app/offertory/parishes/open?status=DIRECTORY_VERIFIED'), env);
  assert.equal(parishOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/parishes/open');
  assert.equal(new URL(observed.url).search, '?status=DIRECTORY_VERIFIED');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/parishes/open?foo=1'), env)).status, 404);
  const policyOpen = await proxyPublicRequest(request('/api/app/offertory/policy-records/open?status=DRAFT'), env);
  assert.equal(policyOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/policy-records/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/policy-records/open?foo=1'), env)).status, 404);
  const recurringOpen = await proxyPublicRequest(request('/api/app/offertory/recurring-plans/open?status=ACTIVE'), env);
  assert.equal(recurringOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/recurring-plans/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/recurring-plans/open?foo=1'), env)).status, 404);
  const memorialOpen = await proxyPublicRequest(request('/api/app/offertory/memorial-gifts/open?status=UNCHARGED_QUEUED'), env);
  assert.equal(memorialOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/memorial-gifts/open');
  assert.equal(new URL(observed.url).search, '?status=UNCHARGED_QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/memorial-gifts/open?foo=1'), env)).status, 404);
  const memorialGiftCommand = await proxyPublicRequest(request('/api/app/offertory/memorial-gifts/command?request_id=offertory-memorial-http-01'), env);
  assert.equal(memorialGiftCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/memorial-gifts/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-memorial-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/memorial-gifts/command?request_id=offertory-memorial-http-01&foo=1'), env)).status, 404);
  const providerEventOpen = await proxyPublicRequest(request('/api/app/offertory/provider-events/open?status=ACCEPTED'), env);
  assert.equal(providerEventOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/provider-events/open');
  assert.equal(new URL(observed.url).search, '?status=ACCEPTED');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/provider-events/open?foo=1'), env)).status, 404);
  const settlementRunOpen = await proxyPublicRequest(request('/api/app/offertory/settlement-runs/open?status=MATCHED'), env);
  assert.equal(settlementRunOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/settlement-runs/open');
  assert.equal(new URL(observed.url).search, '?status=MATCHED');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/settlement-runs/open?foo=1'), env)).status, 404);
  const donationRefundOpen = await proxyPublicRequest(request('/api/app/offertory/donation-refunds/open?status=REQUESTED'), env);
  assert.equal(donationRefundOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/donation-refunds/open');
  assert.equal(new URL(observed.url).search, '?status=REQUESTED');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/donation-refunds/open?foo=1'), env)).status, 404);
  const uploadSessionOpen = await proxyPublicRequest(request('/api/app/catalog/uploads/open?status=allocated'), env);
  assert.equal(uploadSessionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/uploads/open');
  assert.equal(new URL(observed.url).search, '?status=allocated');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/uploads/open?foo=1'), env)).status, 404);
  const reviewDecisionOpen = await proxyPublicRequest(request('/api/app/catalog/review-decisions/open?status=request_information'), env);
  assert.equal(reviewDecisionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/review-decisions/open');
  assert.equal(new URL(observed.url).search, '?status=request_information');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/review-decisions/open?foo=1'), env)).status, 404);
  const complianceAssessmentOpen = await proxyPublicRequest(request('/api/app/catalog/compliance-assessments/open?status=allow'), env);
  assert.equal(complianceAssessmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/compliance-assessments/open');
  assert.equal(new URL(observed.url).search, '?status=allow');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/compliance-assessments/open?foo=1'), env)).status, 404);
  const aiSuggestionOpen = await proxyPublicRequest(request('/api/app/catalog/suggestions/open?status=completed'), env);
  assert.equal(aiSuggestionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/suggestions/open');
  assert.equal(new URL(observed.url).search, '?status=completed');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/suggestions/open?foo=1'), env)).status, 404);
  const assetObservationOpen = await proxyPublicRequest(request('/api/app/catalog/observations/open?status=completed'), env);
  assert.equal(assetObservationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/observations/open');
  assert.equal(new URL(observed.url).search, '?status=completed');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/observations/open?foo=1'), env)).status, 404);
  const parishPostOpen = await proxyPublicRequest(request('/api/app/offertory/parish-posts/open?status=DRAFT'), env);
  assert.equal(parishPostOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/parish-posts/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/parish-posts/open?foo=1'), env)).status, 404);
  const serviceTimeOpen = await proxyPublicRequest(request('/api/app/offertory/service-times/open?status=ACTIVE'), env);
  assert.equal(serviceTimeOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/service-times/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/service-times/open?foo=1'), env)).status, 404);
  const annualStatementOpen = await proxyPublicRequest(request('/api/app/offertory/annual-statements/open?status=RECORDED'), env);
  assert.equal(annualStatementOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/annual-statements/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/annual-statements/open?foo=1'), env)).status, 404);
  const donationOpen = await proxyPublicRequest(request('/api/app/offertory/donation-intents/open?status=INTENT_RECORDED'), env);
  assert.equal(donationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/donation-intents/open');
  assert.equal(new URL(observed.url).search, '?status=INTENT_RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/donation-intents/open?foo=1'), env)).status, 404);
  const donationIntentCommand = await proxyPublicRequest(request('/api/app/offertory/donation-intents/command?request_id=offertory-anon-http-0001'), env);
  assert.equal(donationIntentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/donation-intents/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-anon-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/donation-intents/command?request_id=offertory-anon-http-0001&foo=1'), env)).status, 404);
  const privacyRevokeCommand = await proxyPublicRequest(request('/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001'), env);
  assert.equal(privacyRevokeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/privacy-preferences/revoke/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-privacy-revoke-001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/privacy-preferences/revoke/command?request_id=offertory-privacy-revoke-001&foo=1'), env)).status, 404);
  const privacyPreferenceCommand = await proxyPublicRequest(request('/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001'), env);
  assert.equal(privacyPreferenceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/privacy-preferences/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-privacy-save-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/privacy-preferences/command?request_id=offertory-privacy-save-00001&foo=1'), env)).status, 404);
  const parishRemoveCommand = await proxyPublicRequest(request('/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-remove-01'), env);
  assert.equal(parishRemoveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/saved-parishes/remove/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-member-parish-remove-01');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/saved-parishes/remove/command?request_id=offertory-member-parish-remove-01&foo=1'), env)).status, 404);
  const savedParishCommand = await proxyPublicRequest(request('/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001'), env);
  assert.equal(savedParishCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/offertory/saved-parishes/command');
  assert.equal(new URL(observed.url).search, '?request_id=offertory-member-parish-save-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/offertory/saved-parishes/command?request_id=offertory-member-parish-save-0001&foo=1'), env)).status, 404);
  const pastoralCancelCommand = await proxyPublicRequest(request('/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01'), env);
  assert.equal(pastoralCancelCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/request/cancel/command');
  assert.equal(new URL(observed.url).search, '?request_id=myworks-member-request-cancel-01');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/request/cancel/command?request_id=myworks-member-request-cancel-01&foo=1'), env)).status, 404);
  const pastoralOpen = await proxyPublicRequest(request('/api/app/myworks/requests/open?status=SUBMITTED'), env);
  assert.equal(pastoralOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/requests/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/requests/open?foo=1'), env)).status, 404);
  const pastoralRequestCommand = await proxyPublicRequest(request('/api/app/myworks/requests/command?request_id=myworks-member-request-create-01'), env);
  assert.equal(pastoralRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=myworks-member-request-create-01');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/requests/command?request_id=myworks-member-request-create-01&foo=1'), env)).status, 404);
  const testimonyOpen = await proxyPublicRequest(request('/api/app/myworks/testimonies/open?status=PUBLISHED'), env);
  assert.equal(testimonyOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/testimonies/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/testimonies/open?foo=1'), env)).status, 404);
  const learnOpen = await proxyPublicRequest(request('/api/app/myworks/resources/open?resource_kind=ARTICLE'), env);
  assert.equal(learnOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/resources/open');
  assert.equal(new URL(observed.url).search, '?resource_kind=ARTICLE');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/resources/open?foo=1'), env)).status, 404);
  const learnResourceRecord = await proxyPublicRequest(
    request('/api/app/myworks/resources/recorded?request_id=mres-art-http1'),
    env
  );
  assert.equal(learnResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mres-art-http1');
  const participatingChurchOpen = await proxyPublicRequest(request('/api/app/myworks/participating-churches/open?status=UNVERIFIED'), env);
  assert.equal(participatingChurchOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/participating-churches/open');
  assert.equal(new URL(observed.url).search, '?status=UNVERIFIED');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/participating-churches/open?foo=1'), env)).status, 404);
  const churchOpen = await proxyPublicRequest(request('/api/app/myworks/churches/open?directory_status=DIRECTORY_VERIFIED'), env);
  assert.equal(churchOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/churches/open');
  assert.equal(new URL(observed.url).search, '?directory_status=DIRECTORY_VERIFIED');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/churches/open?foo=1'), env)).status, 404);
  const churchRecord = await proxyPublicRequest(
    request('/api/app/myworks/participating-churches/recorded?request_id=mwch-http01'),
    env
  );
  assert.equal(churchRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/participating-churches/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mwch-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/resources/recorded?request_id=mres-art-http1&foo=1'), env)).status, 404);
  const learnResourceCommand = await proxyPublicRequest(request('/api/app/myworks/resources/command?request_id=myworks-edu-0001'), env);
  assert.equal(learnResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=myworks-edu-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/resources/command?request_id=myworks-edu-0001&foo=1'), env)).status, 404);
  const prayerOpen = await proxyPublicRequest(request('/api/app/rosary/prayer-sessions/open?status=ACTIVE'), env);
  assert.equal(prayerOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/prayer-sessions/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/prayer-sessions/open?foo=1'), env)).status, 404);
  const prayerStartCommand = await proxyPublicRequest(request('/api/app/rosary/prayer-sessions/command?request_id=rosary-member-prayer-start-001'), env);
  assert.equal(prayerStartCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/prayer-sessions/command');
  assert.equal(new URL(observed.url).search, '?request_id=rosary-member-prayer-start-001');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/prayer-sessions/command?request_id=rosary-member-prayer-start-001&foo=1'), env)).status, 404);
  const rosaryRoleOpen = await proxyPublicRequest(request('/api/app/rosary/organizations/grants/open?status=ACTIVE'), env);
  assert.equal(rosaryRoleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/organizations/grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/organizations/grants/open?foo=1'), env)).status, 404);
  const rosaryRoleRecord = await proxyPublicRequest(
    request('/api/app/rosary/organizations/grants/recorded?request_id=rorg-http01'),
    env
  );
  assert.equal(rosaryRoleRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/organizations/grants/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rorg-http01');
  const rosaryReminderOpen = await proxyPublicRequest(request('/api/app/rosary/reminders/open?status=QUEUED'), env);
  assert.equal(rosaryReminderOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/reminders/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/reminders/open?foo=1'), env)).status, 404);
  const rosaryCapabilityOpen = await proxyPublicRequest(request('/api/app/rosary/capabilities/open?status=SUPPORTED'), env);
  assert.equal(rosaryCapabilityOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/capabilities/open');
  assert.equal(new URL(observed.url).search, '?status=SUPPORTED');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/capabilities/open?foo=1'), env)).status, 404);
  const memorialCampaignOpen = await proxyPublicRequest(request('/api/app/rosary/memorial-campaigns/open?status=DRAFT'), env);
  assert.equal(memorialCampaignOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/memorial-campaigns/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/memorial-campaigns/open?foo=1'), env)).status, 404);
  const rosaryMembershipOpen = await proxyPublicRequest(request('/api/app/rosary/groups/memberships/open?status=ACTIVE'), env);
  assert.equal(rosaryMembershipOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/groups/memberships/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/groups/memberships/open?foo=1'), env)).status, 404);
  const rosaryAccountOpen = await proxyPublicRequest(request('/api/app/rosary/accounts/open?status=ACTIVE'), env);
  assert.equal(rosaryAccountOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/accounts/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/accounts/open?foo=1'), env)).status, 404);
  const rosaryAccountRecord = await proxyPublicRequest(
    request('/api/app/rosary/accounts/recorded?request_id=racc-http01'),
    env
  );
  assert.equal(rosaryAccountRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/accounts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=racc-http01');
  const rosaryLiveRecord = await proxyPublicRequest(
    request('/api/app/rosary/coordinated-sessions/recorded?request_id=rcrd-http01'),
    env
  );
  assert.equal(rosaryLiveRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/coordinated-sessions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rcrd-http01');
  const rosaryLiveOpen = await proxyPublicRequest(
    request('/api/app/rosary/coordinated-sessions/live?mystery_set=JOYFUL'),
    env
  );
  assert.equal(rosaryLiveOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/coordinated-sessions/live');
  assert.equal(new URL(observed.url).search, '?mystery_set=JOYFUL');
  assert.equal((await proxyPublicRequest(request('/api/app/rosary/coordinated-sessions/live?mystery_set=JOYFUL&foo=1'), env)).status, 404);
  const rosaryLiveCommand = await proxyPublicRequest(
    request('/api/app/rosary/coordinated-sessions/command?request_id=rcrd-http01'),
    env
  );
  assert.equal(rosaryLiveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/rosary/coordinated-sessions/command');
  assert.equal(new URL(observed.url).search, '?request_id=rcrd-http01');
  const assistanceOpen = await proxyPublicRequest(request('/api/app/parish-assistance/requests/open?status=SUBMITTED'), env);
  assert.equal(assistanceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/requests/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/requests/open?foo=1'), env)).status, 404);
  const assistanceRequestRecord = await proxyPublicRequest(
    request('/api/app/parish-assistance/requests/recorded?request_id=preq-art-http1'),
    env
  );
  assert.equal(assistanceRequestRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=preq-art-http1');
  const categoryOpen = await proxyPublicRequest(request('/api/app/parish-assistance/categories/open?status=ACTIVE'), env);
  assert.equal(categoryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/categories/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/categories/open?foo=1'), env)).status, 404);
  const parishResponderOpen = await proxyPublicRequest(request('/api/app/parish-assistance/verified-responders/open?status=ACTIVE'), env);
  assert.equal(parishResponderOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/verified-responders/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/verified-responders/open?foo=1'), env)).status, 404);
  const parishRoutingOpen = await proxyPublicRequest(request('/api/app/parish-assistance/routing-proposals/open?status=PROPOSED'), env);
  assert.equal(parishRoutingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/routing-proposals/open');
  assert.equal(new URL(observed.url).search, '?status=PROPOSED');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/routing-proposals/open?foo=1'), env)).status, 404);
  const parishDispositionOpen = await proxyPublicRequest(request('/api/app/parish-assistance/dispositions/open?status=ACCEPTED'), env);
  assert.equal(parishDispositionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/dispositions/open');
  assert.equal(new URL(observed.url).search, '?status=ACCEPTED');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/dispositions/open?foo=1'), env)).status, 404);
  const parishCredentialOpen = await proxyPublicRequest(request('/api/app/parish-assistance/credentials/open?status=ACTIVE'), env);
  assert.equal(parishCredentialOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/credentials/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/credentials/open?foo=1'), env)).status, 404);
  const parishNoticeOpen = await proxyPublicRequest(request('/api/app/parish-assistance/notifications/open?status=RECORDED'), env);
  assert.equal(parishNoticeOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/notifications/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/notifications/open?foo=1'), env)).status, 404);
  const delegationOpen = await proxyPublicRequest(request('/api/app/parish-assistance/delegations/open?status=ACTIVE'), env);
  assert.equal(delegationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/delegations/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/delegations/open?foo=1'), env)).status, 404);
  const delegationRecord = await proxyPublicRequest(
    request('/api/app/parish-assistance/delegations/recorded?request_id=pdel-http01'),
    env
  );
  assert.equal(delegationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/delegations/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=pdel-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/requests/recorded?request_id=preq-art-http1&foo=1'), env)).status, 404);
  const assistanceRequestCommand = await proxyPublicRequest(request('/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001'), env);
  assert.equal(assistanceRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=parish-member-create-command-001');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/requests/command?request_id=parish-member-create-command-001&foo=1'), env)).status, 404);
  const intentionOpen = await proxyPublicRequest(request('/api/app/myworks/intentions/open?moderation_state=PRIVATE_ONLY'), env);
  assert.equal(intentionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/intentions/open');
  assert.equal(new URL(observed.url).search, '?moderation_state=PRIVATE_ONLY');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/intentions/open?foo=1'), env)).status, 404);
  const intentionCommand = await proxyPublicRequest(request('/api/app/myworks/intentions/command?request_id=myworks-member-intention-create-01'), env);
  assert.equal(intentionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/intentions/command');
  assert.equal(new URL(observed.url).search, '?request_id=myworks-member-intention-create-01');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/intentions/command?request_id=myworks-member-intention-create-01&foo=1'), env)).status, 404);
  const myworksProfileOpen = await proxyPublicRequest(request('/api/app/myworks/profile/open?status=ACTIVE'), env);
  assert.equal(myworksProfileOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/profile/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/profile/open?foo=1'), env)).status, 404);
  const myworksProfileCommand = await proxyPublicRequest(request('/api/app/myworks/profile/command?request_id=myworks-http-profile-create-1'), env);
  assert.equal(myworksProfileCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/profile/command');
  assert.equal(new URL(observed.url).search, '?request_id=myworks-http-profile-create-1');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/profile/command?request_id=myworks-http-profile-create-1&foo=1'), env)).status, 404);
  const assistanceCancelCommand = await proxyPublicRequest(request('/api/app/parish-assistance/request/cancel/command?request_id=parish-member-cancel-command-01'), env);
  assert.equal(assistanceCancelCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/request/cancel/command');
  assert.equal(new URL(observed.url).search, '?request_id=parish-member-cancel-command-01');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/request/cancel/command?request_id=parish-member-cancel-command-01&foo=1'), env)).status, 404);
  const assistanceCancelRecord = await proxyPublicRequest(request('/api/app/parish-assistance/request/cancel/recorded?request_id=parish-evt-http-000001'), env);
  assert.equal(assistanceCancelRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/parish-assistance/request/cancel/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=parish-evt-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/parish-assistance/request/cancel/recorded?request_id=parish-evt-http-000001&foo=1'), env)).status, 404);
  const volunteerSignupCommand = await proxyPublicRequest(request('/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001'), env);
  assert.equal(volunteerSignupCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/volunteer-signups/command');
  assert.equal(new URL(observed.url).search, '?request_id=myworks-volunteer-create-0001');
  const charityGiftOpen = await proxyPublicRequest(request('/api/app/myworks/charity-gifts/open?status=PREVIEW'), env);
  assert.equal(charityGiftOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/charity-gifts/open');
  assert.equal(new URL(observed.url).search, '?status=PREVIEW');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/charity-gifts/open?foo=1'), env)).status, 404);
  const volunteerReviewOpen = await proxyPublicRequest(request('/api/app/myworks/volunteer-reviews/open?status=INTEREST_ONLY'), env);
  assert.equal(volunteerReviewOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/volunteer-reviews/open');
  assert.equal(new URL(observed.url).search, '?status=INTEREST_ONLY');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/volunteer-reviews/open?foo=1'), env)).status, 404);
  const volunteerReviewRecord = await proxyPublicRequest(
    request('/api/app/myworks/volunteer-reviews/recorded?request_id=mrev-http01'),
    env
  );
  assert.equal(volunteerReviewRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/volunteer-reviews/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mrev-http01');
  const mercyOpportunityRecord = await proxyPublicRequest(
    request('/api/app/myworks/mercy-opportunities/recorded?request_id=mopp-proxy01'),
    env
  );
  assert.equal(mercyOpportunityRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/mercy-opportunities/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mopp-proxy01');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/mercy-opportunities/recorded?request_id=mopp-proxy01&foo=1'), env)).status, 404);
  const mercyOpportunityOpen = await proxyPublicRequest(
    request('/api/app/myworks/mercy-opportunities/open?work_category=CORPORAL'),
    env
  );
  assert.equal(mercyOpportunityOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/mercy-opportunities/open');
  assert.equal(new URL(observed.url).search, '?work_category=CORPORAL');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/mercy-opportunities/open?work_category=CORPORAL&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/volunteer-signups/command?request_id=myworks-volunteer-create-0001&foo=1'), env)).status, 404);
  const volunteerCancelCommand = await proxyPublicRequest(request('/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-cancel-0001'), env);
  assert.equal(volunteerCancelCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/myworks/volunteer-signup/cancel/command');
  assert.equal(new URL(observed.url).search, '?request_id=myworks-volunteer-cancel-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/myworks/volunteer-signup/cancel/command?request_id=myworks-volunteer-cancel-0001&foo=1'), env)).status, 404);
  const project = await proxyPublicRequest(
    request('/api/app/vault/project?project_id=vault-prj-project-00000001'),
    env
  );
  assert.equal(project.status, 200);
  const submissions = await proxyPublicRequest(request('/api/app/artisan/submissions'), env);
  assert.equal(submissions.status, 200);
  const submissionCommand = await proxyPublicRequest(
    request('/api/app/artisan/submissions?request_id=http-artisan-sub-00001'),
    env
  );
  assert.equal(submissionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/submissions');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-sub-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/submissions?request_id=http-artisan-sub-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/submissions?foo=1'), env)).status, 404);
  const submissionQueue = await proxyPublicRequest(
    request('/api/app/artisan/submissions/queue?status=RECEIVED'),
    env
  );
  assert.equal(submissionQueue.status, 200);
  assert.equal(new URL(observed.url).search, '?status=RECEIVED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/submissions/queue?foo=1'), env)).status, 404);
  const hebrewCart = await proxyPublicRequest(
    request('/api/app/cart?storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewCart.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(
    request('/api/app/cart?storefront_key=UNKNOWN'),
    env
  )).status, 404);
  const quote = await proxyPublicRequest(
    request('/api/app/cart/quote?storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(quote.status, 200);
  const rsvp = await proxyPublicRequest(
    request('/api/app/family/rsvp?rsvp_id=family-rsvp-00000000000001'),
    env
  );
  assert.equal(rsvp.status, 200);
  assert.equal(new URL(observed.url).search, '?rsvp_id=family-rsvp-00000000000001');
  const rsvpRecord = await proxyPublicRequest(
    request('/api/app/family/rsvp/recorded?request_id=fam-rsvp-http-001'),
    env
  );
  assert.equal(rsvpRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/rsvp/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fam-rsvp-http-001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/rsvp/recorded?request_id=fam-rsvp-http-001&foo=1'), env)).status, 404);
  const rsvpOpen = await proxyPublicRequest(
    request('/api/app/family/rsvp/open?response=YES'),
    env
  );
  assert.equal(rsvpOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/rsvp/open');
  assert.equal(new URL(observed.url).search, '?response=YES');
  assert.equal((await proxyPublicRequest(request('/api/app/family/rsvp/open?response=YES&foo=1'), env)).status, 404);
  const rsvpCommand = await proxyPublicRequest(
    request('/api/app/family/rsvp?request_id=http-family-rsvp-00001'),
    env
  );
  assert.equal(rsvpCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/rsvp');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-rsvp-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/rsvp?request_id=http-family-rsvp-00001&foo=1'), env)).status, 404);
  const rsvpDetailStill = await proxyPublicRequest(
    request('/api/app/family/rsvp?rsvp_id=family-rsvp-00000000000001'),
    env
  );
  assert.equal(rsvpDetailStill.status, 200);
  assert.equal(new URL(observed.url).search, '?rsvp_id=family-rsvp-00000000000001');
  const folders = await proxyPublicRequest(
    request('/api/app/vault/folders?project_id=vault-prj-project-00000001'),
    env
  );
  assert.equal(folders.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/folders');
  assert.equal(new URL(observed.url).search, '?project_id=vault-prj-project-00000001');
  const folderOpen = await proxyPublicRequest(request('/api/app/vault/folders/open?status=ACTIVE'), env);
  assert.equal(folderOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/folders/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/folders/open?status=ACTIVE&foo=1'), env)).status, 404);
  const folderRecord = await proxyPublicRequest(
    request('/api/app/vault/folders/recorded?request_id=vfld-art-http1'),
    env
  );
  assert.equal(folderRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/folders/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vfld-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/folders/recorded?request_id=vfld-art-http1&foo=1'), env)).status, 404);
  const folderCommand = await proxyPublicRequest(
    request('/api/app/vault/folders/command?request_id=http-vault-folder-0001'),
    env
  );
  assert.equal(folderCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/folders/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-folder-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/folders/command?request_id=http-vault-folder-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/folders/command'), env)).status, 404);
  const foldersStill = await proxyPublicRequest(
    request('/api/app/vault/folders?project_id=vault-prj-project-00000001'),
    env
  );
  assert.equal(foldersStill.status, 200);
  assert.equal(new URL(observed.url).search, '?project_id=vault-prj-project-00000001');
  const documentCommand = await proxyPublicRequest(
    request('/api/app/vault/documents/command?request_id=http-vault-doc-000001'),
    env
  );
  assert.equal(documentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/documents/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-doc-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/documents/command?request_id=http-vault-doc-000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/documents/command'), env)).status, 404);
  const version = await proxyPublicRequest(
    request('/api/app/vault/document/version?version_id=vault-ver-version-00000001'),
    env
  );
  assert.equal(version.status, 200);
  const assignments = await proxyPublicRequest(request('/api/app/artisan/assignments'), env);
  assert.equal(assignments.status, 200);
  const artisanAssignmentRecord = await proxyPublicRequest(
    request('/api/app/artisan/assignments/recorded?request_id=asg-art-http01'),
    env
  );
  assert.equal(artisanAssignmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=asg-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/recorded?request_id=asg-art-http01&foo=1'), env)).status, 404);
  const artisanAssignmentOpen = await proxyPublicRequest(
    request('/api/app/artisan/assignments/open?status=OFFERED'),
    env
  );
  assert.equal(artisanAssignmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/open');
  assert.equal(new URL(observed.url).search, '?status=OFFERED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/open?status=OFFERED&foo=1'), env)).status, 404);
  const assignmentOfferCommand = await proxyPublicRequest(
    request('/api/app/artisan/assignments?request_id=http-asg-offer-0001'),
    env
  );
  assert.equal(assignmentOfferCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments');
  assert.equal(new URL(observed.url).search, '?request_id=http-asg-offer-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments?request_id=http-asg-offer-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/owner-decision', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/owner-decision?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const ownerHelpCommand = await proxyPublicRequest(
    request('/api/app/artisan/assignments/owner-help/command?request_id=http-asg-owner-help-001'),
    env
  );
  assert.equal(ownerHelpCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/owner-help/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-asg-owner-help-001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/owner-help/command?request_id=http-asg-owner-help-001&foo=1'), env)).status, 404);
  const ownerDeclineCommand = await proxyPublicRequest(
    request('/api/app/artisan/assignments/owner-decline/command?request_id=http-asg-owner-dec-0001'),
    env
  );
  assert.equal(ownerDeclineCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/owner-decline/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-asg-owner-dec-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/owner-decline/command?request_id=http-asg-owner-dec-0001&foo=1'), env)).status, 404);
  const assignmentDecisionCommand = await proxyPublicRequest(
    request('/api/app/artisan/assignments/owner-decision?request_id=http-asg-decide-0001'),
    env
  );
  assert.equal(assignmentDecisionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/owner-decision');
  assert.equal(new URL(observed.url).search, '?request_id=http-asg-decide-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/owner-decision?request_id=http-asg-decide-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/owner-decision'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/owner-decision?foo=1'), env)).status, 404);
  const assignmentHelp = await proxyPublicRequest(
    request('/api/app/artisan/assignments/help/command?request_id=http-artisan-help-00001'),
    env
  );
  assert.equal(assignmentHelp.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/help/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-help-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/help/command?request_id=http-artisan-help-00001&foo=1'), env)).status, 404);
  const assignmentDecline = await proxyPublicRequest(
    request('/api/app/artisan/assignments/decline/command?request_id=http-artisan-dec-00001'),
    env
  );
  assert.equal(assignmentDecline.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/decline/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-dec-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/decline/command?request_id=http-artisan-dec-00001&foo=1'), env)).status, 404);
  const assignmentAcceptance = await proxyPublicRequest(
    request('/api/app/artisan/assignments/respond?request_id=http-artisan-acc-00001'),
    env
  );
  assert.equal(assignmentAcceptance.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assignments/respond');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-acc-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/respond?request_id=http-artisan-acc-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/respond'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assignments/respond?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal(assignments.status, 200);
  const times = await proxyPublicRequest(request('/api/app/artisan/times'), env);
  assert.equal(times.status, 200);
  const artisanTimeRecord = await proxyPublicRequest(
    request('/api/app/artisan/times/recorded?request_id=tim-art-http01'),
    env
  );
  assert.equal(artisanTimeRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/times/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tim-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/times/recorded?request_id=tim-art-http01&foo=1'), env)).status, 404);
  const artisanTimeOpen = await proxyPublicRequest(request('/api/app/artisan/times/open?status=DRAFT'), env);
  assert.equal(artisanTimeOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/times/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/times/open?status=DRAFT&foo=1'), env)).status, 404);
  const timeCommand = await proxyPublicRequest(
    request('/api/app/artisan/times?request_id=http-artisan-time-00001'),
    env
  );
  assert.equal(timeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/times');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-time-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/times?request_id=http-artisan-time-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/times?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/times?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const timesPost = await proxyPublicRequest(request('/api/app/artisan/times', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(timesPost.status, 200);
  const helpOpen = await proxyPublicRequest(request('/api/app/artisan/helps/open?status=REQUESTED'), env);
  assert.equal(helpOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/helps/open');
  assert.equal(new URL(observed.url).search, '?status=REQUESTED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps/open?status=REQUESTED&foo=1'), env)).status, 404);
  const helps = await proxyPublicRequest(request('/api/app/artisan/helps'), env);
  assert.equal(helps.status, 200);
  const artisanHelpRecord = await proxyPublicRequest(
    request('/api/app/artisan/helps/recorded?request_id=hlp-art-http01'),
    env
  );
  assert.equal(artisanHelpRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/helps/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hlp-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps/recorded?request_id=hlp-art-http01&foo=1'), env)).status, 404);
  const helpCommand = await proxyPublicRequest(
    request('/api/app/artisan/helps?request_id=http-artisan-coach-00001'),
    env
  );
  assert.equal(helpCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/helps');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-coach-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps?request_id=http-artisan-coach-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps?foo=1'), env)).status, 404);
  const help = await proxyPublicRequest(
    request('/api/app/artisan/help?help_id=artisan-help-help-000000000001'),
    env
  );
  assert.equal(help.status, 200);
  assert.equal(new URL(observed.url).search, '?help_id=artisan-help-help-000000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/help?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const helpAckCommand = await proxyPublicRequest(request('/api/app/artisan/helps/acknowledge/command?request_id=http-help-ack-0001'), env);
  assert.equal(helpAckCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/helps/acknowledge/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-help-ack-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps/acknowledge/command?request_id=http-help-ack-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps/acknowledge', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/helps/acknowledge?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const helpsPost = await proxyPublicRequest(request('/api/app/artisan/helps', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(helpsPost.status, 200);
  const scheduleOpen = await proxyPublicRequest(request('/api/app/artisan/schedules/open?status=SCHEDULED'), env);
  assert.equal(scheduleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/schedules/open');
  assert.equal(new URL(observed.url).search, '?status=SCHEDULED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules/open?status=SCHEDULED&foo=1'), env)).status, 404);
  const schedules = await proxyPublicRequest(request('/api/app/artisan/schedules'), env);
  assert.equal(schedules.status, 200);
  const artisanScheduleRecord = await proxyPublicRequest(
    request('/api/app/artisan/schedules/recorded?request_id=sch-art-http01'),
    env
  );
  assert.equal(artisanScheduleRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/schedules/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sch-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules/recorded?request_id=sch-art-http01&foo=1'), env)).status, 404);
  const scheduleCommand = await proxyPublicRequest(
    request('/api/app/artisan/schedules?request_id=http-artisan-sched-00001'),
    env
  );
  assert.equal(scheduleCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/schedules');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-sched-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules?request_id=http-artisan-sched-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules?foo=1'), env)).status, 404);
  const schedule = await proxyPublicRequest(
    request('/api/app/artisan/schedule?schedule_id=artisan-sched-sched-0000000001'),
    env
  );
  assert.equal(schedule.status, 200);
  assert.equal(new URL(observed.url).search, '?schedule_id=artisan-sched-sched-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedule?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const schedulesPost = await proxyPublicRequest(request('/api/app/artisan/schedules', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(schedulesPost.status, 200);
  const profile = await proxyPublicRequest(request('/api/app/artisan/profile'), env);
  assert.equal(profile.status, 200);
  const profileCommand = await proxyPublicRequest(
    request('/api/app/artisan/profile?request_id=http-artisan-profile-01'),
    env
  );
  assert.equal(profileCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/profile');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-profile-01');
  const artisanProfileRecord = await proxyPublicRequest(
    request('/api/app/artisan/profile/recorded?request_id=aprf-http01'),
    env
  );
  assert.equal(artisanProfileRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/profile/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=aprf-http01');
  const artisanWorkspaceOpen = await proxyPublicRequest(
    request('/api/app/artisan/workspace/open?privacy_level=PRIVATE'),
    env
  );
  assert.equal(artisanWorkspaceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/workspace/open');
  assert.equal(new URL(observed.url).search, '?privacy_level=PRIVATE');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/workspace/open?privacy_level=PRIVATE&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/profile?request_id=http-artisan-profile-01&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/profile?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/profile?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const profilePost = await proxyPublicRequest(request('/api/app/artisan/profile', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(profilePost.status, 200);
  const assessments = await proxyPublicRequest(request('/api/app/artisan/assessments'), env);
  assert.equal(assessments.status, 200);
  const artisanAssessmentOpen = await proxyPublicRequest(request('/api/app/artisan/assessments/open?status=DRAFT'), env);
  assert.equal(artisanAssessmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assessments/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessments/open?status=DRAFT&foo=1'), env)).status, 404);
  const artisanAssessmentRecord = await proxyPublicRequest(
    request('/api/app/artisan/assessments/recorded?request_id=skl-art-http01'),
    env
  );
  assert.equal(artisanAssessmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assessments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=skl-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessments/recorded?request_id=skl-art-http01&foo=1'), env)).status, 404);
  const assessmentCommand = await proxyPublicRequest(
    request('/api/app/artisan/assessments?request_id=http-artisan-assess-00001'),
    env
  );
  assert.equal(assessmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assessments');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-assess-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessments?request_id=http-artisan-assess-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessments?foo=1'), env)).status, 404);
  const assessment = await proxyPublicRequest(
    request('/api/app/artisan/assessment?assessment_id=artisan-skill-assess-0000000001'),
    env
  );
  assert.equal(assessment.status, 200);
  assert.equal(new URL(observed.url).search, '?assessment_id=artisan-skill-assess-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessment?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessments?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const assessmentsPost = await proxyPublicRequest(request('/api/app/artisan/assessments', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(assessmentsPost.status, 200);
  const instructions = await proxyPublicRequest(request('/api/app/artisan/instructions'), env);
  assert.equal(instructions.status, 200);
  const artisanInstructionStepRecord = await proxyPublicRequest(
    request('/api/app/artisan/instructions/steps/recorded?request_id=ist-art-http01'),
    env
  );
  assert.equal(artisanInstructionStepRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/instructions/steps/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ist-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instructions/steps/recorded?request_id=ist-art-http01&foo=1'), env)).status, 404);
  const artisanInstructionRecord = await proxyPublicRequest(
    request('/api/app/artisan/instructions/recorded?request_id=ipk-art-http01'),
    env
  );
  assert.equal(artisanInstructionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/instructions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ipk-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instructions/recorded?request_id=ipk-art-http01&foo=1'), env)).status, 404);
  const instructionCommand = await proxyPublicRequest(
    request('/api/app/artisan/instructions?request_id=http-artisan-ipack-00001'),
    env
  );
  assert.equal(instructionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/instructions');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ipack-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instructions?request_id=http-artisan-ipack-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instructions?foo=1'), env)).status, 404);
  const instruction = await proxyPublicRequest(
    request('/api/app/artisan/instruction?pack_id=artisan-ipack-pack-0000000001'),
    env
  );
  assert.equal(instruction.status, 200);
  assert.equal(new URL(observed.url).search, '?pack_id=artisan-ipack-pack-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instruction?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instructions?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const instructionsPost = await proxyPublicRequest(request('/api/app/artisan/instructions', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(instructionsPost.status, 200);
  const assessmentSubmitCommand = await proxyPublicRequest(request('/api/app/artisan/assessments/submit/command?request_id=http-artisan-assess-submit-1'), env);
  assert.equal(assessmentSubmitCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/assessments/submit/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-assess-submit-1');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessments/submit/command?request_id=http-artisan-assess-submit-1&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/assessments/submit?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const assessmentsSubmit = await proxyPublicRequest(request('/api/app/artisan/assessments/submit', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(assessmentsSubmit.status, 200);
  const instructionPublishCommand = await proxyPublicRequest(request('/api/app/artisan/instructions/publish/command?request_id=http-artisan-ipack-pub-0001'), env);
  assert.equal(instructionPublishCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/instructions/publish/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ipack-pub-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instructions/publish/command?request_id=http-artisan-ipack-pub-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/instructions/publish?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const instructionsPublish = await proxyPublicRequest(request('/api/app/artisan/instructions/publish', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(instructionsPublish.status, 200);
  const scheduleChangeRecord = await proxyPublicRequest(request('/api/app/artisan/schedules/changes/recorded?request_id=artn-sch-http-000001'), env);
  assert.equal(scheduleChangeRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/schedules/changes/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=artn-sch-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules/changes/recorded?request_id=artn-sch-http-000001&foo=1'), env)).status, 404);
  const scheduleChangeCommand = await proxyPublicRequest(request('/api/app/artisan/schedules/changes/command?request_id=http-artisan-schg-00001'), env);
  assert.equal(scheduleChangeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/schedules/changes/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-schg-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules/changes/command?request_id=http-artisan-schg-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules/changes?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const scheduleChangesPost = await proxyPublicRequest(request('/api/app/artisan/schedules/changes', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(scheduleChangesPost.status, 200);
  const scheduleChange = await proxyPublicRequest(
    request('/api/app/artisan/schedules/change?change_id=artisan-schg-change-0000000001'),
    env
  );
  assert.equal(scheduleChange.status, 200);
  assert.equal(new URL(observed.url).search, '?change_id=artisan-schg-change-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/schedules/change?foo=1'), env)).status, 404);
  const abilityOpen = await proxyPublicRequest(request('/api/app/artisan/abilities/open?motor_requirement=SUPPORT'), env);
  assert.equal(abilityOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/abilities/open');
  assert.equal(new URL(observed.url).search, '?motor_requirement=SUPPORT');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/abilities/open?motor_requirement=SUPPORT&foo=1'), env)).status, 404);
  const abilities = await proxyPublicRequest(request('/api/app/artisan/abilities'), env);
  assert.equal(abilities.status, 200);
  const artisanAbilityRecord = await proxyPublicRequest(
    request('/api/app/artisan/abilities/recorded?request_id=abl-art-http01'),
    env
  );
  assert.equal(artisanAbilityRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/abilities/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=abl-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/abilities/recorded?request_id=abl-art-http01&foo=1'), env)).status, 404);
  const abilityCommand = await proxyPublicRequest(
    request('/api/app/artisan/abilities?request_id=http-artisan-ability-00001'),
    env
  );
  assert.equal(abilityCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/abilities');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ability-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/abilities?request_id=http-artisan-ability-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/abilities?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/abilities?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const abilitiesPost = await proxyPublicRequest(request('/api/app/artisan/abilities', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(abilitiesPost.status, 200);
  const ability = await proxyPublicRequest(
    request('/api/app/artisan/ability?assignment_id=artisan-asg-assign-0000000001'),
    env
  );
  assert.equal(ability.status, 200);
  assert.equal(new URL(observed.url).search, '?assignment_id=artisan-asg-assign-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/ability?foo=1'), env)).status, 404);
  const skillsProgramOpen = await proxyPublicRequest(request('/api/app/artisan/skills/programs/open?status=PUBLISHED'), env);
  assert.equal(skillsProgramOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/programs/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/programs/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const skillsPrograms = await proxyPublicRequest(request('/api/app/artisan/skills/programs'), env);
  assert.equal(skillsPrograms.status, 200);
  const artisanSkillsProgramRecord = await proxyPublicRequest(
    request('/api/app/artisan/skills/programs/recorded?request_id=skp-art-http01'),
    env
  );
  assert.equal(artisanSkillsProgramRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/programs/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=skp-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/programs/recorded?request_id=skp-art-http01&foo=1'), env)).status, 404);
  const skillsProgramCommand = await proxyPublicRequest(
    request('/api/app/artisan/skills/programs?request_id=http-artisan-skp-00001'),
    env
  );
  assert.equal(skillsProgramCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/programs');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-skp-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/programs?request_id=http-artisan-skp-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/programs?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/programs?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const skillsProgramsPost = await proxyPublicRequest(request('/api/app/artisan/skills/programs', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(skillsProgramsPost.status, 200);
  const skillsProgram = await proxyPublicRequest(
    request('/api/app/artisan/skills/program?program_id=artisan-skp-program-000000001'),
    env
  );
  assert.equal(skillsProgram.status, 200);
  assert.equal(new URL(observed.url).search, '?program_id=artisan-skp-program-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/program?foo=1'), env)).status, 404);
  const skillsEnrollmentOpen = await proxyPublicRequest(request('/api/app/artisan/skills/enrollments/open?status=ENROLLED'), env);
  assert.equal(skillsEnrollmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/enrollments/open');
  assert.equal(new URL(observed.url).search, '?status=ENROLLED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/enrollments/open?status=ENROLLED&foo=1'), env)).status, 404);
  const skillsEnrollments = await proxyPublicRequest(request('/api/app/artisan/skills/enrollments'), env);
  assert.equal(skillsEnrollments.status, 200);
  const artisanSkillsEnrollmentRecord = await proxyPublicRequest(
    request('/api/app/artisan/skills/enrollments/recorded?request_id=ske-art-http01'),
    env
  );
  assert.equal(artisanSkillsEnrollmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/enrollments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ske-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/enrollments/recorded?request_id=ske-art-http01&foo=1'), env)).status, 404);
  const skillsEnrollmentCommand = await proxyPublicRequest(
    request('/api/app/artisan/skills/enrollments?request_id=http-artisan-ske-00001'),
    env
  );
  assert.equal(skillsEnrollmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/enrollments');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ske-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/enrollments?request_id=http-artisan-ske-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/enrollments?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/enrollments?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const skillsEnrollmentsPost = await proxyPublicRequest(request('/api/app/artisan/skills/enrollments', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(skillsEnrollmentsPost.status, 200);
  const skillsEnrollment = await proxyPublicRequest(
    request('/api/app/artisan/skills/enrollment?enrollment_id=artisan-ske-enroll-000000001'),
    env
  );
  assert.equal(skillsEnrollment.status, 200);
  assert.equal(new URL(observed.url).search, '?enrollment_id=artisan-ske-enroll-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/enrollment?foo=1'), env)).status, 404);
  const skillsModuleOpen = await proxyPublicRequest(request('/api/app/artisan/skills/modules/open?status=PUBLISHED'), env);
  assert.equal(skillsModuleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/modules/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/modules/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const skillsModules = await proxyPublicRequest(request('/api/app/artisan/skills/modules'), env);
  assert.equal(skillsModules.status, 200);
  const artisanSkillsModuleRecord = await proxyPublicRequest(
    request('/api/app/artisan/skills/modules/recorded?request_id=skm-art-http01'),
    env
  );
  assert.equal(artisanSkillsModuleRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/modules/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=skm-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/modules/recorded?request_id=skm-art-http01&foo=1'), env)).status, 404);
  const skillsModuleCommand = await proxyPublicRequest(
    request('/api/app/artisan/skills/modules?request_id=http-artisan-skm-00001'),
    env
  );
  assert.equal(skillsModuleCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/modules');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-skm-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/modules?request_id=http-artisan-skm-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/modules?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/modules?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const skillsModulesPost = await proxyPublicRequest(request('/api/app/artisan/skills/modules', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(skillsModulesPost.status, 200);
  const skillsModule = await proxyPublicRequest(
    request('/api/app/artisan/skills/module?module_id=artisan-skm-module-0000000001'),
    env
  );
  assert.equal(skillsModule.status, 200);
  assert.equal(new URL(observed.url).search, '?module_id=artisan-skm-module-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/module?foo=1'), env)).status, 404);
  const skillsProgressOpen = await proxyPublicRequest(request('/api/app/artisan/skills/progress/open?status=STARTED'), env);
  assert.equal(skillsProgressOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/progress/open');
  assert.equal(new URL(observed.url).search, '?status=STARTED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/progress/open?status=STARTED&foo=1'), env)).status, 404);
  const skillsProgressList = await proxyPublicRequest(request('/api/app/artisan/skills/progress'), env);
  assert.equal(skillsProgressList.status, 200);
  const artisanSkillsProgressRecord = await proxyPublicRequest(
    request('/api/app/artisan/skills/progress/recorded?request_id=skg-art-http01'),
    env
  );
  assert.equal(artisanSkillsProgressRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/progress/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=skg-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/progress/recorded?request_id=skg-art-http01&foo=1'), env)).status, 404);
  const skillsProgressCommand = await proxyPublicRequest(
    request('/api/app/artisan/skills/progress?request_id=http-artisan-skg-00001'),
    env
  );
  assert.equal(skillsProgressCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/skills/progress');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-skg-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/progress?request_id=http-artisan-skg-00001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/progress?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/progress?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const skillsProgressPost = await proxyPublicRequest(request('/api/app/artisan/skills/progress', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(skillsProgressPost.status, 200);
  const skillsProgress = await proxyPublicRequest(
    request('/api/app/artisan/skills/progress/item?progress_id=artisan-skg-progress-00000001'),
    env
  );
  assert.equal(skillsProgress.status, 200);
  assert.equal(new URL(observed.url).search, '?progress_id=artisan-skg-progress-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/skills/progress/item?foo=1'), env)).status, 404);
  const independentList = await proxyPublicRequest(request('/api/app/artisan/independent-agreements'), env);
  assert.equal(independentList.status, 200);
  const artisanIndependentRecord = await proxyPublicRequest(
    request('/api/app/artisan/independent-agreements/recorded?request_id=ind-art-http01'),
    env
  );
  assert.equal(artisanIndependentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/independent-agreements/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ind-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreements/recorded?request_id=ind-art-http01&foo=1'), env)).status, 404);
  const artisanIndependentOpen = await proxyPublicRequest(request('/api/app/artisan/independent-agreements/open?status=DRAFT'), env);
  assert.equal(artisanIndependentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/independent-agreements/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreements/open?status=DRAFT&foo=1'), env)).status, 404);
  const independentCommand = await proxyPublicRequest(
    request('/api/app/artisan/independent-agreements?request_id=http-artisan-ind-0001'),
    env
  );
  assert.equal(independentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/independent-agreements');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ind-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreements?request_id=http-artisan-ind-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreements?foo=1'), env)).status, 404);
  const independentItem = await proxyPublicRequest(
    request('/api/app/artisan/independent-agreement?arrangement_id=artisan-ind-arrange-00000001'),
    env
  );
  assert.equal(independentItem.status, 200);
  assert.equal(new URL(observed.url).search, '?arrangement_id=artisan-ind-arrange-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreement?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreements?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const independentPost = await proxyPublicRequest(request('/api/app/artisan/independent-agreements', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(independentPost.status, 200);
  const independentCatalogPost = await proxyPublicRequest(request('/api/app/artisan/independent-agreements/catalog', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(independentCatalogPost.status, 200);
  const independentCatalogCommand = await proxyPublicRequest(
    request('/api/app/artisan/independent-agreements/catalog?request_id=http-artisan-ind-cat1'),
    env
  );
  assert.equal(independentCatalogCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/independent-agreements/catalog');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ind-cat1');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreements/catalog?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/independent-agreements/catalog?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const recognitionOpen = await proxyPublicRequest(request('/api/app/artisan/recognitions/open?status=OFFERED'), env);
  assert.equal(recognitionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/recognitions/open');
  assert.equal(new URL(observed.url).search, '?status=OFFERED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognitions/open?status=OFFERED&foo=1'), env)).status, 404);
  const recognitionList = await proxyPublicRequest(request('/api/app/artisan/recognitions'), env);
  assert.equal(recognitionList.status, 200);
  const artisanRecognitionRecord = await proxyPublicRequest(
    request('/api/app/artisan/recognitions/recorded?request_id=rec-art-http01'),
    env
  );
  assert.equal(artisanRecognitionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/recognitions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rec-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognitions/recorded?request_id=rec-art-http01&foo=1'), env)).status, 404);
  const recognitionCommand = await proxyPublicRequest(
    request('/api/app/artisan/recognitions?request_id=http-artisan-rec-0001'),
    env
  );
  assert.equal(recognitionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/recognitions');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-rec-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognitions?request_id=http-artisan-rec-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognitions?foo=1'), env)).status, 404);
  const recognitionItem = await proxyPublicRequest(
    request('/api/app/artisan/recognition?recognition_id=artisan-rec-recognize-00000001'),
    env
  );
  assert.equal(recognitionItem.status, 200);
  assert.equal(new URL(observed.url).search, '?recognition_id=artisan-rec-recognize-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognition?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognitions?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const recognitionPost = await proxyPublicRequest(request('/api/app/artisan/recognitions', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(recognitionPost.status, 200);
  const recognitionConsentPost = await proxyPublicRequest(request('/api/app/artisan/recognitions/consent', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(recognitionConsentPost.status, 200);
  const recognitionConsentCommand = await proxyPublicRequest(
    request('/api/app/artisan/recognitions/consent?request_id=http-artisan-rec-c-0001'),
    env
  );
  assert.equal(recognitionConsentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/recognitions/consent');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-rec-c-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognitions/consent?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/recognitions/consent?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const portfolioOpen = await proxyPublicRequest(request('/api/app/artisan/portfolio/open?visibility=PRIVATE'), env);
  assert.equal(portfolioOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/portfolio/open');
  assert.equal(new URL(observed.url).search, '?visibility=PRIVATE');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio/open?visibility=PRIVATE&foo=1'), env)).status, 404);
  const portfolioList = await proxyPublicRequest(request('/api/app/artisan/portfolio'), env);
  assert.equal(portfolioList.status, 200);
  const artisanPortfolioRecord = await proxyPublicRequest(
    request('/api/app/artisan/portfolio/recorded?request_id=pfo-art-http01'),
    env
  );
  assert.equal(artisanPortfolioRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/portfolio/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=pfo-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio/recorded?request_id=pfo-art-http01&foo=1'), env)).status, 404);
  const portfolioCommand = await proxyPublicRequest(
    request('/api/app/artisan/portfolio?request_id=http-artisan-pfo-0001'),
    env
  );
  assert.equal(portfolioCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/portfolio');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-pfo-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio?request_id=http-artisan-pfo-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio?foo=1'), env)).status, 404);
  const portfolioItem = await proxyPublicRequest(
    request('/api/app/artisan/portfolio/item?item_id=artisan-pfo-portitem-00000001'),
    env
  );
  assert.equal(portfolioItem.status, 200);
  assert.equal(new URL(observed.url).search, '?item_id=artisan-pfo-portitem-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio/item?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const portfolioPost = await proxyPublicRequest(request('/api/app/artisan/portfolio', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(portfolioPost.status, 200);
  const portfolioConsentPost = await proxyPublicRequest(request('/api/app/artisan/portfolio/consent', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(portfolioConsentPost.status, 200);
  const portfolioConsentCommand = await proxyPublicRequest(
    request('/api/app/artisan/portfolio/consent?request_id=http-artisan-pfo-c-0001'),
    env
  );
  assert.equal(portfolioConsentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/portfolio/consent');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-pfo-c-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio/consent?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/portfolio/consent?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const benefitsOpen = await proxyPublicRequest(request('/api/app/artisan/benefits/open?status=PUBLISHED'), env);
  assert.equal(benefitsOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/benefits/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const benefitsList = await proxyPublicRequest(request('/api/app/artisan/benefits'), env);
  assert.equal(benefitsList.status, 200);
  const benefitsRecord = await proxyPublicRequest(
    request('/api/app/artisan/benefits/recorded?request_id=aben-art-http1'),
    env
  );
  assert.equal(benefitsRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/benefits/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=aben-art-http1');
  const videoGrantOpen = await proxyPublicRequest(request('/api/app/artisan/videos/grants/open?status=GRANTED'), env);
  assert.equal(videoGrantOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/videos/grants/open');
  assert.equal(new URL(observed.url).search, '?status=GRANTED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/videos/grants/open?foo=1'), env)).status, 404);
  const artisanGrantRecord = await proxyPublicRequest(
    request('/api/app/artisan/videos/grants/recorded?request_id=avgr-http01'),
    env
  );
  assert.equal(artisanGrantRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/videos/grants/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=avgr-http01');
  const participantOpen = await proxyPublicRequest(request('/api/app/artisan/participants/open?status=PRIVATE'), env);
  assert.equal(participantOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/participants/open');
  assert.equal(new URL(observed.url).search, '?status=PRIVATE');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/participants/open?foo=1'), env)).status, 404);
  const videoOpen = await proxyPublicRequest(request('/api/app/artisan/videos/open?status=PUBLISHED'), env);
  assert.equal(videoOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/videos/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/videos/open?foo=1'), env)).status, 404);
  const artisanVideoRecord = await proxyPublicRequest(
    request('/api/app/artisan/videos/recorded?request_id=avid-http01'),
    env
  );
  assert.equal(artisanVideoRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/videos/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=avid-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits/recorded?request_id=aben-art-http1&foo=1'), env)).status, 404);
  const benefitsCommand = await proxyPublicRequest(
    request('/api/app/artisan/benefits?request_id=http-artisan-ben-0001'),
    env
  );
  assert.equal(benefitsCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/benefits');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ben-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits?request_id=http-artisan-ben-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const benefitItem = await proxyPublicRequest(
    request('/api/app/artisan/benefit?resource_id=artisan-ben-resource-00000001'),
    env
  );
  assert.equal(benefitItem.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=artisan-ben-resource-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefit?foo=1'), env)).status, 404);
  const benefitsPost = await proxyPublicRequest(request('/api/app/artisan/benefits', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(benefitsPost.status, 200);
  const referralOpen = await proxyPublicRequest(request('/api/app/artisan/benefits/referrals/open?status=QUEUED'), env);
  assert.equal(referralOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/benefits/referrals/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits/referrals/open?status=QUEUED&foo=1'), env)).status, 404);
  const referralList = await proxyPublicRequest(request('/api/app/artisan/benefits/referrals'), env);
  assert.equal(referralList.status, 200);
  const artisanBenefitsReferralRecord = await proxyPublicRequest(
    request('/api/app/artisan/benefits/referrals/recorded?request_id=brf-art-http01'),
    env
  );
  assert.equal(artisanBenefitsReferralRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/benefits/referrals/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=brf-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits/referrals/recorded?request_id=brf-art-http01&foo=1'), env)).status, 404);
  const referralCommand = await proxyPublicRequest(
    request('/api/app/artisan/benefits/referrals?request_id=http-artisan-ref-0001'),
    env
  );
  assert.equal(referralCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/benefits/referrals');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-ref-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits/referrals?request_id=http-artisan-ref-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits/referrals?foo=1'), env)).status, 404);
  const referralItem = await proxyPublicRequest(
    request('/api/app/artisan/benefits/referral?referral_id=artisan-benref-0000000000000001'),
    env
  );
  assert.equal(referralItem.status, 200);
  assert.equal(new URL(observed.url).search, '?referral_id=artisan-benref-0000000000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/benefits/referrals', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const grantOpen = await proxyPublicRequest(request('/api/app/artisan/support-grants/open?status=ACTIVE'), env);
  assert.equal(grantOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/support-grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grants/open?status=ACTIVE&foo=1'), env)).status, 404);
  const grantsList = await proxyPublicRequest(request('/api/app/artisan/support-grants'), env);
  assert.equal(grantsList.status, 200);
  const artisanSupportGrantRecord = await proxyPublicRequest(
    request('/api/app/artisan/support-grants/recorded?request_id=sgr-art-http01'),
    env
  );
  assert.equal(artisanSupportGrantRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/support-grants/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sgr-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grants/recorded?request_id=sgr-art-http01&foo=1'), env)).status, 404);
  const grantCommand = await proxyPublicRequest(
    request('/api/app/artisan/support-grants?request_id=http-artisan-sgr-0001'),
    env
  );
  assert.equal(grantCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/support-grants');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-sgr-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grants?request_id=http-artisan-sgr-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grants?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grants?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const grantItem = await proxyPublicRequest(
    request('/api/app/artisan/support-grant?grant_id=artisan-sgr-grantrow-00000001'),
    env
  );
  assert.equal(grantItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grant?foo=1'), env)).status, 404);
  const grantsPost = await proxyPublicRequest(request('/api/app/artisan/support-grants', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(grantsPost.status, 200);
  const supportRevokeCommand = await proxyPublicRequest(request('/api/app/artisan/support-grants/revoke/command?request_id=http-artisan-sgr-revoke-0001'), env);
  assert.equal(supportRevokeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/support-grants/revoke/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-sgr-revoke-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grants/revoke/command?request_id=http-artisan-sgr-revoke-0001&foo=1'), env)).status, 404);
  const revokePost = await proxyPublicRequest(request('/api/app/artisan/support-grants/revoke', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(revokePost.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-grants/revoke?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const messageOpen = await proxyPublicRequest(request('/api/app/artisan/support-messages/open?status=QUEUED'), env);
  assert.equal(messageOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/support-messages/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-messages/open?status=QUEUED&foo=1'), env)).status, 404);
  const messagesList = await proxyPublicRequest(request('/api/app/artisan/support-messages'), env);
  assert.equal(messagesList.status, 200);
  const artisanSupportMessageRecord = await proxyPublicRequest(
    request('/api/app/artisan/support-messages/recorded?request_id=smsg-art-http01'),
    env
  );
  assert.equal(artisanSupportMessageRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/support-messages/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=smsg-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-messages/recorded?request_id=smsg-art-http01&foo=1'), env)).status, 404);
  const messageCommand = await proxyPublicRequest(
    request('/api/app/artisan/support-messages?request_id=http-artisan-smsg-0001'),
    env
  );
  assert.equal(messageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/support-messages');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-smsg-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-messages?request_id=http-artisan-smsg-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-messages?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-messages?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const messageItem = await proxyPublicRequest(
    request('/api/app/artisan/support-message?message_id=artisan-smsg-message-00000001'),
    env
  );
  assert.equal(messageItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/support-message?foo=1'), env)).status, 404);
  const messagesPost = await proxyPublicRequest(request('/api/app/artisan/support-messages', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(messagesPost.status, 200);
  const earningsOpen = await proxyPublicRequest(request('/api/app/artisan/earnings/open?status=PENDING'), env);
  assert.equal(earningsOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/earnings/open');
  assert.equal(new URL(observed.url).search, '?status=PENDING');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings/open?status=PENDING&foo=1'), env)).status, 404);
  const earningsList = await proxyPublicRequest(request('/api/app/artisan/earnings'), env);
  assert.equal(earningsList.status, 200);
  const artisanEarningsRecord = await proxyPublicRequest(
    request('/api/app/artisan/earnings/recorded?request_id=ern-art-http01'),
    env
  );
  assert.equal(artisanEarningsRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/earnings/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ern-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings/recorded?request_id=ern-art-http01&foo=1'), env)).status, 404);
  const earningsCommand = await proxyPublicRequest(
    request('/api/app/artisan/earnings?request_id=http-artisan-earn-0001'),
    env
  );
  assert.equal(earningsCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/earnings');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-earn-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings?request_id=http-artisan-earn-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const earningsItem = await proxyPublicRequest(
    request('/api/app/artisan/earnings/item?earnings_id=artisan-earn-earnings-00000001'),
    env
  );
  assert.equal(earningsItem.status, 200);
  assert.equal(new URL(observed.url).search, '?earnings_id=artisan-earn-earnings-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings/item?foo=1'), env)).status, 404);
  const earningsLedger = await proxyPublicRequest(
    request('/api/app/artisan/earnings/ledger?participant_id=artisan-part-participant-000001'),
    env
  );
  assert.equal(earningsLedger.status, 200);
  assert.equal(new URL(observed.url).search, '?participant_id=artisan-part-participant-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings/ledger?foo=1'), env)).status, 404);
  const earningsPost = await proxyPublicRequest(request('/api/app/artisan/earnings', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(earningsPost.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings/approve', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const approvalCommand = await proxyPublicRequest(
    request('/api/app/artisan/earnings/approve?request_id=http-artisan-earn-approve-01'),
    env
  );
  assert.equal(approvalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/earnings/approve');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-earn-approve-01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings/approve?request_id=http-artisan-earn-approve-01&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/earnings/approve?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const agreementsPost = await proxyPublicRequest(request('/api/app/artisan/agreements', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(agreementsPost.status, 200);
  const artisanAgreementOpen = await proxyPublicRequest(request('/api/app/artisan/agreements/open?status=EMPLOYMENT'), env);
  assert.equal(artisanAgreementOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/agreements/open');
  assert.equal(new URL(observed.url).search, '?status=EMPLOYMENT');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/agreements/open?foo=1'), env)).status, 404);
  const artisanAgreementRecord = await proxyPublicRequest(
    request('/api/app/artisan/agreements/recorded?request_id=agr-art-http01'),
    env
  );
  assert.equal(artisanAgreementRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/agreements/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=agr-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/agreements/recorded?request_id=agr-art-http01&foo=1'), env)).status, 404);
  const agreementCommand = await proxyPublicRequest(
    request('/api/app/artisan/agreements?request_id=http-artisan-agr-0001'),
    env
  );
  assert.equal(agreementCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/agreements');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-agr-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/agreements?request_id=http-artisan-agr-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/agreements?foo=1'), env)).status, 404);
  const templateOpen = await proxyPublicRequest(request('/api/app/artisan/templates/open?status=APPROVED'), env);
  assert.equal(templateOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/templates/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/templates/open?status=APPROVED&foo=1'), env)).status, 404);
  const templatesList = await proxyPublicRequest(request('/api/app/artisan/templates'), env);
  assert.equal(templatesList.status, 200);
  const artisanTemplateRecord = await proxyPublicRequest(
    request('/api/app/artisan/templates/recorded?request_id=tpl-art-http01'),
    env
  );
  assert.equal(artisanTemplateRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/templates/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tpl-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/templates/recorded?request_id=tpl-art-http01&foo=1'), env)).status, 404);
  const templateCommand = await proxyPublicRequest(
    request('/api/app/artisan/templates?request_id=http-artisan-tpl-0001'),
    env
  );
  assert.equal(templateCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/templates');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-tpl-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/templates?request_id=http-artisan-tpl-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/templates?foo=1'), env)).status, 404);
  const templateItem = await proxyPublicRequest(
    request('/api/app/artisan/template?template_id=artisan-tpl-template-00000001'),
    env
  );
  assert.equal(templateItem.status, 200);
  assert.equal(new URL(observed.url).search, '?template_id=artisan-tpl-template-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/template?foo=1'), env)).status, 404);
  const templatesPost = await proxyPublicRequest(request('/api/app/artisan/templates', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(templatesPost.status, 200);
  const materialOpen = await proxyPublicRequest(request('/api/app/artisan/materials/open?status=RESERVED'), env);
  assert.equal(materialOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/materials/open');
  assert.equal(new URL(observed.url).search, '?status=RESERVED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/materials/open?status=RESERVED&foo=1'), env)).status, 404);
  const materialsList = await proxyPublicRequest(request('/api/app/artisan/materials'), env);
  assert.equal(materialsList.status, 200);
  const artisanMaterialRecord = await proxyPublicRequest(
    request('/api/app/artisan/materials/recorded?request_id=mat-art-http01'),
    env
  );
  assert.equal(artisanMaterialRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/materials/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mat-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/materials/recorded?request_id=mat-art-http01&foo=1'), env)).status, 404);
  const materialCommand = await proxyPublicRequest(
    request('/api/app/artisan/materials?request_id=http-artisan-mat-0001'),
    env
  );
  assert.equal(materialCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/materials');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-mat-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/materials?request_id=http-artisan-mat-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/materials?foo=1'), env)).status, 404);
  const materialItem = await proxyPublicRequest(
    request('/api/app/artisan/material?reservation_id=artisan-mat-reserve-00000001'),
    env
  );
  assert.equal(materialItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/material?foo=1'), env)).status, 404);
  const materialsPost = await proxyPublicRequest(request('/api/app/artisan/materials', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(materialsPost.status, 200);
  const incidentOpen = await proxyPublicRequest(request('/api/app/artisan/incidents/open?status=ROUTED'), env);
  assert.equal(incidentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/incidents/open');
  assert.equal(new URL(observed.url).search, '?status=ROUTED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/incidents/open?status=ROUTED&foo=1'), env)).status, 404);
  const incidentsList = await proxyPublicRequest(request('/api/app/artisan/incidents'), env);
  assert.equal(incidentsList.status, 200);
  const artisanIncidentRecord = await proxyPublicRequest(
    request('/api/app/artisan/incidents/recorded?request_id=prv-art-http01'),
    env
  );
  assert.equal(artisanIncidentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/incidents/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=prv-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/incidents/recorded?request_id=prv-art-http01&foo=1'), env)).status, 404);
  const incidentCommand = await proxyPublicRequest(
    request('/api/app/artisan/incidents?request_id=http-artisan-prv-0001'),
    env
  );
  assert.equal(incidentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/incidents');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-prv-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/incidents?request_id=http-artisan-prv-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/incidents?foo=1'), env)).status, 404);
  const incidentItem = await proxyPublicRequest(
    request('/api/app/artisan/incident?incident_id=artisan-prv-incident-00000001'),
    env
  );
  assert.equal(incidentItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/incident?foo=1'), env)).status, 404);
  const incidentsPost = await proxyPublicRequest(request('/api/app/artisan/incidents', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(incidentsPost.status, 200);
  const applicationsList = await proxyPublicRequest(request('/api/app/artisan/applications'), env);
  assert.equal(applicationsList.status, 200);
  const applicationReview = await proxyPublicRequest(
    request('/api/app/artisan/applications?request_id=http-artisan-app-rev-0001'),
    env
  );
  assert.equal(applicationReview.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/applications');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-app-rev-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/applications?request_id=http-artisan-app-rev-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/applications?foo=1'), env)).status, 404);
  const applicationItem = await proxyPublicRequest(
    request('/api/app/artisan/application?application_id=artisan-app-http-review-0001'),
    env
  );
  assert.equal(applicationItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/application?foo=1'), env)).status, 404);
  const applicationsPost = await proxyPublicRequest(request('/api/app/artisan/applications', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(applicationsPost.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/inquiry?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const inquiryCommand = await proxyPublicRequest(
    request('/api/app/artisan/inquiry?request_id=http-artisan-inq-0001'),
    env
  );
  assert.equal(inquiryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/inquiry');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-inq-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/inquiry?request_id=http-artisan-inq-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/inquiry'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/inquiry', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const settlementOpen = await proxyPublicRequest(request('/api/app/artisan/settlements/open?status=RECONCILED'), env);
  assert.equal(settlementOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/settlements/open');
  assert.equal(new URL(observed.url).search, '?status=RECONCILED');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/settlements/open?status=RECONCILED&foo=1'), env)).status, 404);
  const settlementsList = await proxyPublicRequest(request('/api/app/artisan/settlements'), env);
  assert.equal(settlementsList.status, 200);
  const artisanSettlementRecord = await proxyPublicRequest(
    request('/api/app/artisan/settlements/recorded?request_id=set-art-http01'),
    env
  );
  assert.equal(artisanSettlementRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/settlements/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=set-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/settlements/recorded?request_id=set-art-http01&foo=1'), env)).status, 404);
  const settlementCommand = await proxyPublicRequest(
    request('/api/app/artisan/settlements?request_id=http-artisan-set-0001'),
    env
  );
  assert.equal(settlementCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/settlements');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-set-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/settlements?request_id=http-artisan-set-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/settlements?foo=1'), env)).status, 404);
  const settlementItem = await proxyPublicRequest(
    request('/api/app/artisan/settlement?reconciliation_id=artisan-set-http-recon-000001'),
    env
  );
  assert.equal(settlementItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/settlement?foo=1'), env)).status, 404);
  const settlementsPost = await proxyPublicRequest(request('/api/app/artisan/settlements', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(settlementsPost.status, 200);
  const workProgressOpen = await proxyPublicRequest(request('/api/app/artisan/progress/open?status=IN_PROGRESS'), env);
  assert.equal(workProgressOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/progress/open');
  assert.equal(new URL(observed.url).search, '?status=IN_PROGRESS');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/progress/open?status=IN_PROGRESS&foo=1'), env)).status, 404);
  const progressList = await proxyPublicRequest(request('/api/app/artisan/progress'), env);
  assert.equal(progressList.status, 200);
  const artisanWorkProgressRecord = await proxyPublicRequest(
    request('/api/app/artisan/progress/recorded?request_id=prg-art-http01'),
    env
  );
  assert.equal(artisanWorkProgressRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/progress/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=prg-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/progress/recorded?request_id=prg-art-http01&foo=1'), env)).status, 404);
  const progressCommand = await proxyPublicRequest(
    request('/api/app/artisan/progress?request_id=http-artisan-prg-0001'),
    env
  );
  assert.equal(progressCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/artisan/progress');
  assert.equal(new URL(observed.url).search, '?request_id=http-artisan-prg-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/progress?request_id=http-artisan-prg-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/progress?foo=1'), env)).status, 404);
  const progressItem = await proxyPublicRequest(
    request('/api/app/artisan/progress/item?progress_id=artisan-prg-http-progress-0001'),
    env
  );
  assert.equal(progressItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/artisan/progress/item?foo=1'), env)).status, 404);
  const progressPost = await proxyPublicRequest(request('/api/app/artisan/progress', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(progressPost.status, 200);
  const cartControls = await proxyPublicRequest(request('/api/app/cart/controls'), env);
  assert.equal(cartControls.status, 200);
  const cartControlItem = await proxyPublicRequest(
    request('/api/app/cart/controls/item?control_id=cstock-control-000000000001'),
    env
  );
  assert.equal(cartControlItem.status, 200);
  assert.equal(new URL(observed.url).search, '?control_id=cstock-control-000000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/item?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const cartControlPost = await proxyPublicRequest(request('/api/app/cart/controls', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(cartControlPost.status, 200);
  const reserveRecord = await proxyPublicRequest(
    request('/api/app/cart/controls/reserve/recorded?request_id=rsv-stk-http-01'),
    env
  );
  assert.equal(reserveRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/reserve/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rsv-stk-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/reserve/recorded?request_id=rsv-stk-http-01&foo=1'), env)).status, 404);
  const reserveCommand = await proxyPublicRequest(
    request('/api/app/cart/controls/reserve/command?request_id=http-cctrl-rsv-0001'),
    env
  );
  assert.equal(reserveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/reserve/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cctrl-rsv-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/reserve/command?request_id=http-cctrl-rsv-0001&foo=1'), env)).status, 404);
  const cartReservePost = await proxyPublicRequest(request('/api/app/cart/controls/reserve', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(cartReservePost.status, 200);
  const quoteOpen = await proxyPublicRequest(request('/api/app/cart/controls/quotes/open?status=UNPAID'), env);
  assert.equal(quoteOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/quotes/open');
  assert.equal(new URL(observed.url).search, '?status=UNPAID');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/quotes/open?foo=1'), env)).status, 404);
  const quoteCommand = await proxyPublicRequest(
    request('/api/app/cart/controls/quote/command?request_id=http-cctrl-quote-0001'),
    env
  );
  assert.equal(quoteCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/quote/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cctrl-quote-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/quote/command?request_id=http-cctrl-quote-0001&foo=1'), env)).status, 404);
  const cartQuotePost = await proxyPublicRequest(request('/api/app/cart/controls/quote', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(cartQuotePost.status, 200);
  const stockSeedRecord = await proxyPublicRequest(
    request('/api/app/cart/controls/recorded?request_id=seed-sku-http-01'),
    env
  );
  assert.equal(stockSeedRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=seed-sku-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/recorded?request_id=seed-sku-http-01&foo=1'), env)).status, 404);
  const seedCommand = await proxyPublicRequest(
    request('/api/app/cart/controls/command?request_id=http-cctrl-seed-0001'),
    env
  );
  assert.equal(seedCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cctrl-seed-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/command?request_id=http-cctrl-seed-0001&foo=1'), env)).status, 404);
  const cartEventRecord = await proxyPublicRequest(
    request('/api/app/cart/controls/event/recorded?request_id=cctrl-evt-http-01'),
    env
  );
  assert.equal(cartEventRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/event/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cctrl-evt-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/event/recorded?request_id=cctrl-evt-http-01&foo=1'), env)).status, 404);
  const cartEventCommand = await proxyPublicRequest(
    request('/api/app/cart/controls/event/command?request_id=http-cctrl-event-timeout'),
    env
  );
  assert.equal(cartEventCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/event/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cctrl-event-timeout');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/event/command?request_id=http-cctrl-event-timeout&foo=1'), env)).status, 404);
  const cartEventPost = await proxyPublicRequest(request('/api/app/cart/controls/event', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(cartEventPost.status, 200);
  const cartRecoveryRecord = await proxyPublicRequest(
    request('/api/app/cart/controls/recovery/recorded?request_id=cctrl-rcv-http-01'),
    env
  );
  assert.equal(cartRecoveryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/recovery/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cctrl-rcv-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/recovery/recorded?request_id=cctrl-rcv-http-01&foo=1'), env)).status, 404);
  const cartRecoveryCommand = await proxyPublicRequest(
    request('/api/app/cart/controls/recovery/command?request_id=http-cctrl-cancel-0001'),
    env
  );
  assert.equal(cartRecoveryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/recovery/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cctrl-cancel-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/recovery/command?request_id=http-cctrl-cancel-0001&foo=1'), env)).status, 404);
  const cartRecoveryPost = await proxyPublicRequest(request('/api/app/cart/controls/recovery', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(cartRecoveryPost.status, 200);
  const cartReconcileRecord = await proxyPublicRequest(
    request('/api/app/cart/controls/reconcile/recorded?request_id=recon-run-http-01'),
    env
  );
  assert.equal(cartReconcileRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/reconcile/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=recon-run-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/reconcile/recorded?request_id=recon-run-http-01&foo=1'), env)).status, 404);
  const cartReconcileCommand = await proxyPublicRequest(
    request('/api/app/cart/controls/reconcile/command?request_id=http-cctrl-recon-cath'),
    env
  );
  assert.equal(cartReconcileCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/controls/reconcile/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cctrl-recon-cath');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/controls/reconcile/command?request_id=http-cctrl-recon-cath&foo=1'), env)).status, 404);
  const cartReconcilePost = await proxyPublicRequest(request('/api/app/cart/controls/reconcile', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(cartReconcilePost.status, 200);
  const retentionList = await proxyPublicRequest(request('/api/app/cart/retention', {headers}), env);
  assert.equal(retentionList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/cart/retention?foo=1', {headers}), env)).status, 404);
  const retentionMarkRecord = await proxyPublicRequest(request('/api/app/cart/retention/mark/recorded?request_id=ret-mark-http-01', {headers}), env);
  assert.equal(retentionMarkRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/retention/mark/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ret-mark-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/retention/mark/recorded?request_id=ret-mark-http-01&foo=1', {headers}), env)).status, 404);
  const retentionRunRecord = await proxyPublicRequest(request('/api/app/cart/retention/recorded?request_id=ret-run-http-001', {headers}), env);
  assert.equal(retentionRunRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/retention/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ret-run-http-001');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/retention/recorded?request_id=ret-run-http-001&foo=1', {headers}), env)).status, 404);
  const retentionCommandRead = await proxyPublicRequest(request('/api/app/cart/retention?request_id=http-ret-0001', {headers}), env);
  assert.equal(retentionCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/retention');
  assert.equal(new URL(observed.url).search, '?request_id=http-ret-0001');
  const retentionRun = await proxyPublicRequest(
    request('/api/app/cart/retention/run?run_id=cartrun-0123456789abcdef0123456789abcd', {headers}),
    env
  );
  assert.equal(retentionRun.status, 200);
  assert.equal(new URL(observed.url).search, '?run_id=cartrun-0123456789abcdef0123456789abcd');
  const retentionPost = await proxyPublicRequest(request('/api/app/cart/retention', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(retentionPost.status, 200);
  const switchOpen = await proxyPublicRequest(request('/api/app/cart/switch/checks/open?to_storefront_key=HEBREW_JEWISH', {headers}), env);
  assert.equal(switchOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/switch/checks/open');
  assert.equal(new URL(observed.url).search, '?to_storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/cart/switch/checks/open?to_storefront_key=HEBREW_JEWISH&foo=1', {headers}), env)).status, 404);
  const switchChecks = await proxyPublicRequest(request('/api/app/cart/switch/checks', {headers}), env);
  assert.equal(switchChecks.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/cart/switch/checks?foo=1', {headers}), env)).status, 404);
  const switchCheckRead = await proxyPublicRequest(request('/api/app/cart/switch/checks?request_id=http-switch-0001', {headers}), env);
  assert.equal(switchCheckRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cart/switch/checks');
  assert.equal(new URL(observed.url).search, '?request_id=http-switch-0001');
  const switchPost = await proxyPublicRequest(request('/api/app/cart/switch/checks', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(switchPost.status, 200);
  const revokeCommand = await proxyPublicRequest(request('/api/app/privacy/preferences/revoke/command?request_id=http-priv-revoke-00001'), env);
  assert.equal(revokeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/privacy/preferences/revoke/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-priv-revoke-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/privacy/preferences/revoke/command?request_id=http-priv-revoke-00001&foo=1'), env)).status, 404);
  const preferenceCommand = await proxyPublicRequest(request('/api/app/privacy/preferences/command?request_id=http-priv-set-00000001'), env);
  assert.equal(preferenceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/privacy/preferences/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-priv-set-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/privacy/preferences/command?request_id=http-priv-set-00000001&foo=1'), env)).status, 404);
  const privacyGet = await proxyPublicRequest(request('/api/app/privacy/preferences'), env);
  assert.equal(privacyGet.status, 200);
  const privacyAccess = await proxyPublicRequest(request('/api/app/privacy/accessibility'), env);
  assert.equal(privacyAccess.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/privacy/preferences?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const privacyPost = await proxyPublicRequest(request('/api/app/privacy/preferences', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(privacyPost.status, 200);
  const privacyRevoke = await proxyPublicRequest(request('/api/app/privacy/preferences/revoke', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(privacyRevoke.status, 200);
  const opsStatus = await proxyPublicRequest(request('/api/app/ops-health/status'), env);
  assert.equal(opsStatus.status, 200);
  const opsStatusFlags = await proxyPublicRequest(request('/api/app/ops-health/status/flags'), env);
  assert.equal(opsStatusFlags.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/status/flags');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/status/flags?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/calibration?foo=1'), env)).status, 404);
  const calibration = await proxyPublicRequest(request('/api/app/ops-health/calibration'), env);
  assert.equal(calibration.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/calibration');
  assert.equal(new URL(observed.url).search, '');
  const alertRecord = await proxyPublicRequest(
    request('/api/app/ops-health/alerts/recorded?request_id=halrt-art-http1'),
    env
  );
  assert.equal(alertRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/alerts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=halrt-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/alerts/recorded?request_id=halrt-art-http1&foo=1'), env)).status, 404);
  const snapshotOpen = await proxyPublicRequest(request('/api/app/ops-health/snapshots/open?status=HEALTHY'), env);
  assert.equal(snapshotOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/snapshots/open');
  assert.equal(new URL(observed.url).search, '?status=HEALTHY');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/snapshots/open?foo=1'), env)).status, 404);
  const opsAlertOpen = await proxyPublicRequest(request('/api/app/ops-health/alerts/open'), env);
  assert.equal(opsAlertOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/alerts/open');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/alerts/open?foo=1'), env)).status, 404);
  const alertCommand = await proxyPublicRequest(request('/api/app/ops-health/alerts/command?request_id=http-ops-alert-0000001'), env);
  assert.equal(alertCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/alerts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ops-alert-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/alerts/command?request_id=http-ops-alert-0000001&foo=1'), env)).status, 404);
  const opsAlerts = await proxyPublicRequest(request('/api/app/ops-health/alerts'), env);
  assert.equal(opsAlerts.status, 200);
  const opsAlert = await proxyPublicRequest(
    request('/api/app/ops-health/alert?alert_id=chalert-alert-000000000001'),
    env
  );
  assert.equal(opsAlert.status, 200);
  assert.equal(new URL(observed.url).search, '?alert_id=chalert-alert-000000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/alert?foo=1'), env)).status, 404);
  const snapshotRecord = await proxyPublicRequest(
    request('/api/app/ops-health/snapshots/recorded?request_id=hsnap-art-http1'),
    env
  );
  assert.equal(snapshotRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/snapshots/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hsnap-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/snapshots/recorded?request_id=hsnap-art-http1&foo=1'), env)).status, 404);
  const snapshotCommand = await proxyPublicRequest(request('/api/app/ops-health/snapshots/command?request_id=http-ops-snap-00000001'), env);
  assert.equal(snapshotCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/snapshots/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ops-snap-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/snapshots/command?request_id=http-ops-snap-00000001&foo=1'), env)).status, 404);
  const opsSnapshotPost = await proxyPublicRequest(request('/api/app/ops-health/snapshots', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(opsSnapshotPost.status, 200);
  const opsAlertPost = await proxyPublicRequest(request('/api/app/ops-health/alerts', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(opsAlertPost.status, 200);
  const rollbackRecord = await proxyPublicRequest(
    request('/api/app/ops-health/rollback-smoke/recorded?request_id=hsmk-art-http1'),
    env
  );
  assert.equal(rollbackRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/rollback-smoke/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hsmk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke/recorded?request_id=hsmk-art-http1&foo=1'), env)).status, 404);
  const rollbackOpen = await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke/open'), env);
  assert.equal(rollbackOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/rollback-smoke/open');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke/open?foo=1'), env)).status, 404);
  const rollbackLatest = await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke/latest'), env);
  assert.equal(rollbackLatest.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/rollback-smoke/latest');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke/latest?foo=1'), env)).status, 404);
  const rollbackCommand = await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke/command?request_id=http-ops-smoke-0000001'), env);
  assert.equal(rollbackCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ops-health/rollback-smoke/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ops-smoke-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke/command?request_id=http-ops-smoke-0000001&foo=1'), env)).status, 404);
  const opsRollbackPost = await proxyPublicRequest(request('/api/app/ops-health/rollback-smoke', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(opsRollbackPost.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/applications?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const contractorApplicationsPost = await proxyPublicRequest(request('/api/app/contractor/applications', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(contractorApplicationsPost.status, 200);
  const contractorApplicationOpen = await proxyPublicRequest(
    request('/api/app/contractor/applications/open?status=APPLIED'),
    env
  );
  assert.equal(contractorApplicationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/applications/open');
  assert.equal(new URL(observed.url).search, '?status=APPLIED');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/applications/open?status=APPLIED&foo=1'), env)).status, 404);
  const contractorApplicationCommand = await proxyPublicRequest(
    request('/api/app/contractor/applications/command?request_id=http-contractor-0001'),
    env
  );
  assert.equal(contractorApplicationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/applications/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-contractor-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/applications/command?request_id=http-contractor-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/applications/command'), env)).status, 404);
  const contractorApplicationRecord = await proxyPublicRequest(
    request('/api/app/contractor/applications/recorded?request_id=ctr-app-http-000001'),
    env
  );
  assert.equal(contractorApplicationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/applications/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ctr-app-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/applications/recorded?request_id=ctr-app-http-000001&foo=1'), env)).status, 404);
  const contractorApplicationsStill = await proxyPublicRequest(request('/api/app/contractor/applications'), env);
  assert.equal(contractorApplicationsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/applications');
  assert.equal(new URL(observed.url).search, '');
  const contractorApplication = await proxyPublicRequest(
    request('/api/app/contractor/application?application_id=ctr-app-application-000000001'),
    env
  );
  assert.equal(contractorApplication.status, 200);
  assert.equal(new URL(observed.url).search, '?application_id=ctr-app-application-000000001');
  const hebrewContractor = await proxyPublicRequest(
    request('/api/app/contractor/application?application_id=ctr-app-application-000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractor.status, 200);
  assert.equal(new URL(observed.url).search, '?application_id=ctr-app-application-000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/application?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/storefronts?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const contractorStorefrontsPost = await proxyPublicRequest(request('/api/app/contractor/storefronts', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(contractorStorefrontsPost.status, 200);
  const contractorStorefrontCommand = await proxyPublicRequest(
    request('/api/app/contractor/storefronts/command?request_id=http-contractor-sft-0001'),
    env
  );
  assert.equal(contractorStorefrontCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/storefronts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-contractor-sft-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/storefronts/command?request_id=http-contractor-sft-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/storefronts/command'), env)).status, 404);
  const contractorStorefrontOpen = await proxyPublicRequest(request('/api/app/contractor/storefronts/open?status=DRAFT'), env);
  assert.equal(contractorStorefrontOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/storefronts/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/storefronts/open?status=DRAFT&foo=1'), env)).status, 404);
  const contractorStorefrontRecord = await proxyPublicRequest(
    request('/api/app/contractor/storefronts/recorded?request_id=ctr-sft-http-000001'),
    env
  );
  assert.equal(contractorStorefrontRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/storefronts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ctr-sft-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/storefronts/recorded?request_id=ctr-sft-http-000001&foo=1'), env)).status, 404);
  const contractorStorefrontsStill = await proxyPublicRequest(request('/api/app/contractor/storefronts'), env);
  assert.equal(contractorStorefrontsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/storefronts');
  assert.equal(new URL(observed.url).search, '');
  const contractorStorefront = await proxyPublicRequest(
    request('/api/app/contractor/storefront?storefront_id=ctr-sft-storefront-000000001'),
    env
  );
  assert.equal(contractorStorefront.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_id=ctr-sft-storefront-000000001');
  const hebrewContractorStorefront = await proxyPublicRequest(
    request('/api/app/contractor/storefront?storefront_id=ctr-sft-storefront-000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorStorefront.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_id=ctr-sft-storefront-000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/storefront?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/listings?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const contractorListingsPost = await proxyPublicRequest(request('/api/app/contractor/listings', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(contractorListingsPost.status, 200);
  const contractorListingCommand = await proxyPublicRequest(
    request('/api/app/contractor/listings/command?request_id=http-contractor-lst-0001'),
    env
  );
  assert.equal(contractorListingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/listings/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-contractor-lst-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/listings/command?request_id=http-contractor-lst-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/listings/command'), env)).status, 404);
  const contractorListingOpen = await proxyPublicRequest(request('/api/app/contractor/listings/open?status=DRAFT'), env);
  assert.equal(contractorListingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/listings/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/listings/open?status=DRAFT&foo=1'), env)).status, 404);
  const contractorListingRecord = await proxyPublicRequest(
    request('/api/app/contractor/listings/recorded?request_id=ctr-lst-http-000001'),
    env
  );
  assert.equal(contractorListingRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/listings/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ctr-lst-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/listings/recorded?request_id=ctr-lst-http-000001&foo=1'), env)).status, 404);
  const contractorListingsStill = await proxyPublicRequest(request('/api/app/contractor/listings'), env);
  assert.equal(contractorListingsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/listings');
  assert.equal(new URL(observed.url).search, '');
  const contractorListing = await proxyPublicRequest(
    request('/api/app/contractor/listing?listing_id=ctr-lst-listing-00000000001'),
    env
  );
  assert.equal(contractorListing.status, 200);
  assert.equal(new URL(observed.url).search, '?listing_id=ctr-lst-listing-00000000001');
  const hebrewContractorListing = await proxyPublicRequest(
    request('/api/app/contractor/listing?listing_id=ctr-lst-listing-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorListing.status, 200);
  assert.equal(new URL(observed.url).search, '?listing_id=ctr-lst-listing-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/listing?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/customizations?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const contractorCustomizationsPost = await proxyPublicRequest(request('/api/app/contractor/customizations', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(contractorCustomizationsPost.status, 200);
  const contractorCustomizationCommand = await proxyPublicRequest(
    request('/api/app/contractor/customizations/command?request_id=http-contractor-cst-0001'),
    env
  );
  assert.equal(contractorCustomizationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/customizations/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-contractor-cst-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/customizations/command?request_id=http-contractor-cst-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/customizations/command'), env)).status, 404);
  const contractorCustomizationOpen = await proxyPublicRequest(request('/api/app/contractor/customizations/open?status=DRAFT'), env);
  assert.equal(contractorCustomizationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/customizations/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/customizations/open?status=DRAFT&foo=1'), env)).status, 404);
  const contractorCustomizationRecord = await proxyPublicRequest(
    request('/api/app/contractor/customizations/recorded?request_id=ctr-cst-http-000001'),
    env
  );
  assert.equal(contractorCustomizationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/customizations/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ctr-cst-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/customizations/recorded?request_id=ctr-cst-http-000001&foo=1'), env)).status, 404);
  const contractorCustomizationsStill = await proxyPublicRequest(request('/api/app/contractor/customizations'), env);
  assert.equal(contractorCustomizationsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/customizations');
  assert.equal(new URL(observed.url).search, '');
  const contractorCustomization = await proxyPublicRequest(
    request('/api/app/contractor/customization?customization_id=ctr-cst-customization-0000001'),
    env
  );
  assert.equal(contractorCustomization.status, 200);
  assert.equal(new URL(observed.url).search, '?customization_id=ctr-cst-customization-0000001');
  const hebrewContractorCustomization = await proxyPublicRequest(
    request('/api/app/contractor/customization?customization_id=ctr-cst-customization-0000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorCustomization.status, 200);
  assert.equal(new URL(observed.url).search, '?customization_id=ctr-cst-customization-0000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/customization?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/availabilities?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const contractorAvailabilitiesPost = await proxyPublicRequest(request('/api/app/contractor/availabilities', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(contractorAvailabilitiesPost.status, 200);
  const contractorAvailabilityCommand = await proxyPublicRequest(
    request('/api/app/contractor/availabilities/command?request_id=http-contractor-avl-0001'),
    env
  );
  assert.equal(contractorAvailabilityCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/availabilities/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-contractor-avl-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/availabilities/command?request_id=http-contractor-avl-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/availabilities/command'), env)).status, 404);
  const contractorAvailabilityOpen = await proxyPublicRequest(request('/api/app/contractor/availabilities/open?status=DRAFT'), env);
  assert.equal(contractorAvailabilityOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/availabilities/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/availabilities/open?status=DRAFT&foo=1'), env)).status, 404);
  const contractorAvailabilityRecord = await proxyPublicRequest(
    request('/api/app/contractor/availabilities/recorded?request_id=ctr-avl-http-000001'),
    env
  );
  assert.equal(contractorAvailabilityRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/availabilities/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ctr-avl-http-000001');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/availabilities/recorded?request_id=ctr-avl-http-000001&foo=1'), env)).status, 404);
  const contractorAvailabilitiesStill = await proxyPublicRequest(request('/api/app/contractor/availabilities'), env);
  assert.equal(contractorAvailabilitiesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/contractor/availabilities');
  assert.equal(new URL(observed.url).search, '');
  const contractorAvailability = await proxyPublicRequest(
    request('/api/app/contractor/availability?availability_id=ctr-avl-availability-0000000001'),
    env
  );
  assert.equal(contractorAvailability.status, 200);
  assert.equal(new URL(observed.url).search, '?availability_id=ctr-avl-availability-0000000001');
  const hebrewContractorAvailability = await proxyPublicRequest(
    request('/api/app/contractor/availability?availability_id=ctr-avl-availability-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorAvailability.status, 200);
  assert.equal(new URL(observed.url).search, '?availability_id=ctr-avl-availability-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/availability?foo=1'), env)).status, 404);
  const contractorCatalog = await proxyPublicRequest(request('/api/app/contractor/catalog'), env);
  assert.equal(contractorCatalog.status, 200);
  const hebrewContractorCatalog = await proxyPublicRequest(
    request('/api/app/contractor/catalog?storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorCatalog.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/catalog?foo=1'), env)).status, 404);
  const contractorCatalogItem = await proxyPublicRequest(
    request('/api/app/contractor/catalog/item?listing_id=ctr-lst-listing-00000000001'),
    env
  );
  assert.equal(contractorCatalogItem.status, 200);
  assert.equal(new URL(observed.url).search, '?listing_id=ctr-lst-listing-00000000001');
  const hebrewContractorCatalogItem = await proxyPublicRequest(
    request('/api/app/contractor/catalog/item?listing_id=ctr-lst-listing-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorCatalogItem.status, 200);
  assert.equal(new URL(observed.url).search, '?listing_id=ctr-lst-listing-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/catalog/item?foo=1'), env)).status, 404);
  const communityMerchandise = await proxyPublicRequest(request('/api/app/contractor/community-merchandise'), env);
  assert.equal(communityMerchandise.status, 200);
  const communityItem = await proxyPublicRequest(
    request('/api/app/contractor/community-merchandise/item?listing_id=ctr-lst-listing-00000000001'),
    env
  );
  assert.equal(communityItem.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/community-merchandise/item?foo=1'), env)).status, 404);
  const contractorArtists = await proxyPublicRequest(request('/api/app/contractor/artists?q=Artist'), env);
  assert.equal(contractorArtists.status, 200);
  assert.equal(new URL(observed.url).search, '?q=Artist');
  const hebrewContractorArtists = await proxyPublicRequest(
    request('/api/app/contractor/artists?q=Artist&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorArtists.status, 200);
  assert.equal(new URL(observed.url).search, '?q=Artist&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/artists?foo=1'), env)).status, 404);
  const contractorSeller = await proxyPublicRequest(
    request('/api/app/contractor/seller?storefront_id=ctr-sft-storefront-000000001'),
    env
  );
  assert.equal(contractorSeller.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_id=ctr-sft-storefront-000000001');
  const hebrewContractorSeller = await proxyPublicRequest(
    request('/api/app/contractor/seller?storefront_id=ctr-sft-storefront-000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorSeller.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_id=ctr-sft-storefront-000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/seller?foo=1'), env)).status, 404);
  const contractorProtections = await proxyPublicRequest(request('/api/app/contractor/protections'), env);
  assert.equal(contractorProtections.status, 200);
  const hebrewContractorProtections = await proxyPublicRequest(
    request('/api/app/contractor/protections?storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewContractorProtections.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/contractor/protections?foo=1'), env)).status, 404);
  const verifiedChecks = await proxyPublicRequest(request('/api/app/verified/checks'), env);
  assert.equal(verifiedChecks.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/verified/checks?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/verified/checks?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const verifiedCheckPost = await proxyPublicRequest(request('/api/app/verified/checks', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(verifiedCheckPost.status, 200);
  const verifiedCheckOpen = await proxyPublicRequest(
    request('/api/app/verified/checks/open?result=UNKNOWN'),
    env
  );
  assert.equal(verifiedCheckOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/checks/open');
  assert.equal(new URL(observed.url).search, '?result=UNKNOWN');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/checks/open?result=UNKNOWN&foo=1'), env)).status, 404);
  const verifiedCheckRecord = await proxyPublicRequest(
    request('/api/app/verified/checks/recorded?request_id=vchk-art-http1'),
    env
  );
  assert.equal(verifiedCheckRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/checks/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vchk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/checks/recorded?request_id=vchk-art-http1&foo=1'), env)).status, 404);
  const verifiedCheckCommand = await proxyPublicRequest(
    request('/api/app/verified/checks/command?request_id=http-vcc-check-00000001'),
    env
  );
  assert.equal(verifiedCheckCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/checks/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vcc-check-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/checks/command?request_id=http-vcc-check-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/verified/checks/command'), env)).status, 404);
  const verifiedChecksStill = await proxyPublicRequest(request('/api/app/verified/checks'), env);
  assert.equal(verifiedChecksStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/checks');
  assert.equal(new URL(observed.url).search, '');
  const verifiedCheck = await proxyPublicRequest(
    request('/api/app/verified/check?check_id=vcc-chk-check-0000000000001'),
    env
  );
  assert.equal(verifiedCheck.status, 200);
  assert.equal(new URL(observed.url).search, '?check_id=vcc-chk-check-0000000000001');
  const hebrewVerifiedCheck = await proxyPublicRequest(
    request('/api/app/verified/check?check_id=vcc-chk-check-0000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewVerifiedCheck.status, 200);
  assert.equal(new URL(observed.url).search, '?check_id=vcc-chk-check-0000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/check?foo=1'), env)).status, 404);
  const verifiedReviews = await proxyPublicRequest(request('/api/app/verified/reviews'), env);
  assert.equal(verifiedReviews.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/verified/reviews?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const verifiedReviewPost = await proxyPublicRequest(request('/api/app/verified/reviews', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(verifiedReviewPost.status, 200);
  const verifiedReviewOpen = await proxyPublicRequest(request('/api/app/verified/reviews/open?status=OPEN'), env);
  assert.equal(verifiedReviewOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/reviews/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/reviews/open?status=OPEN&foo=1'), env)).status, 404);
  const verifiedReviewRecord = await proxyPublicRequest(
    request('/api/app/verified/reviews/recorded?request_id=vrev-art-http1'),
    env
  );
  assert.equal(verifiedReviewRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/reviews/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vrev-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/reviews/recorded?request_id=vrev-art-http1&foo=1'), env)).status, 404);
  const verifiedReviewCommand = await proxyPublicRequest(
    request('/api/app/verified/reviews/command?request_id=http-vcc-review-0000001'),
    env
  );
  assert.equal(verifiedReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/reviews/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vcc-review-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/reviews/command?request_id=http-vcc-review-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/verified/reviews/command'), env)).status, 404);
  const verifiedReviewsStill = await proxyPublicRequest(request('/api/app/verified/reviews'), env);
  assert.equal(verifiedReviewsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/reviews');
  assert.equal(new URL(observed.url).search, '');
  const verifiedReview = await proxyPublicRequest(
    request('/api/app/verified/review?review_id=vcc-rev-review-00000000001'),
    env
  );
  assert.equal(verifiedReview.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=vcc-rev-review-00000000001');
  const hebrewVerifiedReview = await proxyPublicRequest(
    request('/api/app/verified/review?review_id=vcc-rev-review-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewVerifiedReview.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=vcc-rev-review-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/review?foo=1'), env)).status, 404);
  const verifiedAnnouncements = await proxyPublicRequest(request('/api/app/verified/announcements'), env);
  assert.equal(verifiedAnnouncements.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/verified/announcements?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const verifiedAnnouncementPost = await proxyPublicRequest(request('/api/app/verified/announcements', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(verifiedAnnouncementPost.status, 200);
  const verifiedAnnouncementOpen = await proxyPublicRequest(request('/api/app/verified/announcements/open?status=ACTIVE'), env);
  assert.equal(verifiedAnnouncementOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/announcements/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/announcements/open?status=ACTIVE&foo=1'), env)).status, 404);
  const verifiedAnnouncementRecord = await proxyPublicRequest(
    request('/api/app/verified/announcements/recorded?request_id=vann-art-http1'),
    env
  );
  assert.equal(verifiedAnnouncementRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/announcements/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vann-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/announcements/recorded?request_id=vann-art-http1&foo=1'), env)).status, 404);
  const verifiedAnnouncementCommand = await proxyPublicRequest(
    request('/api/app/verified/announcements/command?request_id=http-vcc-reg-00000002'),
    env
  );
  assert.equal(verifiedAnnouncementCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/announcements/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vcc-reg-00000002');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/announcements/command?request_id=http-vcc-reg-00000002&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/verified/announcements/command'), env)).status, 404);
  const verifiedAnnouncementsStill = await proxyPublicRequest(request('/api/app/verified/announcements'), env);
  assert.equal(verifiedAnnouncementsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/verified/announcements');
  assert.equal(new URL(observed.url).search, '');
  const verifiedAnnouncement = await proxyPublicRequest(
    request('/api/app/verified/announcement?announcement_id=vcc-ann-announce-0000000001'),
    env
  );
  assert.equal(verifiedAnnouncement.status, 200);
  assert.equal(new URL(observed.url).search, '?announcement_id=vcc-ann-announce-0000000001');
  const hebrewVerifiedAnnouncement = await proxyPublicRequest(
    request('/api/app/verified/announcement?announcement_id=vcc-ann-announce-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewVerifiedAnnouncement.status, 200);
  assert.equal(new URL(observed.url).search, '?announcement_id=vcc-ann-announce-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/verified/announcement?foo=1'), env)).status, 404);
  const accessibilityParish = await proxyPublicRequest(
    request('/api/app/accessibility/parish?parish_public_id=parish-demo-0001'),
    env
  );
  assert.equal(accessibilityParish.status, 200);
  assert.equal(new URL(observed.url).search, '?parish_public_id=parish-demo-0001');
  const hebrewAccessibilityParish = await proxyPublicRequest(
    request('/api/app/accessibility/parish?parish_public_id=parish-demo-0001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewAccessibilityParish.status, 200);
  assert.equal(new URL(observed.url).search, '?parish_public_id=parish-demo-0001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/parish?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/facts?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const accessibilityFactPost = await proxyPublicRequest(request('/api/app/accessibility/facts', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(accessibilityFactPost.status, 200);
  const accessibilityFactRecord = await proxyPublicRequest(
    request('/api/app/accessibility/facts/recorded?request_id=acc-art-http01'),
    env
  );
  assert.equal(accessibilityFactRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/facts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=acc-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/facts/recorded?request_id=acc-art-http01&foo=1'), env)).status, 404);
  const accessibilityFactOpen = await proxyPublicRequest(request('/api/app/accessibility/facts/open?parish_public_id=acc-parish-01&feature_category=ENTRANCE'), env);
  assert.equal(accessibilityFactOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/facts/open');
  assert.equal(new URL(observed.url).search, '?parish_public_id=acc-parish-01&feature_category=ENTRANCE');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/facts/open?parish_public_id=acc-parish-01&feature_category=ENTRANCE&foo=1'), env)).status, 404);
  const accessibilityFactCommand = await proxyPublicRequest(
    request('/api/app/accessibility/facts/command?request_id=http-acc-fact-00000002'),
    env
  );
  assert.equal(accessibilityFactCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/facts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-fact-00000002');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/facts/command?request_id=http-acc-fact-00000002&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/facts/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/facts?request_id=http-acc-fact-00000002'), env)).status, 404);
  const accessibilityFact = await proxyPublicRequest(
    request('/api/app/accessibility/fact?fact_id=acc-fact-fact-0000000000001'),
    env
  );
  assert.equal(accessibilityFact.status, 200);
  assert.equal(new URL(observed.url).search, '?fact_id=acc-fact-fact-0000000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/fact?foo=1'), env)).status, 404);
  const accessibilityMedia = await proxyPublicRequest(
    request('/api/app/accessibility/media?media_public_id=media-homily-0001'),
    env
  );
  assert.equal(accessibilityMedia.status, 200);
  assert.equal(new URL(observed.url).search, '?media_public_id=media-homily-0001');
  const hebrewAccessibilityMedia = await proxyPublicRequest(
    request('/api/app/accessibility/media?media_public_id=media-homily-0001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewAccessibilityMedia.status, 200);
  assert.equal(new URL(observed.url).search, '?media_public_id=media-homily-0001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/media?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/media?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const accessibilityMediaPost = await proxyPublicRequest(request('/api/app/accessibility/media', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(accessibilityMediaPost.status, 200);
  const accessibilityMediaOpen = await proxyPublicRequest(request('/api/app/accessibility/media/open?status=PUBLISHED'), env);
  assert.equal(accessibilityMediaOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/media/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/media/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const accessibilityMediaRecord = await proxyPublicRequest(
    request('/api/app/accessibility/media/recorded?request_id=med-art-http01'),
    env
  );
  assert.equal(accessibilityMediaRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/media/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=med-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/media/recorded?request_id=med-art-http01&foo=1'), env)).status, 404);
  const accessibilityCaptionOpen = await proxyPublicRequest(request('/api/app/accessibility/captions/open?caption_status=PUBLISHED'), env);
  assert.equal(accessibilityCaptionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/captions/open');
  assert.equal(new URL(observed.url).search, '?caption_status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/captions/open?caption_status=PUBLISHED&foo=1'), env)).status, 404);
  const accessibilityMediaCommand = await proxyPublicRequest(
    request('/api/app/accessibility/media/command?request_id=http-acc-media-0000001'),
    env
  );
  assert.equal(accessibilityMediaCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/media/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-media-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/media/command?request_id=http-acc-media-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/media/command'), env)).status, 404);
  const accessibilityCaptionsStill = await proxyPublicRequest(request('/api/app/accessibility/captions'), env);
  assert.equal(accessibilityCaptionsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/captions');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/captions?request_id=http-acc-media-0000001'), env)).status, 404);
  const accessibilityRequests = await proxyPublicRequest(request('/api/app/accessibility/requests'), env);
  assert.equal(accessibilityRequests.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/requests?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const accessibilityRequestPost = await proxyPublicRequest(request('/api/app/accessibility/requests', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(accessibilityRequestPost.status, 200);
  const accessibilityRequestRecord = await proxyPublicRequest(
    request('/api/app/accessibility/requests/recorded?request_id=acr-art-http01'),
    env
  );
  assert.equal(accessibilityRequestRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=acr-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/requests/recorded?request_id=acr-art-http01&foo=1'), env)).status, 404);
  const accessibilityRequestOpen = await proxyPublicRequest(request('/api/app/accessibility/requests/open?status=SUBMITTED'), env);
  assert.equal(accessibilityRequestOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/requests/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/requests/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const accessibilityRequestCommand = await proxyPublicRequest(
    request('/api/app/accessibility/requests/command?request_id=http-acc-req-00000001'),
    env
  );
  assert.equal(accessibilityRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-req-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/requests/command?request_id=http-acc-req-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/requests/command'), env)).status, 404);
  const accessibilityRequestsStill = await proxyPublicRequest(request('/api/app/accessibility/requests'), env);
  assert.equal(accessibilityRequestsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/accessibility/requests');
  assert.equal(new URL(observed.url).search, '');
  const accessibilityRequest = await proxyPublicRequest(
    request('/api/app/accessibility/request?accommodation_id=acc-req-request-0000000001'),
    env
  );
  assert.equal(accessibilityRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?accommodation_id=acc-req-request-0000000001');
  const hebrewAccessibilityRequest = await proxyPublicRequest(
    request('/api/app/accessibility/request?accommodation_id=acc-req-request-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewAccessibilityRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?accommodation_id=acc-req-request-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/request?foo=1'), env)).status, 404);
  const accessibilityParishes = await proxyPublicRequest(request('/api/app/accessibility/parishes'), env);
  assert.equal(accessibilityParishes.status, 200);
  const hebrewAccessibilityParishes = await proxyPublicRequest(
    request('/api/app/accessibility/parishes?storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewAccessibilityParishes.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/parishes?foo=1'), env)).status, 404);
  const accessibilityCaptions = await proxyPublicRequest(request('/api/app/accessibility/captions'), env);
  assert.equal(accessibilityCaptions.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/accessibility/captions?foo=1'), env)).status, 404);
  const safeguardingReports = await proxyPublicRequest(request('/api/app/safeguarding/reports'), env);
  assert.equal(safeguardingReports.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/reports?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const safeguardingReportPost = await proxyPublicRequest(request('/api/app/safeguarding/reports', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(safeguardingReportPost.status, 200);
  const safeguardingReportRecord = await proxyPublicRequest(
    request('/api/app/safeguarding/reports/recorded?request_id=sgr-art-http01'),
    env
  );
  assert.equal(safeguardingReportRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/reports/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sgr-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/reports/recorded?request_id=sgr-art-http01&foo=1'), env)).status, 404);
  const safeguardingReportOpen = await proxyPublicRequest(request('/api/app/safeguarding/reports/open?concern_category=OTHER'), env);
  assert.equal(safeguardingReportOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/reports/open');
  assert.equal(new URL(observed.url).search, '?concern_category=OTHER');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/reports/open?concern_category=OTHER&foo=1'), env)).status, 404);
  const safeguardingReportCommand = await proxyPublicRequest(
    request('/api/app/safeguarding/reports/command?request_id=http-safe-rep-0000001'),
    env
  );
  assert.equal(safeguardingReportCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/reports/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-safe-rep-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/reports/command?request_id=http-safe-rep-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/reports/command'), env)).status, 404);
  const safeguardingReportsStill = await proxyPublicRequest(request('/api/app/safeguarding/reports'), env);
  assert.equal(safeguardingReportsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/reports');
  assert.equal(new URL(observed.url).search, '');
  const safeguardingReport = await proxyPublicRequest(
    request('/api/app/safeguarding/report?report_id=safe-rep-report-00000000001'),
    env
  );
  assert.equal(safeguardingReport.status, 200);
  assert.equal(new URL(observed.url).search, '?report_id=safe-rep-report-00000000001');
  const hebrewSafeguardingReport = await proxyPublicRequest(
    request('/api/app/safeguarding/report?report_id=safe-rep-report-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewSafeguardingReport.status, 200);
  assert.equal(new URL(observed.url).search, '?report_id=safe-rep-report-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/report?foo=1'), env)).status, 404);
  const safeguardingResources = await proxyPublicRequest(request('/api/app/safeguarding/resources'), env);
  assert.equal(safeguardingResources.status, 200);
  const safeguardingResourcesNy = await proxyPublicRequest(
    request('/api/app/safeguarding/resources?jurisdiction_code=US-NY'),
    env
  );
  assert.equal(safeguardingResourcesNy.status, 200);
  assert.equal(new URL(observed.url).search, '?jurisdiction_code=US-NY');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/resources?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/resources?request_id=http-safe-res-0000002'), env)).status, 404);
  const safeguardingResourceRecord = await proxyPublicRequest(
    request('/api/app/safeguarding/resources/recorded?request_id=sres-art-http1'),
    env
  );
  assert.equal(safeguardingResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sres-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/resources/recorded?request_id=sres-art-http1&foo=1'), env)).status, 404);
  const safeguardingResourceOpen = await proxyPublicRequest(request('/api/app/safeguarding/resources/open?audience=PUBLIC'), env);
  assert.equal(safeguardingResourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/resources/open');
  assert.equal(new URL(observed.url).search, '?audience=PUBLIC');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/resources/open?audience=PUBLIC&foo=1'), env)).status, 404);
  const safeguardingResourceCommand = await proxyPublicRequest(
    request('/api/app/safeguarding/resources/command?request_id=http-safe-res-0000002'),
    env
  );
  assert.equal(safeguardingResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-safe-res-0000002');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/resources/command?request_id=http-safe-res-0000002&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/resources/command'), env)).status, 404);
  const safeguardingResourcesStill = await proxyPublicRequest(request('/api/app/safeguarding/resources?jurisdiction_code=US-NY'), env);
  assert.equal(safeguardingResourcesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/resources');
  assert.equal(new URL(observed.url).search, '?jurisdiction_code=US-NY');
  const safeguardingResource = await proxyPublicRequest(
    request('/api/app/safeguarding/resource?resource_id=safe-res-resource-000000001'),
    env
  );
  assert.equal(safeguardingResource.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=safe-res-resource-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/resource?foo=1'), env)).status, 404);
  const safeguardingReferrals = await proxyPublicRequest(request('/api/app/safeguarding/referrals'), env);
  assert.equal(safeguardingReferrals.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/referrals?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const safeguardingReferralCommand = await proxyPublicRequest(
    request('/api/app/safeguarding/referrals/command?request_id=http-safe-ref-0000002'),
    env
  );
  assert.equal(safeguardingReferralCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/referrals/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-safe-ref-0000002');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/referrals/command?request_id=http-safe-ref-0000002&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/referrals/command'), env)).status, 404);
  const safeguardingReferralsStill = await proxyPublicRequest(request('/api/app/safeguarding/referrals'), env);
  assert.equal(safeguardingReferralsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/safeguarding/referrals');
  assert.equal(new URL(observed.url).search, '');
  const safeguardingReferral = await proxyPublicRequest(
    request('/api/app/safeguarding/referral?referral_id=safe-ref-referral-000000001'),
    env
  );
  assert.equal(safeguardingReferral.status, 200);
  assert.equal(new URL(observed.url).search, '?referral_id=safe-ref-referral-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/safeguarding/referral?foo=1'), env)).status, 404);
  const sacramentalCustodians = await proxyPublicRequest(request('/api/app/sacramental-records/custodians'), env);
  assert.equal(sacramentalCustodians.status, 200);
  const sacramentalCustodiansNy = await proxyPublicRequest(
    request('/api/app/sacramental-records/custodians?region_code=US-NY&register_coverage=BAPTISM'),
    env
  );
  assert.equal(sacramentalCustodiansNy.status, 200);
  assert.equal(new URL(observed.url).search, '?region_code=US-NY&register_coverage=BAPTISM');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/custodians?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/custodians?request_id=http-sac-cus-0000002'), env)).status, 404);
  const sacramentalCustodianRecord = await proxyPublicRequest(
    request('/api/app/sacramental-records/custodians/recorded?request_id=scus-art-http1'),
    env
  );
  assert.equal(sacramentalCustodianRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/custodians/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=scus-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/custodians/recorded?request_id=scus-art-http1&foo=1'), env)).status, 404);
  const sacramentalCustodianOpen = await proxyPublicRequest(request('/api/app/sacramental-records/custodians/open?register_coverage=BAPTISM'), env);
  assert.equal(sacramentalCustodianOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/custodians/open');
  assert.equal(new URL(observed.url).search, '?register_coverage=BAPTISM');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/custodians/open?register_coverage=BAPTISM&foo=1'), env)).status, 404);
  const sacramentalCustodianCommand = await proxyPublicRequest(
    request('/api/app/sacramental-records/custodians/command?request_id=http-sac-cus-0000002'),
    env
  );
  assert.equal(sacramentalCustodianCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/custodians/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sac-cus-0000002');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/custodians/command?request_id=http-sac-cus-0000002&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/custodians/command'), env)).status, 404);
  const sacramentalCustodiansStill = await proxyPublicRequest(
    request('/api/app/sacramental-records/custodians?region_code=US-NY&register_coverage=BAPTISM'),
    env
  );
  assert.equal(sacramentalCustodiansStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/custodians');
  assert.equal(new URL(observed.url).search, '?region_code=US-NY&register_coverage=BAPTISM');
  const sacramentalCustodian = await proxyPublicRequest(
    request('/api/app/sacramental-records/custodian?custodian_id=sac-cus-custodian-000000001'),
    env
  );
  assert.equal(sacramentalCustodian.status, 200);
  assert.equal(new URL(observed.url).search, '?custodian_id=sac-cus-custodian-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/custodian?foo=1'), env)).status, 404);
  const sacramentalRequests = await proxyPublicRequest(request('/api/app/sacramental-records/requests'), env);
  assert.equal(sacramentalRequests.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/requests?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const sacramentalRequestOpen = await proxyPublicRequest(request('/api/app/sacramental-records/requests/open?status=SUBMITTED'), env);
  assert.equal(sacramentalRequestOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/requests/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/requests/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const sacramentalRequestRecord = await proxyPublicRequest(
    request('/api/app/sacramental-records/requests/recorded?request_id=sreq-art-http1'),
    env
  );
  assert.equal(sacramentalRequestRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sreq-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/requests/recorded?request_id=sreq-art-http1&foo=1'), env)).status, 404);
  const sacramentalRequestCommand = await proxyPublicRequest(
    request('/api/app/sacramental-records/requests/command?request_id=http-sac-req-0000001'),
    env
  );
  assert.equal(sacramentalRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sac-req-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/requests/command?request_id=http-sac-req-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/requests/command'), env)).status, 404);
  const sacramentalRequestsStill = await proxyPublicRequest(request('/api/app/sacramental-records/requests'), env);
  assert.equal(sacramentalRequestsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-records/requests');
  assert.equal(new URL(observed.url).search, '');
  const sacramentalRequest = await proxyPublicRequest(
    request('/api/app/sacramental-records/request?record_request_id=sac-req-request-0000000001'),
    env
  );
  assert.equal(sacramentalRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?record_request_id=sac-req-request-0000000001');
  const hebrewSacramentalRequest = await proxyPublicRequest(
    request('/api/app/sacramental-records/request?record_request_id=sac-req-request-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewSacramentalRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?record_request_id=sac-req-request-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-records/request?foo=1'), env)).status, 404);
  const catholicCharities = await proxyPublicRequest(request('/api/app/catholic-charities'), env);
  assert.equal(catholicCharities.status, 200);
  const catholicCharitiesNy = await proxyPublicRequest(
    request('/api/app/catholic-charities?focus_area=HOUSING&region_code=US-NY'),
    env
  );
  assert.equal(catholicCharitiesNy.status, 200);
  assert.equal(new URL(observed.url).search, '?focus_area=HOUSING&region_code=US-NY');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities?request_id=http-chn-chr-0000001'), env)).status, 404);
  const catholicCharityOpen = await proxyPublicRequest(request('/api/app/catholic-charities/open?status=PUBLISHED'), env);
  assert.equal(catholicCharityOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const catholicCharityRecord = await proxyPublicRequest(
    request('/api/app/catholic-charities/recorded?request_id=chr-art-http01'),
    env
  );
  assert.equal(catholicCharityRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=chr-art-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/recorded?request_id=chr-art-http01&foo=1'), env)).status, 404);
  const catholicCharityCommand = await proxyPublicRequest(
    request('/api/app/catholic-charities/command?request_id=http-chn-chr-0000001'),
    env
  );
  assert.equal(catholicCharityCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-chn-chr-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/command?request_id=http-chn-chr-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/command'), env)).status, 404);
  const catholicCharitiesStill = await proxyPublicRequest(
    request('/api/app/catholic-charities?focus_area=HOUSING&region_code=US-NY'),
    env
  );
  assert.equal(catholicCharitiesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities');
  assert.equal(new URL(observed.url).search, '?focus_area=HOUSING&region_code=US-NY');
  const catholicCharity = await proxyPublicRequest(
    request('/api/app/catholic-charities/charity?charity_id=chn-chr-charity-00000000001'),
    env
  );
  assert.equal(catholicCharity.status, 200);
  assert.equal(new URL(observed.url).search, '?charity_id=chn-chr-charity-00000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/charity?foo=1'), env)).status, 404);
  const charityPrograms = await proxyPublicRequest(request('/api/app/catholic-charities/programs'), env);
  assert.equal(charityPrograms.status, 200);
  const charityProgramsKind = await proxyPublicRequest(
    request('/api/app/catholic-charities/programs?program_kind=ASSISTANCE'),
    env
  );
  assert.equal(charityProgramsKind.status, 200);
  assert.equal(new URL(observed.url).search, '?program_kind=ASSISTANCE');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/programs?request_id=http-chn-prg-0000001'), env)).status, 404);
  const charityProgramOpen = await proxyPublicRequest(request('/api/app/catholic-charities/programs/open?status=PUBLISHED'), env);
  assert.equal(charityProgramOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/programs/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/programs/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const charityProgramRecord = await proxyPublicRequest(
    request('/api/app/catholic-charities/programs/recorded?request_id=cprg-art-http1'),
    env
  );
  assert.equal(charityProgramRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/programs/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cprg-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/programs/recorded?request_id=cprg-art-http1&foo=1'), env)).status, 404);
  const charityProgramCommand = await proxyPublicRequest(
    request('/api/app/catholic-charities/programs/command?request_id=http-chn-prg-0000001'),
    env
  );
  assert.equal(charityProgramCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/programs/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-chn-prg-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/programs/command?request_id=http-chn-prg-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/programs/command'), env)).status, 404);
  const charityProgramsStill = await proxyPublicRequest(
    request('/api/app/catholic-charities/programs?program_kind=ASSISTANCE'),
    env
  );
  assert.equal(charityProgramsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/programs');
  assert.equal(new URL(observed.url).search, '?program_kind=ASSISTANCE');
  const charityProgram = await proxyPublicRequest(
    request('/api/app/catholic-charities/program?program_id=chn-prg-program-0000000001'),
    env
  );
  assert.equal(charityProgram.status, 200);
  assert.equal(new URL(observed.url).search, '?program_id=chn-prg-program-0000000001');
  const charityComparisons = await proxyPublicRequest(request('/api/app/catholic-charities/comparisons'), env);
  assert.equal(charityComparisons.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/comparisons?request_id=http-chn-cmp-0000001'), env)).status, 404);
  const charityComparisonOpen = await proxyPublicRequest(request('/api/app/catholic-charities/comparisons/open'), env);
  assert.equal(charityComparisonOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/comparisons/open');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/comparisons/open?foo=1'), env)).status, 404);
  const charityComparisonRecord = await proxyPublicRequest(
    request('/api/app/catholic-charities/comparisons/recorded?request_id=ccmp-art-http1'),
    env
  );
  assert.equal(charityComparisonRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/comparisons/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ccmp-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/comparisons/recorded?request_id=ccmp-art-http1&foo=1'), env)).status, 404);
  const charityComparisonCommand = await proxyPublicRequest(
    request('/api/app/catholic-charities/comparisons/command?request_id=http-chn-cmp-0000001'),
    env
  );
  assert.equal(charityComparisonCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/comparisons/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-chn-cmp-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/comparisons/command?request_id=http-chn-cmp-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/comparisons/command'), env)).status, 404);
  const charityComparisonsStill = await proxyPublicRequest(request('/api/app/catholic-charities/comparisons'), env);
  assert.equal(charityComparisonsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/comparisons');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/comparisons?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const charityComparison = await proxyPublicRequest(
    request('/api/app/catholic-charities/comparison?comparison_id=chn-cmp-compare-0000000001'),
    env
  );
  assert.equal(charityComparison.status, 200);
  assert.equal(new URL(observed.url).search, '?comparison_id=chn-cmp-compare-0000000001');
  const charityInquiries = await proxyPublicRequest(request('/api/app/catholic-charities/inquiries'), env);
  assert.equal(charityInquiries.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/inquiries?request_id=http-chn-inq-0000001'), env)).status, 404);
  const charityInquiryOpen = await proxyPublicRequest(request('/api/app/catholic-charities/inquiries/open?status=SUBMITTED'), env);
  assert.equal(charityInquiryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/inquiries/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/inquiries/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const charityInquiryRecord = await proxyPublicRequest(
    request('/api/app/catholic-charities/inquiries/recorded?request_id=cinq-art-http1'),
    env
  );
  assert.equal(charityInquiryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/inquiries/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cinq-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/inquiries/recorded?request_id=cinq-art-http1&foo=1'), env)).status, 404);
  const charityInquiryCommand = await proxyPublicRequest(
    request('/api/app/catholic-charities/inquiries/command?request_id=http-chn-inq-0000001'),
    env
  );
  assert.equal(charityInquiryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/inquiries/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-chn-inq-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/inquiries/command?request_id=http-chn-inq-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/inquiries/command'), env)).status, 404);
  const charityInquiriesStill = await proxyPublicRequest(request('/api/app/catholic-charities/inquiries'), env);
  assert.equal(charityInquiriesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catholic-charities/inquiries');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/inquiries?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const charityInquiry = await proxyPublicRequest(
    request('/api/app/catholic-charities/inquiry?inquiry_id=chn-inq-inquiry-0000000001'),
    env
  );
  assert.equal(charityInquiry.status, 200);
  assert.equal(new URL(observed.url).search, '?inquiry_id=chn-inq-inquiry-0000000001');
  const hebrewCharityInquiry = await proxyPublicRequest(
    request('/api/app/catholic-charities/inquiry?inquiry_id=chn-inq-inquiry-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewCharityInquiry.status, 200);
  assert.equal(new URL(observed.url).search, '?inquiry_id=chn-inq-inquiry-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/catholic-charities/inquiry?foo=1'), env)).status, 404);
  const cyberModules = await proxyPublicRequest(request('/api/app/cyber-coach/modules'), env);
  assert.equal(cyberModules.status, 200);
  const cyberModulesTopic = await proxyPublicRequest(
    request('/api/app/cyber-coach/modules?topic=PHISHING'),
    env
  );
  assert.equal(cyberModulesTopic.status, 200);
  assert.equal(new URL(observed.url).search, '?topic=PHISHING');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/modules?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/modules?request_id=http-cyc-mod-0000001'), env)).status, 404);
  const cyberModuleOpen = await proxyPublicRequest(request('/api/app/cyber-coach/modules/open?status=PUBLISHED'), env);
  assert.equal(cyberModuleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/modules/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/modules/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const cyberModuleRecord = await proxyPublicRequest(
    request('/api/app/cyber-coach/modules/recorded?request_id=cmod-art-http1'),
    env
  );
  assert.equal(cyberModuleRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/modules/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cmod-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/modules/recorded?request_id=cmod-art-http1&foo=1'), env)).status, 404);
  const cyberModuleCommand = await proxyPublicRequest(
    request('/api/app/cyber-coach/modules/command?request_id=http-cyc-mod-0000001'),
    env
  );
  assert.equal(cyberModuleCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/modules/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cyc-mod-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/modules/command?request_id=http-cyc-mod-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/modules/command'), env)).status, 404);
  const cyberModulesStill = await proxyPublicRequest(
    request('/api/app/cyber-coach/modules?topic=PHISHING'),
    env
  );
  assert.equal(cyberModulesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/modules');
  assert.equal(new URL(observed.url).search, '?topic=PHISHING');
  const cyberModule = await proxyPublicRequest(
    request('/api/app/cyber-coach/module?module_id=cyc-mod-module-0000000001'),
    env
  );
  assert.equal(cyberModule.status, 200);
  assert.equal(new URL(observed.url).search, '?module_id=cyc-mod-module-0000000001');
  const cyberGuidance = await proxyPublicRequest(request('/api/app/cyber-coach/guidance'), env);
  assert.equal(cyberGuidance.status, 200);
  const cyberGuidanceRisk = await proxyPublicRequest(
    request('/api/app/cyber-coach/guidance?risk_level=HIGH'),
    env
  );
  assert.equal(cyberGuidanceRisk.status, 200);
  assert.equal(new URL(observed.url).search, '?risk_level=HIGH');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/guidance?request_id=http-cyc-gde-0000001'), env)).status, 404);
  const cyberGuidanceOpen = await proxyPublicRequest(request('/api/app/cyber-coach/guidance/open?status=PUBLISHED'), env);
  assert.equal(cyberGuidanceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/guidance/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/guidance/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const cyberGuidanceRecord = await proxyPublicRequest(
    request('/api/app/cyber-coach/guidance/recorded?request_id=cgde-art-http1'),
    env
  );
  assert.equal(cyberGuidanceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/guidance/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cgde-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/guidance/recorded?request_id=cgde-art-http1&foo=1'), env)).status, 404);
  const cyberGuidanceCommand = await proxyPublicRequest(
    request('/api/app/cyber-coach/guidance/command?request_id=http-cyc-gde-0000001'),
    env
  );
  assert.equal(cyberGuidanceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/guidance/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cyc-gde-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/guidance/command?request_id=http-cyc-gde-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/guidance/command'), env)).status, 404);
  const cyberGuidanceStill = await proxyPublicRequest(
    request('/api/app/cyber-coach/guidance?risk_level=HIGH'),
    env
  );
  assert.equal(cyberGuidanceStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/guidance');
  assert.equal(new URL(observed.url).search, '?risk_level=HIGH');
  const cyberGuide = await proxyPublicRequest(
    request('/api/app/cyber-coach/guide?guidance_id=cyc-gde-guidance-000000001'),
    env
  );
  assert.equal(cyberGuide.status, 200);
  assert.equal(new URL(observed.url).search, '?guidance_id=cyc-gde-guidance-000000001');
  const cyberChecks = await proxyPublicRequest(request('/api/app/cyber-coach/checks'), env);
  assert.equal(cyberChecks.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/checks?request_id=http-cyc-chk-0000001'), env)).status, 404);
  const cyberCheckOpen = await proxyPublicRequest(request('/api/app/cyber-coach/checks/open?status=ASSESSED'), env);
  assert.equal(cyberCheckOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/checks/open');
  assert.equal(new URL(observed.url).search, '?status=ASSESSED');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/checks/open?status=ASSESSED&foo=1'), env)).status, 404);
  const cyberCheckRecord = await proxyPublicRequest(
    request('/api/app/cyber-coach/checks/recorded?request_id=cchk-art-http1'),
    env
  );
  assert.equal(cyberCheckRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/checks/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cchk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/checks/recorded?request_id=cchk-art-http1&foo=1'), env)).status, 404);
  const cyberCheckCommand = await proxyPublicRequest(
    request('/api/app/cyber-coach/checks/command?request_id=http-cyc-chk-0000001'),
    env
  );
  assert.equal(cyberCheckCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/checks/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cyc-chk-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/checks/command?request_id=http-cyc-chk-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/checks/command'), env)).status, 404);
  const cyberChecksStill = await proxyPublicRequest(request('/api/app/cyber-coach/checks'), env);
  assert.equal(cyberChecksStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/cyber-coach/checks');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/checks?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const cyberCheck = await proxyPublicRequest(
    request('/api/app/cyber-coach/check?check_id=cyc-chk-check-000000000001'),
    env
  );
  assert.equal(cyberCheck.status, 200);
  assert.equal(new URL(observed.url).search, '?check_id=cyc-chk-check-000000000001');
  const hebrewCyberCheck = await proxyPublicRequest(
    request('/api/app/cyber-coach/check?check_id=cyc-chk-check-000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewCyberCheck.status, 200);
  assert.equal(new URL(observed.url).search, '?check_id=cyc-chk-check-000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/cyber-coach/check?foo=1'), env)).status, 404);
  const toolkitResources = await proxyPublicRequest(request('/api/app/support-toolkit/resources'), env);
  assert.equal(toolkitResources.status, 200);
  const toolkitResourcesKind = await proxyPublicRequest(
    request('/api/app/support-toolkit/resources?resource_kind=PRAYER&discreet=1'),
    env
  );
  assert.equal(toolkitResourcesKind.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_kind=PRAYER&discreet=1');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/resources?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/resources?request_id=http-pct-res-0000001'), env)).status, 404);
  const toolkitResourceOpen = await proxyPublicRequest(request('/api/app/support-toolkit/resources/open?status=PUBLISHED'), env);
  assert.equal(toolkitResourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/resources/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/resources/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const toolkitResourceRecord = await proxyPublicRequest(
    request('/api/app/support-toolkit/resources/recorded?request_id=tres-art-http1'),
    env
  );
  assert.equal(toolkitResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tres-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/resources/recorded?request_id=tres-art-http1&foo=1'), env)).status, 404);
  const toolkitResourceCommand = await proxyPublicRequest(
    request('/api/app/support-toolkit/resources/command?request_id=http-pct-res-0000001'),
    env
  );
  assert.equal(toolkitResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-pct-res-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/resources/command?request_id=http-pct-res-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/resources/command'), env)).status, 404);
  const toolkitResourcesStill = await proxyPublicRequest(
    request('/api/app/support-toolkit/resources?resource_kind=PRAYER&discreet=1'),
    env
  );
  assert.equal(toolkitResourcesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/resources');
  assert.equal(new URL(observed.url).search, '?resource_kind=PRAYER&discreet=1');
  const toolkitResource = await proxyPublicRequest(
    request('/api/app/support-toolkit/resource?resource_id=pct-res-resource-000000001'),
    env
  );
  assert.equal(toolkitResource.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=pct-res-resource-000000001');
  const toolkitGuides = await proxyPublicRequest(request('/api/app/support-toolkit/guides'), env);
  assert.equal(toolkitGuides.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/guides?request_id=http-pct-gde-0000001'), env)).status, 404);
  const toolkitGuideOpen = await proxyPublicRequest(request('/api/app/support-toolkit/guides/open?status=PUBLISHED'), env);
  assert.equal(toolkitGuideOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/guides/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/guides/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const toolkitGuideRecord = await proxyPublicRequest(
    request('/api/app/support-toolkit/guides/recorded?request_id=tgde-art-http1'),
    env
  );
  assert.equal(toolkitGuideRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/guides/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tgde-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/guides/recorded?request_id=tgde-art-http1&foo=1'), env)).status, 404);
  const toolkitGuideCommand = await proxyPublicRequest(
    request('/api/app/support-toolkit/guides/command?request_id=http-pct-gde-0000001'),
    env
  );
  assert.equal(toolkitGuideCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/guides/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-pct-gde-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/guides/command?request_id=http-pct-gde-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/guides/command'), env)).status, 404);
  const toolkitGuidesStill = await proxyPublicRequest(request('/api/app/support-toolkit/guides'), env);
  assert.equal(toolkitGuidesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/guides');
  assert.equal(new URL(observed.url).search, '');
  const toolkitGuide = await proxyPublicRequest(
    request('/api/app/support-toolkit/guide?guide_id=pct-gde-guidance-000000001'),
    env
  );
  assert.equal(toolkitGuide.status, 200);
  assert.equal(new URL(observed.url).search, '?guide_id=pct-gde-guidance-000000001');
  const toolkitRequests = await proxyPublicRequest(request('/api/app/support-toolkit/requests'), env);
  assert.equal(toolkitRequests.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/requests?request_id=http-pct-sup-0000001'), env)).status, 404);
  const toolkitSupportOpen = await proxyPublicRequest(request('/api/app/support-toolkit/requests/open?status=SUBMITTED'), env);
  assert.equal(toolkitSupportOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/requests/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/requests/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const toolkitSupportRecord = await proxyPublicRequest(
    request('/api/app/support-toolkit/requests/recorded?request_id=tsup-art-http1'),
    env
  );
  assert.equal(toolkitSupportRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tsup-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/requests/recorded?request_id=tsup-art-http1&foo=1'), env)).status, 404);
  const toolkitRequestCommand = await proxyPublicRequest(
    request('/api/app/support-toolkit/requests/command?request_id=http-pct-sup-0000001'),
    env
  );
  assert.equal(toolkitRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-pct-sup-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/requests/command?request_id=http-pct-sup-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/requests/command'), env)).status, 404);
  const toolkitRequestsStill = await proxyPublicRequest(request('/api/app/support-toolkit/requests'), env);
  assert.equal(toolkitRequestsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/support-toolkit/requests');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/requests?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const toolkitRequest = await proxyPublicRequest(
    request('/api/app/support-toolkit/request?support_request_id=pct-sup-support-000000001'),
    env
  );
  assert.equal(toolkitRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?support_request_id=pct-sup-support-000000001');
  const hebrewToolkitRequest = await proxyPublicRequest(
    request('/api/app/support-toolkit/request?support_request_id=pct-sup-support-000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewToolkitRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?support_request_id=pct-sup-support-000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/support-toolkit/request?foo=1'), env)).status, 404);
  const volunteerApplications = await proxyPublicRequest(request('/api/app/volunteer/applications'), env);
  assert.equal(volunteerApplications.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/applications?request_id=http-vol-app-0000001'), env)).status, 404);
  const volunteerApplicationOpen = await proxyPublicRequest(request('/api/app/volunteer/applications/open?status=SUBMITTED'), env);
  assert.equal(volunteerApplicationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/applications/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/applications/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const volunteerApplicationRecord = await proxyPublicRequest(
    request('/api/app/volunteer/applications/recorded?request_id=vapp-art-http1'),
    env
  );
  assert.equal(volunteerApplicationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/applications/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vapp-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/applications/recorded?request_id=vapp-art-http1&foo=1'), env)).status, 404);
  const volunteerApplicationCommand = await proxyPublicRequest(
    request('/api/app/volunteer/applications/command?request_id=http-vol-app-0000001'),
    env
  );
  assert.equal(volunteerApplicationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/applications/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vol-app-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/applications/command?request_id=http-vol-app-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/applications/command'), env)).status, 404);
  const volunteerApplicationsStill = await proxyPublicRequest(request('/api/app/volunteer/applications'), env);
  assert.equal(volunteerApplicationsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/applications');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/applications?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const volunteerApplication = await proxyPublicRequest(
    request('/api/app/volunteer/application?application_id=vol-app-application-00000001'),
    env
  );
  assert.equal(volunteerApplication.status, 200);
  assert.equal(new URL(observed.url).search, '?application_id=vol-app-application-00000001');
  const volunteerTraining = await proxyPublicRequest(request('/api/app/volunteer/training'), env);
  assert.equal(volunteerTraining.status, 200);
  const volunteerTrainingRequired = await proxyPublicRequest(
    request('/api/app/volunteer/training?required=1'),
    env
  );
  assert.equal(volunteerTrainingRequired.status, 200);
  assert.equal(new URL(observed.url).search, '?required=1');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/training?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/training?request_id=http-vol-trn-0000001'), env)).status, 404);
  const volunteerTrainingOpen = await proxyPublicRequest(request('/api/app/volunteer/training/open?status=PUBLISHED'), env);
  assert.equal(volunteerTrainingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/training/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/training/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const volunteerTrainingRecord = await proxyPublicRequest(
    request('/api/app/volunteer/training/recorded?request_id=vtrn-art-http1'),
    env
  );
  assert.equal(volunteerTrainingRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/training/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vtrn-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/training/recorded?request_id=vtrn-art-http1&foo=1'), env)).status, 404);
  const volunteerTrainingCommand = await proxyPublicRequest(
    request('/api/app/volunteer/training/command?request_id=http-vol-trn-0000001'),
    env
  );
  assert.equal(volunteerTrainingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/training/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vol-trn-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/training/command?request_id=http-vol-trn-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/training/command'), env)).status, 404);
  const volunteerTrainingStill = await proxyPublicRequest(
    request('/api/app/volunteer/training?required=1'),
    env
  );
  assert.equal(volunteerTrainingStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/training');
  assert.equal(new URL(observed.url).search, '?required=1');
  const volunteerModule = await proxyPublicRequest(
    request('/api/app/volunteer/module?training_module_id=vol-trn-training-00000000001'),
    env
  );
  assert.equal(volunteerModule.status, 200);
  assert.equal(new URL(observed.url).search, '?training_module_id=vol-trn-training-00000000001');
  const volunteerCompletions = await proxyPublicRequest(request('/api/app/volunteer/completions'), env);
  assert.equal(volunteerCompletions.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/completions?request_id=http-vol-cmp-0000001'), env)).status, 404);
  const volunteerCompletionOpen = await proxyPublicRequest(request('/api/app/volunteer/completions/open?status=COMPLETE'), env);
  assert.equal(volunteerCompletionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/completions/open');
  assert.equal(new URL(observed.url).search, '?status=COMPLETE');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/completions/open?status=COMPLETE&foo=1'), env)).status, 404);
  const volunteerCompletionCommand = await proxyPublicRequest(
    request('/api/app/volunteer/completions/command?request_id=http-vol-cmp-0000001'),
    env
  );
  assert.equal(volunteerCompletionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/completions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vol-cmp-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/completions/command?request_id=http-vol-cmp-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/completions/command'), env)).status, 404);
  const volunteerCompletionsStill = await proxyPublicRequest(request('/api/app/volunteer/completions'), env);
  assert.equal(volunteerCompletionsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/completions');
  assert.equal(new URL(observed.url).search, '');
  const volunteerCompletion = await proxyPublicRequest(
    request('/api/app/volunteer/completion?completion_id=vol-cmp-completion-000000001'),
    env
  );
  assert.equal(volunteerCompletion.status, 200);
  assert.equal(new URL(observed.url).search, '?completion_id=vol-cmp-completion-000000001');
  const volunteerNotifications = await proxyPublicRequest(request('/api/app/volunteer/notifications'), env);
  assert.equal(volunteerNotifications.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/notifications?request_id=http-vol-ntf-0000001'), env)).status, 404);
  const volunteerNoticeOpen = await proxyPublicRequest(request('/api/app/volunteer/notifications/open?status=QUEUED'), env);
  assert.equal(volunteerNoticeOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/notifications/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/notifications/open?status=QUEUED&foo=1'), env)).status, 404);
  const volunteerNoticeRecord = await proxyPublicRequest(
    request('/api/app/volunteer/notifications/recorded?request_id=vntf-art-http1'),
    env
  );
  assert.equal(volunteerNoticeRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/notifications/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vntf-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/notifications/recorded?request_id=vntf-art-http1&foo=1'), env)).status, 404);
  const volunteerNotificationCommand = await proxyPublicRequest(
    request('/api/app/volunteer/notifications/command?request_id=http-vol-ntf-0000001'),
    env
  );
  assert.equal(volunteerNotificationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/notifications/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vol-ntf-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/notifications/command?request_id=http-vol-ntf-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/notifications/command'), env)).status, 404);
  const volunteerNotificationsStill = await proxyPublicRequest(request('/api/app/volunteer/notifications'), env);
  assert.equal(volunteerNotificationsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/volunteer/notifications');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/notifications?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const volunteerNotification = await proxyPublicRequest(
    request('/api/app/volunteer/notification?notification_id=vol-ntf-notification-00000001'),
    env
  );
  assert.equal(volunteerNotification.status, 200);
  assert.equal(new URL(observed.url).search, '?notification_id=vol-ntf-notification-00000001');
  const hebrewVolunteerNotification = await proxyPublicRequest(
    request('/api/app/volunteer/notification?notification_id=vol-ntf-notification-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewVolunteerNotification.status, 200);
  assert.equal(new URL(observed.url).search, '?notification_id=vol-ntf-notification-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/volunteer/notification?foo=1'), env)).status, 404);
  const factClaims = await proxyPublicRequest(request('/api/app/fact-checker/claims'), env);
  assert.equal(factClaims.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/claims?request_id=http-fac-clm-0000001'), env)).status, 404);
  const factClaimOpen = await proxyPublicRequest(request('/api/app/fact-checker/claims/open?status=SUBMITTED'), env);
  assert.equal(factClaimOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/claims/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/claims/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const factClaimRecord = await proxyPublicRequest(
    request('/api/app/fact-checker/claims/recorded?request_id=fclm-art-http1'),
    env
  );
  assert.equal(factClaimRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/claims/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fclm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/claims/recorded?request_id=fclm-art-http1&foo=1'), env)).status, 404);
  const factClaimCommand = await proxyPublicRequest(
    request('/api/app/fact-checker/claims/command?request_id=http-fac-clm-0000001'),
    env
  );
  assert.equal(factClaimCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/claims/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-clm-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/claims/command?request_id=http-fac-clm-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/claims/command'), env)).status, 404);
  const factClaimsStill = await proxyPublicRequest(request('/api/app/fact-checker/claims'), env);
  assert.equal(factClaimsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/claims');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/claims?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const factClaim = await proxyPublicRequest(
    request('/api/app/fact-checker/claim?claim_id=fac-clm-claim-00000000000001'),
    env
  );
  assert.equal(factClaim.status, 200);
  assert.equal(new URL(observed.url).search, '?claim_id=fac-clm-claim-00000000000001');
  const factSources = await proxyPublicRequest(request('/api/app/fact-checker/sources'), env);
  assert.equal(factSources.status, 200);
  const factSourcesQuery = await proxyPublicRequest(
    request('/api/app/fact-checker/sources?q=catechism'),
    env
  );
  assert.equal(factSourcesQuery.status, 200);
  assert.equal(new URL(observed.url).search, '?q=catechism');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/sources?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/sources?request_id=http-fac-src-0000001'), env)).status, 404);
  const factSourceOpen = await proxyPublicRequest(request('/api/app/fact-checker/sources/open?status=PUBLISHED'), env);
  assert.equal(factSourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/sources/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/sources/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const factSourceRecord = await proxyPublicRequest(
    request('/api/app/fact-checker/sources/recorded?request_id=fsrc-art-http1'),
    env
  );
  assert.equal(factSourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/sources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fsrc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/sources/recorded?request_id=fsrc-art-http1&foo=1'), env)).status, 404);
  const factSourceCommand = await proxyPublicRequest(
    request('/api/app/fact-checker/sources/command?request_id=http-fac-src-0000001'),
    env
  );
  assert.equal(factSourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/sources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-src-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/sources/command?request_id=http-fac-src-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/sources/command'), env)).status, 404);
  const factSourcesStill = await proxyPublicRequest(request('/api/app/fact-checker/sources'), env);
  assert.equal(factSourcesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/sources');
  assert.equal(new URL(observed.url).search, '');
  const factSource = await proxyPublicRequest(
    request('/api/app/fact-checker/source?authority_source_id=fac-src-source-000000000001'),
    env
  );
  assert.equal(factSource.status, 200);
  assert.equal(new URL(observed.url).search, '?authority_source_id=fac-src-source-000000000001');
  const factReviews = await proxyPublicRequest(request('/api/app/fact-checker/reviews'), env);
  assert.equal(factReviews.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/reviews?request_id=http-fac-rev-0000001'), env)).status, 404);
  const factReviewCommand = await proxyPublicRequest(
    request('/api/app/fact-checker/reviews/command?request_id=http-fac-rev-0000001'),
    env
  );
  assert.equal(factReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/reviews/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-rev-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/reviews/command?request_id=http-fac-rev-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/reviews/command'), env)).status, 404);
  const factReviewsStill = await proxyPublicRequest(request('/api/app/fact-checker/reviews'), env);
  assert.equal(factReviewsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/fact-checker/reviews');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/reviews?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const factReview = await proxyPublicRequest(
    request('/api/app/fact-checker/review?review_id=fac-rev-review-000000000001'),
    env
  );
  assert.equal(factReview.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=fac-rev-review-000000000001');
  const hebrewFactReview = await proxyPublicRequest(
    request('/api/app/fact-checker/review?review_id=fac-rev-review-000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewFactReview.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=fac-rev-review-000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/fact-checker/review?foo=1'), env)).status, 404);
  const ethicsProjects = await proxyPublicRequest(request('/api/app/ethics/projects'), env);
  assert.equal(ethicsProjects.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/projects?request_id=http-eth-prj-0000001'), env)).status, 404);
  const ethicsProjectOpen = await proxyPublicRequest(request('/api/app/ethics/projects/open?status=OPEN'), env);
  assert.equal(ethicsProjectOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/projects/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/projects/open?status=OPEN&foo=1'), env)).status, 404);
  const ethicsProjectRecord = await proxyPublicRequest(
    request('/api/app/ethics/projects/recorded?request_id=eprj-art-http1'),
    env
  );
  assert.equal(ethicsProjectRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/projects/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=eprj-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/projects/recorded?request_id=eprj-art-http1&foo=1'), env)).status, 404);
  const ethicsProjectCommand = await proxyPublicRequest(
    request('/api/app/ethics/projects/command?request_id=http-eth-prj-0000001'),
    env
  );
  assert.equal(ethicsProjectCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/projects/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eth-prj-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/projects/command?request_id=http-eth-prj-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/projects/command'), env)).status, 404);
  const ethicsProjectsStill = await proxyPublicRequest(request('/api/app/ethics/projects'), env);
  assert.equal(ethicsProjectsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/projects');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/projects?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const ethicsProject = await proxyPublicRequest(
    request('/api/app/ethics/project?project_id=eth-prj-project-000000000001'),
    env
  );
  assert.equal(ethicsProject.status, 200);
  assert.equal(new URL(observed.url).search, '?project_id=eth-prj-project-000000000001');
  const ethicsDocuments = await proxyPublicRequest(request('/api/app/ethics/documents'), env);
  assert.equal(ethicsDocuments.status, 200);
  const ethicsDocumentsQuery = await proxyPublicRequest(
    request('/api/app/ethics/documents?q=laborem'),
    env
  );
  assert.equal(ethicsDocumentsQuery.status, 200);
  assert.equal(new URL(observed.url).search, '?q=laborem');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/documents?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/documents?request_id=http-eth-doc-0000001'), env)).status, 404);
  const ethicsDocumentOpen = await proxyPublicRequest(request('/api/app/ethics/documents/open?status=PUBLISHED'), env);
  assert.equal(ethicsDocumentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/documents/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/documents/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const ethicsDocumentRecord = await proxyPublicRequest(
    request('/api/app/ethics/documents/recorded?request_id=edoc-art-http1'),
    env
  );
  assert.equal(ethicsDocumentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/documents/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=edoc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/documents/recorded?request_id=edoc-art-http1&foo=1'), env)).status, 404);
  const ethicsDocumentCommand = await proxyPublicRequest(
    request('/api/app/ethics/documents/command?request_id=http-eth-doc-0000001'),
    env
  );
  assert.equal(ethicsDocumentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/documents/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eth-doc-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/documents/command?request_id=http-eth-doc-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/documents/command'), env)).status, 404);
  const ethicsDocumentsStill = await proxyPublicRequest(request('/api/app/ethics/documents'), env);
  assert.equal(ethicsDocumentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/documents');
  assert.equal(new URL(observed.url).search, '');
  const ethicsDocument = await proxyPublicRequest(
    request('/api/app/ethics/document?document_id=eth-doc-document-0000000001'),
    env
  );
  assert.equal(ethicsDocument.status, 200);
  assert.equal(new URL(observed.url).search, '?document_id=eth-doc-document-0000000001');
  const ethicsComparisons = await proxyPublicRequest(request('/api/app/ethics/comparisons'), env);
  assert.equal(ethicsComparisons.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/comparisons?request_id=http-eth-cmp-0000001'), env)).status, 404);
  const ethicsComparisonOpen = await proxyPublicRequest(request('/api/app/ethics/comparisons/open?status=BLOCKED'), env);
  assert.equal(ethicsComparisonOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/comparisons/open');
  assert.equal(new URL(observed.url).search, '?status=BLOCKED');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/comparisons/open?status=BLOCKED&foo=1'), env)).status, 404);
  const ethicsComparisonRecord = await proxyPublicRequest(
    request('/api/app/ethics/comparisons/recorded?request_id=ecmp-art-http1'),
    env
  );
  assert.equal(ethicsComparisonRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/comparisons/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ecmp-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/comparisons/recorded?request_id=ecmp-art-http1&foo=1'), env)).status, 404);
  const ethicsComparisonCommand = await proxyPublicRequest(
    request('/api/app/ethics/comparisons/command?request_id=http-eth-cmp-0000001'),
    env
  );
  assert.equal(ethicsComparisonCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/comparisons/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eth-cmp-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/comparisons/command?request_id=http-eth-cmp-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/comparisons/command'), env)).status, 404);
  const ethicsComparisonsStill = await proxyPublicRequest(request('/api/app/ethics/comparisons'), env);
  assert.equal(ethicsComparisonsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ethics/comparisons');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/comparisons?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const ethicsComparison = await proxyPublicRequest(
    request('/api/app/ethics/comparison?comparison_id=eth-cmp-comparison-00000001'),
    env
  );
  assert.equal(ethicsComparison.status, 200);
  assert.equal(new URL(observed.url).search, '?comparison_id=eth-cmp-comparison-00000001');
  const hebrewEthicsComparison = await proxyPublicRequest(
    request('/api/app/ethics/comparison?comparison_id=eth-cmp-comparison-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewEthicsComparison.status, 200);
  assert.equal(new URL(observed.url).search, '?comparison_id=eth-cmp-comparison-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/ethics/comparison?foo=1'), env)).status, 404);
  const schedulingRequests = await proxyPublicRequest(request('/api/app/sacramental-scheduling/requests'), env);
  assert.equal(schedulingRequests.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/requests?request_id=http-sac-req-0000001'), env)).status, 404);
  const schedulingPreparationRecord = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/requests/recorded?request_id=sac-prep-http-00001'),
    env
  );
  assert.equal(schedulingPreparationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sac-prep-http-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/requests/recorded?request_id=sac-prep-http-00001&foo=1'), env)).status, 404);
  const schedulingAppointmentRecord = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/appointment-requests/recorded?request_id=sreq-art-http1'),
    env
  );
  assert.equal(schedulingAppointmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/appointment-requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sreq-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/appointment-requests/recorded?request_id=sreq-art-http1&foo=1'), env)).status, 404);
  const schedulingRequestCommand = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/requests/command?request_id=http-sac-req-0000001'),
    env
  );
  assert.equal(schedulingRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sac-req-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/requests/command?request_id=http-sac-req-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/requests/command'), env)).status, 404);
  const schedulingRequestsStill = await proxyPublicRequest(request('/api/app/sacramental-scheduling/requests'), env);
  assert.equal(schedulingRequestsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/requests');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/requests?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const schedulingRequest = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/request?appointment_request_id=sac-req-request-00000000001'),
    env
  );
  assert.equal(schedulingRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?appointment_request_id=sac-req-request-00000000001');
  const schedulingOfferings = await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings'), env);
  assert.equal(schedulingOfferings.status, 200);
  const schedulingOfferingsQuery = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offerings?q=baptism'),
    env
  );
  assert.equal(schedulingOfferingsQuery.status, 200);
  assert.equal(new URL(observed.url).search, '?q=baptism');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings?request_id=http-sac-off-0000001'), env)).status, 404);
  const schedulingOfferingOpen = await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings/open?status=PUBLISHED'), env);
  assert.equal(schedulingOfferingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offerings/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const schedulingOfferingRecord = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offerings/recorded?request_id=soff-art-http1'),
    env
  );
  assert.equal(schedulingOfferingRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offerings/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=soff-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings/recorded?request_id=soff-art-http1&foo=1'), env)).status, 404);
  const schedulingOfferingCommand = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offerings/command?request_id=http-sac-off-0000001'),
    env
  );
  assert.equal(schedulingOfferingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offerings/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sac-off-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings/command?request_id=http-sac-off-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings/command'), env)).status, 404);
  const schedulingOfferingsStill = await proxyPublicRequest(request('/api/app/sacramental-scheduling/offerings'), env);
  assert.equal(schedulingOfferingsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offerings');
  assert.equal(new URL(observed.url).search, '');
  const schedulingOffering = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offering?offering_id=sac-off-offering-0000000001'),
    env
  );
  assert.equal(schedulingOffering.status, 200);
  assert.equal(new URL(observed.url).search, '?offering_id=sac-off-offering-0000000001');
  const schedulingPrep = await proxyPublicRequest(request('/api/app/sacramental-scheduling/preparation'), env);
  assert.equal(schedulingPrep.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/preparation?request_id=http-sac-prep-0000001'), env)).status, 404);
  const schedulingPrepCommand = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/preparation/command?request_id=http-sac-prep-0000001'),
    env
  );
  assert.equal(schedulingPrepCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/preparation/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sac-prep-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/preparation/command?request_id=http-sac-prep-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/preparation/command'), env)).status, 404);
  const schedulingPrepStill = await proxyPublicRequest(request('/api/app/sacramental-scheduling/preparation'), env);
  assert.equal(schedulingPrepStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/preparation');
  assert.equal(new URL(observed.url).search, '');
  const schedulingPrepItem = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/item?preparation_item_id=sac-prep-item-0000000000001'),
    env
  );
  assert.equal(schedulingPrepItem.status, 200);
  assert.equal(new URL(observed.url).search, '?preparation_item_id=sac-prep-item-0000000000001');
  const schedulingOffers = await proxyPublicRequest(request('/api/app/sacramental-scheduling/offers'), env);
  assert.equal(schedulingOffers.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offers?request_id=http-sac-slot-0000001'), env)).status, 404);
  const schedulingOfferRecord = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offers/recorded?request_id=sac-slot-http-00001'),
    env
  );
  assert.equal(schedulingOfferRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offers/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sac-slot-http-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offers/recorded?request_id=sac-slot-http-00001&foo=1'), env)).status, 404);
  const schedulingOfferCommand = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offers/command?request_id=http-sac-slot-0000001'),
    env
  );
  assert.equal(schedulingOfferCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offers/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sac-slot-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offers/command?request_id=http-sac-slot-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offers/command'), env)).status, 404);
  const schedulingOffersStill = await proxyPublicRequest(request('/api/app/sacramental-scheduling/offers'), env);
  assert.equal(schedulingOffersStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offers');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/accept?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const schedulingAcceptCommand = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/accept/command?request_id=http-sac-acc-0000001'),
    env
  );
  assert.equal(schedulingAcceptCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/accept/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sac-acc-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/accept/command?request_id=http-sac-acc-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/accept/command'), env)).status, 404);
  const schedulingOffersAfterAcceptCommand = await proxyPublicRequest(request('/api/app/sacramental-scheduling/offers'), env);
  assert.equal(schedulingOffersAfterAcceptCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacramental-scheduling/offers');
  assert.equal(new URL(observed.url).search, '');
  const schedulingOffer = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offer?offer_id=sac-slot-offer-000000000001'),
    env
  );
  assert.equal(schedulingOffer.status, 200);
  assert.equal(new URL(observed.url).search, '?offer_id=sac-slot-offer-000000000001');
  const hebrewSchedulingOffer = await proxyPublicRequest(
    request('/api/app/sacramental-scheduling/offer?offer_id=sac-slot-offer-000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewSchedulingOffer.status, 200);
  assert.equal(new URL(observed.url).search, '?offer_id=sac-slot-offer-000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/sacramental-scheduling/offer?foo=1'), env)).status, 404);
  const tribunalCases = await proxyPublicRequest(request('/api/app/tribunal/cases'), env);
  assert.equal(tribunalCases.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/cases?request_id=http-tri-case-0000001'), env)).status, 404);
  const tribunalCaseOpen = await proxyPublicRequest(request('/api/app/tribunal/cases/open?status=OPEN'), env);
  assert.equal(tribunalCaseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/cases/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/cases/open?status=OPEN&foo=1'), env)).status, 404);
  const tribunalCaseRecord = await proxyPublicRequest(
    request('/api/app/tribunal/cases/recorded?request_id=tcas-art-http1'),
    env
  );
  assert.equal(tribunalCaseRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/cases/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tcas-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/cases/recorded?request_id=tcas-art-http1&foo=1'), env)).status, 404);
  const tribunalCaseCommand = await proxyPublicRequest(
    request('/api/app/tribunal/cases/command?request_id=http-tri-case-0000001'),
    env
  );
  assert.equal(tribunalCaseCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/cases/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-tri-case-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/cases/command?request_id=http-tri-case-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/cases/command'), env)).status, 404);
  const tribunalCasesStill = await proxyPublicRequest(request('/api/app/tribunal/cases'), env);
  assert.equal(tribunalCasesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/cases');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/cases?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const tribunalCase = await proxyPublicRequest(
    request('/api/app/tribunal/case?case_id=tri-case-case-00000000000001'),
    env
  );
  assert.equal(tribunalCase.status, 200);
  assert.equal(new URL(observed.url).search, '?case_id=tri-case-case-00000000000001');
  const tribunalGrants = await proxyPublicRequest(request('/api/app/tribunal/grants'), env);
  assert.equal(tribunalGrants.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/grants?request_id=http-tri-grn-00000001'), env)).status, 404);
  const tribunalGrantOpen = await proxyPublicRequest(request('/api/app/tribunal/grants/open?status=ACTIVE'), env);
  assert.equal(tribunalGrantOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/grants/open?status=ACTIVE&foo=1'), env)).status, 404);
  const tribunalGrantRecord = await proxyPublicRequest(
    request('/api/app/tribunal/grants/recorded?request_id=tgrn-art-http1'),
    env
  );
  assert.equal(tribunalGrantRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/grants/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tgrn-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/grants/recorded?request_id=tgrn-art-http1&foo=1'), env)).status, 404);
  const tribunalGrantCommand = await proxyPublicRequest(
    request('/api/app/tribunal/grants/command?request_id=http-tri-grn-00000001'),
    env
  );
  assert.equal(tribunalGrantCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/grants/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-tri-grn-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/grants/command?request_id=http-tri-grn-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/grants/command'), env)).status, 404);
  const tribunalGrantsStill = await proxyPublicRequest(request('/api/app/tribunal/grants'), env);
  assert.equal(tribunalGrantsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/grants');
  assert.equal(new URL(observed.url).search, '');
  const tribunalGrant = await proxyPublicRequest(
    request('/api/app/tribunal/grant?grant_id=tri-grn-grant-0000000000001'),
    env
  );
  assert.equal(tribunalGrant.status, 200);
  assert.equal(new URL(observed.url).search, '?grant_id=tri-grn-grant-0000000000001');
  const tribunalDocuments = await proxyPublicRequest(request('/api/app/tribunal/documents'), env);
  assert.equal(tribunalDocuments.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/documents?request_id=http-tri-doc-00000001'), env)).status, 404);
  const tribunalDocumentOpen = await proxyPublicRequest(request('/api/app/tribunal/documents/open?status=RECEIVED'), env);
  assert.equal(tribunalDocumentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/documents/open');
  assert.equal(new URL(observed.url).search, '?status=RECEIVED');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/documents/open?status=RECEIVED&foo=1'), env)).status, 404);
  const tribunalDocumentRecord = await proxyPublicRequest(
    request('/api/app/tribunal/documents/recorded?request_id=tdoc-art-http1'),
    env
  );
  assert.equal(tribunalDocumentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/documents/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tdoc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/documents/recorded?request_id=tdoc-art-http1&foo=1'), env)).status, 404);
  const tribunalDocumentCommand = await proxyPublicRequest(
    request('/api/app/tribunal/documents/command?request_id=http-tri-doc-00000001'),
    env
  );
  assert.equal(tribunalDocumentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/documents/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-tri-doc-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/documents/command?request_id=http-tri-doc-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/documents/command'), env)).status, 404);
  const tribunalDocumentsStill = await proxyPublicRequest(request('/api/app/tribunal/documents'), env);
  assert.equal(tribunalDocumentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/documents');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/documents?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const tribunalDocument = await proxyPublicRequest(
    request('/api/app/tribunal/document?document_id=tri-doc-document-000000001'),
    env
  );
  assert.equal(tribunalDocument.status, 200);
  assert.equal(new URL(observed.url).search, '?document_id=tri-doc-document-000000001');
  const tribunalEvents = await proxyPublicRequest(request('/api/app/tribunal/events'), env);
  assert.equal(tribunalEvents.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/events?request_id=http-tri-evt-00000001'), env)).status, 404);
  const tribunalEventRecord = await proxyPublicRequest(
    request('/api/app/tribunal/events/recorded?request_id=trb-evt-http-0001'),
    env
  );
  assert.equal(tribunalEventRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/events/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=trb-evt-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/events/recorded?request_id=trb-evt-http-0001&foo=1'), env)).status, 404);
  const tribunalEventCommand = await proxyPublicRequest(
    request('/api/app/tribunal/events/command?request_id=http-tri-evt-00000001'),
    env
  );
  assert.equal(tribunalEventCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/events/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-tri-evt-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/events/command?request_id=http-tri-evt-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/events/command'), env)).status, 404);
  const tribunalEventsStill = await proxyPublicRequest(request('/api/app/tribunal/events'), env);
  assert.equal(tribunalEventsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/tribunal/events');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/events?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const tribunalEvent = await proxyPublicRequest(
    request('/api/app/tribunal/event?event_id=tri-evt-event-0000000000001'),
    env
  );
  assert.equal(tribunalEvent.status, 200);
  assert.equal(new URL(observed.url).search, '?event_id=tri-evt-event-0000000000001');
  const hebrewTribunalEvent = await proxyPublicRequest(
    request('/api/app/tribunal/event?event_id=tri-evt-event-0000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewTribunalEvent.status, 200);
  assert.equal(new URL(observed.url).search, '?event_id=tri-evt-event-0000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/tribunal/event?foo=1'), env)).status, 404);
  const translationSources = await proxyPublicRequest(request('/api/app/translation/sources'), env);
  assert.equal(translationSources.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/sources?request_id=http-trn-src-00000001'), env)).status, 404);
  const translationSourceOpen = await proxyPublicRequest(request('/api/app/translation/sources/open?status=READY'), env);
  assert.equal(translationSourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/sources/open');
  assert.equal(new URL(observed.url).search, '?status=READY');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/sources/open?status=READY&foo=1'), env)).status, 404);
  const translationSourceRecord = await proxyPublicRequest(
    request('/api/app/translation/sources/recorded?request_id=tsrc-art-http1'),
    env
  );
  assert.equal(translationSourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/sources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tsrc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/sources/recorded?request_id=tsrc-art-http1&foo=1'), env)).status, 404);
  const translationSourceCommand = await proxyPublicRequest(
    request('/api/app/translation/sources/command?request_id=http-trn-src-00000001'),
    env
  );
  assert.equal(translationSourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/sources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-trn-src-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/sources/command?request_id=http-trn-src-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/sources/command'), env)).status, 404);
  const translationSourcesStill = await proxyPublicRequest(request('/api/app/translation/sources'), env);
  assert.equal(translationSourcesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/sources');
  assert.equal(new URL(observed.url).search, '');
  const translationProjects = await proxyPublicRequest(request('/api/app/translation/projects'), env);
  assert.equal(translationProjects.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/projects?request_id=http-trn-prj-00000001'), env)).status, 404);
  const translationProjectCommand = await proxyPublicRequest(
    request('/api/app/translation/projects/command?request_id=http-trn-prj-00000001'),
    env
  );
  assert.equal(translationProjectCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/projects/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-trn-prj-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/projects/command?request_id=http-trn-prj-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/projects/command'), env)).status, 404);
  const translationProjectsStill = await proxyPublicRequest(request('/api/app/translation/projects'), env);
  assert.equal(translationProjectsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/projects');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/projects?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const translationSource = await proxyPublicRequest(
    request('/api/app/translation/source?source_document_id=trn-src-source-0000000000001'),
    env
  );
  assert.equal(translationSource.status, 200);
  assert.equal(new URL(observed.url).search, '?source_document_id=trn-src-source-0000000000001');
  const translationProject = await proxyPublicRequest(
    request('/api/app/translation/project?project_id=trn-prj-project-00000000001'),
    env
  );
  assert.equal(translationProject.status, 200);
  assert.equal(new URL(observed.url).search, '?project_id=trn-prj-project-00000000001');
  const translationSegment = await proxyPublicRequest(
    request('/api/app/translation/segment?segment_id=trn-seg-segment-0000000001'),
    env
  );
  assert.equal(translationSegment.status, 200);
  assert.equal(new URL(observed.url).search, '?segment_id=trn-seg-segment-0000000001');
  const translationTerms = await proxyPublicRequest(request('/api/app/translation/terms'), env);
  assert.equal(translationTerms.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/terms?request_id=http-trn-trm-00000001'), env)).status, 404);
  const translationTermOpen = await proxyPublicRequest(request('/api/app/translation/terms/open?status=APPROVED'), env);
  assert.equal(translationTermOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/terms/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/terms/open?status=APPROVED&foo=1'), env)).status, 404);
  const translationTermRecord = await proxyPublicRequest(
    request('/api/app/translation/terms/recorded?request_id=ttrm-art-http1'),
    env
  );
  assert.equal(translationTermRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/terms/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ttrm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/terms/recorded?request_id=ttrm-art-http1&foo=1'), env)).status, 404);
  const translationTermCommand = await proxyPublicRequest(
    request('/api/app/translation/terms/command?request_id=http-trn-trm-00000001'),
    env
  );
  assert.equal(translationTermCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/terms/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-trn-trm-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/terms/command?request_id=http-trn-trm-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/terms/command'), env)).status, 404);
  const translationTermsStill = await proxyPublicRequest(request('/api/app/translation/terms'), env);
  assert.equal(translationTermsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/terms');
  assert.equal(new URL(observed.url).search, '');
  const translationTerm = await proxyPublicRequest(
    request('/api/app/translation/term?terminology_entry_id=trn-trm-term-0000000000001'),
    env
  );
  assert.equal(translationTerm.status, 200);
  assert.equal(new URL(observed.url).search, '?terminology_entry_id=trn-trm-term-0000000000001');
  const translationIssues = await proxyPublicRequest(request('/api/app/translation/issues'), env);
  assert.equal(translationIssues.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/issues?request_id=http-trn-iss-00000001'), env)).status, 404);
  const translationIssueCommand = await proxyPublicRequest(
    request('/api/app/translation/issues/command?request_id=http-trn-iss-00000001'),
    env
  );
  assert.equal(translationIssueCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/issues/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-trn-iss-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/issues/command?request_id=http-trn-iss-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/issues/command'), env)).status, 404);
  const translationIssuesStill = await proxyPublicRequest(request('/api/app/translation/issues'), env);
  assert.equal(translationIssuesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/issues');
  assert.equal(new URL(observed.url).search, '');
  const translationResolveCommand = await proxyPublicRequest(
    request('/api/app/translation/resolve/command?request_id=http-trn-res-00000001'),
    env
  );
  assert.equal(translationResolveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/resolve/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-trn-res-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/resolve/command?request_id=http-trn-res-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/translation/resolve/command'), env)).status, 404);
  const translationIssuesAfterResolve = await proxyPublicRequest(request('/api/app/translation/issues'), env);
  assert.equal(translationIssuesAfterResolve.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/translation/issues');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/issues?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const translationIssue = await proxyPublicRequest(
    request('/api/app/translation/issue?issue_id=trn-iss-issue-0000000000001'),
    env
  );
  assert.equal(translationIssue.status, 200);
  assert.equal(new URL(observed.url).search, '?issue_id=trn-iss-issue-0000000000001');
  const hebrewTranslationIssue = await proxyPublicRequest(
    request('/api/app/translation/issue?issue_id=trn-iss-issue-0000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewTranslationIssue.status, 200);
  assert.equal(new URL(observed.url).search, '?issue_id=trn-iss-issue-0000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/translation/issue?foo=1'), env)).status, 404);
  const healthProjects = await proxyPublicRequest(request('/api/app/healthcare-ethics/projects'), env);
  assert.equal(healthProjects.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/projects?request_id=http-hlth-prj-00000001'), env)).status, 404);
  const healthProjectOpen = await proxyPublicRequest(request('/api/app/healthcare-ethics/projects/open?status=OPEN'), env);
  assert.equal(healthProjectOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/projects/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/projects/open?status=OPEN&foo=1'), env)).status, 404);
  const healthProjectRecord = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/projects/recorded?request_id=hprj-art-http1'),
    env
  );
  assert.equal(healthProjectRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/projects/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hprj-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/projects/recorded?request_id=hprj-art-http1&foo=1'), env)).status, 404);
  const healthProjectCommand = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/projects/command?request_id=http-hlth-prj-00000001'),
    env
  );
  assert.equal(healthProjectCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/projects/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hlth-prj-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/projects/command?request_id=http-hlth-prj-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/projects/command'), env)).status, 404);
  const healthProjectsStill = await proxyPublicRequest(request('/api/app/healthcare-ethics/projects'), env);
  assert.equal(healthProjectsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/projects');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/projects?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const healthProject = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/project?project_id=hlth-prj-project-0000000001'),
    env
  );
  assert.equal(healthProject.status, 200);
  assert.equal(new URL(observed.url).search, '?project_id=hlth-prj-project-0000000001');
  const healthDirectives = await proxyPublicRequest(request('/api/app/healthcare-ethics/directives'), env);
  assert.equal(healthDirectives.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/directives?request_id=http-hlth-dir-00000001'), env)).status, 404);
  const healthDirectiveOpen = await proxyPublicRequest(request('/api/app/healthcare-ethics/directives/open?status=PUBLISHED'), env);
  assert.equal(healthDirectiveOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/directives/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/directives/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const healthDirectiveRecord = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/directives/recorded?request_id=hdir-art-http1'),
    env
  );
  assert.equal(healthDirectiveRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/directives/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hdir-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/directives/recorded?request_id=hdir-art-http1&foo=1'), env)).status, 404);
  const healthDirectiveCommand = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/directives/command?request_id=http-hlth-dir-00000001'),
    env
  );
  assert.equal(healthDirectiveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/directives/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hlth-dir-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/directives/command?request_id=http-hlth-dir-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/directives/command'), env)).status, 404);
  const healthDirectivesStill = await proxyPublicRequest(request('/api/app/healthcare-ethics/directives'), env);
  assert.equal(healthDirectivesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/directives');
  assert.equal(new URL(observed.url).search, '');
  const healthDirective = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/directive?directive_id=hlth-dir-directive-00000001'),
    env
  );
  assert.equal(healthDirective.status, 200);
  assert.equal(new URL(observed.url).search, '?directive_id=hlth-dir-directive-00000001');
  const healthFindings = await proxyPublicRequest(request('/api/app/healthcare-ethics/findings'), env);
  assert.equal(healthFindings.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/findings?request_id=http-hlth-fnd-00000001'), env)).status, 404);
  const healthFindingCommand = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/findings/command?request_id=http-hlth-fnd-00000001'),
    env
  );
  assert.equal(healthFindingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/findings/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hlth-fnd-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/findings/command?request_id=http-hlth-fnd-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/findings/command'), env)).status, 404);
  const healthFindingsStill = await proxyPublicRequest(request('/api/app/healthcare-ethics/findings'), env);
  assert.equal(healthFindingsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/healthcare-ethics/findings');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/findings?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const healthFinding = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/finding?finding_id=hlth-fnd-finding-0000000001'),
    env
  );
  assert.equal(healthFinding.status, 200);
  assert.equal(new URL(observed.url).search, '?finding_id=hlth-fnd-finding-0000000001');
  const hebrewHealthFinding = await proxyPublicRequest(
    request('/api/app/healthcare-ethics/finding?finding_id=hlth-fnd-finding-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewHealthFinding.status, 200);
  assert.equal(new URL(observed.url).search, '?finding_id=hlth-fnd-finding-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/healthcare-ethics/finding?foo=1'), env)).status, 404);
  const ociaTopics = await proxyPublicRequest(request('/api/app/ocia/topics'), env);
  assert.equal(ociaTopics.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/topics?request_id=http-ocia-top-00000001'), env)).status, 404);
  const ociaTopicOpen = await proxyPublicRequest(request('/api/app/ocia/topics/open?status=PUBLISHED'), env);
  assert.equal(ociaTopicOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/topics/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/topics/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const ociaTopicRecord = await proxyPublicRequest(
    request('/api/app/ocia/topics/recorded?request_id=otop-art-http1'),
    env
  );
  assert.equal(ociaTopicRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/topics/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=otop-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/topics/recorded?request_id=otop-art-http1&foo=1'), env)).status, 404);
  const ociaTopicCommand = await proxyPublicRequest(
    request('/api/app/ocia/topics/command?request_id=http-ocia-top-00000001'),
    env
  );
  assert.equal(ociaTopicCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/topics/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ocia-top-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/topics/command?request_id=http-ocia-top-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/topics/command'), env)).status, 404);
  const ociaTopicsStill = await proxyPublicRequest(request('/api/app/ocia/topics'), env);
  assert.equal(ociaTopicsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/topics');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/plans?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const ociaTopic = await proxyPublicRequest(
    request('/api/app/ocia/topic?topic_id=ocia-top-topic-0000000000001'),
    env
  );
  assert.equal(ociaTopic.status, 200);
  assert.equal(new URL(observed.url).search, '?topic_id=ocia-top-topic-0000000000001');
  const ociaPrograms = await proxyPublicRequest(request('/api/app/ocia/programs'), env);
  assert.equal(ociaPrograms.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/programs?request_id=http-ocia-prg-00000001'), env)).status, 404);
  const ociaProgramOpen = await proxyPublicRequest(request('/api/app/ocia/programs/open?status=PUBLISHED'), env);
  assert.equal(ociaProgramOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/programs/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/programs/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const ociaProgramRecord = await proxyPublicRequest(
    request('/api/app/ocia/programs/recorded?request_id=oprg-art-http1'),
    env
  );
  assert.equal(ociaProgramRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/programs/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=oprg-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/programs/recorded?request_id=oprg-art-http1&foo=1'), env)).status, 404);
  const ociaProgramCommand = await proxyPublicRequest(
    request('/api/app/ocia/programs/command?request_id=http-ocia-prg-00000001'),
    env
  );
  assert.equal(ociaProgramCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/programs/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ocia-prg-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/programs/command?request_id=http-ocia-prg-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/programs/command'), env)).status, 404);
  const ociaProgramsStill = await proxyPublicRequest(request('/api/app/ocia/programs'), env);
  assert.equal(ociaProgramsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/programs');
  assert.equal(new URL(observed.url).search, '');
  const ociaProgram = await proxyPublicRequest(
    request('/api/app/ocia/program?program_id=ocia-prg-program-0000000001'),
    env
  );
  assert.equal(ociaProgram.status, 200);
  assert.equal(new URL(observed.url).search, '?program_id=ocia-prg-program-0000000001');
  const ociaPlans = await proxyPublicRequest(request('/api/app/ocia/plans'), env);
  assert.equal(ociaPlans.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/plans?request_id=http-ocia-pln-00000001'), env)).status, 404);
  const ociaPlanOpen = await proxyPublicRequest(request('/api/app/ocia/plans/open?status=ACTIVE'), env);
  assert.equal(ociaPlanOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/plans/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/plans/open?status=ACTIVE&foo=1'), env)).status, 404);
  const ociaPlanRecord = await proxyPublicRequest(
    request('/api/app/ocia/plans/recorded?request_id=opln-art-http1'),
    env
  );
  assert.equal(ociaPlanRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/plans/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=opln-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/plans/recorded?request_id=opln-art-http1&foo=1'), env)).status, 404);
  const ociaPlanCommand = await proxyPublicRequest(
    request('/api/app/ocia/plans/command?request_id=http-ocia-pln-00000001'),
    env
  );
  assert.equal(ociaPlanCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/plans/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ocia-pln-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/plans/command?request_id=http-ocia-pln-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/plans/command'), env)).status, 404);
  const ociaClearCommand = await proxyPublicRequest(
    request('/api/app/ocia/plans/clear/command?request_id=http-ocia-clr-00000001'),
    env
  );
  assert.equal(ociaClearCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/plans/clear/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ocia-clr-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/plans/clear/command?request_id=http-ocia-clr-00000001&foo=1'), env)).status, 404);
  const ociaPlansStill = await proxyPublicRequest(request('/api/app/ocia/plans'), env);
  assert.equal(ociaPlansStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/plans');
  assert.equal(new URL(observed.url).search, '');
  const ociaPlan = await proxyPublicRequest(
    request('/api/app/ocia/plan?plan_id=ocia-pln-plan-0000000000001'),
    env
  );
  assert.equal(ociaPlan.status, 200);
  assert.equal(new URL(observed.url).search, '?plan_id=ocia-pln-plan-0000000000001');
  const ociaInquiries = await proxyPublicRequest(request('/api/app/ocia/inquiries'), env);
  assert.equal(ociaInquiries.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/inquiries?request_id=http-ocia-inq-00000001'), env)).status, 404);
  const ociaInquiryOpen = await proxyPublicRequest(request('/api/app/ocia/inquiries/open?status=SUBMITTED'), env);
  assert.equal(ociaInquiryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/inquiries/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/inquiries/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const ociaInquiryRecord = await proxyPublicRequest(
    request('/api/app/ocia/inquiries/recorded?request_id=oinq-art-http1'),
    env
  );
  assert.equal(ociaInquiryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/inquiries/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=oinq-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/inquiries/recorded?request_id=oinq-art-http1&foo=1'), env)).status, 404);
  const ociaInquiryCommand = await proxyPublicRequest(
    request('/api/app/ocia/inquiries/command?request_id=http-ocia-inq-00000001'),
    env
  );
  assert.equal(ociaInquiryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/inquiries/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ocia-inq-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/inquiries/command?request_id=http-ocia-inq-00000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/inquiries/command'), env)).status, 404);
  const ociaInquiriesStill = await proxyPublicRequest(request('/api/app/ocia/inquiries'), env);
  assert.equal(ociaInquiriesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ocia/inquiries');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/inquiries?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const ociaInquiry = await proxyPublicRequest(
    request('/api/app/ocia/inquiry?inquiry_id=ocia-inq-inquiry-0000000001'),
    env
  );
  assert.equal(ociaInquiry.status, 200);
  assert.equal(new URL(observed.url).search, '?inquiry_id=ocia-inq-inquiry-0000000001');
  const hebrewOciaInquiry = await proxyPublicRequest(
    request('/api/app/ocia/inquiry?inquiry_id=ocia-inq-inquiry-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewOciaInquiry.status, 200);
  assert.equal(new URL(observed.url).search, '?inquiry_id=ocia-inq-inquiry-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/ocia/inquiry?foo=1'), env)).status, 404);
  const triageRequests = await proxyPublicRequest(request('/api/app/assistance-triage/requests'), env);
  assert.equal(triageRequests.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/requests?request_id=http-triage-req-0000001'), env)).status, 404);
  const triageRequestOpen = await proxyPublicRequest(request('/api/app/assistance-triage/requests/open?status=SUBMITTED'), env);
  assert.equal(triageRequestOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/requests/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/requests/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const triageRequestRecord = await proxyPublicRequest(
    request('/api/app/assistance-triage/requests/recorded?request_id=treq-art-http1'),
    env
  );
  assert.equal(triageRequestRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=treq-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/requests/recorded?request_id=treq-art-http1&foo=1'), env)).status, 404);
  const triageRequestCommand = await proxyPublicRequest(request('/api/app/assistance-triage/requests/command?request_id=http-triage-req-0000001'), env);
  assert.equal(triageRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-triage-req-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/requests/command?request_id=http-triage-req-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/requests/command'), env)).status, 404);
  const triageRequestsStill = await proxyPublicRequest(request('/api/app/assistance-triage/requests'), env);
  assert.equal(triageRequestsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/requests');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/requests?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const triageRequest = await proxyPublicRequest(
    request('/api/app/assistance-triage/request?triage_request_id=triage-req-request-0000000001'),
    env
  );
  assert.equal(triageRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?triage_request_id=triage-req-request-0000000001');
  const triageMinistries = await proxyPublicRequest(request('/api/app/assistance-triage/ministries'), env);
  assert.equal(triageMinistries.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/ministries?request_id=http-triage-min-0000001'), env)).status, 404);
  const triageMinistryOpen = await proxyPublicRequest(request('/api/app/assistance-triage/ministries/open?status=PUBLISHED'), env);
  assert.equal(triageMinistryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/ministries/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/ministries/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const triageMinistryRecord = await proxyPublicRequest(
    request('/api/app/assistance-triage/ministries/recorded?request_id=tmin-art-http1'),
    env
  );
  assert.equal(triageMinistryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/ministries/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=tmin-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/ministries/recorded?request_id=tmin-art-http1&foo=1'), env)).status, 404);
  const triageMinistryCommand = await proxyPublicRequest(request('/api/app/assistance-triage/ministries/command?request_id=http-triage-min-0000001'), env);
  assert.equal(triageMinistryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/ministries/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-triage-min-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/ministries/command?request_id=http-triage-min-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/ministries/command'), env)).status, 404);
  const triageMinistriesStill = await proxyPublicRequest(request('/api/app/assistance-triage/ministries'), env);
  assert.equal(triageMinistriesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/ministries');
  assert.equal(new URL(observed.url).search, '');
  const triageMinistry = await proxyPublicRequest(
    request('/api/app/assistance-triage/ministry?ministry_id=triage-min-ministry-0000000001'),
    env
  );
  assert.equal(triageMinistry.status, 200);
  assert.equal(new URL(observed.url).search, '?ministry_id=triage-min-ministry-0000000001');
  const triageDecisions = await proxyPublicRequest(request('/api/app/assistance-triage/decisions'), env);
  assert.equal(triageDecisions.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/decisions?request_id=http-triage-dec-0000001'), env)).status, 404);
  const triageDecisionRecord = await proxyPublicRequest(request('/api/app/assistance-triage/decisions/recorded?request_id=triage-dec-http-0001'), env);
  assert.equal(triageDecisionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/decisions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=triage-dec-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/decisions/recorded?request_id=triage-dec-http-0001&foo=1'), env)).status, 404);
  const triageDecisionCommand = await proxyPublicRequest(request('/api/app/assistance-triage/decisions/command?request_id=http-triage-dec-0000001'), env);
  assert.equal(triageDecisionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/decisions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-triage-dec-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/decisions/command?request_id=http-triage-dec-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/decisions/command'), env)).status, 404);
  const triageDecisionsStill = await proxyPublicRequest(request('/api/app/assistance-triage/decisions'), env);
  assert.equal(triageDecisionsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/decisions');
  assert.equal(new URL(observed.url).search, '');
  const triageDecision = await proxyPublicRequest(
    request('/api/app/assistance-triage/decision?decision_id=triage-dec-decision-0000000001'),
    env
  );
  assert.equal(triageDecision.status, 200);
  assert.equal(new URL(observed.url).search, '?decision_id=triage-dec-decision-0000000001');
  const triageReferrals = await proxyPublicRequest(request('/api/app/assistance-triage/referrals'), env);
  assert.equal(triageReferrals.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals?request_id=http-triage-ref-0000001'), env)).status, 404);
  const triageReferralOpen = await proxyPublicRequest(request('/api/app/assistance-triage/referrals/open?status=PENDING_CONSENT'), env);
  assert.equal(triageReferralOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/referrals/open');
  assert.equal(new URL(observed.url).search, '?status=PENDING_CONSENT');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals/open?status=PENDING_CONSENT&foo=1'), env)).status, 404);
  const triageReferralRecord = await proxyPublicRequest(request('/api/app/assistance-triage/referrals/recorded?request_id=triage-ref-http-0001'), env);
  assert.equal(triageReferralRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/referrals/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=triage-ref-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals/recorded?request_id=triage-ref-http-0001&foo=1'), env)).status, 404);
  const triageReferralCommand = await proxyPublicRequest(request('/api/app/assistance-triage/referrals/command?request_id=http-triage-ref-0000001'), env);
  assert.equal(triageReferralCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/referrals/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-triage-ref-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals/command?request_id=http-triage-ref-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals/command'), env)).status, 404);
  const triageReferralsStill = await proxyPublicRequest(request('/api/app/assistance-triage/referrals'), env);
  assert.equal(triageReferralsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/referrals');
  assert.equal(new URL(observed.url).search, '');
  const triageDecideCommand = await proxyPublicRequest(request('/api/app/assistance-triage/referrals/decide/command?request_id=http-triage-ok-0000001'), env);
  assert.equal(triageDecideCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/assistance-triage/referrals/decide/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-triage-ok-0000001');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals/decide/command?request_id=http-triage-ok-0000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals/decide/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referrals?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const triageReferral = await proxyPublicRequest(
    request('/api/app/assistance-triage/referral?referral_id=triage-ref-referral-0000000001'),
    env
  );
  assert.equal(triageReferral.status, 200);
  assert.equal(new URL(observed.url).search, '?referral_id=triage-ref-referral-0000000001');
  const hebrewTriageReferral = await proxyPublicRequest(
    request('/api/app/assistance-triage/referral?referral_id=triage-ref-referral-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewTriageReferral.status, 200);
  assert.equal(new URL(observed.url).search, '?referral_id=triage-ref-referral-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/assistance-triage/referral?foo=1'), env)).status, 404);
  const accommodateProfiles = await proxyPublicRequest(request('/api/app/disability-accommodation/profiles'), env);
  assert.equal(accommodateProfiles.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/profiles?request_id=http-acc-prf-000000001'), env)).status, 404);
  const accommodateProfileOpen = await proxyPublicRequest(request('/api/app/disability-accommodation/profiles/open?status=ACTIVE'), env);
  assert.equal(accommodateProfileOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/profiles/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/profiles/open?status=ACTIVE&foo=1'), env)).status, 404);
  const accommodateProfileRecord = await proxyPublicRequest(
    request('/api/app/disability-accommodation/profiles/recorded?request_id=aprf-art-http1'),
    env
  );
  assert.equal(accommodateProfileRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/profiles/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=aprf-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/profiles/recorded?request_id=aprf-art-http1&foo=1'), env)).status, 404);
  const accommodateProfileCommand = await proxyPublicRequest(request('/api/app/disability-accommodation/profiles/command?request_id=http-acc-prf-000000001'), env);
  assert.equal(accommodateProfileCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/profiles/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-prf-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/profiles/command?request_id=http-acc-prf-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/profiles/command'), env)).status, 404);
  const accommodateProfilesStill = await proxyPublicRequest(request('/api/app/disability-accommodation/profiles'), env);
  assert.equal(accommodateProfilesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/profiles');
  assert.equal(new URL(observed.url).search, '');
  assert.equal(accommodateProfiles.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/profiles?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const accommodateProfile = await proxyPublicRequest(
    request('/api/app/disability-accommodation/profile?profile_id=acc-prf-profile-00000000001'),
    env
  );
  assert.equal(accommodateProfile.status, 200);
  assert.equal(new URL(observed.url).search, '?profile_id=acc-prf-profile-00000000001');
  const accommodateRequests = await proxyPublicRequest(request('/api/app/disability-accommodation/requests'), env);
  assert.equal(accommodateRequests.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/requests?request_id=http-acc-req-000000001'), env)).status, 404);
  const accommodateRequestOpen = await proxyPublicRequest(request('/api/app/disability-accommodation/requests/open?status=SUBMITTED'), env);
  assert.equal(accommodateRequestOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/requests/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/requests/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const accommodateRequestRecord = await proxyPublicRequest(
    request('/api/app/disability-accommodation/requests/recorded?request_id=dacr-art-http1'),
    env
  );
  assert.equal(accommodateRequestRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/requests/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=dacr-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/requests/recorded?request_id=dacr-art-http1&foo=1'), env)).status, 404);
  const accommodateRequestCommand = await proxyPublicRequest(request('/api/app/disability-accommodation/requests/command?request_id=http-acc-req-000000001'), env);
  assert.equal(accommodateRequestCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/requests/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-req-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/requests/command?request_id=http-acc-req-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/requests/command'), env)).status, 404);
  const accommodateRequestsStill = await proxyPublicRequest(request('/api/app/disability-accommodation/requests'), env);
  assert.equal(accommodateRequestsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/requests');
  assert.equal(new URL(observed.url).search, '');
  const accommodateRequest = await proxyPublicRequest(
    request('/api/app/disability-accommodation/request?accommodation_request_id=acc-req-request-00000000001'),
    env
  );
  assert.equal(accommodateRequest.status, 200);
  assert.equal(new URL(observed.url).search, '?accommodation_request_id=acc-req-request-00000000001');
  const accommodatePlans = await proxyPublicRequest(request('/api/app/disability-accommodation/plans'), env);
  assert.equal(accommodatePlans.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/plans?request_id=http-acc-pln-000000001'), env)).status, 404);
  const accommodatePlanRecord = await proxyPublicRequest(request('/api/app/disability-accommodation/plans/recorded?request_id=acc-pln-http-0001'), env);
  assert.equal(accommodatePlanRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/plans/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=acc-pln-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/plans/recorded?request_id=acc-pln-http-0001&foo=1'), env)).status, 404);
  const accommodatePlanCommand = await proxyPublicRequest(request('/api/app/disability-accommodation/plans/command?request_id=http-acc-pln-000000001'), env);
  assert.equal(accommodatePlanCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/plans/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-pln-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/plans/command?request_id=http-acc-pln-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/plans/command'), env)).status, 404);
  const accommodatePlansStill = await proxyPublicRequest(request('/api/app/disability-accommodation/plans'), env);
  assert.equal(accommodatePlansStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/plans');
  assert.equal(new URL(observed.url).search, '');
  const accommodatePlan = await proxyPublicRequest(
    request('/api/app/disability-accommodation/plan?plan_id=acc-pln-plan-00000000000001'),
    env
  );
  assert.equal(accommodatePlan.status, 200);
  assert.equal(new URL(observed.url).search, '?plan_id=acc-pln-plan-00000000000001');
  const accommodateAppealCommand = await proxyPublicRequest(request('/api/app/disability-accommodation/appeals/command?request_id=http-acc-apl-000000001'), env);
  assert.equal(accommodateAppealCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/appeals/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-apl-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/appeals/command?request_id=http-acc-apl-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/appeals/command'), env)).status, 404);
  const accommodateResources = await proxyPublicRequest(request('/api/app/disability-accommodation/resources'), env);
  assert.equal(accommodateResources.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/resources?request_id=http-acc-res-000000001'), env)).status, 404);
  const accommodateResourceOpen = await proxyPublicRequest(request('/api/app/disability-accommodation/resources/open?status=PUBLISHED'), env);
  assert.equal(accommodateResourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/resources/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/resources/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const accommodateResourceRecord = await proxyPublicRequest(
    request('/api/app/disability-accommodation/resources/recorded?request_id=ares-art-http1'),
    env
  );
  assert.equal(accommodateResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ares-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/resources/recorded?request_id=ares-art-http1&foo=1'), env)).status, 404);
  const accommodateResourceCommand = await proxyPublicRequest(request('/api/app/disability-accommodation/resources/command?request_id=http-acc-res-000000001'), env);
  assert.equal(accommodateResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-acc-res-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/resources/command?request_id=http-acc-res-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/resources/command'), env)).status, 404);
  const accommodateResourcesStill = await proxyPublicRequest(request('/api/app/disability-accommodation/resources'), env);
  assert.equal(accommodateResourcesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/disability-accommodation/resources');
  assert.equal(new URL(observed.url).search, '');
  const accommodateResource = await proxyPublicRequest(
    request('/api/app/disability-accommodation/resource?resource_id=acc-res-resource-0000000001'),
    env
  );
  assert.equal(accommodateResource.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=acc-res-resource-0000000001');
  const hebrewAccommodateResource = await proxyPublicRequest(
    request('/api/app/disability-accommodation/resource?resource_id=acc-res-resource-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewAccommodateResource.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=acc-res-resource-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/disability-accommodation/resource?foo=1'), env)).status, 404);
  const financeFunds = await proxyPublicRequest(request('/api/app/financial-integrity/funds'), env);
  assert.equal(financeFunds.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/funds?request_id=http-fin-fnd-000000001'), env)).status, 404);
  const financeFundOpen = await proxyPublicRequest(request('/api/app/financial-integrity/funds/open?status=ACTIVE'), env);
  assert.equal(financeFundOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/funds/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/funds/open?status=ACTIVE&foo=1'), env)).status, 404);
  const financeFundRecord = await proxyPublicRequest(
    request('/api/app/financial-integrity/funds/recorded?request_id=ffnd-art-http1'),
    env
  );
  assert.equal(financeFundRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/funds/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ffnd-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/funds/recorded?request_id=ffnd-art-http1&foo=1'), env)).status, 404);
  const financeFundCommand = await proxyPublicRequest(request('/api/app/financial-integrity/funds/command?request_id=http-fin-fnd-000000001'), env);
  assert.equal(financeFundCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/funds/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fin-fnd-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/funds/command?request_id=http-fin-fnd-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/funds/command'), env)).status, 404);
  const financeFundsStill = await proxyPublicRequest(request('/api/app/financial-integrity/funds'), env);
  assert.equal(financeFundsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/funds');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/batches?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const financeFund = await proxyPublicRequest(
    request('/api/app/financial-integrity/fund?fund_id=fin-fnd-fund-0000000000001'),
    env
  );
  assert.equal(financeFund.status, 200);
  assert.equal(new URL(observed.url).search, '?fund_id=fin-fnd-fund-0000000000001');
  const financeBatches = await proxyPublicRequest(request('/api/app/financial-integrity/batches'), env);
  assert.equal(financeBatches.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/batches?request_id=http-fin-bat-000000001'), env)).status, 404);
  const financeBatchCommand = await proxyPublicRequest(request('/api/app/financial-integrity/batches/command?request_id=http-fin-bat-000000001'), env);
  assert.equal(financeBatchCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/batches/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fin-bat-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/batches/command?request_id=http-fin-bat-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/batches/command'), env)).status, 404);
  const financeBatchesStill = await proxyPublicRequest(request('/api/app/financial-integrity/batches'), env);
  assert.equal(financeBatchesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/batches');
  assert.equal(new URL(observed.url).search, '');
  const financeBatch = await proxyPublicRequest(
    request('/api/app/financial-integrity/batch?batch_id=fin-bat-batch-000000000001'),
    env
  );
  assert.equal(financeBatch.status, 200);
  assert.equal(new URL(observed.url).search, '?batch_id=fin-bat-batch-000000000001');
  const financeReports = await proxyPublicRequest(request('/api/app/financial-integrity/reports'), env);
  assert.equal(financeReports.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/reports?request_id=http-fin-rpt-000000001'), env)).status, 404);
  const financeReportCommand = await proxyPublicRequest(request('/api/app/financial-integrity/reports/command?request_id=http-fin-rpt-000000001'), env);
  assert.equal(financeReportCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/reports/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fin-rpt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/reports/command?request_id=http-fin-rpt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/reports/command'), env)).status, 404);
  const financeReportsStill = await proxyPublicRequest(request('/api/app/financial-integrity/reports'), env);
  assert.equal(financeReportsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/reports');
  assert.equal(new URL(observed.url).search, '');
  const financeReport = await proxyPublicRequest(
    request('/api/app/financial-integrity/report?report_id=fin-rpt-report-00000000001'),
    env
  );
  assert.equal(financeReport.status, 200);
  assert.equal(new URL(observed.url).search, '?report_id=fin-rpt-report-00000000001');
  const financeAnomalies = await proxyPublicRequest(request('/api/app/financial-integrity/anomalies'), env);
  assert.equal(financeAnomalies.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/anomalies?request_id=http-fin-anm-000000001'), env)).status, 404);
  const financeAnomalyOpen = await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/open?status=OPEN'), env);
  assert.equal(financeAnomalyOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/anomalies/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/open?status=OPEN&foo=1'), env)).status, 404);
  const financeAnomalyRecord = await proxyPublicRequest(
    request('/api/app/financial-integrity/anomalies/recorded?request_id=fanm-art-http1'),
    env
  );
  assert.equal(financeAnomalyRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/anomalies/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fanm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/recorded?request_id=fanm-art-http1&foo=1'), env)).status, 404);
  const financeAnomalyCommand = await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/command?request_id=http-fin-anm-000000001'), env);
  assert.equal(financeAnomalyCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/anomalies/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fin-anm-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/command?request_id=http-fin-anm-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/command'), env)).status, 404);
  const financeAnomaliesStill = await proxyPublicRequest(request('/api/app/financial-integrity/anomalies'), env);
  assert.equal(financeAnomaliesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/anomalies');
  assert.equal(new URL(observed.url).search, '');
  const financeResolveCommand = await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/resolve/command?request_id=http-fin-res-000000001'), env);
  assert.equal(financeResolveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/financial-integrity/anomalies/resolve/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fin-res-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/resolve/command?request_id=http-fin-res-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/anomalies/resolve/command'), env)).status, 404);
  const financeAnomaly = await proxyPublicRequest(
    request('/api/app/financial-integrity/anomaly?anomaly_id=fin-anm-anomaly-0000000001'),
    env
  );
  assert.equal(financeAnomaly.status, 200);
  assert.equal(new URL(observed.url).search, '?anomaly_id=fin-anm-anomaly-0000000001');
  const hebrewFinanceFund = await proxyPublicRequest(
    request('/api/app/financial-integrity/fund?fund_id=fin-fnd-fund-0000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewFinanceFund.status, 200);
  assert.equal(new URL(observed.url).search, '?fund_id=fin-fnd-fund-0000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/fund?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/financial-integrity/fund/activity?foo=1'), env)).status, 404);
  const financeFundActivity = await proxyPublicRequest(
    request('/api/app/financial-integrity/fund/activity?fund_id=fin-fnd-fund-0000000000001'),
    env
  );
  assert.equal(financeFundActivity.status, 200);
  assert.equal(new URL(observed.url).search, '?fund_id=fin-fnd-fund-0000000000001');
  const ecumenicalProjects = await proxyPublicRequest(request('/api/app/ecumenical-research/projects'), env);
  assert.equal(ecumenicalProjects.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/projects');
  assert.equal(new URL(observed.url).search, '');
  const ecumenicalProjectOpen = await proxyPublicRequest(request('/api/app/ecumenical-research/projects/open?status=OPEN'), env);
  assert.equal(ecumenicalProjectOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/projects/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/projects/open?status=OPEN&foo=1'), env)).status, 404);
  const ecumenicalProjectRecord = await proxyPublicRequest(
    request('/api/app/ecumenical-research/projects/recorded?request_id=eprj-art-http1'),
    env
  );
  assert.equal(ecumenicalProjectRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/projects/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=eprj-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/projects/recorded?request_id=eprj-art-http1&foo=1'), env)).status, 404);
  const ecumenicalProjectCommand = await proxyPublicRequest(request('/api/app/ecumenical-research/projects/command?request_id=http-ecu-prj-000000001'), env);
  assert.equal(ecumenicalProjectCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/projects/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ecu-prj-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/projects/command?request_id=http-ecu-prj-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/projects/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/projects?request_id=http-ecu-prj-000000001'), env)).status, 404);
  const ecumenicalProjectsStill = await proxyPublicRequest(request('/api/app/ecumenical-research/projects'), env);
  assert.equal(ecumenicalProjectsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/projects');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/projects?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const ecumenicalProject = await proxyPublicRequest(
    request('/api/app/ecumenical-research/project?project_id=ecu-prj-project-00000000001'),
    env
  );
  assert.equal(ecumenicalProject.status, 200);
  assert.equal(new URL(observed.url).search, '?project_id=ecu-prj-project-00000000001');
  const ecumenicalSources = await proxyPublicRequest(request('/api/app/ecumenical-research/sources'), env);
  assert.equal(ecumenicalSources.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/sources');
  assert.equal(new URL(observed.url).search, '');
  const ecumenicalSourceOpen = await proxyPublicRequest(request('/api/app/ecumenical-research/sources/open?status=PUBLISHED'), env);
  assert.equal(ecumenicalSourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/sources/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/sources/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const ecumenicalSourceRecord = await proxyPublicRequest(
    request('/api/app/ecumenical-research/sources/recorded?request_id=esrc-art-http1'),
    env
  );
  assert.equal(ecumenicalSourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/sources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=esrc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/sources/recorded?request_id=esrc-art-http1&foo=1'), env)).status, 404);
  const ecumenicalSourceCommand = await proxyPublicRequest(request('/api/app/ecumenical-research/sources/command?request_id=http-ecu-src-000000001'), env);
  assert.equal(ecumenicalSourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/sources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ecu-src-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/sources/command?request_id=http-ecu-src-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/sources/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/sources?request_id=http-ecu-src-000000001'), env)).status, 404);
  const ecumenicalSourcesStill = await proxyPublicRequest(request('/api/app/ecumenical-research/sources'), env);
  assert.equal(ecumenicalSourcesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/sources');
  assert.equal(new URL(observed.url).search, '');
  const ecumenicalSource = await proxyPublicRequest(
    request('/api/app/ecumenical-research/source?source_id=ecu-src-source-000000000001'),
    env
  );
  assert.equal(ecumenicalSource.status, 200);
  assert.equal(new URL(observed.url).search, '?source_id=ecu-src-source-000000000001');
  const ecumenicalReviews = await proxyPublicRequest(request('/api/app/ecumenical-research/reviews'), env);
  assert.equal(ecumenicalReviews.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/reviews');
  assert.equal(new URL(observed.url).search, '');
  const ecumenicalReviewCommand = await proxyPublicRequest(request('/api/app/ecumenical-research/reviews/command?request_id=http-ecu-rev-000000001'), env);
  assert.equal(ecumenicalReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/reviews/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ecu-rev-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/reviews/command?request_id=http-ecu-rev-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/reviews/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/reviews?request_id=http-ecu-rev-000000001'), env)).status, 404);
  const ecumenicalReviewsStill = await proxyPublicRequest(request('/api/app/ecumenical-research/reviews'), env);
  assert.equal(ecumenicalReviewsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ecumenical-research/reviews');
  assert.equal(new URL(observed.url).search, '');
  const ecumenicalReview = await proxyPublicRequest(
    request('/api/app/ecumenical-research/review?review_id=ecu-rev-review-000000000001'),
    env
  );
  assert.equal(ecumenicalReview.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=ecu-rev-review-000000000001');
  const hebrewEcumenicalReview = await proxyPublicRequest(
    request('/api/app/ecumenical-research/review?review_id=ecu-rev-review-000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewEcumenicalReview.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=ecu-rev-review-000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/ecumenical-research/review?foo=1'), env)).status, 404);
  const literacyCourses = await proxyPublicRequest(request('/api/app/ai-literacy/courses'), env);
  assert.equal(literacyCourses.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/courses');
  assert.equal(new URL(observed.url).search, '');
  const literacyCourseOpen = await proxyPublicRequest(request('/api/app/ai-literacy/courses/open?status=PUBLISHED'), env);
  assert.equal(literacyCourseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/courses/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/courses/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const literacyCourseRecord = await proxyPublicRequest(
    request('/api/app/ai-literacy/courses/recorded?request_id=lcrs-art-http1'),
    env
  );
  assert.equal(literacyCourseRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/courses/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lcrs-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/courses/recorded?request_id=lcrs-art-http1&foo=1'), env)).status, 404);
  const literacyCourseCommand = await proxyPublicRequest(request('/api/app/ai-literacy/courses/command?request_id=http-ail-crs-000000001'), env);
  assert.equal(literacyCourseCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/courses/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ail-crs-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/courses/command?request_id=http-ail-crs-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/courses/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/courses?request_id=http-ail-crs-000000001'), env)).status, 404);
  const literacyCoursesStill = await proxyPublicRequest(request('/api/app/ai-literacy/courses'), env);
  assert.equal(literacyCoursesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/courses');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/courses?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const literacyCourse = await proxyPublicRequest(
    request('/api/app/ai-literacy/course?course_id=ail-crs-course-00000000001'),
    env
  );
  assert.equal(literacyCourse.status, 200);
  assert.equal(new URL(observed.url).search, '?course_id=ail-crs-course-00000000001');
  const literacyLessons = await proxyPublicRequest(request('/api/app/ai-literacy/lessons'), env);
  assert.equal(literacyLessons.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/lessons');
  assert.equal(new URL(observed.url).search, '');
  const literacyLessonOpen = await proxyPublicRequest(request('/api/app/ai-literacy/lessons/open?status=PUBLISHED'), env);
  assert.equal(literacyLessonOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/lessons/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/lessons/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const literacyLessonRecord = await proxyPublicRequest(
    request('/api/app/ai-literacy/lessons/recorded?request_id=llsn-art-http1'),
    env
  );
  assert.equal(literacyLessonRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/lessons/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=llsn-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/lessons/recorded?request_id=llsn-art-http1&foo=1'), env)).status, 404);
  const literacyLessonCommand = await proxyPublicRequest(request('/api/app/ai-literacy/lessons/command?request_id=http-ail-lsn-000000001'), env);
  assert.equal(literacyLessonCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/lessons/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ail-lsn-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/lessons/command?request_id=http-ail-lsn-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/lessons/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/lessons?request_id=http-ail-lsn-000000001'), env)).status, 404);
  const literacyLessonsStill = await proxyPublicRequest(request('/api/app/ai-literacy/lessons'), env);
  assert.equal(literacyLessonsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/lessons');
  assert.equal(new URL(observed.url).search, '');
  const literacyLesson = await proxyPublicRequest(
    request('/api/app/ai-literacy/lesson?lesson_id=ail-lsn-lesson-00000000001'),
    env
  );
  assert.equal(literacyLesson.status, 200);
  assert.equal(new URL(observed.url).search, '?lesson_id=ail-lsn-lesson-00000000001');
  const literacyExercises = await proxyPublicRequest(request('/api/app/ai-literacy/exercises'), env);
  assert.equal(literacyExercises.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/exercises');
  assert.equal(new URL(observed.url).search, '');
  const literacyExerciseOpen = await proxyPublicRequest(request('/api/app/ai-literacy/exercises/open?status=PUBLISHED'), env);
  assert.equal(literacyExerciseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/exercises/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/exercises/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const literacyExerciseRecord = await proxyPublicRequest(
    request('/api/app/ai-literacy/exercises/recorded?request_id=lexr-art-http1'),
    env
  );
  assert.equal(literacyExerciseRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/exercises/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lexr-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/exercises/recorded?request_id=lexr-art-http1&foo=1'), env)).status, 404);
  const literacyExerciseCommand = await proxyPublicRequest(request('/api/app/ai-literacy/exercises/command?request_id=http-ail-ex-0000000001'), env);
  assert.equal(literacyExerciseCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/exercises/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ail-ex-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/exercises/command?request_id=http-ail-ex-0000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/exercises/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/exercises?request_id=http-ail-ex-0000000001'), env)).status, 404);
  const literacyExercisesStill = await proxyPublicRequest(request('/api/app/ai-literacy/exercises'), env);
  assert.equal(literacyExercisesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/exercises');
  assert.equal(new URL(observed.url).search, '');
  const literacyExercise = await proxyPublicRequest(
    request('/api/app/ai-literacy/exercise?exercise_id=ail-ex-exercise-0000000001'),
    env
  );
  assert.equal(literacyExercise.status, 200);
  assert.equal(new URL(observed.url).search, '?exercise_id=ail-ex-exercise-0000000001');
  const literacyAttempts = await proxyPublicRequest(request('/api/app/ai-literacy/attempts'), env);
  assert.equal(literacyAttempts.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/attempts');
  assert.equal(new URL(observed.url).search, '');
  const literacyAttemptOpen = await proxyPublicRequest(request('/api/app/ai-literacy/attempts/open?status=SUBMITTED'), env);
  assert.equal(literacyAttemptOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/attempts/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/attempts/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const literacyAttemptRecord = await proxyPublicRequest(
    request('/api/app/ai-literacy/attempts/recorded?request_id=latt-art-http1'),
    env
  );
  assert.equal(literacyAttemptRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/attempts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=latt-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/attempts/recorded?request_id=latt-art-http1&foo=1'), env)).status, 404);
  const literacyAttemptCommand = await proxyPublicRequest(request('/api/app/ai-literacy/attempts/command?request_id=http-ail-att-000000001'), env);
  assert.equal(literacyAttemptCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/attempts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ail-att-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/attempts/command?request_id=http-ail-att-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/attempts/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/attempts?request_id=http-ail-att-000000001'), env)).status, 404);
  const literacyAttemptsStill = await proxyPublicRequest(request('/api/app/ai-literacy/attempts'), env);
  assert.equal(literacyAttemptsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/ai-literacy/attempts');
  assert.equal(new URL(observed.url).search, '');
  const literacyAttempt = await proxyPublicRequest(
    request('/api/app/ai-literacy/attempt?attempt_id=ail-att-attempt-0000000001'),
    env
  );
  assert.equal(literacyAttempt.status, 200);
  assert.equal(new URL(observed.url).search, '?attempt_id=ail-att-attempt-0000000001');
  const hebrewLiteracyAttempt = await proxyPublicRequest(
    request('/api/app/ai-literacy/attempt?attempt_id=ail-att-attempt-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewLiteracyAttempt.status, 200);
  assert.equal(new URL(observed.url).search, '?attempt_id=ail-att-attempt-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/ai-literacy/attempt?foo=1'), env)).status, 404);
  const institutes = await proxyPublicRequest(request('/api/app/institute-knowledge/institutes'), env);
  assert.equal(institutes.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/institutes');
  assert.equal(new URL(observed.url).search, '');
  const instituteOpen = await proxyPublicRequest(request('/api/app/institute-knowledge/institutes/open?status=ACTIVE'), env);
  assert.equal(instituteOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/institutes/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/institutes/open?status=ACTIVE&foo=1'), env)).status, 404);
  const instituteRecord = await proxyPublicRequest(
    request('/api/app/institute-knowledge/institutes/recorded?request_id=rins-art-http1'),
    env
  );
  assert.equal(instituteRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/institutes/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rins-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/institutes/recorded?request_id=rins-art-http1&foo=1'), env)).status, 404);
  const instituteCommand = await proxyPublicRequest(request('/api/app/institute-knowledge/institutes/command?request_id=http-rik-ins-000000001'), env);
  assert.equal(instituteCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/institutes/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rik-ins-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/institutes/command?request_id=http-rik-ins-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/institutes/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/institutes?request_id=http-rik-ins-000000001'), env)).status, 404);
  const institutesStill = await proxyPublicRequest(request('/api/app/institute-knowledge/institutes'), env);
  assert.equal(institutesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/institutes');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/institutes?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const instituteRow = await proxyPublicRequest(
    request('/api/app/institute-knowledge/institute?institute_id=rik-ins-institute-000000001'),
    env
  );
  assert.equal(instituteRow.status, 200);
  assert.equal(new URL(observed.url).search, '?institute_id=rik-ins-institute-000000001');
  const collections = await proxyPublicRequest(request('/api/app/institute-knowledge/collections'), env);
  assert.equal(collections.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/collections');
  assert.equal(new URL(observed.url).search, '');
  const collectionOpen = await proxyPublicRequest(request('/api/app/institute-knowledge/collections/open?status=ACTIVE'), env);
  assert.equal(collectionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/collections/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/collections/open?status=ACTIVE&foo=1'), env)).status, 404);
  const collectionRecord = await proxyPublicRequest(
    request('/api/app/institute-knowledge/collections/recorded?request_id=rcol-art-http1'),
    env
  );
  assert.equal(collectionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/collections/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rcol-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/collections/recorded?request_id=rcol-art-http1&foo=1'), env)).status, 404);
  const collectionCommand = await proxyPublicRequest(request('/api/app/institute-knowledge/collections/command?request_id=http-rik-col-000000001'), env);
  assert.equal(collectionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/collections/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rik-col-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/collections/command?request_id=http-rik-col-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/collections/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/collections?request_id=http-rik-col-000000001'), env)).status, 404);
  const collectionsStill = await proxyPublicRequest(request('/api/app/institute-knowledge/collections'), env);
  assert.equal(collectionsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/collections');
  assert.equal(new URL(observed.url).search, '');
  const collectionRow = await proxyPublicRequest(
    request('/api/app/institute-knowledge/collection?collection_id=rik-col-collection-00000001'),
    env
  );
  assert.equal(collectionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?collection_id=rik-col-collection-00000001');
  const records = await proxyPublicRequest(request('/api/app/institute-knowledge/records'), env);
  assert.equal(records.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/records');
  assert.equal(new URL(observed.url).search, '');
  const recordOpen = await proxyPublicRequest(request('/api/app/institute-knowledge/records/open?status=APPROVED_PUBLIC'), env);
  assert.equal(recordOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/records/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED_PUBLIC');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/records/open?status=APPROVED_PUBLIC&foo=1'), env)).status, 404);
  const recordRecord = await proxyPublicRequest(
    request('/api/app/institute-knowledge/records/recorded?request_id=rrec-art-http1'),
    env
  );
  assert.equal(recordRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/records/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rrec-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/records/recorded?request_id=rrec-art-http1&foo=1'), env)).status, 404);
  const recordCommand = await proxyPublicRequest(request('/api/app/institute-knowledge/records/command?request_id=http-rik-rec-000000001'), env);
  assert.equal(recordCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/records/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rik-rec-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/records/command?request_id=http-rik-rec-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/records/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/records?request_id=http-rik-rec-000000001'), env)).status, 404);
  const recordsStill = await proxyPublicRequest(request('/api/app/institute-knowledge/records'), env);
  assert.equal(recordsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/records');
  assert.equal(new URL(observed.url).search, '');
  const restrictedRecordCommand = await proxyPublicRequest(request('/api/app/institute-knowledge/records/restricted/command?request_id=http-rik-rec-000000003'), env);
  assert.equal(restrictedRecordCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/records/restricted/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rik-rec-000000003');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/records/restricted/command?request_id=http-rik-rec-000000003&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/records/restricted/command'), env)).status, 404);
  const publicCommandForRestricted = await proxyPublicRequest(request('/api/app/institute-knowledge/records/command?request_id=http-rik-rec-000000003'), env);
  assert.equal(publicCommandForRestricted.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/records/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rik-rec-000000003');
  const recordRow = await proxyPublicRequest(
    request('/api/app/institute-knowledge/record?record_id=rik-rec-record-00000000001'),
    env
  );
  assert.equal(recordRow.status, 200);
  assert.equal(new URL(observed.url).search, '?record_id=rik-rec-record-00000000001');
  const contributions = await proxyPublicRequest(request('/api/app/institute-knowledge/contributions'), env);
  assert.equal(contributions.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/contributions');
  assert.equal(new URL(observed.url).search, '');
  const contributionOpen = await proxyPublicRequest(request('/api/app/institute-knowledge/contributions/open?status=QUARANTINED'), env);
  assert.equal(contributionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/contributions/open');
  assert.equal(new URL(observed.url).search, '?status=QUARANTINED');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/contributions/open?status=QUARANTINED&foo=1'), env)).status, 404);
  const contributionRecord = await proxyPublicRequest(
    request('/api/app/institute-knowledge/contributions/recorded?request_id=kcon-art-http1'),
    env
  );
  assert.equal(contributionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/contributions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=kcon-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/contributions/recorded?request_id=kcon-art-http1&foo=1'), env)).status, 404);
  const contributionCommand = await proxyPublicRequest(request('/api/app/institute-knowledge/contributions/command?request_id=http-rik-dep-000000001'), env);
  assert.equal(contributionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/contributions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rik-dep-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/contributions/command?request_id=http-rik-dep-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/contributions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/contributions?request_id=http-rik-dep-000000001'), env)).status, 404);
  const contributionsStill = await proxyPublicRequest(request('/api/app/institute-knowledge/contributions'), env);
  assert.equal(contributionsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/contributions');
  assert.equal(new URL(observed.url).search, '');
  const contributionRow = await proxyPublicRequest(
    request('/api/app/institute-knowledge/contribution?contribution_id=rik-dep-deposit-0000000001'),
    env
  );
  assert.equal(contributionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?contribution_id=rik-dep-deposit-0000000001');
  const preservation = await proxyPublicRequest(request('/api/app/institute-knowledge/preservation'), env);
  assert.equal(preservation.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/preservation');
  assert.equal(new URL(observed.url).search, '');
  const preservationRecord = await proxyPublicRequest(request('/api/app/institute-knowledge/preservation/recorded?request_id=rik-pre-http-0001'), env);
  assert.equal(preservationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/preservation/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rik-pre-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/preservation/recorded?request_id=rik-pre-http-0001&foo=1'), env)).status, 404);
  const preservationCommand = await proxyPublicRequest(request('/api/app/institute-knowledge/preservation/command?request_id=http-rik-pre-000000001'), env);
  assert.equal(preservationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/preservation/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rik-pre-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/preservation/command?request_id=http-rik-pre-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/preservation/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/preservation?request_id=http-rik-pre-000000001'), env)).status, 404);
  const preservationStill = await proxyPublicRequest(request('/api/app/institute-knowledge/preservation'), env);
  assert.equal(preservationStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/institute-knowledge/preservation');
  assert.equal(new URL(observed.url).search, '');
  const eventRow = await proxyPublicRequest(
    request('/api/app/institute-knowledge/event?event_id=rik-pre-event-000000000001'),
    env
  );
  assert.equal(eventRow.status, 200);
  assert.equal(new URL(observed.url).search, '?event_id=rik-pre-event-000000000001');
  const hebrewEvent = await proxyPublicRequest(
    request('/api/app/institute-knowledge/event?event_id=rik-pre-event-000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewEvent.status, 200);
  assert.equal(new URL(observed.url).search, '?event_id=rik-pre-event-000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/institute-knowledge/event?foo=1'), env)).status, 404);
  const reports = await proxyPublicRequest(request('/api/app/crisis-coordination/reports'), env);
  assert.equal(reports.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/reports');
  assert.equal(new URL(observed.url).search, '');
  const crisisReportOpen = await proxyPublicRequest(request('/api/app/crisis-coordination/reports/open?status=RECEIVED'), env);
  assert.equal(crisisReportOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/reports/open');
  assert.equal(new URL(observed.url).search, '?status=RECEIVED');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/reports/open?status=RECEIVED&foo=1'), env)).status, 404);
  const crisisReportRecord = await proxyPublicRequest(
    request('/api/app/crisis-coordination/reports/recorded?request_id=crpt-art-http1'),
    env
  );
  assert.equal(crisisReportRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/reports/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=crpt-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/reports/recorded?request_id=crpt-art-http1&foo=1'), env)).status, 404);
  const reportCommand = await proxyPublicRequest(request('/api/app/crisis-coordination/reports/command?request_id=http-crs-rpt-000000001'), env);
  assert.equal(reportCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/reports/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-crs-rpt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/reports/command?request_id=http-crs-rpt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/reports/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/reports?request_id=http-crs-rpt-000000001'), env)).status, 404);
  const reportsStill = await proxyPublicRequest(request('/api/app/crisis-coordination/reports'), env);
  assert.equal(reportsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/reports');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/reports?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const reportRow = await proxyPublicRequest(
    request('/api/app/crisis-coordination/report?report_id=crs-rpt-report-00000000001'),
    env
  );
  assert.equal(reportRow.status, 200);
  assert.equal(new URL(observed.url).search, '?report_id=crs-rpt-report-00000000001');
  const incidents = await proxyPublicRequest(request('/api/app/crisis-coordination/incidents'), env);
  assert.equal(incidents.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/incidents');
  assert.equal(new URL(observed.url).search, '');
  const crisisIncidentCommand = await proxyPublicRequest(request('/api/app/crisis-coordination/incidents/command?request_id=http-crs-inc-000000001'), env);
  assert.equal(crisisIncidentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/incidents/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-crs-inc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/incidents/command?request_id=http-crs-inc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/incidents/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/incidents?request_id=http-crs-inc-000000001'), env)).status, 404);
  const incidentsStill = await proxyPublicRequest(request('/api/app/crisis-coordination/incidents'), env);
  assert.equal(incidentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/incidents');
  assert.equal(new URL(observed.url).search, '');
  const incidentRow = await proxyPublicRequest(
    request('/api/app/crisis-coordination/incident?incident_id=crs-inc-incident-000000001'),
    env
  );
  assert.equal(incidentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?incident_id=crs-inc-incident-000000001');
  const alerts = await proxyPublicRequest(request('/api/app/crisis-coordination/alerts'), env);
  assert.equal(alerts.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/alerts');
  assert.equal(new URL(observed.url).search, '');
  const crisisAlertOpen = await proxyPublicRequest(request('/api/app/crisis-coordination/alerts/open?status=QUEUED'), env);
  assert.equal(crisisAlertOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/alerts/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/alerts/open?status=QUEUED&foo=1'), env)).status, 404);
  const crisisAlertCommand = await proxyPublicRequest(request('/api/app/crisis-coordination/alerts/command?request_id=http-crs-alt-000000001'), env);
  assert.equal(crisisAlertCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/alerts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-crs-alt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/alerts/command?request_id=http-crs-alt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/alerts/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/alerts?request_id=http-crs-alt-000000001'), env)).status, 404);
  const crisisAlertsStill = await proxyPublicRequest(request('/api/app/crisis-coordination/alerts'), env);
  assert.equal(crisisAlertsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/alerts');
  assert.equal(new URL(observed.url).search, '');
  const alertRow = await proxyPublicRequest(
    request('/api/app/crisis-coordination/alert?alert_id=crs-alt-alert-00000000001'),
    env
  );
  assert.equal(alertRow.status, 200);
  assert.equal(new URL(observed.url).search, '?alert_id=crs-alt-alert-00000000001');
  const tasks = await proxyPublicRequest(request('/api/app/crisis-coordination/tasks'), env);
  assert.equal(tasks.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/tasks');
  assert.equal(new URL(observed.url).search, '');
  const crisisTaskOpen = await proxyPublicRequest(request('/api/app/crisis-coordination/tasks/open?status=ASSIGNED'), env);
  assert.equal(crisisTaskOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/tasks/open');
  assert.equal(new URL(observed.url).search, '?status=ASSIGNED');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/tasks/open?status=ASSIGNED&foo=1'), env)).status, 404);
  const crisisTaskCommand = await proxyPublicRequest(request('/api/app/crisis-coordination/tasks/command?request_id=http-crs-tsk-000000001'), env);
  assert.equal(crisisTaskCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/tasks/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-crs-tsk-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/tasks/command?request_id=http-crs-tsk-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/tasks/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/tasks?request_id=http-crs-tsk-000000001'), env)).status, 404);
  const crisisTasksStill = await proxyPublicRequest(request('/api/app/crisis-coordination/tasks'), env);
  assert.equal(crisisTasksStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/crisis-coordination/tasks');
  assert.equal(new URL(observed.url).search, '');
  const taskRow = await proxyPublicRequest(
    request('/api/app/crisis-coordination/task?task_id=crs-tsk-task-000000000001'),
    env
  );
  assert.equal(taskRow.status, 200);
  assert.equal(new URL(observed.url).search, '?task_id=crs-tsk-task-000000000001');
  const hebrewTask = await proxyPublicRequest(
    request('/api/app/crisis-coordination/task?task_id=crs-tsk-task-000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewTask.status, 200);
  assert.equal(new URL(observed.url).search, '?task_id=crs-tsk-task-000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/crisis-coordination/alert?foo=1'), env)).status, 404);
  const offices = await proxyPublicRequest(request('/api/app/clergy-office/offices'), env);
  assert.equal(offices.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offices');
  assert.equal(new URL(observed.url).search, '');
  const clergyOfficeOpen = await proxyPublicRequest(request('/api/app/clergy-office/offices/open?status=ACTIVE'), env);
  assert.equal(clergyOfficeOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offices/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offices/open?status=ACTIVE&foo=1'), env)).status, 404);
  const clergyOfficeRecord = await proxyPublicRequest(
    request('/api/app/clergy-office/offices/recorded?request_id=caof-art-http1'),
    env
  );
  assert.equal(clergyOfficeRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offices/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=caof-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offices/recorded?request_id=caof-art-http1&foo=1'), env)).status, 404);
  const clergyOfficeCommand = await proxyPublicRequest(request('/api/app/clergy-office/offices/command?request_id=http-caa-off-000000001'), env);
  assert.equal(clergyOfficeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offices/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-caa-off-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offices/command?request_id=http-caa-off-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offices/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offices?request_id=http-caa-off-000000001'), env)).status, 404);
  const clergyOfficesStill = await proxyPublicRequest(request('/api/app/clergy-office/offices'), env);
  assert.equal(clergyOfficesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offices');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offices?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const officeRow = await proxyPublicRequest(
    request('/api/app/clergy-office/office?office_id=caa-off-office-00000000001'),
    env
  );
  assert.equal(officeRow.status, 200);
  assert.equal(new URL(observed.url).search, '?office_id=caa-off-office-00000000001');
  const appointments = await proxyPublicRequest(request('/api/app/clergy-office/appointments'), env);
  assert.equal(appointments.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/appointments');
  assert.equal(new URL(observed.url).search, '');
  const clergyAppointmentOpen = await proxyPublicRequest(request('/api/app/clergy-office/appointments/open?status=REQUESTED'), env);
  assert.equal(clergyAppointmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/appointments/open');
  assert.equal(new URL(observed.url).search, '?status=REQUESTED');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/appointments/open?status=REQUESTED&foo=1'), env)).status, 404);
  const clergyAppointmentRecord = await proxyPublicRequest(
    request('/api/app/clergy-office/appointments/recorded?request_id=caap-art-http1'),
    env
  );
  assert.equal(clergyAppointmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/appointments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=caap-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/appointments/recorded?request_id=caap-art-http1&foo=1'), env)).status, 404);
  const clergyAppointmentCommand = await proxyPublicRequest(request('/api/app/clergy-office/appointments/command?request_id=http-caa-apr-000000001'), env);
  assert.equal(clergyAppointmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/appointments/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-caa-apr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/appointments/command?request_id=http-caa-apr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/appointments/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/appointments?request_id=http-caa-apr-000000001'), env)).status, 404);
  const clergyAppointmentsStill = await proxyPublicRequest(request('/api/app/clergy-office/appointments'), env);
  assert.equal(clergyAppointmentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/appointments');
  assert.equal(new URL(observed.url).search, '');
  const appointmentRow = await proxyPublicRequest(
    request('/api/app/clergy-office/appointment?appointment_request_id=caa-apr-appoint-0000000001'),
    env
  );
  assert.equal(appointmentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?appointment_request_id=caa-apr-appoint-0000000001');
  const clergyOffers = await proxyPublicRequest(request('/api/app/clergy-office/offers'), env);
  assert.equal(clergyOffers.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offers');
  assert.equal(new URL(observed.url).search, '');
  const clergyOfferRecord = await proxyPublicRequest(request('/api/app/clergy-office/offers/recorded?request_id=caa-time-http-001'), env);
  assert.equal(clergyOfferRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offers/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=caa-time-http-001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offers/recorded?request_id=caa-time-http-001&foo=1'), env)).status, 404);
  const clergyOfferCommand = await proxyPublicRequest(request('/api/app/clergy-office/offers/command?request_id=http-caa-offr-000000001'), env);
  assert.equal(clergyOfferCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offers/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-caa-offr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offers/command?request_id=http-caa-offr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offers/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/offers?request_id=http-caa-offr-000000001'), env)).status, 404);
  const clergyOffersStill = await proxyPublicRequest(request('/api/app/clergy-office/offers'), env);
  assert.equal(clergyOffersStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/offers');
  assert.equal(new URL(observed.url).search, '');
  const clergyAcceptCommand = await proxyPublicRequest(request('/api/app/clergy-office/accept/command?request_id=http-caa-acc-000000001'), env);
  assert.equal(clergyAcceptCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/accept/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-caa-acc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/accept/command?request_id=http-caa-acc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/accept/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/accept?request_id=http-caa-acc-000000001'), env)).status, 404);
  const clergyOfferRow = await proxyPublicRequest(
    request('/api/app/clergy-office/offer?offer_id=caa-offr-offer-00000000001'),
    env
  );
  assert.equal(clergyOfferRow.status, 200);
  assert.equal(new URL(observed.url).search, '?offer_id=caa-offr-offer-00000000001');
  const correspondence = await proxyPublicRequest(request('/api/app/clergy-office/correspondence'), env);
  assert.equal(correspondence.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/correspondence');
  assert.equal(new URL(observed.url).search, '');
  const clergyCorrespondenceOpen = await proxyPublicRequest(request('/api/app/clergy-office/correspondence/open?status=CLASSIFIED'), env);
  assert.equal(clergyCorrespondenceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/correspondence/open');
  assert.equal(new URL(observed.url).search, '?status=CLASSIFIED');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/correspondence/open?status=CLASSIFIED&foo=1'), env)).status, 404);
  const clergyCorrespondenceRecord = await proxyPublicRequest(
    request('/api/app/clergy-office/correspondence/recorded?request_id=ccor-art-http1'),
    env
  );
  assert.equal(clergyCorrespondenceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/correspondence/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ccor-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/correspondence/recorded?request_id=ccor-art-http1&foo=1'), env)).status, 404);
  const clergyCorrespondenceCommand = await proxyPublicRequest(request('/api/app/clergy-office/correspondence/command?request_id=http-caa-cor-000000001'), env);
  assert.equal(clergyCorrespondenceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/correspondence/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-caa-cor-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/correspondence/command?request_id=http-caa-cor-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/correspondence/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/correspondence?request_id=http-caa-cor-000000001'), env)).status, 404);
  const clergyCorrespondenceStill = await proxyPublicRequest(request('/api/app/clergy-office/correspondence'), env);
  assert.equal(clergyCorrespondenceStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/correspondence');
  assert.equal(new URL(observed.url).search, '');
  const correspondenceRow = await proxyPublicRequest(
    request('/api/app/clergy-office/item?correspondence_id=caa-cor-item-000000000001'),
    env
  );
  assert.equal(correspondenceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?correspondence_id=caa-cor-item-000000000001');
  const drafts = await proxyPublicRequest(request('/api/app/clergy-office/drafts'), env);
  assert.equal(drafts.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/drafts');
  assert.equal(new URL(observed.url).search, '');
  const clergyDraftCommand = await proxyPublicRequest(request('/api/app/clergy-office/drafts/command?request_id=http-caa-dft-000000001'), env);
  assert.equal(clergyDraftCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/drafts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-caa-dft-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/drafts/command?request_id=http-caa-dft-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/drafts/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/drafts?request_id=http-caa-dft-000000001'), env)).status, 404);
  const clergyDraftsStill = await proxyPublicRequest(request('/api/app/clergy-office/drafts'), env);
  assert.equal(clergyDraftsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/drafts');
  assert.equal(new URL(observed.url).search, '');
  const draftRow = await proxyPublicRequest(
    request('/api/app/clergy-office/draft?draft_id=caa-dft-draft-00000000001'),
    env
  );
  assert.equal(draftRow.status, 200);
  assert.equal(new URL(observed.url).search, '?draft_id=caa-dft-draft-00000000001');
  const clergyTasks = await proxyPublicRequest(request('/api/app/clergy-office/tasks'), env);
  assert.equal(clergyTasks.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/tasks');
  assert.equal(new URL(observed.url).search, '');
  const clergyTaskOpen = await proxyPublicRequest(request('/api/app/clergy-office/tasks/open?status=OPEN'), env);
  assert.equal(clergyTaskOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/tasks/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/tasks/open?status=OPEN&foo=1'), env)).status, 404);
  const clergyTaskRecord = await proxyPublicRequest(
    request('/api/app/clergy-office/tasks/recorded?request_id=ctsk-art-http1'),
    env
  );
  assert.equal(clergyTaskRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/tasks/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ctsk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/tasks/recorded?request_id=ctsk-art-http1&foo=1'), env)).status, 404);
  const clergyTaskCommand = await proxyPublicRequest(request('/api/app/clergy-office/tasks/command?request_id=http-caa-tsk-000000001'), env);
  assert.equal(clergyTaskCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/tasks/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-caa-tsk-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/tasks/command?request_id=http-caa-tsk-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/tasks/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/tasks?request_id=http-caa-tsk-000000001'), env)).status, 404);
  const clergyTasksStill = await proxyPublicRequest(request('/api/app/clergy-office/tasks'), env);
  assert.equal(clergyTasksStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/clergy-office/tasks');
  assert.equal(new URL(observed.url).search, '');
  const clergyTaskRow = await proxyPublicRequest(
    request('/api/app/clergy-office/task?task_id=caa-tsk-task-000000000001'),
    env
  );
  assert.equal(clergyTaskRow.status, 200);
  assert.equal(new URL(observed.url).search, '?task_id=caa-tsk-task-000000000001');
  const hebrewClergyOffice = await proxyPublicRequest(
    request('/api/app/clergy-office/office?office_id=caa-off-office-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewClergyOffice.status, 200);
  assert.equal(new URL(observed.url).search, '?office_id=caa-off-office-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/clergy-office/draft?foo=1'), env)).status, 404);
  const seminaryPrograms = await proxyPublicRequest(request('/api/app/seminary-formation/programs'), env);
  assert.equal(seminaryPrograms.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/programs');
  assert.equal(new URL(observed.url).search, '');
  const seminaryProgramOpen = await proxyPublicRequest(request('/api/app/seminary-formation/programs/open?status=ACTIVE'), env);
  assert.equal(seminaryProgramOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/programs/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/programs/open?status=ACTIVE&foo=1'), env)).status, 404);
  const seminaryProgramRecord = await proxyPublicRequest(
    request('/api/app/seminary-formation/programs/recorded?request_id=sfpg-art-http1'),
    env
  );
  assert.equal(seminaryProgramRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/programs/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sfpg-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/programs/recorded?request_id=sfpg-art-http1&foo=1'), env)).status, 404);
  const seminaryProgramCommand = await proxyPublicRequest(request('/api/app/seminary-formation/programs/command?request_id=http-sfc-prg-000000001'), env);
  assert.equal(seminaryProgramCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/programs/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sfc-prg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/programs/command?request_id=http-sfc-prg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/programs/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/programs?request_id=http-sfc-prg-000000001'), env)).status, 404);
  const seminaryProgramsStill = await proxyPublicRequest(request('/api/app/seminary-formation/programs'), env);
  assert.equal(seminaryProgramsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/programs');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/programs?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const seminaryProgramRow = await proxyPublicRequest(
    request('/api/app/seminary-formation/program?program_id=sfc-prg-program-0000000001'),
    env
  );
  assert.equal(seminaryProgramRow.status, 200);
  assert.equal(new URL(observed.url).search, '?program_id=sfc-prg-program-0000000001');
  const seminaryEnrollments = await proxyPublicRequest(request('/api/app/seminary-formation/enrollments'), env);
  assert.equal(seminaryEnrollments.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/enrollments');
  assert.equal(new URL(observed.url).search, '');
  const seminaryEnrollmentOpen = await proxyPublicRequest(request('/api/app/seminary-formation/enrollments/open?status=ACTIVE'), env);
  assert.equal(seminaryEnrollmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/enrollments/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/enrollments/open?status=ACTIVE&foo=1'), env)).status, 404);
  const seminaryEnrollmentRecord = await proxyPublicRequest(
    request('/api/app/seminary-formation/enrollments/recorded?request_id=sfen-art-http1'),
    env
  );
  assert.equal(seminaryEnrollmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/enrollments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sfen-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/enrollments/recorded?request_id=sfen-art-http1&foo=1'), env)).status, 404);
  const seminaryEnrollmentCommand = await proxyPublicRequest(request('/api/app/seminary-formation/enrollments/command?request_id=http-sfc-enr-000000001'), env);
  assert.equal(seminaryEnrollmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/enrollments/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sfc-enr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/enrollments/command?request_id=http-sfc-enr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/enrollments/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/enrollments?request_id=http-sfc-enr-000000001'), env)).status, 404);
  const seminaryEnrollmentsStill = await proxyPublicRequest(request('/api/app/seminary-formation/enrollments'), env);
  assert.equal(seminaryEnrollmentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/enrollments');
  assert.equal(new URL(observed.url).search, '');
  const seminaryEnrollmentRow = await proxyPublicRequest(
    request('/api/app/seminary-formation/enrollment?enrollment_id=sfc-enr-enroll-00000000001'),
    env
  );
  assert.equal(seminaryEnrollmentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?enrollment_id=sfc-enr-enroll-00000000001');
  const seminaryModules = await proxyPublicRequest(request('/api/app/seminary-formation/modules'), env);
  assert.equal(seminaryModules.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/modules');
  assert.equal(new URL(observed.url).search, '');
  const seminaryModuleOpen = await proxyPublicRequest(request('/api/app/seminary-formation/modules/open?status=PUBLISHED'), env);
  assert.equal(seminaryModuleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/modules/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/modules/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const seminaryModuleRecord = await proxyPublicRequest(
    request('/api/app/seminary-formation/modules/recorded?request_id=sfmd-art-http1'),
    env
  );
  assert.equal(seminaryModuleRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/modules/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sfmd-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/modules/recorded?request_id=sfmd-art-http1&foo=1'), env)).status, 404);
  const seminaryModuleCommand = await proxyPublicRequest(request('/api/app/seminary-formation/modules/command?request_id=http-sfc-mod-000000001'), env);
  assert.equal(seminaryModuleCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/modules/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sfc-mod-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/modules/command?request_id=http-sfc-mod-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/modules/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/modules?request_id=http-sfc-mod-000000001'), env)).status, 404);
  const seminaryModulesStill = await proxyPublicRequest(request('/api/app/seminary-formation/modules'), env);
  assert.equal(seminaryModulesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/modules');
  assert.equal(new URL(observed.url).search, '');
  const seminaryModuleRow = await proxyPublicRequest(
    request('/api/app/seminary-formation/module?module_id=sfc-mod-module-00000000001'),
    env
  );
  assert.equal(seminaryModuleRow.status, 200);
  assert.equal(new URL(observed.url).search, '?module_id=sfc-mod-module-00000000001');
  const seminaryAssignments = await proxyPublicRequest(request('/api/app/seminary-formation/assignments'), env);
  assert.equal(seminaryAssignments.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/assignments');
  assert.equal(new URL(observed.url).search, '');
  const seminaryAssignmentOpen = await proxyPublicRequest(request('/api/app/seminary-formation/assignments/open?status=ASSIGNED'), env);
  assert.equal(seminaryAssignmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/assignments/open');
  assert.equal(new URL(observed.url).search, '?status=ASSIGNED');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/assignments/open?status=ASSIGNED&foo=1'), env)).status, 404);
  const seminaryAssignmentRecord = await proxyPublicRequest(
    request('/api/app/seminary-formation/assignments/recorded?request_id=sfas-art-http1'),
    env
  );
  assert.equal(seminaryAssignmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/assignments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sfas-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/assignments/recorded?request_id=sfas-art-http1&foo=1'), env)).status, 404);
  const seminaryAssignmentCommand = await proxyPublicRequest(request('/api/app/seminary-formation/assignments/command?request_id=http-sfc-asg-000000001'), env);
  assert.equal(seminaryAssignmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/assignments/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sfc-asg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/assignments/command?request_id=http-sfc-asg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/assignments/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/assignments?request_id=http-sfc-asg-000000001'), env)).status, 404);
  const seminaryAssignmentsStill = await proxyPublicRequest(request('/api/app/seminary-formation/assignments'), env);
  assert.equal(seminaryAssignmentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/assignments');
  assert.equal(new URL(observed.url).search, '');
  const seminaryAssignmentRow = await proxyPublicRequest(
    request('/api/app/seminary-formation/assignment?assignment_id=sfc-asg-assign-00000000001'),
    env
  );
  assert.equal(seminaryAssignmentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?assignment_id=sfc-asg-assign-00000000001');
  const seminarySubmissions = await proxyPublicRequest(request('/api/app/seminary-formation/submissions'), env);
  assert.equal(seminarySubmissions.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/submissions');
  assert.equal(new URL(observed.url).search, '');
  const seminarySubmissionCommand = await proxyPublicRequest(request('/api/app/seminary-formation/submissions/command?request_id=http-sfc-sub-000000001'), env);
  assert.equal(seminarySubmissionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/submissions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sfc-sub-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/submissions/command?request_id=http-sfc-sub-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/submissions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/submissions?request_id=http-sfc-sub-000000001'), env)).status, 404);
  const seminarySubmissionsStill = await proxyPublicRequest(request('/api/app/seminary-formation/submissions'), env);
  assert.equal(seminarySubmissionsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/submissions');
  assert.equal(new URL(observed.url).search, '');
  const seminarySubmissionRow = await proxyPublicRequest(
    request('/api/app/seminary-formation/submission?submission_id=sfc-sub-submit-00000000001'),
    env
  );
  assert.equal(seminarySubmissionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?submission_id=sfc-sub-submit-00000000001');
  const seminaryReviews = await proxyPublicRequest(request('/api/app/seminary-formation/reviews'), env);
  assert.equal(seminaryReviews.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/reviews');
  assert.equal(new URL(observed.url).search, '');
  const seminaryReviewOpen = await proxyPublicRequest(request('/api/app/seminary-formation/reviews/open?status=RECORDED'), env);
  assert.equal(seminaryReviewOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/reviews/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/reviews/open?foo=1'), env)).status, 404);
  const seminaryReviewCommand = await proxyPublicRequest(request('/api/app/seminary-formation/reviews/command?request_id=http-sfc-rev-000000001'), env);
  assert.equal(seminaryReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/reviews/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sfc-rev-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/reviews/command?request_id=http-sfc-rev-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/reviews/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/reviews?request_id=http-sfc-rev-000000001'), env)).status, 404);
  const seminaryReviewsStill = await proxyPublicRequest(request('/api/app/seminary-formation/reviews'), env);
  assert.equal(seminaryReviewsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/reviews');
  assert.equal(new URL(observed.url).search, '');
  const seminaryReviewRow = await proxyPublicRequest(
    request('/api/app/seminary-formation/review?review_id=sfc-rev-review-00000000001'),
    env
  );
  assert.equal(seminaryReviewRow.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=sfc-rev-review-00000000001');
  const seminaryResources = await proxyPublicRequest(request('/api/app/seminary-formation/resources'), env);
  assert.equal(seminaryResources.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/resources');
  assert.equal(new URL(observed.url).search, '');
  const seminaryResourceOpen = await proxyPublicRequest(request('/api/app/seminary-formation/resources/open?status=PUBLISHED'), env);
  assert.equal(seminaryResourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/resources/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/resources/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const seminaryResourceRecord = await proxyPublicRequest(
    request('/api/app/seminary-formation/resources/recorded?request_id=sfrs-art-http1'),
    env
  );
  assert.equal(seminaryResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sfrs-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/resources/recorded?request_id=sfrs-art-http1&foo=1'), env)).status, 404);
  const seminaryResourceCommand = await proxyPublicRequest(request('/api/app/seminary-formation/resources/command?request_id=http-sfc-res-000000001'), env);
  assert.equal(seminaryResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-sfc-res-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/resources/command?request_id=http-sfc-res-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/resources/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/resources?request_id=http-sfc-res-000000001'), env)).status, 404);
  const seminaryResourcesStill = await proxyPublicRequest(request('/api/app/seminary-formation/resources'), env);
  assert.equal(seminaryResourcesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/seminary-formation/resources');
  assert.equal(new URL(observed.url).search, '');
  const seminaryResourceSearch = await proxyPublicRequest(
    request('/api/app/seminary-formation/resources?q=Catechism'),
    env
  );
  assert.equal(seminaryResourceSearch.status, 200);
  assert.equal(new URL(observed.url).search, '?q=Catechism');
  const seminaryResourceRow = await proxyPublicRequest(
    request('/api/app/seminary-formation/resource?resource_id=sfc-res-resource-000000001'),
    env
  );
  assert.equal(seminaryResourceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=sfc-res-resource-000000001');
  const hebrewSeminaryProgram = await proxyPublicRequest(
    request('/api/app/seminary-formation/program?program_id=sfc-prg-program-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewSeminaryProgram.status, 200);
  assert.equal(new URL(observed.url).search, '?program_id=sfc-prg-program-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/seminary-formation/review?foo=1'), env)).status, 404);
  const eavArchives = await proxyPublicRequest(request('/api/app/archive-verification/archives'), env);
  assert.equal(eavArchives.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/archives');
  assert.equal(new URL(observed.url).search, '');
  const eavArchiveOpen = await proxyPublicRequest(request('/api/app/archive-verification/archives/open?status=ACTIVE'), env);
  assert.equal(eavArchiveOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/archives/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/archives/open?status=ACTIVE&foo=1'), env)).status, 404);
  const eavArchiveRecord = await proxyPublicRequest(
    request('/api/app/archive-verification/archives/recorded?request_id=earc-art-http1'),
    env
  );
  assert.equal(eavArchiveRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/archives/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=earc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/archives/recorded?request_id=earc-art-http1&foo=1'), env)).status, 404);
  const eavArchiveCommand = await proxyPublicRequest(request('/api/app/archive-verification/archives/command?request_id=http-eav-arc-000000001'), env);
  assert.equal(eavArchiveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/archives/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eav-arc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/archives/command?request_id=http-eav-arc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/archives/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/archives?request_id=http-eav-arc-000000001'), env)).status, 404);
  const eavArchivesStill = await proxyPublicRequest(request('/api/app/archive-verification/archives'), env);
  assert.equal(eavArchivesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/archives');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/archives?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const archiveRowProxy = await proxyPublicRequest(
    request('/api/app/archive-verification/archive?archive_id=eav-arc-archive-0000000001'),
    env
  );
  assert.equal(archiveRowProxy.status, 200);
  assert.equal(new URL(observed.url).search, '?archive_id=eav-arc-archive-0000000001');
  const archiveDocuments = await proxyPublicRequest(request('/api/app/archive-verification/documents'), env);
  assert.equal(archiveDocuments.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/documents');
  assert.equal(new URL(observed.url).search, '');
  const eavDocumentOpen = await proxyPublicRequest(request('/api/app/archive-verification/documents/open?status=RESTRICTED'), env);
  assert.equal(eavDocumentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/documents/open');
  assert.equal(new URL(observed.url).search, '?status=RESTRICTED');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/documents/open?status=RESTRICTED&foo=1'), env)).status, 404);
  const eavDocumentRecord = await proxyPublicRequest(
    request('/api/app/archive-verification/documents/recorded?request_id=edoc-art-http1'),
    env
  );
  assert.equal(eavDocumentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/documents/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=edoc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/documents/recorded?request_id=edoc-art-http1&foo=1'), env)).status, 404);
  const eavDocumentCommand = await proxyPublicRequest(request('/api/app/archive-verification/documents/command?request_id=http-eav-doc-000000001'), env);
  assert.equal(eavDocumentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/documents/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eav-doc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/documents/command?request_id=http-eav-doc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/documents/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/documents?request_id=http-eav-doc-000000001'), env)).status, 404);
  const archiveDocumentsStill = await proxyPublicRequest(request('/api/app/archive-verification/documents'), env);
  assert.equal(archiveDocumentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/documents');
  assert.equal(new URL(observed.url).search, '');
  const archiveDocumentSearch = await proxyPublicRequest(
    request('/api/app/archive-verification/documents?archive_id=eav-arc-archive-0000000001&q=Charter'),
    env
  );
  assert.equal(archiveDocumentSearch.status, 200);
  assert.equal(new URL(observed.url).search, '?q=Charter&archive_id=eav-arc-archive-0000000001');
  const archiveDocumentRow = await proxyPublicRequest(
    request('/api/app/archive-verification/document?document_id=eav-doc-document-000000001'),
    env
  );
  assert.equal(archiveDocumentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?document_id=eav-doc-document-000000001');
  const archiveSegments = await proxyPublicRequest(request('/api/app/archive-verification/segments'), env);
  assert.equal(archiveSegments.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/segments');
  assert.equal(new URL(observed.url).search, '');
  const eavSegmentOpen = await proxyPublicRequest(request('/api/app/archive-verification/segments/open?status=DRAFT'), env);
  assert.equal(eavSegmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/segments/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/segments/open?status=DRAFT&foo=1'), env)).status, 404);
  const eavSegmentRecord = await proxyPublicRequest(
    request('/api/app/archive-verification/segments/recorded?request_id=eseg-art-http1'),
    env
  );
  assert.equal(eavSegmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/segments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=eseg-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/segments/recorded?request_id=eseg-art-http1&foo=1'), env)).status, 404);
  const eavSegmentCommand = await proxyPublicRequest(request('/api/app/archive-verification/segments/command?request_id=http-eav-seg-000000001'), env);
  assert.equal(eavSegmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/segments/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eav-seg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/segments/command?request_id=http-eav-seg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/segments/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/segments?request_id=http-eav-seg-000000001'), env)).status, 404);
  const archiveSegmentsStill = await proxyPublicRequest(request('/api/app/archive-verification/segments'), env);
  assert.equal(archiveSegmentsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/segments');
  assert.equal(new URL(observed.url).search, '');
  assert.equal(archiveSegments.status, 200);
  const archiveSegmentRow = await proxyPublicRequest(
    request('/api/app/archive-verification/segment?segment_id=eav-seg-segment-0000000001'),
    env
  );
  assert.equal(archiveSegmentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?segment_id=eav-seg-segment-0000000001');
  const eavVerifyCommand = await proxyPublicRequest(request('/api/app/archive-verification/verify/command?request_id=http-eav-rev-000000001'), env);
  assert.equal(eavVerifyCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/verify/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eav-rev-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/verify/command?request_id=http-eav-rev-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/verify/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/review?request_id=http-eav-rev-000000001'), env)).status, 404);
  const archiveReviewRow = await proxyPublicRequest(
    request('/api/app/archive-verification/review?review_id=eav-rev-review-00000000001'),
    env
  );
  assert.equal(archiveReviewRow.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=eav-rev-review-00000000001');
  const archiveInconsistencies = await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies'), env);
  assert.equal(archiveInconsistencies.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/inconsistencies');
  assert.equal(new URL(observed.url).search, '');
  const eavInconsistencyOpen = await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies/open?status=CANDIDATE'), env);
  assert.equal(eavInconsistencyOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/inconsistencies/open');
  assert.equal(new URL(observed.url).search, '?status=CANDIDATE');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies/open?status=CANDIDATE&foo=1'), env)).status, 404);
  const eavInconsistencyCommand = await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies/command?request_id=http-eav-inc-000000001'), env);
  assert.equal(eavInconsistencyCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/inconsistencies/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eav-inc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies/command?request_id=http-eav-inc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies?request_id=http-eav-inc-000000001'), env)).status, 404);
  const eavClassifyCommand = await proxyPublicRequest(request('/api/app/archive-verification/classify/command?request_id=http-eav-cls-000000001'), env);
  assert.equal(eavClassifyCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/classify/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eav-cls-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/classify/command?request_id=http-eav-cls-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/classify/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies?request_id=http-eav-cls-000000001'), env)).status, 404);
  const archiveInconsistenciesStill = await proxyPublicRequest(request('/api/app/archive-verification/inconsistencies'), env);
  assert.equal(archiveInconsistenciesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-verification/inconsistencies');
  assert.equal(new URL(observed.url).search, '');
  const archiveInconsistencyRow = await proxyPublicRequest(
    request('/api/app/archive-verification/inconsistency?inconsistency_id=eav-inc-inconsist-000000001'),
    env
  );
  assert.equal(archiveInconsistencyRow.status, 200);
  assert.equal(new URL(observed.url).search, '?inconsistency_id=eav-inc-inconsist-000000001');
  const hebrewArchive = await proxyPublicRequest(
    request('/api/app/archive-verification/archive?archive_id=eav-arc-archive-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewArchive.status, 200);
  assert.equal(new URL(observed.url).search, '?archive_id=eav-arc-archive-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-verification/segment?foo=1'), env)).status, 404);
  const heritageSitesProxy = await proxyPublicRequest(request('/api/app/heritage-preservation/sites'), env);
  assert.equal(heritageSitesProxy.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/sites');
  assert.equal(new URL(observed.url).search, '');
  const heritageSiteRecord = await proxyPublicRequest(
    request('/api/app/heritage-preservation/sites/recorded?request_id=hsit-art-http1'),
    env
  );
  assert.equal(heritageSiteRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/sites/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hsit-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/sites/recorded?request_id=hsit-art-http1&foo=1'), env)).status, 404);
  const heritageSiteOpen = await proxyPublicRequest(request('/api/app/heritage-preservation/sites/open?status=DRAFT'), env);
  assert.equal(heritageSiteOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/sites/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/sites/open?status=DRAFT&foo=1'), env)).status, 404);
  const heritageSiteCommand = await proxyPublicRequest(request('/api/app/heritage-preservation/sites/command?request_id=http-her-sit-000000001'), env);
  assert.equal(heritageSiteCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/sites/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-her-sit-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/sites/command?request_id=http-her-sit-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/sites/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/sites?request_id=http-her-sit-000000001'), env)).status, 404);
  const heritageSitesStill = await proxyPublicRequest(request('/api/app/heritage-preservation/sites'), env);
  assert.equal(heritageSitesStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/sites');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/sites?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const heritageSiteRow = await proxyPublicRequest(
    request('/api/app/heritage-preservation/site?site_id=her-sit-site-000000000001'),
    env
  );
  assert.equal(heritageSiteRow.status, 200);
  assert.equal(new URL(observed.url).search, '?site_id=her-sit-site-000000000001');
  const heritageArtifactsProxy = await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts'), env);
  assert.equal(heritageArtifactsProxy.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/artifacts');
  assert.equal(new URL(observed.url).search, '');
  const heritageArtifactRecord = await proxyPublicRequest(
    request('/api/app/heritage-preservation/artifacts/recorded?request_id=hart-art-http1'),
    env
  );
  assert.equal(heritageArtifactRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/artifacts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hart-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts/recorded?request_id=hart-art-http1&foo=1'), env)).status, 404);
  const heritageArtifactOpen = await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts/open?status=DRAFT'), env);
  assert.equal(heritageArtifactOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/artifacts/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts/open?status=DRAFT&foo=1'), env)).status, 404);
  const heritageArtifactCommand = await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts/command?request_id=http-her-art-000000001'), env);
  assert.equal(heritageArtifactCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/artifacts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-her-art-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts/command?request_id=http-her-art-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts?request_id=http-her-art-000000001'), env)).status, 404);
  const heritageArtifactsStill = await proxyPublicRequest(request('/api/app/heritage-preservation/artifacts'), env);
  assert.equal(heritageArtifactsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/artifacts');
  assert.equal(new URL(observed.url).search, '');
  assert.equal(heritageArtifactsProxy.status, 200);
  const heritageArtifactRow = await proxyPublicRequest(
    request('/api/app/heritage-preservation/artifact?artifact_id=her-art-artifact-00000001'),
    env
  );
  assert.equal(heritageArtifactRow.status, 200);
  assert.equal(new URL(observed.url).search, '?artifact_id=her-art-artifact-00000001');
  const heritageNeedsProxy = await proxyPublicRequest(request('/api/app/heritage-preservation/needs'), env);
  assert.equal(heritageNeedsProxy.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/needs');
  assert.equal(new URL(observed.url).search, '');
  const heritageNeedRecord = await proxyPublicRequest(
    request('/api/app/heritage-preservation/needs/recorded?request_id=hned-art-http1'),
    env
  );
  assert.equal(heritageNeedRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/needs/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hned-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/needs/recorded?request_id=hned-art-http1&foo=1'), env)).status, 404);
  const heritageNeedOpen = await proxyPublicRequest(request('/api/app/heritage-preservation/needs/open?status=REPORTED'), env);
  assert.equal(heritageNeedOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/needs/open');
  assert.equal(new URL(observed.url).search, '?status=REPORTED');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/needs/open?status=REPORTED&foo=1'), env)).status, 404);
  const heritageNeedCommand = await proxyPublicRequest(request('/api/app/heritage-preservation/needs/command?request_id=http-her-need-000000001'), env);
  assert.equal(heritageNeedCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/needs/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-her-need-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/needs/command?request_id=http-her-need-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/needs/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/needs?request_id=http-her-need-000000001'), env)).status, 404);
  const heritageNeedsStill = await proxyPublicRequest(request('/api/app/heritage-preservation/needs'), env);
  assert.equal(heritageNeedsStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/needs');
  assert.equal(new URL(observed.url).search, '');
  assert.equal(heritageNeedsProxy.status, 200);
  const heritageNeedRow = await proxyPublicRequest(
    request('/api/app/heritage-preservation/need?need_id=her-need-need-0000000001'),
    env
  );
  assert.equal(heritageNeedRow.status, 200);
  assert.equal(new URL(observed.url).search, '?need_id=her-need-need-0000000001');
  const heritageTransitionCommand = await proxyPublicRequest(request('/api/app/heritage-preservation/transition/command?request_id=http-her-trn-000000001'), env);
  assert.equal(heritageTransitionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/transition/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-her-trn-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/transition/command?request_id=http-her-trn-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/transition/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/transition?request_id=http-her-trn-000000001'), env)).status, 404);
  const heritageTransitionRow = await proxyPublicRequest(
    request('/api/app/heritage-preservation/transition?transition_id=her-trn-trans-0000000001'),
    env
  );
  assert.equal(heritageTransitionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?transition_id=her-trn-trans-0000000001');
  const heritageInventoryRecord = await proxyPublicRequest(
    request('/api/app/heritage-preservation/inventories/recorded?request_id=hinv-art-http1'),
    env
  );
  assert.equal(heritageInventoryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/inventories/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hinv-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/inventories/recorded?request_id=hinv-art-http1&foo=1'), env)).status, 404);
  const heritageInventoryOpen = await proxyPublicRequest(request('/api/app/heritage-preservation/inventories/open?status=OPEN'), env);
  assert.equal(heritageInventoryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/inventories/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/inventories/open?status=OPEN&foo=1'), env)).status, 404);
  const heritageInventoryCommand = await proxyPublicRequest(request('/api/app/heritage-preservation/inventories/command?request_id=http-her-inv-000000001'), env);
  assert.equal(heritageInventoryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/inventories/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-her-inv-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/inventories/command?request_id=http-her-inv-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/inventories/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/inventories?request_id=http-her-inv-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/inventory?request_id=http-her-inv-000000001'), env)).status, 404);
  const heritageInventoriesProxy = await proxyPublicRequest(request('/api/app/heritage-preservation/inventories'), env);
  assert.equal(heritageInventoriesProxy.status, 200);
  const heritageInventoryRow = await proxyPublicRequest(
    request('/api/app/heritage-preservation/inventory?run_id=her-inv-invent-000000001'),
    env
  );
  assert.equal(heritageInventoryRow.status, 200);
  assert.equal(new URL(observed.url).search, '?run_id=her-inv-invent-000000001');
  const heritageEntryRecord = await proxyPublicRequest(
    request('/api/app/heritage-preservation/entries/recorded?request_id=hent-art-http1'),
    env
  );
  assert.equal(heritageEntryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/entries/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hent-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/entries/recorded?request_id=hent-art-http1&foo=1'), env)).status, 404);
  const heritageEntryOpen = await proxyPublicRequest(request('/api/app/heritage-preservation/entries/open?custody_state=PRESENT'), env);
  assert.equal(heritageEntryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/entries/open');
  assert.equal(new URL(observed.url).search, '?custody_state=PRESENT');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/entries/open?custody_state=PRESENT&foo=1'), env)).status, 404);
  const heritageEntryCommand = await proxyPublicRequest(request('/api/app/heritage-preservation/entries/command?request_id=http-her-ent-000000001'), env);
  assert.equal(heritageEntryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/heritage-preservation/entries/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-her-ent-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/entries/command?request_id=http-her-ent-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/entries/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/entries?request_id=http-her-ent-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/entry?request_id=http-her-ent-000000001'), env)).status, 404);
  const heritageEntriesProxy = await proxyPublicRequest(request('/api/app/heritage-preservation/entries'), env);
  assert.equal(heritageEntriesProxy.status, 200);
  const heritageEntryRow = await proxyPublicRequest(
    request('/api/app/heritage-preservation/entry?entry_id=her-ent-entry-0000000001'),
    env
  );
  assert.equal(heritageEntryRow.status, 200);
  assert.equal(new URL(observed.url).search, '?entry_id=her-ent-entry-0000000001');
  const hebrewHeritage = await proxyPublicRequest(
    request('/api/app/heritage-preservation/site?site_id=her-sit-site-000000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewHeritage.status, 200);
  assert.equal(new URL(observed.url).search, '?site_id=her-sit-site-000000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/heritage-preservation/site?foo=1'), env)).status, 404);
  const curialMatterRecord = await proxyPublicRequest(
    request('/api/app/curial-drafting/matters/recorded?request_id=cmat-art-http1'),
    env
  );
  assert.equal(curialMatterRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/matters/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cmat-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matters/recorded?request_id=cmat-art-http1&foo=1'), env)).status, 404);
  const curialMatterOpen = await proxyPublicRequest(request('/api/app/curial-drafting/matters/open?status=OPEN'), env);
  assert.equal(curialMatterOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/matters/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matters/open?status=OPEN&foo=1'), env)).status, 404);
  const curialMatterCommand = await proxyPublicRequest(request('/api/app/curial-drafting/matters/command?request_id=http-cdw-mat-000000001'), env);
  assert.equal(curialMatterCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/matters/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cdw-mat-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matters/command?request_id=http-cdw-mat-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matters/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matters?request_id=http-cdw-mat-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matter?request_id=http-cdw-mat-000000001'), env)).status, 404);
  const curialMattersProxy = await proxyPublicRequest(request('/api/app/curial-drafting/matters'), env);
  assert.equal(curialMattersProxy.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matters?foo=1', {
    method: 'POST',
    body: '{}'
  }), env)).status, 404);
  const curialMatterRow = await proxyPublicRequest(
    request('/api/app/curial-drafting/matter?matter_id=cdw-mat-matter-0000000001'),
    env
  );
  assert.equal(curialMatterRow.status, 200);
  assert.equal(new URL(observed.url).search, '?matter_id=cdw-mat-matter-0000000001');
  const curialDraftOpen = await proxyPublicRequest(request('/api/app/curial-drafting/drafts/open?status=DRAFT'), env);
  assert.equal(curialDraftOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/drafts/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/drafts/open?status=DRAFT&foo=1'), env)).status, 404);
  const curialDraftCommand = await proxyPublicRequest(request('/api/app/curial-drafting/drafts/command?request_id=http-cdw-dft-000000001'), env);
  assert.equal(curialDraftCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/drafts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cdw-dft-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/drafts/command?request_id=http-cdw-dft-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/drafts/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/drafts?request_id=http-cdw-dft-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/draft?request_id=http-cdw-dft-000000001'), env)).status, 404);
  const curialDraftsProxy = await proxyPublicRequest(request('/api/app/curial-drafting/drafts'), env);
  assert.equal(curialDraftsProxy.status, 200);
  const curialDraftRow = await proxyPublicRequest(
    request('/api/app/curial-drafting/draft?draft_id=cdw-dft-draft-00000000001'),
    env
  );
  assert.equal(curialDraftRow.status, 200);
  assert.equal(new URL(observed.url).search, '?draft_id=cdw-dft-draft-00000000001');
  const curialRevisionRecord = await proxyPublicRequest(
    request('/api/app/curial-drafting/revisions/recorded?request_id=crev-art-http1'),
    env
  );
  assert.equal(curialRevisionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/revisions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=crev-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/revisions/recorded?request_id=crev-art-http1&foo=1'), env)).status, 404);
  const curialRevisionOpen = await proxyPublicRequest(request('/api/app/curial-drafting/revisions/open?status=RECORDED'), env);
  assert.equal(curialRevisionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/revisions/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/revisions/open?status=RECORDED&foo=1'), env)).status, 404);
  const curialRevisionCommand = await proxyPublicRequest(request('/api/app/curial-drafting/revisions/command?request_id=http-cdw-rev-000000001'), env);
  assert.equal(curialRevisionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/revisions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cdw-rev-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/revisions/command?request_id=http-cdw-rev-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/revisions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/revisions?request_id=http-cdw-rev-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/revision?request_id=http-cdw-rev-000000001'), env)).status, 404);
  const curialRevisionRow = await proxyPublicRequest(
    request('/api/app/curial-drafting/revision?revision_id=cdw-rev-revision-00000001'),
    env
  );
  assert.equal(curialRevisionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?revision_id=cdw-rev-revision-00000001');
  const curialPrecedentRecord = await proxyPublicRequest(
    request('/api/app/curial-drafting/precedents/recorded?request_id=cpre-art-http1'),
    env
  );
  assert.equal(curialPrecedentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/precedents/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cpre-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/precedents/recorded?request_id=cpre-art-http1&foo=1'), env)).status, 404);
  const curialPrecedentOpen = await proxyPublicRequest(request('/api/app/curial-drafting/precedents/open?status=PUBLISHED'), env);
  assert.equal(curialPrecedentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/precedents/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/precedents/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const curialPrecedentCommand = await proxyPublicRequest(request('/api/app/curial-drafting/precedents/command?request_id=http-cdw-pre-000000001'), env);
  assert.equal(curialPrecedentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/precedents/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cdw-pre-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/precedents/command?request_id=http-cdw-pre-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/precedents/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/precedents?request_id=http-cdw-pre-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/precedent?request_id=http-cdw-pre-000000001'), env)).status, 404);
  const curialPrecedentsProxy = await proxyPublicRequest(request('/api/app/curial-drafting/precedents'), env);
  assert.equal(curialPrecedentsProxy.status, 200);
  const curialPrecedentSearch = await proxyPublicRequest(
    request('/api/app/curial-drafting/precedents?q=Demo'),
    env
  );
  assert.equal(curialPrecedentSearch.status, 200);
  assert.equal(new URL(observed.url).search, '?q=Demo');
  const curialPrecedentRow = await proxyPublicRequest(
    request('/api/app/curial-drafting/precedent?precedent_id=cdw-pre-precedent-0000001'),
    env
  );
  assert.equal(curialPrecedentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?precedent_id=cdw-pre-precedent-0000001');
  const curialFindingRecord = await proxyPublicRequest(request('/api/app/curial-drafting/findings/recorded?request_id=cfnd-art-http1'), env);
  assert.equal(curialFindingRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/findings/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cfnd-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/findings/recorded?request_id=cfnd-art-http1&foo=1'), env)).status, 404);
  const curialFindingOpen = await proxyPublicRequest(request('/api/app/curial-drafting/findings/open?status=OPEN'), env);
  assert.equal(curialFindingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/findings/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/findings/open?status=OPEN&foo=1'), env)).status, 404);
  const curialFindingCommand = await proxyPublicRequest(request('/api/app/curial-drafting/findings/command?request_id=http-cdw-fnd-000000001'), env);
  assert.equal(curialFindingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/findings/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cdw-fnd-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/findings/command?request_id=http-cdw-fnd-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/findings/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/findings?request_id=http-cdw-fnd-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/finding?request_id=http-cdw-fnd-000000001'), env)).status, 404);
  const curialResolveCommand = await proxyPublicRequest(request('/api/app/curial-drafting/resolve/command?request_id=http-cdw-res-000000001'), env);
  assert.equal(curialResolveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/curial-drafting/resolve/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-cdw-res-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/resolve/command?request_id=http-cdw-res-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/resolve/command'), env)).status, 404);
  const curialFindingsProxy = await proxyPublicRequest(request('/api/app/curial-drafting/findings'), env);
  assert.equal(curialFindingsProxy.status, 200);
  const curialFindingRow = await proxyPublicRequest(
    request('/api/app/curial-drafting/finding?finding_id=cdw-fnd-finding-000000001'),
    env
  );
  assert.equal(curialFindingRow.status, 200);
  assert.equal(new URL(observed.url).search, '?finding_id=cdw-fnd-finding-000000001');
  const hebrewCuria = await proxyPublicRequest(
    request('/api/app/curial-drafting/matter?matter_id=cdw-mat-matter-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewCuria.status, 200);
  assert.equal(new URL(observed.url).search, '?matter_id=cdw-mat-matter-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/curial-drafting/matter?foo=1'), env)).status, 404);
  const rightsWorkRecord = await proxyPublicRequest(
    request('/api/app/archive-rights/works/recorded?request_id=rwrk-art-http1'),
    env
  );
  assert.equal(rightsWorkRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/works/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rwrk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/works/recorded?request_id=rwrk-art-http1&foo=1'), env)).status, 404);
  const rightsWorkOpen = await proxyPublicRequest(request('/api/app/archive-rights/works/open?status=REGISTERED'), env);
  assert.equal(rightsWorkOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/works/open');
  assert.equal(new URL(observed.url).search, '?status=REGISTERED');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/works/open?status=REGISTERED&foo=1'), env)).status, 404);
  const rightsWorkCommand = await proxyPublicRequest(request('/api/app/archive-rights/works/command?request_id=http-rgt-wrk-000000001'), env);
  assert.equal(rightsWorkCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/works/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-wrk-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/works/command?request_id=http-rgt-wrk-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/works/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/works?request_id=http-rgt-wrk-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/work?request_id=http-rgt-wrk-000000001'), env)).status, 404);
  const rightsAssertionCommand = await proxyPublicRequest(request('/api/app/archive-rights/assertions/command?request_id=http-rgt-own-000000001'), env);
  assert.equal(rightsAssertionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/assertions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-own-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/assertions/command?request_id=http-rgt-own-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/assertions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/assertions?request_id=http-rgt-own-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/assertion?request_id=http-rgt-own-000000001'), env)).status, 404);
  const rightsWorksProxy = await proxyPublicRequest(request('/api/app/archive-rights/works'), env);
  assert.equal(rightsWorksProxy.status, 200);
  const rightsWorkRow = await proxyPublicRequest(
    request('/api/app/archive-rights/work?work_id=rgt-wrk-work-00000000001'),
    env
  );
  assert.equal(rightsWorkRow.status, 200);
  assert.equal(new URL(observed.url).search, '?work_id=rgt-wrk-work-00000000001');
  const rightsAssertionRow = await proxyPublicRequest(
    request('/api/app/archive-rights/assertion?assertion_id=rgt-own-own-000000000001'),
    env
  );
  assert.equal(rightsAssertionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?assertion_id=rgt-own-own-000000000001');
  const rightsEvidenceRecord = await proxyPublicRequest(
    request('/api/app/archive-rights/evidence/recorded?request_id=revd-art-http1'),
    env
  );
  assert.equal(rightsEvidenceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/evidence/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=revd-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/evidence/recorded?request_id=revd-art-http1&foo=1'), env)).status, 404);
  const rightsEvidenceOpen = await proxyPublicRequest(request('/api/app/archive-rights/evidence/open?status=RECORDED'), env);
  assert.equal(rightsEvidenceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/evidence/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/evidence/open?status=RECORDED&foo=1'), env)).status, 404);
  const rightsEvidenceCommand = await proxyPublicRequest(request('/api/app/archive-rights/evidence/command?request_id=http-rgt-evd-000000001'), env);
  assert.equal(rightsEvidenceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/evidence/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-evd-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/evidence/command?request_id=http-rgt-evd-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/evidence/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/evidence?request_id=http-rgt-evd-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/record?request_id=http-rgt-evd-000000001'), env)).status, 404);
  const rightsEvidenceRow = await proxyPublicRequest(
    request('/api/app/archive-rights/record?evidence_id=rgt-evd-evidence-0000001'),
    env
  );
  assert.equal(rightsEvidenceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?evidence_id=rgt-evd-evidence-0000001');
  const rightsReviewCommand = await proxyPublicRequest(request('/api/app/archive-rights/review/command?request_id=http-rgt-rev-000000001'), env);
  assert.equal(rightsReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/review/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-rev-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/review/command?request_id=http-rgt-rev-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/review/command'), env)).status, 404);
  const rightsPermissionRecord = await proxyPublicRequest(request('/api/app/archive-rights/permissions/recorded?request_id=rprm-art-http1'), env);
  assert.equal(rightsPermissionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/permissions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rprm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/permissions/recorded?request_id=rprm-art-http1&foo=1'), env)).status, 404);
  const rightsPermissionOpen = await proxyPublicRequest(request('/api/app/archive-rights/permissions/open?status=SUBMITTED'), env);
  assert.equal(rightsPermissionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/permissions/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/permissions/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const rightsPermissionCommand = await proxyPublicRequest(request('/api/app/archive-rights/permissions/command?request_id=http-rgt-prm-000000001'), env);
  assert.equal(rightsPermissionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/permissions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-prm-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/permissions/command?request_id=http-rgt-prm-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/permissions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/permissions?request_id=http-rgt-prm-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/permission?request_id=http-rgt-prm-000000001'), env)).status, 404);
  const rightsPermissionRow = await proxyPublicRequest(
    request('/api/app/archive-rights/permission?permission_request_id=rgt-prm-perm-00000000001'),
    env
  );
  assert.equal(rightsPermissionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?permission_request_id=rgt-prm-perm-00000000001');
  const rightsMessageRecord = await proxyPublicRequest(request('/api/app/archive-rights/messages/recorded?request_id=rgt-msg-http-0001'), env);
  assert.equal(rightsMessageRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/messages/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rgt-msg-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/messages/recorded?request_id=rgt-msg-http-0001&foo=1'), env)).status, 404);
  const rightsMessageCommand = await proxyPublicRequest(request('/api/app/archive-rights/messages/command?request_id=http-rgt-msg-000000001'), env);
  assert.equal(rightsMessageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/messages/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-msg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/messages/command?request_id=http-rgt-msg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/messages/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/messages?request_id=http-rgt-msg-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/message?request_id=http-rgt-msg-000000001'), env)).status, 404);
  const rightsMessageRow = await proxyPublicRequest(
    request('/api/app/archive-rights/message?message_id=rgt-msg-message-00000001'),
    env
  );
  assert.equal(rightsMessageRow.status, 200);
  assert.equal(new URL(observed.url).search, '?message_id=rgt-msg-message-00000001');
  const rightsDecideCommand = await proxyPublicRequest(request('/api/app/archive-rights/decide/command?request_id=http-rgt-dec-000000001'), env);
  assert.equal(rightsDecideCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/decide/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-dec-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/decide/command?request_id=http-rgt-dec-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/decide/command'), env)).status, 404);
  const rightsLicenseRecord = await proxyPublicRequest(
    request('/api/app/archive-rights/licenses/recorded?request_id=rlic-art-http1'),
    env
  );
  assert.equal(rightsLicenseRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/licenses/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rlic-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/licenses/recorded?request_id=rlic-art-http1&foo=1'), env)).status, 404);
  const rightsLicenseOpen = await proxyPublicRequest(request('/api/app/archive-rights/licenses/open?status=DRAFT'), env);
  assert.equal(rightsLicenseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/licenses/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/licenses/open?status=DRAFT&foo=1'), env)).status, 404);
  const rightsLicenseCommand = await proxyPublicRequest(request('/api/app/archive-rights/licenses/command?request_id=http-rgt-lic-000000001'), env);
  assert.equal(rightsLicenseCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/licenses/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-lic-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/licenses/command?request_id=http-rgt-lic-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/licenses/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/licenses?request_id=http-rgt-lic-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/license?request_id=http-rgt-lic-000000001'), env)).status, 404);
  const rightsLicenseRow = await proxyPublicRequest(
    request('/api/app/archive-rights/license?license_id=rgt-lic-license-00000001'),
    env
  );
  assert.equal(rightsLicenseRow.status, 200);
  assert.equal(new URL(observed.url).search, '?license_id=rgt-lic-license-00000001');
  const rightsTermRecord = await proxyPublicRequest(
    request('/api/app/archive-rights/terms/recorded?request_id=rtrm-art-http1'),
    env
  );
  assert.equal(rightsTermRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/terms/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rtrm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/terms/recorded?request_id=rtrm-art-http1&foo=1'), env)).status, 404);
  const rightsTermOpen = await proxyPublicRequest(request('/api/app/archive-rights/terms/open?status=RECORDED'), env);
  assert.equal(rightsTermOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/terms/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/terms/open?status=RECORDED&foo=1'), env)).status, 404);
  const rightsTermCommand = await proxyPublicRequest(request('/api/app/archive-rights/terms/command?request_id=http-rgt-trm-000000001'), env);
  assert.equal(rightsTermCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/terms/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-trm-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/terms/command?request_id=http-rgt-trm-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/terms/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/terms?request_id=http-rgt-trm-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/term?request_id=http-rgt-trm-000000001'), env)).status, 404);
  const rightsTermRow = await proxyPublicRequest(
    request('/api/app/archive-rights/term?term_id=rgt-trm-term-00000000001'),
    env
  );
  assert.equal(rightsTermRow.status, 200);
  assert.equal(new URL(observed.url).search, '?term_id=rgt-trm-term-00000000001');
  const rightsCheckRecord = await proxyPublicRequest(
    request('/api/app/archive-rights/checks/recorded?request_id=rchk-art-http1'),
    env
  );
  assert.equal(rightsCheckRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/checks/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rchk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/checks/recorded?request_id=rchk-art-http1&foo=1'), env)).status, 404);
  const rightsCheckOpen = await proxyPublicRequest(request('/api/app/archive-rights/checks/open?status=RECORDED'), env);
  assert.equal(rightsCheckOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/checks/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/checks/open?status=RECORDED&foo=1'), env)).status, 404);
  const rightsCheckCommand = await proxyPublicRequest(request('/api/app/archive-rights/checks/command?request_id=http-rgt-chk-000000001'), env);
  assert.equal(rightsCheckCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/archive-rights/checks/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-rgt-chk-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/checks/command?request_id=http-rgt-chk-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/checks/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/checks?request_id=http-rgt-chk-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/check?request_id=http-rgt-chk-000000001'), env)).status, 404);
  const rightsCheckRow = await proxyPublicRequest(
    request('/api/app/archive-rights/check?use_check_id=rgt-chk-check-0000000001'),
    env
  );
  assert.equal(rightsCheckRow.status, 200);
  assert.equal(new URL(observed.url).search, '?use_check_id=rgt-chk-check-0000000001');
  const hebrewRights = await proxyPublicRequest(
    request('/api/app/archive-rights/work?work_id=rgt-wrk-work-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewRights.status, 200);
  assert.equal(new URL(observed.url).search, '?work_id=rgt-wrk-work-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/work?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/archive-rights/works?foo=1', {method: 'POST'}), env)).status, 404);
  const dossierOpen = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/dossiers/open?status=DRAFT'),
    env
  );
  assert.equal(dossierOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/dossiers/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers/open?status=DRAFT&foo=1'), env)).status, 404);
  const dossierRecord = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/dossiers/recorded?request_id=doss-art-http1'),
    env
  );
  assert.equal(dossierRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/dossiers/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=doss-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers/recorded?request_id=doss-art-http1&foo=1'), env)).status, 404);
  const dossierCommand = await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers/command?request_id=http-dos-doss-000000001'), env);
  assert.equal(dossierCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/dossiers/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-dos-doss-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers/command?request_id=http-dos-doss-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers?request_id=http-dos-doss-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossier?request_id=http-dos-doss-000000001'), env)).status, 404);
  const dossierListProxy = await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers'), env);
  assert.equal(dossierListProxy.status, 200);
  const dossierRow = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/dossier?dossier_id=dos-doss-dossier-00000001'),
    env
  );
  assert.equal(dossierRow.status, 200);
  assert.equal(new URL(observed.url).search, '?dossier_id=dos-doss-dossier-00000001');
  const dossierDocumentCommand = await proxyPublicRequest(request('/api/app/appointment-dossiers/documents/command?request_id=http-dos-doc-000000001'), env);
  assert.equal(dossierDocumentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/documents/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-dos-doc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/documents/command?request_id=http-dos-doc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/documents/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/documents?request_id=http-dos-doc-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/document?request_id=http-dos-doc-000000001'), env)).status, 404);
  const documentRow = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/document?document_id=dos-doc-document-0000001'),
    env
  );
  assert.equal(documentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?document_id=dos-doc-document-0000001');
  const dossierGrantOpen = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/grants/open?status=ACTIVE'),
    env
  );
  assert.equal(dossierGrantOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/grants/open?status=ACTIVE&foo=1'), env)).status, 404);
  const dossierGrantRecord = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/grants/recorded?request_id=dgrn-art-http1'),
    env
  );
  assert.equal(dossierGrantRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/grants/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=dgrn-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/grants/recorded?request_id=dgrn-art-http1&foo=1'), env)).status, 404);
  const dossierGrantCommand = await proxyPublicRequest(request('/api/app/appointment-dossiers/grants/command?request_id=http-dos-grn-000000001'), env);
  assert.equal(dossierGrantCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/grants/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-dos-grn-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/grants/command?request_id=http-dos-grn-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/grants/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/grants?request_id=http-dos-grn-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/grant?request_id=http-dos-grn-000000001'), env)).status, 404);
  const grantRow = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/grant?grant_id=dos-grn-grant-0000000001'),
    env
  );
  assert.equal(grantRow.status, 200);
  assert.equal(new URL(observed.url).search, '?grant_id=dos-grn-grant-0000000001');
  const dossierSetRecord = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/requirement-sets/recorded?request_id=dset-art-http1'),
    env
  );
  assert.equal(dossierSetRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/requirement-sets/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=dset-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-sets/recorded?request_id=dset-art-http1&foo=1'), env)).status, 404);
  const dossierSetOpen = await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-sets/open?status=APPROVED'), env);
  assert.equal(dossierSetOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/requirement-sets/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-sets/open?status=APPROVED&foo=1'), env)).status, 404);
  const dossierSetCommand = await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-sets/command?request_id=http-dos-req-000000001'), env);
  assert.equal(dossierSetCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/requirement-sets/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-dos-req-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-sets/command?request_id=http-dos-req-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-sets/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-sets?request_id=http-dos-req-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/requirement-set?request_id=http-dos-req-000000001'), env)).status, 404);
  const setRow = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/requirement-set?requirement_set_id=dos-req-reqset-000000001'),
    env
  );
  assert.equal(setRow.status, 200);
  assert.equal(new URL(observed.url).search, '?requirement_set_id=dos-req-reqset-000000001');
  const dossierFindingOpen = await proxyPublicRequest(request('/api/app/appointment-dossiers/findings/open?status=RECORDED'), env);
  assert.equal(dossierFindingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/findings/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/findings/open?status=RECORDED&foo=1'), env)).status, 404);
  const dossierFindingCommand = await proxyPublicRequest(request('/api/app/appointment-dossiers/findings/command?request_id=http-dos-fnd-000000001'), env);
  assert.equal(dossierFindingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/findings/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-dos-fnd-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/findings/command?request_id=http-dos-fnd-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/findings/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/findings?request_id=http-dos-fnd-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/finding?request_id=http-dos-fnd-000000001'), env)).status, 404);
  const findingRow = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/finding?finding_id=dos-fnd-finding-00000001'),
    env
  );
  assert.equal(findingRow.status, 200);
  assert.equal(new URL(observed.url).search, '?finding_id=dos-fnd-finding-00000001');
  const dossierStageOpen = await proxyPublicRequest(request('/api/app/appointment-dossiers/stages/open?status=ASSIGNED'), env);
  assert.equal(dossierStageOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/stages/open');
  assert.equal(new URL(observed.url).search, '?status=ASSIGNED');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/stages/open?status=ASSIGNED&foo=1'), env)).status, 404);
  const dossierStageCommand = await proxyPublicRequest(request('/api/app/appointment-dossiers/stages/command?request_id=http-dos-stg-000000001'), env);
  assert.equal(dossierStageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/stages/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-dos-stg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/stages/command?request_id=http-dos-stg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/stages/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/stages?request_id=http-dos-stg-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/stage?request_id=http-dos-stg-000000001'), env)).status, 404);
  const stageRow = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/stage?stage_id=dos-stg-stage-0000000001'),
    env
  );
  assert.equal(stageRow.status, 200);
  assert.equal(new URL(observed.url).search, '?stage_id=dos-stg-stage-0000000001');
  const dossierTransitionCommand = await proxyPublicRequest(request('/api/app/appointment-dossiers/transitions/command?request_id=http-dos-trn-000000001'), env);
  assert.equal(dossierTransitionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/appointment-dossiers/transitions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-dos-trn-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/transitions/command?request_id=http-dos-trn-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/transitions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/transitions?request_id=http-dos-trn-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/transition?request_id=http-dos-trn-000000001'), env)).status, 404);
  const transitionRow = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/transition?transition_id=dos-trn-transition-000001'),
    env
  );
  assert.equal(transitionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?transition_id=dos-trn-transition-000001');
  const queueProxy = await proxyPublicRequest(request('/api/app/appointment-dossiers/queue'), env);
  assert.equal(queueProxy.status, 200);
  const hebrewDossier = await proxyPublicRequest(
    request('/api/app/appointment-dossiers/dossier?dossier_id=dos-doss-dossier-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewDossier.status, 200);
  assert.equal(new URL(observed.url).search, '?dossier_id=dos-doss-dossier-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossier?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/appointment-dossiers/dossiers?foo=1', {method: 'POST'}), env)).status, 404);
  const synodConsultationRecord = await proxyPublicRequest(
    request('/api/app/synodal-consultation/consultations/recorded?request_id=scon-art-http1'),
    env
  );
  assert.equal(synodConsultationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/consultations/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=scon-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultations/recorded?request_id=scon-art-http1&foo=1'), env)).status, 404);
  const synodConsultationOpen = await proxyPublicRequest(request('/api/app/synodal-consultation/consultations/open?status=OPEN'), env);
  assert.equal(synodConsultationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/consultations/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultations/open?status=OPEN&foo=1'), env)).status, 404);
  const synodConsultationCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/consultations/command?request_id=http-syn-con-000000001'), env);
  assert.equal(synodConsultationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/consultations/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-con-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultations/command?request_id=http-syn-con-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultations/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultations?request_id=http-syn-con-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultation?request_id=http-syn-con-000000001'), env)).status, 404);
  const synodListProxy = await proxyPublicRequest(request('/api/app/synodal-consultation/consultations'), env);
  assert.equal(synodListProxy.status, 200);
  const synodConsultationRow = await proxyPublicRequest(
    request('/api/app/synodal-consultation/consultation?consultation_id=syn-con-consult-00000001'),
    env
  );
  assert.equal(synodConsultationRow.status, 200);
  assert.equal(new URL(observed.url).search, '?consultation_id=syn-con-consult-00000001');
  const synodGrantRecord = await proxyPublicRequest(
    request('/api/app/synodal-consultation/grants/recorded?request_id=sgrn-art-http1'),
    env
  );
  assert.equal(synodGrantRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/grants/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=sgrn-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/grants/recorded?request_id=sgrn-art-http1&foo=1'), env)).status, 404);
  const synodGrantOpen = await proxyPublicRequest(request('/api/app/synodal-consultation/grants/open?status=ACTIVE'), env);
  assert.equal(synodGrantOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/grants/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/grants/open?status=ACTIVE&foo=1'), env)).status, 404);
  const synodGrantCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/grants/command?request_id=http-syn-grn-000000001'), env);
  assert.equal(synodGrantCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/grants/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-grn-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/grants/command?request_id=http-syn-grn-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/grants/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/grants?request_id=http-syn-grn-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/grant?request_id=http-syn-grn-000000001'), env)).status, 404);
  const synodGrantRow = await proxyPublicRequest(
    request('/api/app/synodal-consultation/grant?grant_id=syn-grn-grant-0000000001'),
    env
  );
  assert.equal(synodGrantRow.status, 200);
  assert.equal(new URL(observed.url).search, '?grant_id=syn-grn-grant-0000000001');
  const synodResponseRecord = await proxyPublicRequest(
    request('/api/app/synodal-consultation/responses/recorded?request_id=srsp-art-http1'),
    env
  );
  assert.equal(synodResponseRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/responses/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=srsp-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/responses/recorded?request_id=srsp-art-http1&foo=1'), env)).status, 404);
  const synodResponseOpen = await proxyPublicRequest(request('/api/app/synodal-consultation/responses/open?status=SUBMITTED'), env);
  assert.equal(synodResponseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/responses/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/responses/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const synodResponseCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/responses/command?request_id=http-syn-rsp-000000001'), env);
  assert.equal(synodResponseCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/responses/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-rsp-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/responses/command?request_id=http-syn-rsp-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/responses/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/responses?request_id=http-syn-rsp-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/response?request_id=http-syn-rsp-000000001'), env)).status, 404);
  const synodResponseRow = await proxyPublicRequest(
    request('/api/app/synodal-consultation/response?response_id=syn-rsp-response-000001'),
    env
  );
  assert.equal(synodResponseRow.status, 200);
  assert.equal(new URL(observed.url).search, '?response_id=syn-rsp-response-000001');
  const synodWithdrawCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/withdraw/command?request_id=http-syn-wdr-000000001'), env);
  assert.equal(synodWithdrawCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/withdraw/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-wdr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/withdraw/command?request_id=http-syn-wdr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/withdraw/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/withdraw?request_id=http-syn-wdr-000000001'), env)).status, 404);
  const synodMaterialRecord = await proxyPublicRequest(
    request('/api/app/synodal-consultation/materials/recorded?request_id=smat-art-http1'),
    env
  );
  assert.equal(synodMaterialRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/materials/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=smat-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/materials/recorded?request_id=smat-art-http1&foo=1'), env)).status, 404);
  const synodMaterialOpen = await proxyPublicRequest(request('/api/app/synodal-consultation/materials/open?status=APPROVED'), env);
  assert.equal(synodMaterialOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/materials/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/materials/open?status=APPROVED&foo=1'), env)).status, 404);
  const synodMaterialCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/materials/command?request_id=http-syn-mat-000000001'), env);
  assert.equal(synodMaterialCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/materials/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-mat-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/materials/command?request_id=http-syn-mat-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/materials/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/materials?request_id=http-syn-mat-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/material?request_id=http-syn-mat-000000001'), env)).status, 404);
  const synodMaterialRow = await proxyPublicRequest(
    request('/api/app/synodal-consultation/material?material_id=syn-mat-material-000001'),
    env
  );
  assert.equal(synodMaterialRow.status, 200);
  assert.equal(new URL(observed.url).search, '?material_id=syn-mat-material-000001');
  const synodProgressOpen = await proxyPublicRequest(request('/api/app/synodal-consultation/progress/open?status=RECORDED'), env);
  assert.equal(synodProgressOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/progress/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/progress/open?status=RECORDED&foo=1'), env)).status, 404);
  const synodProgressCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/progress/command?request_id=http-syn-prg-000000001'), env);
  assert.equal(synodProgressCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/progress/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-prg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/progress/command?request_id=http-syn-prg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/progress/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/progress?request_id=http-syn-prg-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/progress-record?request_id=http-syn-prg-000000001'), env)).status, 404);
  const synodProgressRow = await proxyPublicRequest(
    request('/api/app/synodal-consultation/progress-record?progress_id=syn-prg-progress-000001'),
    env
  );
  assert.equal(synodProgressRow.status, 200);
  assert.equal(new URL(observed.url).search, '?progress_id=syn-prg-progress-000001');
  const synodSynthesisOpen = await proxyPublicRequest(request('/api/app/synodal-consultation/synthesis/open?status=DRAFT'), env);
  assert.equal(synodSynthesisOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/synthesis/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/synthesis/open?status=DRAFT&foo=1'), env)).status, 404);
  const synodSynthesisCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/synthesis/command?request_id=http-syn-syn-000000001'), env);
  assert.equal(synodSynthesisCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/synthesis/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-syn-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/synthesis/command?request_id=http-syn-syn-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/synthesis/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/synthesis?request_id=http-syn-syn-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/synthesis-run?request_id=http-syn-syn-000000001'), env)).status, 404);
  const synodSynthesisRow = await proxyPublicRequest(
    request('/api/app/synodal-consultation/synthesis-run?synthesis_run_id=syn-syn-synthesis-00001'),
    env
  );
  assert.equal(synodSynthesisRow.status, 200);
  assert.equal(new URL(observed.url).search, '?synthesis_run_id=syn-syn-synthesis-00001');
  const synodApprovalCommand = await proxyPublicRequest(request('/api/app/synodal-consultation/approve/command?request_id=http-syn-apr-000000001'), env);
  assert.equal(synodApprovalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/synodal-consultation/approve/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-syn-apr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/approve/command?request_id=http-syn-apr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/approve/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/approve?request_id=http-syn-apr-000000001'), env)).status, 404);
  const hebrewSynod = await proxyPublicRequest(
    request('/api/app/synodal-consultation/consultation?consultation_id=syn-con-consult-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewSynod.status, 200);
  assert.equal(new URL(observed.url).search, '?consultation_id=syn-con-consult-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultation?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/synodal-consultation/consultations?foo=1', {method: 'POST'}), env)).status, 404);
  const canonDisposeCommand = await proxyPublicRequest(request('/api/app/canon-law/dispose/command?request_id=http-can-dsp-000000001'), env);
  assert.equal(canonDisposeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/dispose/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-can-dsp-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/dispose/command?request_id=http-can-dsp-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/dispose/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/dispose?request_id=http-can-dsp-000000001'), env)).status, 404);
  const canonFlagRecord = await proxyPublicRequest(
    request('/api/app/canon-law/flags/recorded?request_id=cflg-art-http1'),
    env
  );
  assert.equal(canonFlagRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/flags/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cflg-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/flags/recorded?request_id=cflg-art-http1&foo=1'), env)).status, 404);
  const canonFlagOpen = await proxyPublicRequest(request('/api/app/canon-law/flags/open?status=OPEN'), env);
  assert.equal(canonFlagOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/flags/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/flags/open?status=OPEN&foo=1'), env)).status, 404);
  const canonFlagCommand = await proxyPublicRequest(request('/api/app/canon-law/flags/command?request_id=http-can-flg-000000001'), env);
  assert.equal(canonFlagCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/flags/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-can-flg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/flags/command?request_id=http-can-flg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/flags/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/flags?request_id=http-can-flg-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/flag?request_id=http-can-flg-000000001'), env)).status, 404);
  const canonMatterRecord = await proxyPublicRequest(
    request('/api/app/canon-law/matters/recorded?request_id=cmat-art-http1'),
    env
  );
  assert.equal(canonMatterRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/matters/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cmat-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/matters/recorded?request_id=cmat-art-http1&foo=1'), env)).status, 404);
  const canonMatterOpen = await proxyPublicRequest(request('/api/app/canon-law/matters/open?status=OPEN'), env);
  assert.equal(canonMatterOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/matters/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/matters/open?status=OPEN&foo=1'), env)).status, 404);
  const canonMatterCommand = await proxyPublicRequest(request('/api/app/canon-law/matters/command?request_id=http-can-mat-000000001'), env);
  assert.equal(canonMatterCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/matters/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-can-mat-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/matters/command?request_id=http-can-mat-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/matters/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/matters?request_id=http-can-mat-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/matter?request_id=http-can-mat-000000001'), env)).status, 404);
  const canonDecisionRecord = await proxyPublicRequest(
    request('/api/app/canon-law/jurisprudence/recorded?request_id=cjur-art-http1'),
    env
  );
  assert.equal(canonDecisionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/jurisprudence/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cjur-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/jurisprudence/recorded?request_id=cjur-art-http1&foo=1'), env)).status, 404);
  const canonJurisprudenceOpen = await proxyPublicRequest(request('/api/app/canon-law/jurisprudence/open?status=PUBLISHED'), env);
  assert.equal(canonJurisprudenceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/jurisprudence/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/jurisprudence/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const canonDecisionCommand = await proxyPublicRequest(request('/api/app/canon-law/jurisprudence/command?request_id=http-can-jur-000000001'), env);
  assert.equal(canonDecisionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/jurisprudence/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-can-jur-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/jurisprudence/command?request_id=http-can-jur-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/jurisprudence/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/jurisprudence?request_id=http-can-jur-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/decision?request_id=http-can-jur-000000001'), env)).status, 404);
  const canonSearchRecord = await proxyPublicRequest(
    request('/api/app/canon-law/search/recorded?request_id=crun-art-http1'),
    env
  );
  assert.equal(canonSearchRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/search/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=crun-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/search/recorded?request_id=crun-art-http1&foo=1'), env)).status, 404);
  const canonSearchOpen = await proxyPublicRequest(request('/api/app/canon-law/search/open?status=RECORDED'), env);
  assert.equal(canonSearchOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/search/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/search/open?status=RECORDED&foo=1'), env)).status, 404);
  const canonSearchCommand = await proxyPublicRequest(request('/api/app/canon-law/search/command?request_id=http-can-run-000000001'), env);
  assert.equal(canonSearchCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/search/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-can-run-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/search/command?request_id=http-can-run-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/search/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/search?request_id=http-can-run-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/search-run?request_id=http-can-run-000000001'), env)).status, 404);
  const canonProvisionRecord = await proxyPublicRequest(
    request('/api/app/canon-law/provisions/recorded?request_id=cprv-art-http1'),
    env
  );
  assert.equal(canonProvisionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/provisions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=cprv-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/provisions/recorded?request_id=cprv-art-http1&foo=1'), env)).status, 404);
  const canonProvisionOpen = await proxyPublicRequest(request('/api/app/canon-law/provisions/open?status=ACTIVE'), env);
  assert.equal(canonProvisionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/provisions/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/provisions/open?status=ACTIVE&foo=1'), env)).status, 404);
  const canonProvisionCommand = await proxyPublicRequest(request('/api/app/canon-law/provisions/command?request_id=http-can-prv-000000001'), env);
  assert.equal(canonProvisionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/provisions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-can-prv-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/provisions/command?request_id=http-can-prv-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/provisions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/provisions?request_id=http-can-prv-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/provision?request_id=http-can-prv-000000001'), env)).status, 404);
  const canonSourceRecord = await proxyPublicRequest(
    request('/api/app/canon-law/sources/recorded?request_id=csrc-art-http1'),
    env
  );
  assert.equal(canonSourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/sources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=csrc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/sources/recorded?request_id=csrc-art-http1&foo=1'), env)).status, 404);
  const canonSourceOpen = await proxyPublicRequest(request('/api/app/canon-law/sources/open?status=VERIFIED'), env);
  assert.equal(canonSourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/sources/open');
  assert.equal(new URL(observed.url).search, '?status=VERIFIED');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/sources/open?status=VERIFIED&foo=1'), env)).status, 404);
  const canonSourceCommand = await proxyPublicRequest(request('/api/app/canon-law/sources/command?request_id=http-can-src-000000001'), env);
  assert.equal(canonSourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/canon-law/sources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-can-src-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/sources/command?request_id=http-can-src-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/sources/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/sources?request_id=http-can-src-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/source?request_id=http-can-src-000000001'), env)).status, 404);
  const canonListProxy = await proxyPublicRequest(request('/api/app/canon-law/sources'), env);
  assert.equal(canonListProxy.status, 200);
  const canonSourceRow = await proxyPublicRequest(
    request('/api/app/canon-law/source?source_id=can-src-source-00000001'),
    env
  );
  assert.equal(canonSourceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?source_id=can-src-source-00000001');
  const canonProvisionRow = await proxyPublicRequest(
    request('/api/app/canon-law/provision?provision_id=can-prv-provision-000001'),
    env
  );
  assert.equal(canonProvisionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?provision_id=can-prv-provision-000001');
  const canonSearchRow = await proxyPublicRequest(
    request('/api/app/canon-law/search-run?search_run_id=can-run-searchrun-000001'),
    env
  );
  assert.equal(canonSearchRow.status, 200);
  assert.equal(new URL(observed.url).search, '?search_run_id=can-run-searchrun-000001');
  const canonDecisionRow = await proxyPublicRequest(
    request('/api/app/canon-law/decision?jurisprudence_id=can-jur-juris-0000000001'),
    env
  );
  assert.equal(canonDecisionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?jurisprudence_id=can-jur-juris-0000000001');
  const canonMatterRow = await proxyPublicRequest(
    request('/api/app/canon-law/matter?matter_id=can-mat-matter-000000001'),
    env
  );
  assert.equal(canonMatterRow.status, 200);
  assert.equal(new URL(observed.url).search, '?matter_id=can-mat-matter-000000001');
  const canonFlagRow = await proxyPublicRequest(
    request('/api/app/canon-law/flag?flag_id=can-flg-flag-00000000001'),
    env
  );
  assert.equal(canonFlagRow.status, 200);
  assert.equal(new URL(observed.url).search, '?flag_id=can-flg-flag-00000000001');
  const hebrewCanon = await proxyPublicRequest(
    request('/api/app/canon-law/source?source_id=can-src-source-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewCanon.status, 200);
  assert.equal(new URL(observed.url).search, '?source_id=can-src-source-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/source?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/canon-law/sources?foo=1', {method: 'POST'}), env)).status, 404);
  const homilyPacketRecord = await proxyPublicRequest(
    request('/api/app/homily-research/packets/recorded?request_id=hpkt-art-http1'),
    env
  );
  assert.equal(homilyPacketRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/packets/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hpkt-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/packets/recorded?request_id=hpkt-art-http1&foo=1'), env)).status, 404);
  const homilyPacketOpen = await proxyPublicRequest(request('/api/app/homily-research/packets/open?status=REVIEWED'), env);
  assert.equal(homilyPacketOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/packets/open');
  assert.equal(new URL(observed.url).search, '?status=REVIEWED');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/packets/open?status=REVIEWED&foo=1'), env)).status, 404);
  const homilyPacketCommand = await proxyPublicRequest(request('/api/app/homily-research/packets/command?request_id=http-hom-pkt-000000001'), env);
  assert.equal(homilyPacketCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/packets/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hom-pkt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/packets/command?request_id=http-hom-pkt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/packets/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/packets?request_id=http-hom-pkt-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/packet?request_id=http-hom-pkt-000000001'), env)).status, 404);
  const homilyContextRecord = await proxyPublicRequest(
    request('/api/app/homily-research/context/recorded?request_id=hctx-art-http1'),
    env
  );
  assert.equal(homilyContextRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/context/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hctx-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/context/recorded?request_id=hctx-art-http1&foo=1'), env)).status, 404);
  const homilyContextOpen = await proxyPublicRequest(request('/api/app/homily-research/context/open?status=REVIEWED'), env);
  assert.equal(homilyContextOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/context/open');
  assert.equal(new URL(observed.url).search, '?status=REVIEWED');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/context/open?status=REVIEWED&foo=1'), env)).status, 404);
  const homilyContextCommand = await proxyPublicRequest(request('/api/app/homily-research/context/command?request_id=http-hom-ctx-000000001'), env);
  assert.equal(homilyContextCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/context/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hom-ctx-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/context/command?request_id=http-hom-ctx-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/context/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/context?request_id=http-hom-ctx-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/context-entry?request_id=http-hom-ctx-000000001'), env)).status, 404);
  const homilyPatristicRecord = await proxyPublicRequest(
    request('/api/app/homily-research/patristic-passages/recorded?request_id=hpps-art-http1'),
    env
  );
  assert.equal(homilyPatristicRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/patristic-passages/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hpps-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/patristic-passages/recorded?request_id=hpps-art-http1&foo=1'), env)).status, 404);
  const homilyPatristicOpen = await proxyPublicRequest(request('/api/app/homily-research/patristic-passages/open?status=ACTIVE'), env);
  assert.equal(homilyPatristicOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/patristic-passages/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/patristic-passages/open?status=ACTIVE&foo=1'), env)).status, 404);
  const homilyPatristicCommand = await proxyPublicRequest(request('/api/app/homily-research/patristic-passages/command?request_id=http-hom-pps-000000001'), env);
  assert.equal(homilyPatristicCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/patristic-passages/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hom-pps-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/patristic-passages/command?request_id=http-hom-pps-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/patristic-passages/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/patristic-passages?request_id=http-hom-pps-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/patristic-passage?request_id=http-hom-pps-000000001'), env)).status, 404);
  const homilyWorkRecord = await proxyPublicRequest(
    request('/api/app/homily-research/works/recorded?request_id=hpat-art-http1'),
    env
  );
  assert.equal(homilyWorkRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/works/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hpat-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/works/recorded?request_id=hpat-art-http1&foo=1'), env)).status, 404);
  const homilyWorkOpen = await proxyPublicRequest(request('/api/app/homily-research/works/open?status=PUBLISHED'), env);
  assert.equal(homilyWorkOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/works/open');
  assert.equal(new URL(observed.url).search, '?status=PUBLISHED');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/works/open?status=PUBLISHED&foo=1'), env)).status, 404);
  const homilyWorkCommand = await proxyPublicRequest(request('/api/app/homily-research/works/command?request_id=http-hom-pat-000000001'), env);
  assert.equal(homilyWorkCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/works/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hom-pat-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/works/command?request_id=http-hom-pat-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/works/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/works?request_id=http-hom-pat-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/work?request_id=http-hom-pat-000000001'), env)).status, 404);
  const homilyPassageRecord = await proxyPublicRequest(
    request('/api/app/homily-research/passages/recorded?request_id=hscp-art-http1'),
    env
  );
  assert.equal(homilyPassageRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/passages/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hscp-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/passages/recorded?request_id=hscp-art-http1&foo=1'), env)).status, 404);
  const homilyScriptureOpen = await proxyPublicRequest(request('/api/app/homily-research/passages/open?status=ACTIVE'), env);
  assert.equal(homilyScriptureOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/passages/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/passages/open?status=ACTIVE&foo=1'), env)).status, 404);
  const homilyPassageCommand = await proxyPublicRequest(request('/api/app/homily-research/passages/command?request_id=http-hom-scp-000000001'), env);
  assert.equal(homilyPassageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/passages/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hom-scp-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/passages/command?request_id=http-hom-scp-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/passages/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/passages?request_id=http-hom-scp-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/passage?request_id=http-hom-scp-000000001'), env)).status, 404);
  const homilyEditionRecord = await proxyPublicRequest(
    request('/api/app/homily-research/editions/recorded?request_id=hedt-art-http1'),
    env
  );
  assert.equal(homilyEditionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/editions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hedt-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/editions/recorded?request_id=hedt-art-http1&foo=1'), env)).status, 404);
  const homilyEditionOpen = await proxyPublicRequest(request('/api/app/homily-research/editions/open?status=AUTHORIZED'), env);
  assert.equal(homilyEditionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/editions/open');
  assert.equal(new URL(observed.url).search, '?status=AUTHORIZED');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/editions/open?status=AUTHORIZED&foo=1'), env)).status, 404);
  const homilyEditionCommand = await proxyPublicRequest(request('/api/app/homily-research/editions/command?request_id=http-hom-edt-000000001'), env);
  assert.equal(homilyEditionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/homily-research/editions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-hom-edt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/editions/command?request_id=http-hom-edt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/editions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/editions?request_id=http-hom-edt-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/edition?request_id=http-hom-edt-000000001'), env)).status, 404);
  const homilyListProxy = await proxyPublicRequest(request('/api/app/homily-research/editions'), env);
  assert.equal(homilyListProxy.status, 200);
  const homilyEditionRow = await proxyPublicRequest(
    request('/api/app/homily-research/edition?edition_id=hom-edt-edition-0000001'),
    env
  );
  assert.equal(homilyEditionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?edition_id=hom-edt-edition-0000001');
  const homilyPassageRow = await proxyPublicRequest(
    request('/api/app/homily-research/passage?passage_id=hom-scp-passage-0000001'),
    env
  );
  assert.equal(homilyPassageRow.status, 200);
  assert.equal(new URL(observed.url).search, '?passage_id=hom-scp-passage-0000001');
  const homilyScriptureSearchRow = await proxyPublicRequest(
    request('/api/app/homily-research/scripture-search?q=Jn%201'),
    env
  );
  assert.equal(homilyScriptureSearchRow.status, 200);
  assert.equal(new URL(observed.url).search, '?q=Jn%201');
  const homilyWorkRow = await proxyPublicRequest(
    request('/api/app/homily-research/work?work_id=hom-pat-work-0000000001'),
    env
  );
  assert.equal(homilyWorkRow.status, 200);
  assert.equal(new URL(observed.url).search, '?work_id=hom-pat-work-0000000001');
  const homilyPatristicRow = await proxyPublicRequest(
    request('/api/app/homily-research/patristic-passage?patristic_passage_id=hom-pps-ppassage-000001'),
    env
  );
  assert.equal(homilyPatristicRow.status, 200);
  assert.equal(new URL(observed.url).search, '?patristic_passage_id=hom-pps-ppassage-000001');
  const homilyPatristicsSearchRow = await proxyPublicRequest(
    request('/api/app/homily-research/patristics-search?q=Incarnation'),
    env
  );
  assert.equal(homilyPatristicsSearchRow.status, 200);
  assert.equal(new URL(observed.url).search, '?q=Incarnation');
  const homilyContextRow = await proxyPublicRequest(
    request('/api/app/homily-research/context-entry?context_entry_id=hom-ctx-context-0000001'),
    env
  );
  assert.equal(homilyContextRow.status, 200);
  assert.equal(new URL(observed.url).search, '?context_entry_id=hom-ctx-context-0000001');
  const homilyPacketRow = await proxyPublicRequest(
    request('/api/app/homily-research/packet?packet_id=hom-pkt-packet-00000001'),
    env
  );
  assert.equal(homilyPacketRow.status, 200);
  assert.equal(new URL(observed.url).search, '?packet_id=hom-pkt-packet-00000001');
  const hebrewHomily = await proxyPublicRequest(
    request('/api/app/homily-research/edition?edition_id=hom-edt-edition-0000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewHomily.status, 200);
  assert.equal(new URL(observed.url).search, '?edition_id=hom-edt-edition-0000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/edition?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/homily-research/editions?foo=1', {method: 'POST'}), env)).status, 404);
  const liturgyApproveCommand = await proxyPublicRequest(request('/api/app/liturgical-rubrics/approve/command?request_id=http-lit-apr-000000001'), env);
  assert.equal(liturgyApproveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/approve/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lit-apr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/approve/command?request_id=http-lit-apr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/approve/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/approve?request_id=http-lit-apr-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/plan?request_id=http-lit-apr-000000001'), env)).status, 404);
  const liturgyItemRecord = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/items/recorded?request_id=litm-art-http1'),
    env
  );
  assert.equal(liturgyItemRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/items/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=litm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/items/recorded?request_id=litm-art-http1&foo=1'), env)).status, 404);
  const liturgyItemOpen = await proxyPublicRequest(request('/api/app/liturgical-rubrics/items/open?status=PENDING'), env);
  assert.equal(liturgyItemOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/items/open');
  assert.equal(new URL(observed.url).search, '?status=PENDING');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/items/open?status=PENDING&foo=1'), env)).status, 404);
  const liturgyItemCommand = await proxyPublicRequest(request('/api/app/liturgical-rubrics/items/command?request_id=http-lit-itm-000000001'), env);
  assert.equal(liturgyItemCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/items/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lit-itm-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/items/command?request_id=http-lit-itm-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/items/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/items?request_id=http-lit-itm-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/item?request_id=http-lit-itm-000000001'), env)).status, 404);
  const liturgyPlanRecord = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/plans/recorded?request_id=lpln-art-http1'),
    env
  );
  assert.equal(liturgyPlanRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/plans/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lpln-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/plans/recorded?request_id=lpln-art-http1&foo=1'), env)).status, 404);
  const liturgyPlanOpen = await proxyPublicRequest(request('/api/app/liturgical-rubrics/plans/open?status=DRAFT'), env);
  assert.equal(liturgyPlanOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/plans/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/plans/open?status=DRAFT&foo=1'), env)).status, 404);
  const liturgyPlanCommand = await proxyPublicRequest(request('/api/app/liturgical-rubrics/plans/command?request_id=http-lit-pln-000000001'), env);
  assert.equal(liturgyPlanCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/plans/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lit-pln-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/plans/command?request_id=http-lit-pln-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/plans/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/plans?request_id=http-lit-pln-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/plan?request_id=http-lit-pln-000000001'), env)).status, 404);
  const liturgyConfirmCommand = await proxyPublicRequest(request('/api/app/liturgical-rubrics/confirm/command?request_id=http-lit-cnf-000000001'), env);
  assert.equal(liturgyConfirmCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/confirm/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lit-cnf-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/confirm/command?request_id=http-lit-cnf-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/confirm/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/confirm?request_id=http-lit-cnf-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/run?request_id=http-lit-cnf-000000001'), env)).status, 404);
  const liturgyApplicabilityRecord = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/applicability/recorded?request_id=lapp-art-http1'),
    env
  );
  assert.equal(liturgyApplicabilityRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/applicability/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lapp-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/applicability/recorded?request_id=lapp-art-http1&foo=1'), env)).status, 404);
  const liturgyApplicabilityOpen = await proxyPublicRequest(request('/api/app/liturgical-rubrics/applicability/open?status=CANDIDATE'), env);
  assert.equal(liturgyApplicabilityOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/applicability/open');
  assert.equal(new URL(observed.url).search, '?status=CANDIDATE');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/applicability/open?status=CANDIDATE&foo=1'), env)).status, 404);
  const liturgyApplicabilityCommand = await proxyPublicRequest(request('/api/app/liturgical-rubrics/applicability/command?request_id=http-lit-app-000000001'), env);
  assert.equal(liturgyApplicabilityCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/applicability/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lit-app-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/applicability/command?request_id=http-lit-app-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/applicability/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/applicability?request_id=http-lit-app-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/run?request_id=http-lit-app-000000001'), env)).status, 404);
  const liturgyPassageRecord = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/passages/recorded?request_id=lrbc-art-http1'),
    env
  );
  assert.equal(liturgyPassageRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/passages/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lrbc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/passages/recorded?request_id=lrbc-art-http1&foo=1'), env)).status, 404);
  const liturgyPassageOpen = await proxyPublicRequest(request('/api/app/liturgical-rubrics/passages/open?status=ACTIVE'), env);
  assert.equal(liturgyPassageOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/passages/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/passages/open?status=ACTIVE&foo=1'), env)).status, 404);
  const liturgyPassageCommand = await proxyPublicRequest(request('/api/app/liturgical-rubrics/passages/command?request_id=http-lit-rbc-000000001'), env);
  assert.equal(liturgyPassageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/passages/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lit-rbc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/passages/command?request_id=http-lit-rbc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/passages/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/passages?request_id=http-lit-rbc-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/passage?request_id=http-lit-rbc-000000001'), env)).status, 404);
  const liturgyNormRecord = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/norms/recorded?request_id=lnrm-art-http1'),
    env
  );
  assert.equal(liturgyNormRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/norms/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lnrm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms/recorded?request_id=lnrm-art-http1&foo=1'), env)).status, 404);
  const liturgyNormOpen = await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms/open?status=VERIFIED'), env);
  assert.equal(liturgyNormOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/norms/open');
  assert.equal(new URL(observed.url).search, '?status=VERIFIED');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms/open?status=VERIFIED&foo=1'), env)).status, 404);
  const liturgyNormCommand = await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms/command?request_id=http-lit-nrm-000000001'), env);
  assert.equal(liturgyNormCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/liturgical-rubrics/norms/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lit-nrm-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms/command?request_id=http-lit-nrm-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms?request_id=http-lit-nrm-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norm?request_id=http-lit-nrm-000000001'), env)).status, 404);
  const liturgyListProxy = await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms'), env);
  assert.equal(liturgyListProxy.status, 200);
  const liturgyNormRow = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/norm?norm_id=lit-nrm-norm-0000000001'),
    env
  );
  assert.equal(liturgyNormRow.status, 200);
  assert.equal(new URL(observed.url).search, '?norm_id=lit-nrm-norm-0000000001');
  const liturgyPassageRow = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/passage?passage_id=lit-rbc-passage-0000001'),
    env
  );
  assert.equal(liturgyPassageRow.status, 200);
  assert.equal(new URL(observed.url).search, '?passage_id=lit-rbc-passage-0000001');
  const liturgySearchRow = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/search?celebration_label=Sunday%20Mass&rite_label=Roman%20Rite&jurisdiction_label=United%20States'),
    env
  );
  assert.equal(liturgySearchRow.status, 200);
  assert.equal(new URL(observed.url).search, '?celebration_label=Sunday%20Mass&rite_label=Roman%20Rite&jurisdiction_label=United%20States');
  const liturgyRunRow = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/run?applicability_run_id=lit-app-run-00000000001'),
    env
  );
  assert.equal(liturgyRunRow.status, 200);
  assert.equal(new URL(observed.url).search, '?applicability_run_id=lit-app-run-00000000001');
  const liturgyPlanRow = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/plan?plan_id=lit-pln-plan-0000000001'),
    env
  );
  assert.equal(liturgyPlanRow.status, 200);
  assert.equal(new URL(observed.url).search, '?plan_id=lit-pln-plan-0000000001');
  const liturgyItemRow = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/item?item_id=lit-itm-item-0000000001'),
    env
  );
  assert.equal(liturgyItemRow.status, 200);
  assert.equal(new URL(observed.url).search, '?item_id=lit-itm-item-0000000001');
  const hebrewLiturgy = await proxyPublicRequest(
    request('/api/app/liturgical-rubrics/norm?norm_id=lit-nrm-norm-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewLiturgy.status, 200);
  assert.equal(new URL(observed.url).search, '?norm_id=lit-nrm-norm-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norm?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/liturgical-rubrics/norms?foo=1', {method: 'POST'}), env)).status, 404);
  const musicRehearsalRecord = await proxyPublicRequest(
    request('/api/app/sacred-music/rehearsals/recorded?request_id=smrh-art-http1'),
    env
  );
  assert.equal(musicRehearsalRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/rehearsals/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=smrh-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/rehearsals/recorded?request_id=smrh-art-http1&foo=1'), env)).status, 404);
  const musicRehearsalOpen = await proxyPublicRequest(request('/api/app/sacred-music/rehearsals/open?status=OPEN'), env);
  assert.equal(musicRehearsalOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/rehearsals/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/rehearsals/open?status=OPEN&foo=1'), env)).status, 404);
  const musicRehearsalCommand = await proxyPublicRequest(request('/api/app/sacred-music/rehearsals/command?request_id=http-mus-reh-000000001'), env);
  assert.equal(musicRehearsalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/rehearsals/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mus-reh-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/rehearsals/command?request_id=http-mus-reh-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/rehearsals/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/rehearsals?request_id=http-mus-reh-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/rehearsal?request_id=http-mus-reh-000000001'), env)).status, 404);
  const musicEnsembleRecord = await proxyPublicRequest(
    request('/api/app/sacred-music/ensembles/recorded?request_id=smen-art-http1'),
    env
  );
  assert.equal(musicEnsembleRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/ensembles/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=smen-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/ensembles/recorded?request_id=smen-art-http1&foo=1'), env)).status, 404);
  const musicEnsembleOpen = await proxyPublicRequest(request('/api/app/sacred-music/ensembles/open?status=ACTIVE'), env);
  assert.equal(musicEnsembleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/ensembles/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/ensembles/open?status=ACTIVE&foo=1'), env)).status, 404);
  const musicEnsembleCommand = await proxyPublicRequest(request('/api/app/sacred-music/ensembles/command?request_id=http-mus-ens-000000001'), env);
  assert.equal(musicEnsembleCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/ensembles/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mus-ens-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/ensembles/command?request_id=http-mus-ens-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/ensembles/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/ensembles?request_id=http-mus-ens-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/ensemble?request_id=http-mus-ens-000000001'), env)).status, 404);
  const musicResourceRecord = await proxyPublicRequest(
    request('/api/app/sacred-music/resources/recorded?request_id=smrs-art-http1'),
    env
  );
  assert.equal(musicResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=smrs-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/resources/recorded?request_id=smrs-art-http1&foo=1'), env)).status, 404);
  const musicResourceOpen = await proxyPublicRequest(request('/api/app/sacred-music/resources/open?status=READY'), env);
  assert.equal(musicResourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/resources/open');
  assert.equal(new URL(observed.url).search, '?status=READY');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/resources/open?status=READY&foo=1'), env)).status, 404);
  const musicResourceCommand = await proxyPublicRequest(request('/api/app/sacred-music/resources/command?request_id=http-mus-res-000000001'), env);
  assert.equal(musicResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mus-res-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/resources/command?request_id=http-mus-res-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/resources/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/resources?request_id=http-mus-res-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/resource?request_id=http-mus-res-000000001'), env)).status, 404);
  const musicPlanRecord = await proxyPublicRequest(
    request('/api/app/sacred-music/plans/recorded?request_id=smpl-art-http1'),
    env
  );
  assert.equal(musicPlanRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/plans/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=smpl-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/plans/recorded?request_id=smpl-art-http1&foo=1'), env)).status, 404);
  const musicPlanOpen = await proxyPublicRequest(request('/api/app/sacred-music/plans/open?status=APPROVED'), env);
  assert.equal(musicPlanOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/plans/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/plans/open?status=APPROVED&foo=1'), env)).status, 404);
  const musicPlanCommand = await proxyPublicRequest(request('/api/app/sacred-music/plans/command?request_id=http-mus-pln-000000001'), env);
  assert.equal(musicPlanCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/plans/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mus-pln-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/plans/command?request_id=http-mus-pln-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/plans/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/plans?request_id=http-mus-pln-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/plan?request_id=http-mus-pln-000000001'), env)).status, 404);
  const musicWorkRecord = await proxyPublicRequest(
    request('/api/app/sacred-music/works/recorded?request_id=smwk-art-http1'),
    env
  );
  assert.equal(musicWorkRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/works/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=smwk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/works/recorded?request_id=smwk-art-http1&foo=1'), env)).status, 404);
  const musicWorkOpen = await proxyPublicRequest(request('/api/app/sacred-music/works/open?status=CATALOGED'), env);
  assert.equal(musicWorkOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/works/open');
  assert.equal(new URL(observed.url).search, '?status=CATALOGED');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/works/open?status=CATALOGED&foo=1'), env)).status, 404);
  const musicWorkCommand = await proxyPublicRequest(request('/api/app/sacred-music/works/command?request_id=http-mus-wrk-000000001'), env);
  assert.equal(musicWorkCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/sacred-music/works/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mus-wrk-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/works/command?request_id=http-mus-wrk-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/works/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/works?request_id=http-mus-wrk-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/work?request_id=http-mus-wrk-000000001'), env)).status, 404);
  const musicListProxy = await proxyPublicRequest(request('/api/app/sacred-music/works'), env);
  assert.equal(musicListProxy.status, 200);
  const musicWorkRow = await proxyPublicRequest(
    request('/api/app/sacred-music/work?work_id=mus-wrk-work-00000000001'),
    env
  );
  assert.equal(musicWorkRow.status, 200);
  assert.equal(new URL(observed.url).search, '?work_id=mus-wrk-work-00000000001');
  const musicPlanRow = await proxyPublicRequest(
    request('/api/app/sacred-music/plan?plan_id=mus-pln-plan-0000000001'),
    env
  );
  assert.equal(musicPlanRow.status, 200);
  assert.equal(new URL(observed.url).search, '?plan_id=mus-pln-plan-0000000001');
  const musicResourceRow = await proxyPublicRequest(
    request('/api/app/sacred-music/resource?resource_id=mus-res-resource-000001'),
    env
  );
  assert.equal(musicResourceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=mus-res-resource-000001');
  const musicEnsembleRow = await proxyPublicRequest(
    request('/api/app/sacred-music/ensemble?ensemble_id=mus-ens-ensemble-000001'),
    env
  );
  assert.equal(musicEnsembleRow.status, 200);
  assert.equal(new URL(observed.url).search, '?ensemble_id=mus-ens-ensemble-000001');
  const musicRehearsalRow = await proxyPublicRequest(
    request('/api/app/sacred-music/rehearsal?rehearsal_id=mus-reh-rehearsal-00001'),
    env
  );
  assert.equal(musicRehearsalRow.status, 200);
  assert.equal(new URL(observed.url).search, '?rehearsal_id=mus-reh-rehearsal-00001');
  const hebrewMusic = await proxyPublicRequest(
    request('/api/app/sacred-music/work?work_id=mus-wrk-work-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewMusic.status, 200);
  assert.equal(new URL(observed.url).search, '?work_id=mus-wrk-work-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/work?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/sacred-music/works?foo=1', {method: 'POST'}), env)).status, 404);
  const journalStatusCommand = await proxyPublicRequest(request('/api/app/formation-journal/status/command?request_id=http-frm-sts-000000001'), env);
  assert.equal(journalStatusCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/status/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-frm-sts-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/status/command?request_id=http-frm-sts-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/status/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/status?request_id=http-frm-sts-000000001'), env)).status, 404);
  const journalCheckinRecord = await proxyPublicRequest(
    request('/api/app/formation-journal/checkins/recorded?request_id=fchk-art-http1'),
    env
  );
  assert.equal(journalCheckinRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/checkins/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fchk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/checkins/recorded?request_id=fchk-art-http1&foo=1'), env)).status, 404);
  const journalCheckinCommand = await proxyPublicRequest(request('/api/app/formation-journal/checkins/command?request_id=http-frm-chk-000000001'), env);
  assert.equal(journalCheckinCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/checkins/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-frm-chk-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/checkins/command?request_id=http-frm-chk-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/checkins/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/checkins?request_id=http-frm-chk-000000001'), env)).status, 404);
  const journalCheckinOpen = await proxyPublicRequest(request('/api/app/formation-journal/checkins/open?status=RECORDED'), env);
  assert.equal(journalCheckinOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/checkins/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/checkins/open?status=RECORDED&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/checkin?request_id=http-frm-chk-000000001'), env)).status, 404);
  const journalGoalRecord = await proxyPublicRequest(
    request('/api/app/formation-journal/goals/recorded?request_id=fjgl-art-http1'),
    env
  );
  assert.equal(journalGoalRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/goals/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fjgl-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/goals/recorded?request_id=fjgl-art-http1&foo=1'), env)).status, 404);
  const journalGoalCommand = await proxyPublicRequest(request('/api/app/formation-journal/goals/command?request_id=http-frm-gol-000000001'), env);
  assert.equal(journalGoalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/goals/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-frm-gol-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/goals/command?request_id=http-frm-gol-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/goals/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/goals?request_id=http-frm-gol-000000001'), env)).status, 404);
  const journalGoalOpen = await proxyPublicRequest(request('/api/app/formation-journal/goals/open?status=ACTIVE'), env);
  assert.equal(journalGoalOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/goals/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/goals/open?status=ACTIVE&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/goal?request_id=http-frm-gol-000000001'), env)).status, 404);
  const journalProgressCommand = await proxyPublicRequest(request('/api/app/formation-journal/progress/command?request_id=http-frm-prg-000000001'), env);
  assert.equal(journalProgressCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/progress/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-frm-prg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/progress/command?request_id=http-frm-prg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/progress/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/progress?request_id=http-frm-prg-000000001'), env)).status, 404);
  const journalProgressOpen = await proxyPublicRequest(request('/api/app/formation-journal/progress/open?reading_status=IN_PROGRESS'), env);
  assert.equal(journalProgressOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/progress/open');
  assert.equal(new URL(observed.url).search, '?reading_status=IN_PROGRESS');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/progress/open?reading_status=IN_PROGRESS&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/progress-record?request_id=http-frm-prg-000000001'), env)).status, 404);
  const journalReadingRecord = await proxyPublicRequest(
    request('/api/app/formation-journal/reading/recorded?request_id=fjrd-art-http1'),
    env
  );
  assert.equal(journalReadingRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/reading/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fjrd-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/reading/recorded?request_id=fjrd-art-http1&foo=1'), env)).status, 404);
  const journalReadingOpen = await proxyPublicRequest(request('/api/app/formation-journal/reading/open?status=IN_PROGRESS'), env);
  assert.equal(journalReadingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/reading/open');
  assert.equal(new URL(observed.url).search, '?status=IN_PROGRESS');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/reading/open?status=IN_PROGRESS&foo=1'), env)).status, 404);
  const journalReadingCommand = await proxyPublicRequest(request('/api/app/formation-journal/reading/command?request_id=http-frm-rdg-000000001'), env);
  assert.equal(journalReadingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/reading/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-frm-rdg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/reading/command?request_id=http-frm-rdg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/reading/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/reading?request_id=http-frm-rdg-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/reading-item?request_id=http-frm-rdg-000000001'), env)).status, 404);
  const journalSealCommand = await proxyPublicRequest(request('/api/app/formation-journal/seal/command?request_id=http-frm-sel-000000001'), env);
  assert.equal(journalSealCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/seal/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-frm-sel-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/seal/command?request_id=http-frm-sel-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/seal/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/seal?request_id=http-frm-sel-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entry?request_id=http-frm-sel-000000001'), env)).status, 404);
  const journalEntryRecord = await proxyPublicRequest(
    request('/api/app/formation-journal/entries/recorded?request_id=fjre-art-http1'),
    env
  );
  assert.equal(journalEntryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/entries/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fjre-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entries/recorded?request_id=fjre-art-http1&foo=1'), env)).status, 404);
  const journalEntryCommand = await proxyPublicRequest(request('/api/app/formation-journal/entries/command?request_id=http-frm-ent-000000001'), env);
  assert.equal(journalEntryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/entries/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-frm-ent-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entries/command?request_id=http-frm-ent-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entries/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entries?request_id=http-frm-ent-000000001'), env)).status, 404);
  const journalEntryOpen = await proxyPublicRequest(request('/api/app/formation-journal/entries/open?status=ACTIVE'), env);
  assert.equal(journalEntryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/formation-journal/entries/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entries/open?status=ACTIVE&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entry?request_id=http-frm-ent-000000001'), env)).status, 404);
  const journalListProxy = await proxyPublicRequest(request('/api/app/formation-journal/entries'), env);
  assert.equal(journalListProxy.status, 200);
  const journalEntryRow = await proxyPublicRequest(
    request('/api/app/formation-journal/entry?entry_id=frm-ent-entry-000000001'),
    env
  );
  assert.equal(journalEntryRow.status, 200);
  assert.equal(new URL(observed.url).search, '?entry_id=frm-ent-entry-000000001');
  const journalReadingRow = await proxyPublicRequest(
    request('/api/app/formation-journal/reading-item?reading_item_id=frm-rdg-reading-000001'),
    env
  );
  assert.equal(journalReadingRow.status, 200);
  assert.equal(new URL(observed.url).search, '?reading_item_id=frm-rdg-reading-000001');
  const journalProgressRow = await proxyPublicRequest(
    request('/api/app/formation-journal/progress-record?progress_id=frm-prg-progress-00001'),
    env
  );
  assert.equal(journalProgressRow.status, 200);
  assert.equal(new URL(observed.url).search, '?progress_id=frm-prg-progress-00001');
  const journalGoalRow = await proxyPublicRequest(
    request('/api/app/formation-journal/goal?goal_id=frm-gol-goal-0000000001'),
    env
  );
  assert.equal(journalGoalRow.status, 200);
  assert.equal(new URL(observed.url).search, '?goal_id=frm-gol-goal-0000000001');
  const journalCheckinRow = await proxyPublicRequest(
    request('/api/app/formation-journal/checkin?checkin_id=frm-chk-checkin-000001'),
    env
  );
  assert.equal(journalCheckinRow.status, 200);
  assert.equal(new URL(observed.url).search, '?checkin_id=frm-chk-checkin-000001');
  const hebrewJournal = await proxyPublicRequest(
    request('/api/app/formation-journal/entry?entry_id=frm-ent-entry-000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewJournal.status, 200);
  assert.equal(new URL(observed.url).search, '?entry_id=frm-ent-entry-000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entry?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/formation-journal/entries?foo=1', {method: 'POST'}), env)).status, 404);
  const evangelReferralOpen = await proxyPublicRequest(
    request('/api/app/evangelization/referrals/open?status=QUEUED'),
    env
  );
  assert.equal(evangelReferralOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/referrals/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/referrals/open?status=QUEUED&foo=1'), env)).status, 404);
  const evangelReferralRecord = await proxyPublicRequest(
    request('/api/app/evangelization/referrals/recorded?request_id=evrf-art-http1'),
    env
  );
  assert.equal(evangelReferralRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/referrals/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=evrf-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/referrals/recorded?request_id=evrf-art-http1&foo=1'), env)).status, 404);
  const evangelReferralCommand = await proxyPublicRequest(request('/api/app/evangelization/referrals/command?request_id=http-eva-ref-000000001'), env);
  assert.equal(evangelReferralCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/referrals/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eva-ref-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/referrals/command?request_id=http-eva-ref-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/referrals/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/referrals?request_id=http-eva-ref-000000001'), env)).status, 404);
  const evangelContactOpen = await proxyPublicRequest(
    request('/api/app/evangelization/contacts/open?status=ACTIVE'),
    env
  );
  assert.equal(evangelContactOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/contacts/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/contacts/open?status=ACTIVE&foo=1'), env)).status, 404);
  const evangelContactRecord = await proxyPublicRequest(
    request('/api/app/evangelization/contacts/recorded?request_id=evct-art-http1'),
    env
  );
  assert.equal(evangelContactRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/contacts/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=evct-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/contacts/recorded?request_id=evct-art-http1&foo=1'), env)).status, 404);
  const evangelContactCommand = await proxyPublicRequest(request('/api/app/evangelization/contacts/command?request_id=http-eva-ctc-000000001'), env);
  assert.equal(evangelContactCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/contacts/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eva-ctc-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/contacts/command?request_id=http-eva-ctc-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/contacts/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/contacts?request_id=http-eva-ctc-000000001'), env)).status, 404);
  const evangelPublishCommand = await proxyPublicRequest(request('/api/app/evangelization/publish/command?request_id=http-eva-pub-000000001'), env);
  assert.equal(evangelPublishCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/publish/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eva-pub-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/publish/command?request_id=http-eva-pub-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/publish/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/publish?request_id=http-eva-pub-000000001'), env)).status, 404);
  const evangelPacketCommand = await proxyPublicRequest(request('/api/app/evangelization/packets/command?request_id=http-eva-pkt-000000001'), env);
  assert.equal(evangelPacketCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/packets/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eva-pkt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/packets/command?request_id=http-eva-pkt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/packets/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/packets?request_id=http-eva-pkt-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/packet?request_id=http-eva-pkt-000000001'), env)).status, 404);
  const evangelQuestionRecord = await proxyPublicRequest(
    request('/api/app/evangelization/questions/recorded?request_id=evrq-art-http1'),
    env
  );
  assert.equal(evangelQuestionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/questions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=evrq-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/questions/recorded?request_id=evrq-art-http1&foo=1'), env)).status, 404);
  const evangelQuestionCommand = await proxyPublicRequest(request('/api/app/evangelization/questions/command?request_id=http-eva-qst-000000001'), env);
  assert.equal(evangelQuestionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/questions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eva-qst-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/questions/command?request_id=http-eva-qst-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/questions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/questions?request_id=http-eva-qst-000000001'), env)).status, 404);
  const evangelQuestionOpen = await proxyPublicRequest(request('/api/app/evangelization/questions/open?status=OPEN'), env);
  assert.equal(evangelQuestionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/questions/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/questions/open?status=OPEN&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/question?request_id=http-eva-qst-000000001'), env)).status, 404);
  const evangelResourceRecord = await proxyPublicRequest(
    request('/api/app/evangelization/resources/recorded?request_id=eres-art-http1'),
    env
  );
  assert.equal(evangelResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=eres-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resources/recorded?request_id=eres-art-http1&foo=1'), env)).status, 404);
  const evangelResourceOpen = await proxyPublicRequest(request('/api/app/evangelization/resources/open?status=APPROVED'), env);
  assert.equal(evangelResourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/resources/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resources/open?status=APPROVED&foo=1'), env)).status, 404);
  const evangelResourceCommand = await proxyPublicRequest(request('/api/app/evangelization/resources/command?request_id=http-eva-res-000000001'), env);
  assert.equal(evangelResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/evangelization/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-eva-res-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resources/command?request_id=http-eva-res-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resources/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resources?request_id=http-eva-res-000000001'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resource?request_id=http-eva-res-000000001'), env)).status, 404);
  const evangelListProxy = await proxyPublicRequest(request('/api/app/evangelization/resources'), env);
  assert.equal(evangelListProxy.status, 200);
  const evangelResourceRow = await proxyPublicRequest(
    request('/api/app/evangelization/resource?resource_id=eva-res-resource-000001'),
    env
  );
  assert.equal(evangelResourceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=eva-res-resource-000001');
  const evangelQuestionRow = await proxyPublicRequest(
    request('/api/app/evangelization/question?question_id=eva-qst-question-000001'),
    env
  );
  assert.equal(evangelQuestionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?question_id=eva-qst-question-000001');
  const evangelPacketRow = await proxyPublicRequest(
    request('/api/app/evangelization/packet?packet_id=eva-pkt-packet-000000001'),
    env
  );
  assert.equal(evangelPacketRow.status, 200);
  assert.equal(new URL(observed.url).search, '?packet_id=eva-pkt-packet-000000001');
  const evangelContactRow = await proxyPublicRequest(
    request('/api/app/evangelization/contact?contact_id=eva-ctc-contact-000000001'),
    env
  );
  assert.equal(evangelContactRow.status, 200);
  assert.equal(new URL(observed.url).search, '?contact_id=eva-ctc-contact-000000001');
  const evangelReferralRow = await proxyPublicRequest(
    request('/api/app/evangelization/referral?referral_id=eva-ref-referral-000001'),
    env
  );
  assert.equal(evangelReferralRow.status, 200);
  assert.equal(new URL(observed.url).search, '?referral_id=eva-ref-referral-000001');
  const hebrewEvangel = await proxyPublicRequest(
    request('/api/app/evangelization/resource?resource_id=eva-res-resource-000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewEvangel.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=eva-res-resource-000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resource?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/evangelization/resources?foo=1', {method: 'POST'}), env)).status, 404);
  const vocationAcknowledgeCommand = await proxyPublicRequest(request('/api/app/vocation-resources/acknowledge/command?request_id=http-voc-ack-000000001'), env);
  assert.equal(vocationAcknowledgeCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/acknowledge/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-voc-ack-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/acknowledge/command?request_id=http-voc-ack-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/acknowledge/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/acknowledge?request_id=http-voc-ack-000000001'), env)).status, 404);
  const vocationInquiryRecord = await proxyPublicRequest(
    request('/api/app/vocation-resources/inquiries/recorded?request_id=voci-art-http1'),
    env
  );
  assert.equal(vocationInquiryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/inquiries/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=voci-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/inquiries/recorded?request_id=voci-art-http1&foo=1'), env)).status, 404);
  const vocationInquiryOpen = await proxyPublicRequest(request('/api/app/vocation-resources/inquiries/open?status=QUEUED'), env);
  assert.equal(vocationInquiryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/inquiries/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/inquiries/open?status=QUEUED&foo=1'), env)).status, 404);
  const vocationInquiryCommand = await proxyPublicRequest(request('/api/app/vocation-resources/inquiries/command?request_id=http-voc-inq-000000001'), env);
  assert.equal(vocationInquiryCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/inquiries/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-voc-inq-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/inquiries/command?request_id=http-voc-inq-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/inquiries/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/inquiries?request_id=http-voc-inq-000000001'), env)).status, 404);
  const vocationDirectorOpen = await proxyPublicRequest(
    request('/api/app/vocation-resources/directors/open?status=ACTIVE'),
    env
  );
  assert.equal(vocationDirectorOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/directors/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/directors/open?status=ACTIVE&foo=1'), env)).status, 404);
  const vocationDirectorRecord = await proxyPublicRequest(
    request('/api/app/vocation-resources/directors/recorded?request_id=vocd-art-http1'),
    env
  );
  assert.equal(vocationDirectorRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/directors/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vocd-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/directors/recorded?request_id=vocd-art-http1&foo=1'), env)).status, 404);
  const vocationDirectorCommand = await proxyPublicRequest(request('/api/app/vocation-resources/directors/command?request_id=http-voc-dir-000000001'), env);
  assert.equal(vocationDirectorCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/directors/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-voc-dir-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/directors/command?request_id=http-voc-dir-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/directors/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/directors?request_id=http-voc-dir-000000001'), env)).status, 404);
  const vocationCommunityRecord = await proxyPublicRequest(
    request('/api/app/vocation-resources/communities/recorded?request_id=vocc-art-http1'),
    env
  );
  assert.equal(vocationCommunityRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/communities/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vocc-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/communities/recorded?request_id=vocc-art-http1&foo=1'), env)).status, 404);
  const vocationCommunityOpen = await proxyPublicRequest(request('/api/app/vocation-resources/communities/open?status=ACTIVE'), env);
  assert.equal(vocationCommunityOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/communities/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/communities/open?status=ACTIVE&foo=1'), env)).status, 404);
  const vocationCommunityCommand = await proxyPublicRequest(request('/api/app/vocation-resources/communities/command?request_id=http-voc-com-000000001'), env);
  assert.equal(vocationCommunityCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/communities/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-voc-com-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/communities/command?request_id=http-voc-com-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/communities/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/communities?request_id=http-voc-com-000000001'), env)).status, 404);
  const vocationPathRecord = await proxyPublicRequest(
    request('/api/app/vocation-resources/paths/recorded?request_id=vocp-art-http1'),
    env
  );
  assert.equal(vocationPathRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/paths/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vocp-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/paths/recorded?request_id=vocp-art-http1&foo=1'), env)).status, 404);
  const vocationPathOpen = await proxyPublicRequest(request('/api/app/vocation-resources/paths/open?status=APPROVED'), env);
  assert.equal(vocationPathOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/paths/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/paths/open?status=APPROVED&foo=1'), env)).status, 404);
  const vocationPathCommand = await proxyPublicRequest(request('/api/app/vocation-resources/paths/command?request_id=http-voc-pth-000000001'), env);
  assert.equal(vocationPathCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vocation-resources/paths/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-voc-pth-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/paths/command?request_id=http-voc-pth-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/paths/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/paths?request_id=http-voc-pth-000000001'), env)).status, 404);
  const vocationListProxy = await proxyPublicRequest(request('/api/app/vocation-resources/paths'), env);
  assert.equal(vocationListProxy.status, 200);
  const vocationPathRow = await proxyPublicRequest(
    request('/api/app/vocation-resources/path?path_id=voc-pth-path-0000000001'),
    env
  );
  assert.equal(vocationPathRow.status, 200);
  assert.equal(new URL(observed.url).search, '?path_id=voc-pth-path-0000000001');
  const vocationCommunityRow = await proxyPublicRequest(
    request('/api/app/vocation-resources/community?community_id=voc-com-community-00001'),
    env
  );
  assert.equal(vocationCommunityRow.status, 200);
  assert.equal(new URL(observed.url).search, '?community_id=voc-com-community-00001');
  const vocationDirectorRow = await proxyPublicRequest(
    request('/api/app/vocation-resources/director?director_id=voc-dir-director-0000001'),
    env
  );
  assert.equal(vocationDirectorRow.status, 200);
  assert.equal(new URL(observed.url).search, '?director_id=voc-dir-director-0000001');
  const vocationInquiryRow = await proxyPublicRequest(
    request('/api/app/vocation-resources/inquiry?inquiry_id=voc-inq-inquiry-0000001'),
    env
  );
  assert.equal(vocationInquiryRow.status, 200);
  assert.equal(new URL(observed.url).search, '?inquiry_id=voc-inq-inquiry-0000001');
  const hebrewVocation = await proxyPublicRequest(
    request('/api/app/vocation-resources/path?path_id=voc-pth-path-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewVocation.status, 200);
  assert.equal(new URL(observed.url).search, '?path_id=voc-pth-path-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/path?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vocation-resources/paths?foo=1', {method: 'POST'}), env)).status, 404);
  const adorationOfferRecord = await proxyPublicRequest(request('/api/app/adoration-scheduler/offers/recorded?request_id=ado-off-http-0001'), env);
  assert.equal(adorationOfferRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/offers/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ado-off-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/offers/recorded?request_id=ado-off-http-0001&foo=1'), env)).status, 404);
  const adorationOfferCommand = await proxyPublicRequest(request('/api/app/adoration-scheduler/offers/command?request_id=http-ado-off-000000001'), env);
  assert.equal(adorationOfferCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/offers/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ado-off-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/offers/command?request_id=http-ado-off-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/offers/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/offers?request_id=http-ado-off-000000001'), env)).status, 404);
  const adorationSubstituteRecord = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/substitutes/recorded?request_id=asub-art-http1'),
    env
  );
  assert.equal(adorationSubstituteRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/substitutes/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=asub-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/substitutes/recorded?request_id=asub-art-http1&foo=1'), env)).status, 404);
  const adorationSubstituteOpen = await proxyPublicRequest(request('/api/app/adoration-scheduler/substitutes/open?status=OPEN'), env);
  assert.equal(adorationSubstituteOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/substitutes/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/substitutes/open?status=OPEN&foo=1'), env)).status, 404);
  const adorationSubstituteCommand = await proxyPublicRequest(request('/api/app/adoration-scheduler/substitutes/command?request_id=http-ado-sub-000000001'), env);
  assert.equal(adorationSubstituteCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/substitutes/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ado-sub-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/substitutes/command?request_id=http-ado-sub-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/substitutes/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/substitutes?request_id=http-ado-sub-000000001'), env)).status, 404);
  const adorationReminderOpen = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/reminders/open?status=QUEUED'),
    env
  );
  assert.equal(adorationReminderOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/reminders/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/reminders/open?status=QUEUED&foo=1'), env)).status, 404);
  const adorationReminderRecord = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/reminders/recorded?request_id=armd-art-http1'),
    env
  );
  assert.equal(adorationReminderRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/reminders/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=armd-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/reminders/recorded?request_id=armd-art-http1&foo=1'), env)).status, 404);
  const adorationReminderCommand = await proxyPublicRequest(request('/api/app/adoration-scheduler/reminders/command?request_id=http-ado-rmd-000000001'), env);
  assert.equal(adorationReminderCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/reminders/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ado-rmd-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/reminders/command?request_id=http-ado-rmd-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/reminders/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/reminders?request_id=http-ado-rmd-000000001'), env)).status, 404);
  const adorationPreferenceRecord = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/preferences/recorded?request_id=aprf-art-http1'),
    env
  );
  assert.equal(adorationPreferenceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/preferences/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=aprf-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/preferences/recorded?request_id=aprf-art-http1&foo=1'), env)).status, 404);
  const adorationPreferenceOpen = await proxyPublicRequest(request('/api/app/adoration-scheduler/preferences/open?status=ACTIVE'), env);
  assert.equal(adorationPreferenceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/preferences/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/preferences/open?status=ACTIVE&foo=1'), env)).status, 404);
  const adorationPreferenceCommand = await proxyPublicRequest(request('/api/app/adoration-scheduler/preferences/command?request_id=http-ado-prf-000000001'), env);
  assert.equal(adorationPreferenceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/preferences/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ado-prf-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/preferences/command?request_id=http-ado-prf-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/preferences/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/preferences?request_id=http-ado-prf-000000001'), env)).status, 404);
  const adorationCommitmentRecord = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/commitments/recorded?request_id=acmt-art-http1'),
    env
  );
  assert.equal(adorationCommitmentRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/commitments/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=acmt-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/commitments/recorded?request_id=acmt-art-http1&foo=1'), env)).status, 404);
  const adorationCommitmentOpen = await proxyPublicRequest(request('/api/app/adoration-scheduler/commitments/open?status=RESERVED'), env);
  assert.equal(adorationCommitmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/commitments/open');
  assert.equal(new URL(observed.url).search, '?status=RESERVED');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/commitments/open?status=RESERVED&foo=1'), env)).status, 404);
  const adorationCommitmentCommand = await proxyPublicRequest(request('/api/app/adoration-scheduler/commitments/command?request_id=http-ado-cmt-000000001'), env);
  assert.equal(adorationCommitmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/commitments/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ado-cmt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/commitments/command?request_id=http-ado-cmt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/commitments/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/commitments?request_id=http-ado-cmt-000000001'), env)).status, 404);
  const adorationScheduleRecord = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/schedules/recorded?request_id=asch-art-http1'),
    env
  );
  assert.equal(adorationScheduleRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/schedules/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=asch-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules/recorded?request_id=asch-art-http1&foo=1'), env)).status, 404);
  const adorationScheduleOpen = await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules/open?status=OPEN'), env);
  assert.equal(adorationScheduleOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/schedules/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules/open?status=OPEN&foo=1'), env)).status, 404);
  const adorationScheduleCommand = await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules/command?request_id=http-ado-sch-000000001'), env);
  assert.equal(adorationScheduleCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/adoration-scheduler/schedules/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ado-sch-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules/command?request_id=http-ado-sch-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules?request_id=http-ado-sch-000000001'), env)).status, 404);
  const adorationListProxy = await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules'), env);
  assert.equal(adorationListProxy.status, 200);
  const adorationScheduleRow = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/schedule?schedule_id=ado-sch-schedule-00000001'),
    env
  );
  assert.equal(adorationScheduleRow.status, 200);
  assert.equal(new URL(observed.url).search, '?schedule_id=ado-sch-schedule-00000001');
  const adorationCommitmentRow = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/commitment?commitment_id=ado-cmt-commitment-00001'),
    env
  );
  assert.equal(adorationCommitmentRow.status, 200);
  assert.equal(new URL(observed.url).search, '?commitment_id=ado-cmt-commitment-00001');
  const adorationPreferenceRow = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/preference?preference_id=ado-prf-preference-00001'),
    env
  );
  assert.equal(adorationPreferenceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?preference_id=ado-prf-preference-00001');
  const adorationReminderRow = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/reminder?reminder_id=ado-rmd-reminder-0000001'),
    env
  );
  assert.equal(adorationReminderRow.status, 200);
  assert.equal(new URL(observed.url).search, '?reminder_id=ado-rmd-reminder-0000001');
  const adorationSubstituteRow = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/substitute?substitute_request_id=ado-sub-substitute-00001'),
    env
  );
  assert.equal(adorationSubstituteRow.status, 200);
  assert.equal(new URL(observed.url).search, '?substitute_request_id=ado-sub-substitute-00001');
  const adorationOfferRow = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/offer?offer_id=ado-off-offer-0000000001'),
    env
  );
  assert.equal(adorationOfferRow.status, 200);
  assert.equal(new URL(observed.url).search, '?offer_id=ado-off-offer-0000000001');
  const hebrewAdoration = await proxyPublicRequest(
    request('/api/app/adoration-scheduler/schedule?schedule_id=ado-sch-schedule-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewAdoration.status, 200);
  assert.equal(new URL(observed.url).search, '?schedule_id=ado-sch-schedule-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/schedule?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/adoration-scheduler/schedules?foo=1', {method: 'POST'}), env)).status, 404);
  const facilitiesReadingRecord = await proxyPublicRequest(
    request('/api/app/facilities-management/readings/recorded?request_id=frdg-art-http1'),
    env
  );
  assert.equal(facilitiesReadingRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/readings/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=frdg-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/readings/recorded?request_id=frdg-art-http1&foo=1'), env)).status, 404);
  const facilitiesReadingOpen = await proxyPublicRequest(request('/api/app/facilities-management/readings/open?status=RECORDED'), env);
  assert.equal(facilitiesReadingOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/readings/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/readings/open?status=RECORDED&foo=1'), env)).status, 404);
  const facilitiesReadingCommand = await proxyPublicRequest(request('/api/app/facilities-management/readings/command?request_id=http-fac-rdg-000000001'), env);
  assert.equal(facilitiesReadingCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/readings/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-rdg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/readings/command?request_id=http-fac-rdg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/readings/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/readings?request_id=http-fac-rdg-000000001'), env)).status, 404);
  const facilitiesMeterRecord = await proxyPublicRequest(
    request('/api/app/facilities-management/meters/recorded?request_id=fmtr-art-http1'),
    env
  );
  assert.equal(facilitiesMeterRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/meters/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=fmtr-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/meters/recorded?request_id=fmtr-art-http1&foo=1'), env)).status, 404);
  const facilitiesMeterOpen = await proxyPublicRequest(request('/api/app/facilities-management/meters/open?status=ACTIVE'), env);
  assert.equal(facilitiesMeterOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/meters/open');
  assert.equal(new URL(observed.url).search, '?status=ACTIVE');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/meters/open?status=ACTIVE&foo=1'), env)).status, 404);
  const facilitiesMeterCommand = await proxyPublicRequest(request('/api/app/facilities-management/meters/command?request_id=http-fac-mtr-000000001'), env);
  assert.equal(facilitiesMeterCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/meters/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-mtr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/meters/command?request_id=http-fac-mtr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/meters/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/meters?request_id=http-fac-mtr-000000001'), env)).status, 404);
  const facilitiesTransitionCommand = await proxyPublicRequest(request('/api/app/facilities-management/transitions/command?request_id=http-fac-trn-000000001'), env);
  assert.equal(facilitiesTransitionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/transitions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-trn-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/transitions/command?request_id=http-fac-trn-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/transitions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/transitions?request_id=http-fac-trn-000000001'), env)).status, 404);
  const facilitiesWorkOrderCommand = await proxyPublicRequest(request('/api/app/facilities-management/work-orders/command?request_id=http-fac-wo-000000001'), env);
  assert.equal(facilitiesWorkOrderCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/work-orders/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-wo-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/work-orders/command?request_id=http-fac-wo-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/work-orders/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/work-orders?request_id=http-fac-wo-000000001'), env)).status, 404);
  const facilitiesReportRecord = await proxyPublicRequest(
    request('/api/app/facilities-management/reports/recorded?request_id=frep-art-http1'),
    env
  );
  assert.equal(facilitiesReportRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/reports/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=frep-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/reports/recorded?request_id=frep-art-http1&foo=1'), env)).status, 404);
  const facilitiesReportOpen = await proxyPublicRequest(request('/api/app/facilities-management/reports/open?status=SUBMITTED'), env);
  assert.equal(facilitiesReportOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/reports/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/reports/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const facilitiesReportCommand = await proxyPublicRequest(request('/api/app/facilities-management/reports/command?request_id=http-fac-rpt-000000001'), env);
  assert.equal(facilitiesReportCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/facilities-management/reports/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-fac-rpt-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/reports/command?request_id=http-fac-rpt-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/reports/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/reports?request_id=http-fac-rpt-000000001'), env)).status, 404);
  const facilitiesListProxy = await proxyPublicRequest(request('/api/app/facilities-management/reports'), env);
  assert.equal(facilitiesListProxy.status, 200);
  const facilitiesReportRow = await proxyPublicRequest(
    request('/api/app/facilities-management/report?report_id=fac-rpt-report-0000000001'),
    env
  );
  assert.equal(facilitiesReportRow.status, 200);
  assert.equal(new URL(observed.url).search, '?report_id=fac-rpt-report-0000000001');
  const facilitiesWorkOrderRow = await proxyPublicRequest(
    request('/api/app/facilities-management/work-order?work_order_id=fac-wo-work-order-000001'),
    env
  );
  assert.equal(facilitiesWorkOrderRow.status, 200);
  assert.equal(new URL(observed.url).search, '?work_order_id=fac-wo-work-order-000001');
  const facilitiesTransitionRow = await proxyPublicRequest(
    request('/api/app/facilities-management/transition?transition_id=fac-trn-transition-00001'),
    env
  );
  assert.equal(facilitiesTransitionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?transition_id=fac-trn-transition-00001');
  const facilitiesMeterRow = await proxyPublicRequest(
    request('/api/app/facilities-management/meter?meter_id=fac-mtr-meter-0000000001'),
    env
  );
  assert.equal(facilitiesMeterRow.status, 200);
  assert.equal(new URL(observed.url).search, '?meter_id=fac-mtr-meter-0000000001');
  const facilitiesReadingRow = await proxyPublicRequest(
    request('/api/app/facilities-management/reading?reading_id=fac-rdg-reading-00000001'),
    env
  );
  assert.equal(facilitiesReadingRow.status, 200);
  assert.equal(new URL(observed.url).search, '?reading_id=fac-rdg-reading-00000001');
  const hebrewFacilities = await proxyPublicRequest(
    request('/api/app/facilities-management/report?report_id=fac-rpt-report-0000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewFacilities.status, 200);
  assert.equal(new URL(observed.url).search, '?report_id=fac-rpt-report-0000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/report?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/facilities-management/reports?foo=1', {method: 'POST'}), env)).status, 404);
  const manuscriptTranslationRecord = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/translations/recorded?request_id=mstl-art-http1'),
    env
  );
  assert.equal(manuscriptTranslationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/translations/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mstl-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/translations/recorded?request_id=mstl-art-http1&foo=1'), env)).status, 404);
  const manuscriptTranslationOpen = await proxyPublicRequest(request('/api/app/manuscript-transcription/translations/open?status=REVIEWED'), env);
  assert.equal(manuscriptTranslationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/translations/open');
  assert.equal(new URL(observed.url).search, '?status=REVIEWED');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/translations/open?status=REVIEWED&foo=1'), env)).status, 404);
  const manuscriptTranslationCommand = await proxyPublicRequest(request('/api/app/manuscript-transcription/translations/command?request_id=http-mss-tl-000000001'), env);
  assert.equal(manuscriptTranslationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/translations/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mss-tl-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/translations/command?request_id=http-mss-tl-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/translations/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/translations?request_id=http-mss-tl-000000001'), env)).status, 404);
  const manuscriptVerifyCommand = await proxyPublicRequest(request('/api/app/manuscript-transcription/verify/command?request_id=http-mss-vr-000000001'), env);
  assert.equal(manuscriptVerifyCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/verify/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mss-vr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/verify/command?request_id=http-mss-vr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/verify/command'), env)).status, 404);
  const manuscriptTranscriptionRecord = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/transcriptions/recorded?request_id=mstr-art-http1'),
    env
  );
  assert.equal(manuscriptTranscriptionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/transcriptions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mstr-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/transcriptions/recorded?request_id=mstr-art-http1&foo=1'), env)).status, 404);
  const manuscriptTranscriptionOpen = await proxyPublicRequest(request('/api/app/manuscript-transcription/transcriptions/open?status=DRAFT'), env);
  assert.equal(manuscriptTranscriptionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/transcriptions/open');
  assert.equal(new URL(observed.url).search, '?status=DRAFT');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/transcriptions/open?status=DRAFT&foo=1'), env)).status, 404);
  const manuscriptTranscriptionCommand = await proxyPublicRequest(request('/api/app/manuscript-transcription/transcriptions/command?request_id=http-mss-tr-000000001'), env);
  assert.equal(manuscriptTranscriptionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/transcriptions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mss-tr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/transcriptions/command?request_id=http-mss-tr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/transcriptions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/transcriptions?request_id=http-mss-tr-000000001'), env)).status, 404);
  const manuscriptPageCommand = await proxyPublicRequest(request('/api/app/manuscript-transcription/pages/command?request_id=http-mss-pg-000000001'), env);
  assert.equal(manuscriptPageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/pages/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mss-pg-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/pages/command?request_id=http-mss-pg-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/pages/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/pages?request_id=http-mss-pg-000000001'), env)).status, 404);
  const manuscriptPageOpen = await proxyPublicRequest(request('/api/app/manuscript-transcription/pages/open?status=CAPTURED'), env);
  assert.equal(manuscriptPageOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/pages/open');
  assert.equal(new URL(observed.url).search, '?status=CAPTURED');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/pages/open?status=CAPTURED&foo=1'), env)).status, 404);
  const manuscriptWorkRecord = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/works/recorded?request_id=mwrk-art-http1'),
    env
  );
  assert.equal(manuscriptWorkRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/works/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=mwrk-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/works/recorded?request_id=mwrk-art-http1&foo=1'), env)).status, 404);
  const manuscriptWorkOpen = await proxyPublicRequest(request('/api/app/manuscript-transcription/works/open?status=INGESTING'), env);
  assert.equal(manuscriptWorkOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/works/open');
  assert.equal(new URL(observed.url).search, '?status=INGESTING');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/works/open?status=INGESTING&foo=1'), env)).status, 404);
  const manuscriptWorkCommand = await proxyPublicRequest(request('/api/app/manuscript-transcription/works/command?request_id=http-mss-wrk-000000001'), env);
  assert.equal(manuscriptWorkCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/manuscript-transcription/works/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-mss-wrk-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/works/command?request_id=http-mss-wrk-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/works/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/works?request_id=http-mss-wrk-000000001'), env)).status, 404);
  const manuscriptListProxy = await proxyPublicRequest(request('/api/app/manuscript-transcription/works'), env);
  assert.equal(manuscriptListProxy.status, 200);
  const manuscriptWorkRow = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/work?manuscript_id=mss-wrk-work-00000000001'),
    env
  );
  assert.equal(manuscriptWorkRow.status, 200);
  assert.equal(new URL(observed.url).search, '?manuscript_id=mss-wrk-work-00000000001');
  const manuscriptPageRow = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/page?page_id=mss-pg-page-000000000001'),
    env
  );
  assert.equal(manuscriptPageRow.status, 200);
  assert.equal(new URL(observed.url).search, '?page_id=mss-pg-page-000000000001');
  const manuscriptTranscriptionRow = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/transcription?transcription_id=mss-tr-transcription-01'),
    env
  );
  assert.equal(manuscriptTranscriptionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?transcription_id=mss-tr-transcription-01');
  const manuscriptTranslationRow = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/translation?translation_id=mss-tl-translation-00001'),
    env
  );
  assert.equal(manuscriptTranslationRow.status, 200);
  assert.equal(new URL(observed.url).search, '?translation_id=mss-tl-translation-00001');
  const hebrewManuscript = await proxyPublicRequest(
    request('/api/app/manuscript-transcription/work?manuscript_id=mss-wrk-work-00000000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewManuscript.status, 200);
  assert.equal(new URL(observed.url).search, '?manuscript_id=mss-wrk-work-00000000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/work?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/manuscript-transcription/works?foo=1', {method: 'POST'}), env)).status, 404);
  const languageReviewCommand = await proxyPublicRequest(request('/api/app/language-preservation/reviews/command?request_id=http-lan-rev-000000001'), env);
  assert.equal(languageReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/reviews/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lan-rev-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/reviews/command?request_id=http-lan-rev-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/reviews/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/reviews?request_id=http-lan-rev-000000001'), env)).status, 404);
  const languageReviewOpen = await proxyPublicRequest(request('/api/app/language-preservation/reviews/open?decision=APPROVE'), env);
  assert.equal(languageReviewOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/reviews/open');
  assert.equal(new URL(observed.url).search, '?decision=APPROVE');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/reviews/open?decision=APPROVE&foo=1'), env)).status, 404);
  const languageContributionRecord = await proxyPublicRequest(
    request('/api/app/language-preservation/contributions/recorded?request_id=lctr-art-http1'),
    env
  );
  assert.equal(languageContributionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/contributions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lctr-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/contributions/recorded?request_id=lctr-art-http1&foo=1'), env)).status, 404);
  const languageContributionOpen = await proxyPublicRequest(request('/api/app/language-preservation/contributions/open?status=SUBMITTED'), env);
  assert.equal(languageContributionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/contributions/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/contributions/open?status=SUBMITTED&foo=1'), env)).status, 404);
  const languageContributionCommand = await proxyPublicRequest(request('/api/app/language-preservation/contributions/command?request_id=http-lan-ctr-000000001'), env);
  assert.equal(languageContributionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/contributions/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lan-ctr-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/contributions/command?request_id=http-lan-ctr-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/contributions/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/contributions?request_id=http-lan-ctr-000000001'), env)).status, 404);
  const languagePublicationCommand = await proxyPublicRequest(request('/api/app/language-preservation/publications/command?request_id=http-lan-pub-000000001'), env);
  assert.equal(languagePublicationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/publications/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lan-pub-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/publications/command?request_id=http-lan-pub-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/publications/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/publications?request_id=http-lan-pub-000000001'), env)).status, 404);
  const languagePublicationOpen = await proxyPublicRequest(request('/api/app/language-preservation/publications/open?status=APPROVED'), env);
  assert.equal(languagePublicationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/publications/open');
  assert.equal(new URL(observed.url).search, '?status=APPROVED');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/publications/open?status=APPROVED&foo=1'), env)).status, 404);
  const languageResourceRecord = await proxyPublicRequest(
    request('/api/app/language-preservation/resources/recorded?request_id=lres-art-http1'),
    env
  );
  assert.equal(languageResourceRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/resources/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lres-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/resources/recorded?request_id=lres-art-http1&foo=1'), env)).status, 404);
  const languageResourceOpen = await proxyPublicRequest(request('/api/app/language-preservation/resources/open?status=PRESERVED'), env);
  assert.equal(languageResourceOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/resources/open');
  assert.equal(new URL(observed.url).search, '?status=PRESERVED');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/resources/open?status=PRESERVED&foo=1'), env)).status, 404);
  const languageResourceCommand = await proxyPublicRequest(request('/api/app/language-preservation/resources/command?request_id=http-lan-res-000000001'), env);
  assert.equal(languageResourceCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/language-preservation/resources/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-lan-res-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/resources/command?request_id=http-lan-res-000000001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/resources/command'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/resources?request_id=http-lan-res-000000001'), env)).status, 404);
  const languageListProxy = await proxyPublicRequest(request('/api/app/language-preservation/resources'), env);
  assert.equal(languageListProxy.status, 200);
  const languageResourceRow = await proxyPublicRequest(
    request('/api/app/language-preservation/resource?resource_id=lan-res-resource-00000001'),
    env
  );
  assert.equal(languageResourceRow.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=lan-res-resource-00000001');
  const languagePublicationRow = await proxyPublicRequest(
    request('/api/app/language-preservation/publication?publication_id=lan-pub-publication-0001'),
    env
  );
  assert.equal(languagePublicationRow.status, 200);
  assert.equal(new URL(observed.url).search, '?publication_id=lan-pub-publication-0001');
  const languageContributionRow = await proxyPublicRequest(
    request('/api/app/language-preservation/contribution?contribution_id=lan-ctr-contribution-01'),
    env
  );
  assert.equal(languageContributionRow.status, 200);
  assert.equal(new URL(observed.url).search, '?contribution_id=lan-ctr-contribution-01');
  const languageReviewRow = await proxyPublicRequest(
    request('/api/app/language-preservation/review?review_id=lan-rev-review-000000001'),
    env
  );
  assert.equal(languageReviewRow.status, 200);
  assert.equal(new URL(observed.url).search, '?review_id=lan-rev-review-000000001');
  const hebrewLanguage = await proxyPublicRequest(
    request('/api/app/language-preservation/resource?resource_id=lan-res-resource-00000001&storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(hebrewLanguage.status, 200);
  assert.equal(new URL(observed.url).search, '?resource_id=lan-res-resource-00000001&storefront_key=HEBREW_JEWISH');
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/resource?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/language-preservation/resources?foo=1', {method: 'POST'}), env)).status, 404);
  const invitations = await proxyPublicRequest(request('/api/app/family/invitations'), env);
  assert.equal(invitations.status, 200);
  const invitationRecord = await proxyPublicRequest(request('/api/app/family/invitations/recorded?request_id=invite-http-01'), env);
  assert.equal(invitationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/invitations/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=invite-http-01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/invitations/recorded?request_id=invite-http-01&foo=1'), env)).status, 404);
  const familyInvitationOpen = await proxyPublicRequest(
    request('/api/app/family/invitations/open?family_id=invite-http-01&direction=OUTGOING'),
    env
  );
  assert.equal(familyInvitationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/invitations/open');
  assert.equal(new URL(observed.url).search, '?family_id=invite-http-01&direction=OUTGOING');
  assert.equal((await proxyPublicRequest(request('/api/app/family/invitations/open?family_id=invite-http-01&direction=OUTGOING&foo=1'), env)).status, 404);
  const invitationCommand = await proxyPublicRequest(request('/api/app/family/invitations?request_id=http-family-invite-app-01'), env);
  assert.equal(invitationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/invitations');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-invite-app-01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/invitations?request_id=http-family-invite-app-01&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/invitations?foo=1'), env)).status, 404);
  const declineRead = await proxyPublicRequest(request('/api/app/family/invitations/decline?request_id=http-family-decline-0001'), env);
  assert.equal(declineRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/invitations/decline');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-decline-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/invitations/decline?request_id=http-family-decline-0001&foo=1'), env)).status, 404);
  const acceptRead = await proxyPublicRequest(request('/api/app/family/invitations/accept?request_id=http-family-accept-0001'), env);
  assert.equal(acceptRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/invitations/accept');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-accept-0001');
  const listings = await proxyPublicRequest(
    request('/api/app/marketplace/listings?storefront_key=HEBREW_JEWISH'),
    env
  );
  assert.equal(listings.status, 200);
  assert.equal(new URL(observed.url).search, '?storefront_key=HEBREW_JEWISH');
  const reunion = await proxyPublicRequest(
    request('/api/app/family/reunion?reunion_id=fam-reu-reunion-0000000001'),
    env
  );
  assert.equal(reunion.status, 200);
  assert.equal(new URL(observed.url).search, '?reunion_id=fam-reu-reunion-0000000001');
  const reunions = await proxyPublicRequest(
    request('/api/app/family/reunions?family_id=family-space-000000000001'),
    env
  );
  assert.equal(reunions.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions?foo=1'), env)).status, 404);
  const reunionRecord = await proxyPublicRequest(
    request('/api/app/family/reunions/recorded?request_id=reun-http-0001'),
    env
  );
  assert.equal(reunionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=reun-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/recorded?request_id=reun-http-0001&foo=1'), env)).status, 404);
  const familyReunionOpen = await proxyPublicRequest(
    request('/api/app/family/reunions/open?family_id=reun-http-0001&status=PLANNING'),
    env
  );
  assert.equal(familyReunionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/open');
  assert.equal(new URL(observed.url).search, '?family_id=reun-http-0001&status=PLANNING');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/open?family_id=reun-http-0001&status=PLANNING&foo=1'), env)).status, 404);
  const reunionCommand = await proxyPublicRequest(
    request('/api/app/family/reunions?request_id=http-family-reunion-0001'),
    env
  );
  assert.equal(reunionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-reunion-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions?request_id=http-family-reunion-0001&foo=1'), env)).status, 404);
  const locationRecord = await proxyPublicRequest(
    request('/api/app/family/reunions/locations/recorded?request_id=loc-http-00001'),
    env
  );
  assert.equal(locationRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/locations/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=loc-http-00001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/locations/recorded?request_id=loc-http-00001&foo=1'), env)).status, 404);
  const locationOpen = await proxyPublicRequest(
    request('/api/app/family/reunions/locations/open?status=OPEN'),
    env
  );
  assert.equal(locationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/locations/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/locations/open?status=OPEN&foo=1'), env)).status, 404);
  const locationCommand = await proxyPublicRequest(
    request('/api/app/family/reunions/locations?request_id=http-family-reu-loc-0001'),
    env
  );
  assert.equal(locationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/locations');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-reu-loc-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/locations?request_id=http-family-reu-loc-0001&foo=1'), env)).status, 404);
  const voteRecord = await proxyPublicRequest(
    request('/api/app/family/reunions/votes/recorded?request_id=vote-http-0001'),
    env
  );
  assert.equal(voteRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/votes/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vote-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/votes/recorded?request_id=vote-http-0001&foo=1'), env)).status, 404);
  const voteOpen = await proxyPublicRequest(
    request('/api/app/family/reunions/votes/open?vote_value=FOR'),
    env
  );
  assert.equal(voteOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/votes/open');
  assert.equal(new URL(observed.url).search, '?vote_value=FOR');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/votes/open?vote_value=FOR&foo=1'), env)).status, 404);
  const voteCommand = await proxyPublicRequest(
    request('/api/app/family/reunions/votes?request_id=http-family-reu-vote-0001'),
    env
  );
  assert.equal(voteCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/votes');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-reu-vote-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/votes?request_id=http-family-reu-vote-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/vote?request_id=http-family-reu-vote-0001'), env)).status, 404);
  const reunionRsvpRecord = await proxyPublicRequest(
    request('/api/app/family/reunions/rsvp/recorded?request_id=rsvp-reu-http1'),
    env
  );
  assert.equal(reunionRsvpRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/rsvp/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rsvp-reu-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/rsvp/recorded?request_id=rsvp-reu-http1&foo=1'), env)).status, 404);
  const reunionRsvpCommand = await proxyPublicRequest(
    request('/api/app/family/reunions/rsvp?request_id=http-family-reu-rsvp-0001'),
    env
  );
  assert.equal(reunionRsvpCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/rsvp');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-reu-rsvp-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/rsvp?request_id=http-family-reu-rsvp-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/locations?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const expenseOpen = await proxyPublicRequest(request('/api/app/family/reunions/expenses/open?status=RECORDED'), env);
  assert.equal(expenseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/expenses/open');
  assert.equal(new URL(observed.url).search, '?status=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses/open?status=RECORDED&foo=1'), env)).status, 404);
  const expenses = await proxyPublicRequest(
    request('/api/app/family/reunions/expenses?reunion_id=fam-reu-reunion-0000000001'),
    env
  );
  assert.equal(expenses.status, 200);
  assert.equal(new URL(observed.url).search, '?reunion_id=fam-reu-reunion-0000000001');
  const expenseRecord = await proxyPublicRequest(
    request('/api/app/family/reunions/expenses/recorded?request_id=exp-reu-http01'),
    env
  );
  assert.equal(expenseRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/expenses/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=exp-reu-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses/recorded?request_id=exp-reu-http01&foo=1'), env)).status, 404);
  const expenseCommand = await proxyPublicRequest(
    request('/api/app/family/reunions/expenses?request_id=http-family-reu-exp-0001'),
    env
  );
  assert.equal(expenseCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/expenses');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-reu-exp-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses?request_id=http-family-reu-exp-0001&foo=1'), env)).status, 404);
  const reunionShareRecord = await proxyPublicRequest(
    request('/api/app/family/reunions/expenses/shares/recorded?request_id=shr-reu-http01'),
    env
  );
  assert.equal(reunionShareRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/expenses/shares/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=shr-reu-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses/shares/recorded?request_id=shr-reu-http01&foo=1'), env)).status, 404);
  const distributionCommand = await proxyPublicRequest(
    request('/api/app/family/reunions/expenses/distribute?request_id=http-family-reu-exp-dist-0001'),
    env
  );
  assert.equal(distributionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/reunions/expenses/distribute');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-reu-exp-dist-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses/distribute?request_id=http-family-reu-exp-dist-0001&foo=1'), env)).status, 404);
  const expense = await proxyPublicRequest(
    request('/api/app/family/reunions/expense?expense_id=fam-exp-expense-0000000001'),
    env
  );
  assert.equal(expense.status, 200);
  assert.equal(new URL(observed.url).search, '?expense_id=fam-exp-expense-0000000001');
  const expenseLedger = await proxyPublicRequest(
    request('/api/app/family/reunions/expenses/ledger?reunion_id=fam-reu-reunion-0000000001'),
    env
  );
  assert.equal(expenseLedger.status, 200);
  assert.equal(new URL(observed.url).search, '?reunion_id=fam-reu-reunion-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses/ledger?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/reunions/expenses/distribute?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const distribute = await proxyPublicRequest(request('/api/app/family/reunions/expenses/distribute', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(distribute.status, 200);
  const familyProposals = await proxyPublicRequest(
    request('/api/app/family/proposals?family_id=family-space-000000000001'),
    env
  );
  assert.equal(familyProposals.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  const proposalRecord = await proxyPublicRequest(
    request('/api/app/family/proposals/recorded?request_id=prop-fam-http1'),
    env
  );
  assert.equal(proposalRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/proposals/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=prop-fam-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/family/proposals/recorded?request_id=prop-fam-http1&foo=1'), env)).status, 404);
  const familyProposalOpen = await proxyPublicRequest(
    request('/api/app/family/proposals/open?family_id=prop-fam-http1&status=OPEN'),
    env
  );
  assert.equal(familyProposalOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/proposals/open');
  assert.equal(new URL(observed.url).search, '?family_id=prop-fam-http1&status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/proposals/open?family_id=prop-fam-http1&status=OPEN&foo=1'), env)).status, 404);
  const proposalCommand = await proxyPublicRequest(
    request('/api/app/family/proposals?request_id=http-family-proposal-0001'),
    env
  );
  assert.equal(proposalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/proposals');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-proposal-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/proposals?request_id=http-family-proposal-0001&foo=1'), env)).status, 404);
  const familyProposal = await proxyPublicRequest(
    request('/api/app/family/proposal?proposal_id=fam-prop-proposal-00000001'),
    env
  );
  assert.equal(familyProposal.status, 200);
  assert.equal(new URL(observed.url).search, '?proposal_id=fam-prop-proposal-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/proposals?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/proposals?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const familyProposalPost = await proxyPublicRequest(request('/api/app/family/proposals', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(familyProposalPost.status, 200);
  const archiveList = await proxyPublicRequest(
    request('/api/app/family/archive?family_id=family-space-000000000001'),
    env
  );
  assert.equal(archiveList.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  const householdMemoryRecord = await proxyPublicRequest(
    request('/api/app/family/household/memories/recorded?request_id=hmem-art-http1'),
    env
  );
  assert.equal(householdMemoryRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/household/memories/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=hmem-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/memories/recorded?request_id=hmem-art-http1&foo=1'), env)).status, 404);
  const archiveStoredRecord = await proxyPublicRequest(
    request('/api/app/family/archive/recorded?request_id=arc-fam-http01'),
    env
  );
  assert.equal(archiveStoredRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/archive/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=arc-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/archive/recorded?request_id=arc-fam-http01&foo=1'), env)).status, 404);
  const familyArchiveOpen = await proxyPublicRequest(
    request('/api/app/family/archive/open?family_id=arc-fam-http01&record_type=CERTIFICATE'),
    env
  );
  assert.equal(familyArchiveOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/archive/open');
  assert.equal(new URL(observed.url).search, '?family_id=arc-fam-http01&record_type=CERTIFICATE');
  assert.equal((await proxyPublicRequest(request('/api/app/family/archive/open?family_id=arc-fam-http01&record_type=CERTIFICATE&foo=1'), env)).status, 404);
  const familyHouseholdMemoryOpen = await proxyPublicRequest(
    request('/api/app/family/household/memories/open?family_id=arc-fam-http01&record_type=CERTIFICATE'),
    env
  );
  assert.equal(familyHouseholdMemoryOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/household/memories/open');
  assert.equal(new URL(observed.url).search, '?family_id=arc-fam-http01&record_type=CERTIFICATE');
  assert.equal((await proxyPublicRequest(request('/api/app/family/household/memories/open?family_id=arc-fam-http01&record_type=CERTIFICATE&foo=1'), env)).status, 404);
  const archiveCommand = await proxyPublicRequest(
    request('/api/app/family/archive?request_id=http-family-archive-0001'),
    env
  );
  assert.equal(archiveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/archive');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-archive-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/archive?request_id=http-family-archive-0001&foo=1'), env)).status, 404);
  const archiveByType = await proxyPublicRequest(
    request('/api/app/family/archive/by-type?family_id=family-space-000000000001&record_type=DIPLOMA'),
    env
  );
  assert.equal(archiveByType.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001&record_type=DIPLOMA');
  assert.equal((await proxyPublicRequest(request('/api/app/family/archive/by-type?foo=1'), env)).status, 404);
  const archiveRecord = await proxyPublicRequest(
    request('/api/app/family/archive/record?record_id=fam-arch-record-0000000001'),
    env
  );
  assert.equal(archiveRecord.status, 200);
  assert.equal(new URL(observed.url).search, '?record_id=fam-arch-record-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/archive?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/archive?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const archivePost = await proxyPublicRequest(request('/api/app/family/archive', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(archivePost.status, 200);
  const mediaList = await proxyPublicRequest(
    request('/api/app/family/media?family_id=family-space-000000000001'),
    env
  );
  assert.equal(mediaList.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  const familyMediaRecord = await proxyPublicRequest(
    request('/api/app/family/media/recorded?request_id=med-fam-http01'),
    env
  );
  assert.equal(familyMediaRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/media/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=med-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/media/recorded?request_id=med-fam-http01&foo=1'), env)).status, 404);
  const familyMediaOpen = await proxyPublicRequest(
    request('/api/app/family/media/open?family_id=med-fam-http01&media_kind=PHOTO'),
    env
  );
  assert.equal(familyMediaOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/media/open');
  assert.equal(new URL(observed.url).search, '?family_id=med-fam-http01&media_kind=PHOTO');
  assert.equal((await proxyPublicRequest(request('/api/app/family/media/open?family_id=med-fam-http01&media_kind=PHOTO&foo=1'), env)).status, 404);
  const mediaCommand = await proxyPublicRequest(
    request('/api/app/family/media?request_id=http-family-media-photo'),
    env
  );
  assert.equal(mediaCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/media');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-media-photo');
  assert.equal((await proxyPublicRequest(request('/api/app/family/media?request_id=http-family-media-photo&foo=1'), env)).status, 404);
  const mediaItem = await proxyPublicRequest(
    request('/api/app/family/media/item?media_id=fam-media-item-000000000001'),
    env
  );
  assert.equal(mediaItem.status, 200);
  assert.equal(new URL(observed.url).search, '?media_id=fam-media-item-000000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/media?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/media?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const mediaPost = await proxyPublicRequest(request('/api/app/family/media', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(mediaPost.status, 200);
  const occasionList = await proxyPublicRequest(
    request('/api/app/family/occasions?family_id=family-space-000000000001'),
    env
  );
  assert.equal(occasionList.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  const occasionRecord = await proxyPublicRequest(
    request('/api/app/family/occasions/recorded?request_id=occ-not-http1'),
    env
  );
  assert.equal(occasionRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/occasions/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=occ-not-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/family/occasions/recorded?request_id=occ-not-http1&foo=1'), env)).status, 404);
  const familyOccasionOpen = await proxyPublicRequest(
    request('/api/app/family/occasions/open?family_id=occ-not-http1&occasion_kind=BIRTHDAY'),
    env
  );
  assert.equal(familyOccasionOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/occasions/open');
  assert.equal(new URL(observed.url).search, '?family_id=occ-not-http1&occasion_kind=BIRTHDAY');
  assert.equal((await proxyPublicRequest(request('/api/app/family/occasions/open?family_id=occ-not-http1&occasion_kind=BIRTHDAY&foo=1'), env)).status, 404);
  const occasionCommand = await proxyPublicRequest(
    request('/api/app/family/occasions?request_id=http-family-occ-bday'),
    env
  );
  assert.equal(occasionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/occasions');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-occ-bday');
  assert.equal((await proxyPublicRequest(request('/api/app/family/occasions?request_id=http-family-occ-bday&foo=1'), env)).status, 404);
  const occasionItem = await proxyPublicRequest(
    request('/api/app/family/occasions/item?notice_id=fam-occ-notice-00000000001'),
    env
  );
  assert.equal(occasionItem.status, 200);
  assert.equal(new URL(observed.url).search, '?notice_id=fam-occ-notice-00000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/occasions?foo=1'), env)).status, 404);
  const occasionPost = await proxyPublicRequest(request('/api/app/family/occasions', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(occasionPost.status, 200);
  const memorialList = await proxyPublicRequest(
    request('/api/app/family/memorials?family_id=family-space-000000000001'),
    env
  );
  assert.equal(memorialList.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  const memorial = await proxyPublicRequest(
    request('/api/app/family/memorial?person_id=family-person-0000000001'),
    env
  );
  assert.equal(memorial.status, 200);
  assert.equal(new URL(observed.url).search, '?person_id=family-person-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/family/memorials?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/memorial?foo=1'), env)).status, 404);
  const timelineList = await proxyPublicRequest(
    request('/api/app/family/timelines?family_id=family-space-000000000001'),
    env
  );
  assert.equal(timelineList.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  const timeline = await proxyPublicRequest(
    request('/api/app/family/timeline?person_id=family-person-0000000001'),
    env
  );
  assert.equal(timeline.status, 200);
  assert.equal(new URL(observed.url).search, '?person_id=family-person-0000000001');
  const timelineRecord = await proxyPublicRequest(
    request('/api/app/family/timeline/recorded?request_id=ftlm-art-http1'),
    env
  );
  assert.equal(timelineRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/timeline/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ftlm-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/family/timeline/recorded?request_id=ftlm-art-http1&foo=1'), env)).status, 404);
  const familyTimelineOpen = await proxyPublicRequest(
    request('/api/app/family/timelines/open?family_id=ftlm-art-http1&living_status=UNKNOWN'),
    env
  );
  assert.equal(familyTimelineOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/timelines/open');
  assert.equal(new URL(observed.url).search, '?family_id=ftlm-art-http1&living_status=UNKNOWN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/timelines/open?family_id=ftlm-art-http1&living_status=UNKNOWN&foo=1'), env)).status, 404);
  const timelineCommand = await proxyPublicRequest(
    request('/api/app/family/timeline?request_id=http-family-timeline-0002'),
    env
  );
  assert.equal(timelineCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/timeline');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-timeline-0002');
  assert.equal((await proxyPublicRequest(request('/api/app/family/timeline?request_id=http-family-timeline-0002&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/timelines?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/timeline?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/timeline?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const timelinePost = await proxyPublicRequest(request('/api/app/family/timeline', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(timelinePost.status, 200);
  const ballotList = await proxyPublicRequest(
    request('/api/app/family/ballots?family_id=family-space-000000000001'),
    env
  );
  assert.equal(ballotList.status, 200);
  assert.equal(new URL(observed.url).search, '?family_id=family-space-000000000001');
  const ballotRecord = await proxyPublicRequest(
    request('/api/app/family/ballots/recorded?request_id=bal-fam-http01'),
    env
  );
  assert.equal(ballotRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/ballots/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=bal-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots/recorded?request_id=bal-fam-http01&foo=1'), env)).status, 404);
  const familyBallotOpen = await proxyPublicRequest(
    request('/api/app/family/ballots/open?family_id=bal-fam-http01&status=OPEN'),
    env
  );
  assert.equal(familyBallotOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/ballots/open');
  assert.equal(new URL(observed.url).search, '?family_id=bal-fam-http01&status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots/open?family_id=bal-fam-http01&status=OPEN&foo=1'), env)).status, 404);
  const ballotLinkRecord = await proxyPublicRequest(
    request('/api/app/family/ballots/links/recorded?request_id=lnk-fam-http01'),
    env
  );
  assert.equal(ballotLinkRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/ballots/links/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=lnk-fam-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots/links/recorded?request_id=lnk-fam-http01&foo=1'), env)).status, 404);
  const ballotCommand = await proxyPublicRequest(
    request('/api/app/family/ballots?request_id=http-family-ballot-0003'),
    env
  );
  assert.equal(ballotCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/ballots');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-ballot-0003');
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots?request_id=http-family-ballot-0003&foo=1'), env)).status, 404);
  const ballot = await proxyPublicRequest(
    request('/api/app/family/ballot?ballot_id=fam-bal-ballot-000000000001'),
    env
  );
  assert.equal(ballot.status, 200);
  assert.equal(new URL(observed.url).search, '?ballot_id=fam-bal-ballot-000000000001');
  const ballotVote = await proxyPublicRequest(
    request('/api/app/family/ballots/vote?vote_id=fam-bvote-vote-00000000001'),
    env
  );
  assert.equal(ballotVote.status, 200);
  assert.equal(new URL(observed.url).search, '?vote_id=fam-bvote-vote-00000000001');
  const ballotVoteRecord = await proxyPublicRequest(
    request('/api/app/family/ballots/votes/recorded?request_id=vot-bal-http01'),
    env
  );
  assert.equal(ballotVoteRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/ballots/votes/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vot-bal-http01');
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots/votes/recorded?request_id=vot-bal-http01&foo=1'), env)).status, 404);
  const ballotVoteCommand = await proxyPublicRequest(
    request('/api/app/family/ballots/votes?request_id=http-family-ballot-vote-0002'),
    env
  );
  assert.equal(ballotVoteCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/family/ballots/votes');
  assert.equal(new URL(observed.url).search, '?request_id=http-family-ballot-vote-0002');
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots/votes?request_id=http-family-ballot-vote-0002&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballot?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const ballotPost = await proxyPublicRequest(request('/api/app/family/ballots', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(ballotPost.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/family/ballots/votes?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const ballotVotePost = await proxyPublicRequest(request('/api/app/family/ballots/votes', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(ballotVotePost.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/folder?folder_id=bad'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/submit?foo=1', {method: 'POST'}), env)).status, 404);
  const submit = await proxyPublicRequest(request('/api/app/vault/document/submit', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(submit.status, 200);
  const submitCommand = await proxyPublicRequest(
    request('/api/app/vault/document/submit?request_id=http-vault-submit-0001'),
    env
  );
  assert.equal(submitCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/document/submit');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-submit-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/submit?request_id=http-vault-submit-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/submit'), env)).status, 404);
  const archives = await proxyPublicRequest(request('/api/app/vault/archives'), env);
  assert.equal(archives.status, 200);
  const vaultArchive = await proxyPublicRequest(
    request('/api/app/vault/archive?archive_id=vault-arch-archive-0000000001'),
    env
  );
  assert.equal(vaultArchive.status, 200);
  assert.equal(new URL(observed.url).search, '?archive_id=vault-arch-archive-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/archive?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/archive?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultArchivePost = await proxyPublicRequest(request('/api/app/vault/document/archive', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultArchivePost.status, 200);
  const vaultArchiveCommand = await proxyPublicRequest(
    request('/api/app/vault/document/archive?request_id=http-vault-archive-0001'),
    env
  );
  assert.equal(vaultArchiveCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/document/archive');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-archive-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/archive?request_id=http-vault-archive-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/archive'), env)).status, 404);
  const vaultArchivesStill = await proxyPublicRequest(request('/api/app/vault/archives'), env);
  assert.equal(vaultArchivesStill.status, 200);
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/restore?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultRestorePost = await proxyPublicRequest(request('/api/app/vault/document/restore', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultRestorePost.status, 200);
  const vaultRestoreCommand = await proxyPublicRequest(
    request('/api/app/vault/document/restore?request_id=http-vault-restore-0001'),
    env
  );
  assert.equal(vaultRestoreCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/document/restore');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-restore-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/restore?request_id=http-vault-restore-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/document/restore'), env)).status, 404);
  const vaultArchivesAfterRestore = await proxyPublicRequest(request('/api/app/vault/archives'), env);
  assert.equal(vaultArchivesAfterRestore.status, 200);
  assert.equal(new URL(observed.url).search, '');
  const backups = await proxyPublicRequest(request('/api/app/vault/backups'), env);
  assert.equal(backups.status, 200);
  const vaultBackup = await proxyPublicRequest(
    request('/api/app/vault/backup?backup_id=vault-bak-backup-00000000001'),
    env
  );
  assert.equal(vaultBackup.status, 200);
  assert.equal(new URL(observed.url).search, '?backup_id=vault-bak-backup-00000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backup?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultBackupPost = await proxyPublicRequest(request('/api/app/vault/backups', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultBackupPost.status, 200);
  const vaultBackupOpen = await proxyPublicRequest(request('/api/app/vault/backups/open?verification_state=RECORDED'), env);
  assert.equal(vaultBackupOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/backups/open');
  assert.equal(new URL(observed.url).search, '?verification_state=RECORDED');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups/open?verification_state=RECORDED&foo=1'), env)).status, 404);
  const vaultBackupRecord = await proxyPublicRequest(
    request('/api/app/vault/backups/recorded?request_id=vbak-art-http1'),
    env
  );
  assert.equal(vaultBackupRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/backups/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vbak-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups/recorded?request_id=vbak-art-http1&foo=1'), env)).status, 404);
  const vaultBackupCommand = await proxyPublicRequest(
    request('/api/app/vault/backups/command?request_id=http-vault-backup-0001'),
    env
  );
  assert.equal(vaultBackupCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/backups/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-backup-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups/command?request_id=http-vault-backup-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups/command'), env)).status, 404);
  const vaultBackupsStill = await proxyPublicRequest(request('/api/app/vault/backups'), env);
  assert.equal(vaultBackupsStill.status, 200);
  assert.equal(new URL(observed.url).search, '');
  const approvals = await proxyPublicRequest(request('/api/app/vault/approvals'), env);
  assert.equal(approvals.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/approvals');
  assert.equal(new URL(observed.url).search, '');
  const vaultApprovalCommand = await proxyPublicRequest(
    request('/api/app/vault/approvals/command?request_id=http-vault-approval-0001'),
    env
  );
  assert.equal(vaultApprovalCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/approvals/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-approval-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/approvals/command?request_id=http-vault-approval-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/approvals/command'), env)).status, 404);
  const approvalsStill = await proxyPublicRequest(request('/api/app/vault/approvals'), env);
  assert.equal(approvalsStill.status, 200);
  assert.equal(new URL(observed.url).search, '');
  const vaultApproval = await proxyPublicRequest(
    request('/api/app/vault/approval?run_id=vault-apr-approval-000000001'),
    env
  );
  assert.equal(vaultApproval.status, 200);
  assert.equal(new URL(observed.url).search, '?run_id=vault-apr-approval-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/approval?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/approvals?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultApprovalPost = await proxyPublicRequest(request('/api/app/vault/approvals', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultApprovalPost.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups/verify?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultVerifyPost = await proxyPublicRequest(request('/api/app/vault/backups/verify', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultVerifyPost.status, 200);
  const vaultVerifyCommand = await proxyPublicRequest(
    request('/api/app/vault/backups/verify?request_id=http-vault-verify-0001'),
    env
  );
  assert.equal(vaultVerifyCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/backups/verify');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-verify-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups/verify?request_id=http-vault-verify-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/backups/verify'), env)).status, 404);
  const vaultBackupsAfterVerify = await proxyPublicRequest(request('/api/app/vault/backups'), env);
  assert.equal(vaultBackupsAfterVerify.status, 200);
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/approvals/decide?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultDecidePost = await proxyPublicRequest(request('/api/app/vault/approvals/decide', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultDecidePost.status, 200);
  const vaultDecisionCommand = await proxyPublicRequest(
    request('/api/app/vault/approvals/decide?request_id=http-vault-decide-0001'),
    env
  );
  assert.equal(vaultDecisionCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/approvals/decide');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-decide-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/approvals/decide?request_id=http-vault-decide-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/approvals/decide'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/search?foo=1'), env)).status, 404);
  const vaultSearch = await proxyPublicRequest(
    request('/api/app/vault/search?project_id=vault-prj-project-00000001&q=notes'),
    env
  );
  assert.equal(vaultSearch.status, 200);
  assert.equal(new URL(observed.url).search, '?project_id=vault-prj-project-00000001&q=notes');
  const vaultSearchHit = await proxyPublicRequest(
    request('/api/app/vault/search/hit?search_id=vault-search-hit-000000001'),
    env
  );
  assert.equal(vaultSearchHit.status, 200);
  assert.equal(new URL(observed.url).search, '?search_id=vault-search-hit-000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/search/index?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultIndexPost = await proxyPublicRequest(request('/api/app/vault/search/index', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultIndexPost.status, 200);
  const vaultIndexCommand = await proxyPublicRequest(
    request('/api/app/vault/search/index?request_id=http-vault-index-0001'),
    env
  );
  assert.equal(vaultIndexCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/search/index');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-index-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/search/index?request_id=http-vault-index-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/search/index'), env)).status, 404);
  const vaultSearchStill = await proxyPublicRequest(
    request('/api/app/vault/search?project_id=vault-prj-project-00000001&q=notes'),
    env
  );
  assert.equal(vaultSearchStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/search');
  assert.equal(new URL(observed.url).search, '?project_id=vault-prj-project-00000001&q=notes');
  const vaultIp = await proxyPublicRequest(
    request('/api/app/vault/ip?project_id=vault-prj-project-00000001'),
    env
  );
  assert.equal(vaultIp.status, 200);
  assert.equal(new URL(observed.url).search, '?project_id=vault-prj-project-00000001');
  const vaultIpRecord = await proxyPublicRequest(
    request('/api/app/vault/ip/record?record_id=vault-ip-record-0000000001'),
    env
  );
  assert.equal(vaultIpRecord.status, 200);
  assert.equal(new URL(observed.url).search, '?record_id=vault-ip-record-0000000001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/ip/record?foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/ip/records?foo=1', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const vaultIpPost = await proxyPublicRequest(request('/api/app/vault/ip/records', {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: '{}'
  }), env);
  assert.equal(vaultIpPost.status, 200);
  const vaultIpStored = await proxyPublicRequest(
    request('/api/app/vault/ip/records/recorded?request_id=vipr-art-http1'),
    env
  );
  assert.equal(vaultIpStored.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/ip/records/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=vipr-art-http1');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/ip/records/recorded?request_id=vipr-art-http1&foo=1'), env)).status, 404);
  const vaultIpOpen = await proxyPublicRequest(
    request('/api/app/vault/ip/records/open?project_id=vault-prj-project-00000001&ip_type=TECHNICAL_DOC'),
    env
  );
  assert.equal(vaultIpOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/ip/records/open');
  assert.equal(new URL(observed.url).search, '?project_id=vault-prj-project-00000001&ip_type=TECHNICAL_DOC');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/ip/records/open?project_id=vault-prj-project-00000001&foo=1'), env)).status, 404);
  const vaultIpCommand = await proxyPublicRequest(
    request('/api/app/vault/ip/records?request_id=http-vault-ip-0001'),
    env
  );
  assert.equal(vaultIpCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/ip/records');
  assert.equal(new URL(observed.url).search, '?request_id=http-vault-ip-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/vault/ip/records?request_id=http-vault-ip-0001&foo=1'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/vault/ip/records'), env)).status, 404);
  const vaultIpListStill = await proxyPublicRequest(
    request('/api/app/vault/ip?project_id=vault-prj-project-00000001'),
    env
  );
  assert.equal(vaultIpListStill.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/vault/ip');
  assert.equal(new URL(observed.url).search, '?project_id=vault-prj-project-00000001');
});

test('Catholic member order APIs proxy with exact queries while public customer contracts stay closed', async () => {
  let observed;
  const env = environment(async (req) => {
    observed = req;
    return Response.json({ok: true}, {
      headers: {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'}
    });
  });
  const headers = {Authorization: 'Bearer nya1.local-session-token-value'};
  const item = await proxyPublicRequest(
    request('/api/app/orders/item?order_ref=DEMO-ORDER-0001', {headers}),
    env
  );
  assert.equal(item.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/item');
  assert.equal(new URL(observed.url).search, '?order_ref=DEMO-ORDER-0001');
  assert.equal(observed.headers.get('authorization'), 'Bearer nya1.local-session-token-value');
  assert.equal((await proxyPublicRequest(
    request('/api/app/orders/item?order_ref=DEMO-ORDER-0001&foo=1', {headers}),
    env
  )).status, 404);
  const review = await proxyPublicRequest(request('/api/app/orders/return-reviews', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      request_id: 'cord-proxy-review-0001',
      order_ref: 'DEMO-ORDER-0001',
      expected_version: 1,
      resolution: 'RETURN_REVIEW',
      details: 'Please review the current seller terms.'
    })
  }), env);
  assert.equal(review.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/return-reviews');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/return-reviews?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const operation = await proxyPublicRequest(
    request('/api/app/orders/operation?operation_reference=RETURN-OP-0123456789ABCDEF0123', {headers}),
    env
  );
  assert.equal(operation.status, 200);
  assert.equal(new URL(observed.url).search, '?operation_reference=RETURN-OP-0123456789ABCDEF0123');
  assert.equal((await proxyPublicRequest(
    request('/api/customer/orders/DEMO-ORDER-0001', {headers}),
    env
  )).status, 404);
  const support = await proxyPublicRequest(
    request('/api/app/orders/support-case?order_ref=DEMO-ORDER-0001', {headers}),
    env
  );
  assert.equal(support.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-case');
  assert.equal(new URL(observed.url).search, '?order_ref=DEMO-ORDER-0001');
  assert.equal((await proxyPublicRequest(
    request('/api/app/orders/support-case?order_ref=DEMO-ORDER-0001&foo=1', {headers}),
    env
  )).status, 404);
  const confirmation = await proxyPublicRequest(
    request('/api/app/orders/confirmation?order_ref=DEMO-ORDER-0001', {headers}),
    env
  );
  assert.equal(confirmation.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/confirmation');
  assert.equal(new URL(observed.url).search, '?order_ref=DEMO-ORDER-0001');
  assert.equal((await proxyPublicRequest(
    request('/api/app/orders/confirmation?order_ref=DEMO-ORDER-0001&foo=1', {headers}),
    env
  )).status, 404);
  const shipment = await proxyPublicRequest(
    request('/api/app/orders/shipment?order_ref=DEMO-ORDER-0001', {headers}),
    env
  );
  assert.equal(shipment.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/shipment');
  assert.equal(new URL(observed.url).search, '?order_ref=DEMO-ORDER-0001');
  assert.equal((await proxyPublicRequest(
    request('/api/app/orders/shipment?order_ref=DEMO-ORDER-0001&foo=1', {headers}),
    env
  )).status, 404);
  const engravingList = await proxyPublicRequest(request('/api/app/orders/engraving', {headers}), env);
  assert.equal(engravingList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/engraving?foo=1', {headers}), env)).status, 404);
  const engravingCommandRead = await proxyPublicRequest(request('/api/app/orders/engraving?request_id=http-engrave-0001', {headers}), env);
  assert.equal(engravingCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/engraving');
  assert.equal(new URL(observed.url).search, '?request_id=http-engrave-0001');
  const engravingProfile = await proxyPublicRequest(
    request('/api/app/orders/engraving/profile?profile_code=rosary-cross', {headers}),
    env
  );
  assert.equal(engravingProfile.status, 200);
  assert.equal(new URL(observed.url).search, '?profile_code=rosary-cross');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/engraving', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/engraving/preview', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const engravingValidationCommand = await proxyPublicRequest(request('/api/app/orders/engraving/validate/command?request_id=http-engrave-valid-1', {headers}), env);
  assert.equal(engravingValidationCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/engraving/validate/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-engrave-valid-1');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/engraving/validate/command?request_id=http-engrave-valid-1&foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/engraving/validate?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/engraving/validate', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/review-escalations?foo=1', {headers}), env)).status, 404);
  const escalationOpen = await proxyPublicRequest(
    request('/api/app/orders/review-escalations/open?stage=seller_clarification', {headers}),
    env
  );
  assert.equal(escalationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/review-escalations/open');
  assert.equal(new URL(observed.url).search, '?stage=seller_clarification');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/review-escalations/open?stage=seller_clarification&foo=1', {headers}), env)).status, 404);
  const escalationList = await proxyPublicRequest(
    request('/api/app/orders/review-escalations?assessment_id=http-assess-escal1', {headers}),
    env
  );
  assert.equal(escalationList.status, 200);
  assert.equal(new URL(observed.url).search, '?assessment_id=http-assess-escal1');
  const escalationCommandRead = await proxyPublicRequest(request('/api/app/orders/review-escalations?request_id=http-escal-0001', {headers}), env);
  assert.equal(escalationCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/review-escalations');
  assert.equal(new URL(observed.url).search, '?request_id=http-escal-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/review-escalations?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/review-escalations', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/assessments?foo=1', {headers}), env)).status, 404);
  const assessmentRead = await proxyPublicRequest(
    request('/api/app/orders/assessments?revision_id=http-rev-escal1', {headers}),
    env
  );
  assert.equal(assessmentRead.status, 200);
  assert.equal(new URL(observed.url).search, '?revision_id=http-rev-escal1');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/assessments/active?foo=1', {headers}), env)).status, 404);
  const activeAssessment = await proxyPublicRequest(
    request('/api/app/orders/assessments/active?revision_id=http-rev-escal1', {headers}),
    env
  );
  assert.equal(activeAssessment.status, 200);
  assert.equal(new URL(observed.url).search, '?revision_id=http-rev-escal1');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/assessments/review?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/assessments/review', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/assessments/review?foo=1', {headers}), env)).status, 404);
  const reviewRead = await proxyPublicRequest(request('/api/app/orders/assessments/review?request_id=http-assess-review-1', {headers}), env);
  assert.equal(reviewRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/assessments/review');
  assert.equal(new URL(observed.url).search, '?request_id=http-assess-review-1');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/disclosures?foo=1', {headers}), env)).status, 404);
  const disclosureRead = await proxyPublicRequest(
    request('/api/app/orders/disclosures?revision_id=http-rev-escal1', {headers}),
    env
  );
  assert.equal(disclosureRead.status, 200);
  assert.equal(new URL(observed.url).search, '?revision_id=http-rev-escal1');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive?foo=1', {headers}), env)).status, 404);
  const archiveRead = await proxyPublicRequest(
    request('/api/app/orders/archive?artwork_id=http-art-arch1', {headers}),
    env
  );
  assert.equal(archiveRead.status, 200);
  assert.equal(new URL(observed.url).search, '?artwork_id=http-art-arch1');
  const archiveCommandRecord = await proxyPublicRequest(request('/api/app/orders/archive/recorded?request_id=arc-cmd-http-0001', {headers}), env);
  assert.equal(archiveCommandRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/archive/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=arc-cmd-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/recorded?request_id=arc-cmd-http-0001&foo=1', {headers}), env)).status, 404);
  const archiveCommandRead = await proxyPublicRequest(request('/api/app/orders/archive?request_id=http-archive-0001', {headers}), env);
  assert.equal(archiveCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/archive');
  assert.equal(new URL(observed.url).search, '?request_id=http-archive-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/restore?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/restore', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/restore?foo=1', {headers}), env)).status, 404);
  const restoredCommandRecord = await proxyPublicRequest(request('/api/app/orders/archive/restore/recorded?request_id=rst-cmd-http-0001', {headers}), env);
  assert.equal(restoredCommandRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/archive/restore/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=rst-cmd-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/restore/recorded?request_id=rst-cmd-http-0001&foo=1', {headers}), env)).status, 404);
  const restoredCommand = await proxyPublicRequest(request('/api/app/orders/archive/restore?request_id=http-restore-0001', {headers}), env);
  assert.equal(restoredCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/archive/restore');
  assert.equal(new URL(observed.url).search, '?request_id=http-restore-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/preview?foo=1', {headers}), env)).status, 404);
  const previewRead = await proxyPublicRequest(
    request('/api/app/orders/archive/preview?artwork_id=http-art-arch1', {headers}),
    env
  );
  assert.equal(previewRead.status, 200);
  assert.equal(new URL(observed.url).search, '?artwork_id=http-art-arch1');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/list?foo=1', {headers}), env)).status, 404);
  const draftList = await proxyPublicRequest(
    request('/api/app/orders/archive/list?status=draft', {headers}),
    env
  );
  assert.equal(draftList.status, 200);
  assert.equal(new URL(observed.url).search, '?status=draft');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/draft?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/draft', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/archive/draft?foo=1', {headers}), env)).status, 404);
  const draftSaveRead = await proxyPublicRequest(request('/api/app/orders/archive/draft?request_id=http-draft-0001', {headers}), env);
  assert.equal(draftSaveRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/archive/draft');
  assert.equal(new URL(observed.url).search, '?request_id=http-draft-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/reconciliation?foo=1', {headers}), env)).status, 404);
  const reconciliation = await proxyPublicRequest(request('/api/app/orders/reconciliation', {headers}), env);
  assert.equal(reconciliation.status, 200);
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/store-order?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/store-order', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/store-order?foo=1', {headers}), env)).status, 404);
  const storeOrderRecord = await proxyPublicRequest(request('/api/app/orders/store-order/recorded?request_id=ord-cmd-http-0001', {headers}), env);
  assert.equal(storeOrderRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/store-order/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=ord-cmd-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/store-order/recorded?request_id=ord-cmd-http-0001&foo=1', {headers}), env)).status, 404);
  const storeOrderRead = await proxyPublicRequest(request('/api/app/orders/store-order?request_id=http-order-0001', {headers}), env);
  assert.equal(storeOrderRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/store-order');
  assert.equal(new URL(observed.url).search, '?request_id=http-order-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/draft-check?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/draft-check', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/draft-check?foo=1', {headers}), env)).status, 404);
  const draftCheckRead = await proxyPublicRequest(request('/api/app/orders/draft-check?request_id=http-draft-check-1', {headers}), env);
  assert.equal(draftCheckRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/draft-check');
  assert.equal(new URL(observed.url).search, '?request_id=http-draft-check-1');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/legacy-count?foo=1', {headers}), env)).status, 404);
  const legacyCount = await proxyPublicRequest(request('/api/app/catalog/legacy-count', {headers}), env);
  assert.equal(legacyCount.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/legacy-count');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/legacy-item?foo=1', {headers}), env)).status, 404);
  const legacyItem = await proxyPublicRequest(request('/api/app/catalog/legacy-item?stable_id=http-art-00000001', {headers}), env);
  assert.equal(legacyItem.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/legacy-item');
  assert.equal(new URL(observed.url).search, '?stable_id=http-art-00000001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/public-scope?foo=1', {headers}), env)).status, 404);
  const catalogScope = await proxyPublicRequest(request('/api/app/catalog/public-scope?slug=catholic-christian', {headers}), env);
  assert.equal(catalogScope.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/public-scope');
  assert.equal(new URL(observed.url).search, '?slug=catholic-christian');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/membership-count?foo=1', {headers}), env)).status, 404);
  const membershipCount = await proxyPublicRequest(request('/api/app/catalog/membership-count?storefront_key=CATHOLIC_CHRISTIAN', {headers}), env);
  assert.equal(membershipCount.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/membership-count');
  assert.equal(new URL(observed.url).search, '?storefront_key=CATHOLIC_CHRISTIAN');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/search-scope?foo=1', {headers}), env)).status, 404);
  const searchScope = await proxyPublicRequest(request('/api/app/catalog/search-scope?storefront_key=CATHOLIC_CHRISTIAN&faith=Jewish', {headers}), env);
  assert.equal(searchScope.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/search-scope');
  assert.equal(new URL(observed.url).search, '?storefront_key=CATHOLIC_CHRISTIAN&faith=Jewish');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/commerce-storefront?foo=1', {headers}), env)).status, 404);
  const commerceGate = await proxyPublicRequest(request('/api/app/orders/commerce-storefront?storefront_key=CATHOLIC_CHRISTIAN', {headers}), env);
  assert.equal(commerceGate.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/commerce-storefront');
  assert.equal(new URL(observed.url).search, '?storefront_key=CATHOLIC_CHRISTIAN');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/ai-budget?foo=1', {headers}), env)).status, 404);
  const imageBudget = await proxyPublicRequest(request('/api/app/orders/ai-budget', {headers}), env);
  assert.equal(imageBudget.status, 200);
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/ai-budget/policy?foo=1', {headers}), env)).status, 404);
  const imagePolicy = await proxyPublicRequest(request('/api/app/orders/ai-budget/policy', {headers}), env);
  assert.equal(imagePolicy.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/ai-budget/policy');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/ai-budget/month?foo=1', {headers}), env)).status, 404);
  const imageMonth = await proxyPublicRequest(request('/api/app/orders/ai-budget/month', {headers}), env);
  assert.equal(imageMonth.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/ai-budget/month');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/ai-assist/capabilities?foo=1', {headers}), env)).status, 404);
  const assistCapabilities = await proxyPublicRequest(request('/api/app/orders/ai-assist/capabilities', {headers}), env);
  assert.equal(assistCapabilities.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/ai-assist/capabilities');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/ai-budget/fail?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/ai-budget/fail', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/ai-budget/fail?foo=1', {headers}), env)).status, 404);
  const failedBudgetRead = await proxyPublicRequest(request('/api/app/orders/ai-budget/fail?request_id=http-ai-fail-0001', {headers}), env);
  assert.equal(failedBudgetRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/ai-budget/fail');
  assert.equal(new URL(observed.url).search, '?request_id=http-ai-fail-0001');
  const apparelList = await proxyPublicRequest(request('/api/app/orders/apparel', {headers}), env);
  assert.equal(apparelList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/apparel?foo=1', {headers}), env)).status, 404);
  const apparelCommandRead = await proxyPublicRequest(request('/api/app/orders/apparel?request_id=http-apparel-0001', {headers}), env);
  assert.equal(apparelCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/apparel');
  assert.equal(new URL(observed.url).search, '?request_id=http-apparel-0001');
  const apparelOption = await proxyPublicRequest(
    request('/api/app/orders/apparel/option?option_code=parish-tee-m-navy', {headers}),
    env
  );
  assert.equal(apparelOption.status, 200);
  assert.equal(new URL(observed.url).search, '?option_code=parish-tee-m-navy');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/apparel/check', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const leadList = await proxyPublicRequest(request('/api/app/orders/lead-times', {headers}), env);
  assert.equal(leadList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/lead-times?foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/stock-policies', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const stockPolicyRead = await proxyPublicRequest(request('/api/app/orders/stock-policies?request_id=http-stock-policy-01', {headers}), env);
  assert.equal(stockPolicyRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/stock-policies');
  assert.equal(new URL(observed.url).search, '?request_id=http-stock-policy-01');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/stock-policies?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const leadItem = await proxyPublicRequest(
    request('/api/app/orders/lead-time?membership_id=http-mem-lead', {headers}),
    env
  );
  assert.equal(leadItem.status, 200);
  assert.equal(new URL(observed.url).search, '?membership_id=http-mem-lead');
  const productKindCommand = await proxyPublicRequest(
    request('/api/app/orders/product-kinds/command?request_id=http-kind-0001', {headers}),
    env
  );
  assert.equal(productKindCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/product-kinds/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-kind-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/product-kinds/command?request_id=http-kind-0001&foo=1', {headers}), env)).status, 404);
  const variantCommand = await proxyPublicRequest(
    request('/api/app/orders/variants/command?request_id=http-var-0001', {headers}),
    env
  );
  assert.equal(variantCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/variants/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-var-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/variants/command?request_id=http-var-0001&foo=1', {headers}), env)).status, 404);
  const kindList = await proxyPublicRequest(request('/api/app/orders/product-kinds', {headers}), env);
  assert.equal(kindList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/product-kinds?foo=1', {headers}), env)).status, 404);
  const kindItem = await proxyPublicRequest(
    request('/api/app/orders/product-kind?membership_id=http-mem-kind', {headers}),
    env
  );
  assert.equal(kindItem.status, 200);
  assert.equal(new URL(observed.url).search, '?membership_id=http-mem-kind');
  const variantList = await proxyPublicRequest(
    request('/api/app/orders/variants?kind_code=ROSARY', {headers}),
    env
  );
  assert.equal(variantList.status, 200);
  assert.equal(new URL(observed.url).search, '?kind_code=ROSARY');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/variants?kind_code=ROSARY&foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/variants?kind_code=ORIGINAL_PAINTING', {headers}), env)).status, 404);
  const variantItem = await proxyPublicRequest(
    request('/api/app/orders/variant?variant_id=pkvar-0123456789abcdef0123456789abcd', {headers}),
    env
  );
  assert.equal(variantItem.status, 200);
  assert.equal(new URL(observed.url).search, '?variant_id=pkvar-0123456789abcdef0123456789abcd');
  const boundaryList = await proxyPublicRequest(request('/api/app/orders/boundaries', {headers}), env);
  assert.equal(boundaryList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries?foo=1', {headers}), env)).status, 404);
  const boundaryItem = await proxyPublicRequest(
    request('/api/app/orders/boundary?boundary_code=OFFERTORY_NO1', {headers}),
    env
  );
  assert.equal(boundaryItem.status, 200);
  assert.equal(new URL(observed.url).search, '?boundary_code=OFFERTORY_NO1');
  const delayOpen = await proxyPublicRequest(request('/api/app/orders/delays/open?staff_task_status=OPEN', {headers}), env);
  assert.equal(delayOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/delays/open');
  assert.equal(new URL(observed.url).search, '?staff_task_status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/delays/open?staff_task_status=OPEN&foo=1', {headers}), env)).status, 404);
  const delayList = await proxyPublicRequest(request('/api/app/orders/delays', {headers}), env);
  assert.equal(delayList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/delays?foo=1', {headers}), env)).status, 404);
  const delayCommandRead = await proxyPublicRequest(request('/api/app/orders/delays?request_id=http-delay-0001', {headers}), env);
  assert.equal(delayCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/delays');
  assert.equal(new URL(observed.url).search, '?request_id=http-delay-0001');
  const delayItem = await proxyPublicRequest(
    request('/api/app/orders/delay?notice_id=mtodelay-0123456789abcdef0123456789ab', {headers}),
    env
  );
  assert.equal(delayItem.status, 200);
  assert.equal(new URL(observed.url).search, '?notice_id=mtodelay-0123456789abcdef0123456789ab');
  const proofOpen = await proxyPublicRequest(request('/api/app/orders/proofs/open?status=SUBMITTED', {headers}), env);
  assert.equal(proofOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/proofs/open');
  assert.equal(new URL(observed.url).search, '?status=SUBMITTED');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs/open?status=SUBMITTED&foo=1', {headers}), env)).status, 404);
  const proofList = await proxyPublicRequest(request('/api/app/orders/proofs', {headers}), env);
  assert.equal(proofList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs?foo=1', {headers}), env)).status, 404);
  const proofCommandRead = await proxyPublicRequest(request('/api/app/orders/proofs?request_id=http-proof-0001', {headers}), env);
  assert.equal(proofCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/proofs');
  assert.equal(new URL(observed.url).search, '?request_id=http-proof-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs/price', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const proofPriceRead = await proxyPublicRequest(request('/api/app/orders/proofs/price?request_id=http-proof-price-0001', {headers}), env);
  assert.equal(proofPriceRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/proofs/price');
  assert.equal(new URL(observed.url).search, '?request_id=http-proof-price-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs/price?foo=1', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs/approve', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const proofApproveRead = await proxyPublicRequest(request('/api/app/orders/proofs/approve?request_id=http-proof-appr-0001', {headers}), env);
  assert.equal(proofApproveRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/proofs/approve');
  assert.equal(new URL(observed.url).search, '?request_id=http-proof-appr-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs/approve?foo=1', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs/bind', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const proofBindRead = await proxyPublicRequest(request('/api/app/orders/proofs/bind?request_id=http-proof-bind-0001', {headers}), env);
  assert.equal(proofBindRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/proofs/bind');
  assert.equal(new URL(observed.url).search, '?request_id=http-proof-bind-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/proofs/bind?foo=1', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipping-options', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const shippingOptionRead = await proxyPublicRequest(request('/api/app/orders/shipping-options?request_id=http-ship-opt-0001', {headers}), env);
  assert.equal(shippingOptionRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/shipping-options');
  assert.equal(new URL(observed.url).search, '?request_id=http-ship-opt-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipping-options?foo=1', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/tax-profiles', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const taxProfileRead = await proxyPublicRequest(request('/api/app/orders/tax-profiles?request_id=http-tax-prof-0001', {headers}), env);
  assert.equal(taxProfileRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/tax-profiles');
  assert.equal(new URL(observed.url).search, '?request_id=http-tax-prof-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/tax-profiles?foo=1', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/checkout-contexts', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const checkoutContextOpen = await proxyPublicRequest(request('/api/app/orders/checkout-contexts/open?status=OPEN'), env);
  assert.equal(checkoutContextOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/checkout-contexts/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/checkout-contexts/open?foo=1'), env)).status, 404);
  const checkoutContextRead = await proxyPublicRequest(request('/api/app/orders/checkout-contexts?request_id=http-cctx-0001', {headers}), env);
  assert.equal(checkoutContextRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/checkout-contexts');
  assert.equal(new URL(observed.url).search, '?request_id=http-cctx-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/checkout-contexts?foo=1', {
    method: 'POST',
    headers: {...headers, 'content-type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const proofItem = await proxyPublicRequest(
    request('/api/app/orders/proof?proof_id=qproof-0123456789abcdef0123456789abcd', {headers}),
    env
  );
  assert.equal(proofItem.status, 200);
  assert.equal(new URL(observed.url).search, '?proof_id=qproof-0123456789abcdef0123456789abcd');
  const queueList = await proxyPublicRequest(request('/api/app/orders/queue', {headers}), env);
  assert.equal(queueList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/queue?foo=1', {headers}), env)).status, 404);
  const queueItem = await proxyPublicRequest(
    request('/api/app/orders/queue/item?reservation_id=mto-rsv-0123456789abcdef01234567', {headers}),
    env
  );
  assert.equal(queueItem.status, 200);
  assert.equal(new URL(observed.url).search, '?reservation_id=mto-rsv-0123456789abcdef01234567');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/queue/expire', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/queue/expire?foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/holds', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const holdRead = await proxyPublicRequest(request('/api/app/orders/holds?request_id=http-hold-0001', {headers}), env);
  assert.equal(holdRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/holds');
  assert.equal(new URL(observed.url).search, '?request_id=http-hold-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/holds?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const materialList = await proxyPublicRequest(request('/api/app/orders/materials', {headers}), env);
  assert.equal(materialList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/materials?foo=1', {headers}), env)).status, 404);
  const materialPoolRead = await proxyPublicRequest(request('/api/app/orders/materials?request_id=http-material-pool-0001', {headers}), env);
  assert.equal(materialPoolRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/materials');
  assert.equal(new URL(observed.url).search, '?request_id=http-material-pool-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/materials', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/materials?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const materialItem = await proxyPublicRequest(
    request('/api/app/orders/material?material_code=oak-bead', {headers}),
    env
  );
  assert.equal(materialItem.status, 200);
  assert.equal(new URL(observed.url).search, '?material_code=oak-bead');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/material?material_code=oak-bead&foo=1', {headers}), env)).status, 404);
  const workDateList = await proxyPublicRequest(request('/api/app/orders/work-dates', {headers}), env);
  assert.equal(workDateList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/work-dates?foo=1', {headers}), env)).status, 404);
  const workDateRead = await proxyPublicRequest(request('/api/app/orders/work-dates?request_id=http-capacity-slot-0001', {headers}), env);
  assert.equal(workDateRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/work-dates');
  assert.equal(new URL(observed.url).search, '?request_id=http-capacity-slot-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/work-dates', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/work-dates?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const workDateItem = await proxyPublicRequest(
    request('/api/app/orders/work-date?work_date=2026-12-20', {headers}),
    env
  );
  assert.equal(workDateItem.status, 200);
  assert.equal(new URL(observed.url).search, '?work_date=2026-12-20');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/work-date?work_date=2026-12-20&foo=1', {headers}), env)).status, 404);
  const targetOpen = await proxyPublicRequest(request('/api/app/orders/boundaries/publication-targets/open?catholic_approval_state=PENDING', {headers}), env);
  assert.equal(targetOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/boundaries/publication-targets/open');
  assert.equal(new URL(observed.url).search, '?catholic_approval_state=PENDING');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries/publication-targets/open?catholic_approval_state=PENDING&foo=1', {headers}), env)).status, 404);
  const targetList = await proxyPublicRequest(request('/api/app/orders/boundaries/publication-targets', {headers}), env);
  assert.equal(targetList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries/publication-targets?foo=1', {headers}), env)).status, 404);
  const targetItem = await proxyPublicRequest(
    request('/api/app/orders/boundaries/publication-target?artifact_id=http-artifact-target-0001', {headers}),
    env
  );
  assert.equal(targetItem.status, 200);
  assert.equal(new URL(observed.url).search, '?artifact_id=http-artifact-target-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries/publication-target?foo=1', {headers}), env)).status, 404);
  const targetCommandRead = await proxyPublicRequest(request('/api/app/orders/boundaries/publication-target?request_id=http-target-0001', {headers}), env);
  assert.equal(targetCommandRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/boundaries/publication-target');
  assert.equal(new URL(observed.url).search, '?request_id=http-target-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries/publication-target', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const reviewQueue = await proxyPublicRequest(request('/api/app/orders/return-reviews', {headers}), env);
  assert.equal(reviewQueue.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/return-reviews?foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/return-reviews/decision', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const returnReviewOpen = await proxyPublicRequest(
    request('/api/app/orders/return-reviews/open?state=REQUESTED', {headers}),
    env
  );
  assert.equal(returnReviewOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/return-reviews/open');
  assert.equal(new URL(observed.url).search, '?state=REQUESTED');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/return-reviews/open?state=REQUESTED&foo=1', {headers}), env)).status, 404);
  const returnReviewCommand = await proxyPublicRequest(request('/api/app/orders/return-reviews/command?request_id=http-return-req-0001', {headers}), env);
  assert.equal(returnReviewCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/return-reviews/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-return-req-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/return-reviews/command?request_id=http-return-req-0001&foo=1', {headers}), env)).status, 404);
  const returnDecisionRead = await proxyPublicRequest(request('/api/app/orders/return-reviews/decision?request_id=http-return-decide-0001', {headers}), env);
  assert.equal(returnDecisionRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/return-reviews/decision');
  assert.equal(new URL(observed.url).search, '?request_id=http-return-decide-0001');
  const supportQueue = await proxyPublicRequest(request('/api/app/orders/support-cases', {headers}), env);
  assert.equal(supportQueue.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases?foo=1', {headers}), env)).status, 404);
  const supportCaseRead = await proxyPublicRequest(request('/api/app/orders/support-cases?request_id=http-support-open-0001', {headers}), env);
  assert.equal(supportCaseRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases');
  assert.equal(new URL(observed.url).search, '?request_id=http-support-open-0001');
  const supportItem = await proxyPublicRequest(
    request('/api/app/orders/support-cases/item?case_id=csup-0123456789abcdef0123456789abcd', {headers}),
    env
  );
  assert.equal(supportItem.status, 200);
  assert.equal(new URL(observed.url).search, '?case_id=csup-0123456789abcdef0123456789abcd');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/staff-notes', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const staffNoteRead = await proxyPublicRequest(request('/api/app/orders/support-cases/staff-notes?request_id=http-staff-note-0001', {headers}), env);
  assert.equal(staffNoteRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/staff-notes');
  assert.equal(new URL(observed.url).search, '?request_id=http-staff-note-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/staff-notes?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/open', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const refundOpen = await proxyPublicRequest(request('/api/app/orders/refunds/open?status=REQUESTED'), env);
  assert.equal(refundOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/refunds/open');
  assert.equal(new URL(observed.url).search, '?status=REQUESTED');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/refunds/open?foo=1'), env)).status, 404);
  const supportCaseOpen = await proxyPublicRequest(request('/api/app/orders/support-cases/records/open?status=OPEN'), env);
  assert.equal(supportCaseOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/records/open');
  assert.equal(new URL(observed.url).search, '?status=OPEN');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/records/open?foo=1'), env)).status, 404);
  const ownerCaseRead = await proxyPublicRequest(request('/api/app/orders/support-cases/open?request_id=http-owner-case-0001', {headers}), env);
  assert.equal(ownerCaseRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/open');
  assert.equal(new URL(observed.url).search, '?request_id=http-owner-case-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/open?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-messages', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const supportMessageOpen = await proxyPublicRequest(request('/api/app/orders/support-cases/messages/open?status=STAFF'), env);
  assert.equal(supportMessageOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/messages/open');
  assert.equal(new URL(observed.url).search, '?status=STAFF');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/messages/open?foo=1'), env)).status, 404);
  const memberMessageCommand = await proxyPublicRequest(
    request('/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001', {headers}),
    env
  );
  assert.equal(memberMessageCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/messages/command');
  assert.equal(new URL(observed.url).search, '?request_id=csup-http-msg-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/messages/command?request_id=csup-http-msg-0001&foo=1', {headers}), env)).status, 404);
  const shipmentMessageRead = await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-messages?request_id=http-ship-msg-0001', {headers}), env);
  assert.equal(shipmentMessageRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/shipment-messages');
  assert.equal(new URL(observed.url).search, '?request_id=http-ship-msg-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-messages?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-cases', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const shipmentCaseRead = await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-cases?request_id=http-ship-case-0001', {headers}), env);
  assert.equal(shipmentCaseRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/shipment-cases');
  assert.equal(new URL(observed.url).search, '?request_id=http-ship-case-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-cases?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-intake', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const shipmentIntakeRead = await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-intake?request_id=http-ship-intake-0001', {headers}), env);
  assert.equal(shipmentIntakeRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/shipment-intake');
  assert.equal(new URL(observed.url).search, '?request_id=http-ship-intake-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-intake?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-lookup', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/shipment-lookup?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/resolve', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const supportResolveRead = await proxyPublicRequest(request('/api/app/orders/support-cases/resolve?request_id=http-support-resolve-0001', {headers}), env);
  assert.equal(supportResolveRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases/resolve');
  assert.equal(new URL(observed.url).search, '?request_id=http-support-resolve-0001');
  const staffList = await proxyPublicRequest(request('/api/app/orders/staff', {headers}), env);
  assert.equal(staffList.status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff?foo=1', {headers}), env)).status, 404);
  const staffItem = await proxyPublicRequest(request('/api/app/orders/staff/item?order_ref=HTTP-ORDER-0001', {headers}), env);
  assert.equal(staffItem.status, 200);
  assert.equal(new URL(observed.url).search, '?order_ref=HTTP-ORDER-0001');
  const fulfillmentAuditRecord = await proxyPublicRequest(
    request('/api/app/orders/staff/fulfillment/recorded?request_id=stf-ful-http-0001', {headers}),
    env
  );
  assert.equal(fulfillmentAuditRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/staff/fulfillment/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=stf-ful-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/fulfillment/recorded?request_id=stf-ful-http-0001&foo=1', {headers}), env)).status, 404);
  const fulfillmentCommand = await proxyPublicRequest(
    request('/api/app/orders/staff/fulfillment/command?request_id=http-staff-ship-0001', {headers}),
    env
  );
  assert.equal(fulfillmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/staff/fulfillment/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-staff-ship-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/fulfillment/command?request_id=http-staff-ship-0001&foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/fulfillment', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/snapshots', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const snapshotOpen = await proxyPublicRequest(request('/api/app/orders/snapshots/open?status=PENDING'), env);
  assert.equal(snapshotOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/snapshots/open');
  assert.equal(new URL(observed.url).search, '?status=PENDING');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/snapshots/open?foo=1'), env)).status, 404);
  const snapshotRead = await proxyPublicRequest(request('/api/app/orders/snapshots?request_id=http-snap-0001', {headers}), env);
  assert.equal(snapshotRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/snapshots');
  assert.equal(new URL(observed.url).search, '?request_id=http-snap-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/snapshots?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipments', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipment-records', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const shipmentRecordRead = await proxyPublicRequest(request('/api/app/orders/shipment-records?request_id=http-cship-0001', {headers}), env);
  assert.equal(shipmentRecordRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/shipment-records');
  assert.equal(new URL(observed.url).search, '?request_id=http-cship-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipment-records?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipment-status', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipment-status?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/confirmations', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const confirmationOpen = await proxyPublicRequest(request('/api/app/orders/confirmations/open?status=QUEUED'), env);
  assert.equal(confirmationOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/confirmations/open');
  assert.equal(new URL(observed.url).search, '?status=QUEUED');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/confirmations/open?foo=1'), env)).status, 404);
  const confirmationRead = await proxyPublicRequest(request('/api/app/orders/confirmations?request_id=http-conf-queue-0001', {headers}), env);
  assert.equal(confirmationRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/confirmations');
  assert.equal(new URL(observed.url).search, '?request_id=http-conf-queue-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/confirmations?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/confirmations/retry', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const confirmationRetryRead = await proxyPublicRequest(request('/api/app/orders/confirmations/retry?request_id=http-conf-retry-0001', {headers}), env);
  assert.equal(confirmationRetryRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/confirmations/retry');
  assert.equal(new URL(observed.url).search, '?request_id=http-conf-retry-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipments?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const snapshotShipmentCommand = await proxyPublicRequest(request('/api/app/orders/shipments/command?request_id=http-ship-0001', {headers}), env);
  assert.equal(snapshotShipmentCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/shipments/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-ship-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipments/command?request_id=http-ship-0001&foo=1', {headers}), env)).status, 404);
  const shipmentOpen = await proxyPublicRequest(
    request('/api/app/orders/shipments/open?status=CREATED', {headers}),
    env
  );
  assert.equal(shipmentOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/shipments/open');
  assert.equal(new URL(observed.url).search, '?status=CREATED');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipments/open?status=CREATED&foo=1', {headers}), env)).status, 404);
  const shipmentList = await proxyPublicRequest(request('/api/app/orders/shipments?order_ref=HTTP-ORDER-0001', {headers}), env);
  assert.equal(shipmentList.status, 200);
  assert.equal(new URL(observed.url).search, '?order_ref=HTTP-ORDER-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/shipments?order_ref=HTTP-ORDER-0001&foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/order', {headers}), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/order?page=1', {headers}), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/order?page=0', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/order?foo=1', {headers}), env)).status, 404);
  const catalogOrderRead = await proxyPublicRequest(request('/api/app/catalog/order?request_id=http-order-move-0001', {headers}), env);
  assert.equal(catalogOrderRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/order');
  assert.equal(new URL(observed.url).search, '?request_id=http-order-move-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/order', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/order?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/lifecycle', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const lifecycleRead = await proxyPublicRequest(request('/api/app/catalog/lifecycle?request_id=http-life-arch-0001', {headers}), env);
  assert.equal(lifecycleRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/lifecycle');
  assert.equal(new URL(observed.url).search, '?request_id=http-life-arch-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/lifecycle?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/seo', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const seoEventRecord = await proxyPublicRequest(request('/api/app/catalog/seo/recorded?request_id=seo-evt-http-0001', {headers}), env);
  assert.equal(seoEventRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/seo/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=seo-evt-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/seo/recorded?request_id=seo-evt-http-0001&foo=1', {headers}), env)).status, 404);
  const seoRead = await proxyPublicRequest(request('/api/app/catalog/seo?request_id=http-seo-create-0001', {headers}), env);
  assert.equal(seoRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/seo');
  assert.equal(new URL(observed.url).search, '?request_id=http-seo-create-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/seo?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/list-shell', {headers}), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/list-shell?foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/list-shell', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/list-shell?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/list-shell/withdraw', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const shellPublishCommand = await proxyPublicRequest(request('/api/app/catalog/list-shell/command?request_id=http-shell-0001', {headers}), env);
  assert.equal(shellPublishCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/list-shell/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-shell-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/list-shell/command?request_id=http-shell-0001&foo=1', {headers}), env)).status, 404);
  const shellWithdrawRead = await proxyPublicRequest(request('/api/app/catalog/list-shell/withdraw?request_id=http-shell-wd-0001', {headers}), env);
  assert.equal(shellWithdrawRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/list-shell/withdraw');
  assert.equal(new URL(observed.url).search, '?request_id=http-shell-wd-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/list-shell/withdraw?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/technology-offerings', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const technologyOpen = await proxyPublicRequest(
    request('/api/app/technology-offerings/open?availability=LIVE_LOCAL', {headers}),
    env
  );
  assert.equal(technologyOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/technology-offerings/open');
  assert.equal(new URL(observed.url).search, '?availability=LIVE_LOCAL');
  assert.equal((await proxyPublicRequest(request('/api/app/technology-offerings/open?availability=LIVE_LOCAL&foo=1', {headers}), env)).status, 404);
  const technologyRead = await proxyPublicRequest(request('/api/app/technology-offerings?request_id=http-tech-0001', {headers}), env);
  assert.equal(technologyRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/technology-offerings');
  assert.equal(new URL(observed.url).search, '?request_id=http-tech-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/technology-offerings?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const staffAuditOpen = await proxyPublicRequest(request('/api/app/orders/staff/audit/open?status=EXPORT_STAFF_ORDERS'), env);
  assert.equal(staffAuditOpen.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/staff/audit/open');
  assert.equal(new URL(observed.url).search, '?status=EXPORT_STAFF_ORDERS');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/audit/open?foo=1'), env)).status, 404);
  const exportAuditRecord = await proxyPublicRequest(
    request('/api/app/orders/staff/export/recorded?request_id=stf-exp-http-0001', {headers}),
    env
  );
  assert.equal(exportAuditRecord.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/staff/export/recorded');
  assert.equal(new URL(observed.url).search, '?request_id=stf-exp-http-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/export/recorded?request_id=stf-exp-http-0001&foo=1', {headers}), env)).status, 404);
  const exportCommand = await proxyPublicRequest(
    request('/api/app/orders/staff/export/command?request_id=http-export-0001', {headers}),
    env
  );
  assert.equal(exportCommand.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/staff/export/command');
  assert.equal(new URL(observed.url).search, '?request_id=http-export-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/export/command?request_id=http-export-0001&foo=1', {headers}), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/export', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/export?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/staff/fulfillment?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases/resolve?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/return-reviews/decision?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries/publication-target?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  const tagList = await proxyPublicRequest(
    request('/api/app/catalog/tags?membership_id=http-mem-tags', {headers}),
    env
  );
  assert.equal(tagList.status, 200);
  assert.equal(new URL(observed.url).search, '?membership_id=http-mem-tags');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/tags?foo=1', {headers}), env)).status, 404);
  const tagRead = await proxyPublicRequest(request('/api/app/catalog/tags?request_id=http-tags-0001', {headers}), env);
  assert.equal(tagRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/catalog/tags');
  assert.equal(new URL(observed.url).search, '?request_id=http-tags-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/tags', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/catalog/tags?membership_id=http-mem-tags', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/queue/release', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  const queueReleaseRead = await proxyPublicRequest(request('/api/app/orders/queue/release?request_id=http-queue-rel-0001', {headers}), env);
  assert.equal(queueReleaseRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/queue/release');
  assert.equal(new URL(observed.url).search, '?request_id=http-queue-rel-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/delays/acknowledge', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/delays/acknowledge?foo=1', {headers}), env)).status, 404);
  const delayAckRead = await proxyPublicRequest(request('/api/app/orders/delays/acknowledge?request_id=http-delay-ack-0001', {headers}), env);
  assert.equal(delayAckRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/delays/acknowledge');
  assert.equal(new URL(observed.url).search, '?request_id=http-delay-ack-0001');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries/catholic-only', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/app/orders/boundaries/marketplace?foo=1', {headers}), env)).status, 404);
  const marketGateRead = await proxyPublicRequest(request('/api/app/orders/boundaries/marketplace?request_id=http-bound-mkt-1', {headers}), env);
  assert.equal(marketGateRead.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/boundaries/marketplace');
  assert.equal(new URL(observed.url).search, '?request_id=http-bound-mkt-1');
  const opened = await proxyPublicRequest(request('/api/app/orders/support-cases', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: JSON.stringify({
      request_id: 'csup-proxy-open-0001',
      order_ref: 'DEMO-ORDER-0001',
      subject_summary: 'Where is my order',
      body_summary: 'The shipment has not moved.'
    })
  }), env);
  assert.equal(opened.status, 200);
  assert.equal(new URL(observed.url).pathname, '/api/app/orders/support-cases');
  assert.equal(new URL(observed.url).search, '');
  assert.equal((await proxyPublicRequest(request('/api/app/orders/support-cases?foo=1', {
    method: 'POST',
    headers: {...headers, 'Content-Type': 'application/json'},
    body: '{}'
  }), env)).status, 404);
});
