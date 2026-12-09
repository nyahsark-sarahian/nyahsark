import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { proxyPublicRequest } from '../gallery-worker.js';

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
    PUBLISHED_CATALOG: { fetch: handler },
    ASSETS: { fetch: async () => new Response('asset') }
  };
}

function scopedJson(scope, body = {items: []}, init = {}) {
  const headers = new Headers(init.headers || {});
  headers.set('X-Storefront-Scope', scope);
  return Response.json(body, {...init, headers});
}

test('catalog list forwards only safe headers and query', async () => {
  let observed;
  const env = environment(async req => {
    observed = req;
    return scopedJson('CATHOLIC_CHRISTIAN', { items: [] }, { headers: { 'Set-Cookie': 'secret=bad', 'Cache-Control': 'public' } });
  });
  const response = await proxyPublicRequest(request('/api/catalog?sort=price_asc', {
    headers: { Authorization: 'Bearer secret', Cookie: 'private=yes', 'X-Private': 'no' }
  }), env);
  assert.equal(response.status, 200);
  assert.equal(new URL(observed.url).pathname + new URL(observed.url).search, '/api/catalog?sort=price_asc');
  assert.equal(observed.headers.get('authorization'), null);
  assert.equal(observed.headers.get('cookie'), null);
  assert.equal(observed.headers.get('x-private'), null);
  assert.equal(response.headers.get('set-cookie'), null);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
});

test('detail and display media are allowed; original and admin media are denied', async () => {
  const calls = [];
  const env = environment(async req => {
    calls.push(new URL(req.url).pathname);
    return new Response('ok', { headers: { 'Content-Type': 'image/webp', 'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN' } });
  });
  const detail = await proxyPublicRequest(request('/api/catalog/art-001'), env);
  const media = await proxyPublicRequest(request('/catalog-media/asset_123/display'), env);
  assert.equal(detail.status, 200);
  assert.equal(media.status, 200);
  assert.equal(detail.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(media.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(detail.headers.get('cache-control'), 'no-store');
  assert.equal(media.headers.get('cache-control'), 'no-store');
  assert.equal(media.headers.get('content-security-policy'), "default-src 'none'; sandbox");
  assert.equal((await proxyPublicRequest(request('/catalog-media/asset_123/original'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/admin/artworks'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/admin/storefronts/catholic-christian/catalog-preview'), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/admin/storefronts/hebrew-jewish/catalog-preview'), env)).status, 404);
  assert.deepEqual(calls, ['/api/catalog/art-001', '/catalog-media/asset_123/display']);
});

test('media IDs decode once, use the backend opaque grammar, and forward a canonical path', async () => {
  const calls = [];
  const env = environment(async req => {
    const pathname = new URL(req.url).pathname;
    const scope = pathname.includes('/hebrew-jewish/') ? 'HEBREW_JEWISH' : 'CATHOLIC_CHRISTIAN';
    calls.push(pathname);
    return new Response('ok', {headers: {'Content-Type': 'image/webp', 'X-Storefront-Scope': scope}});
  });

  for (const path of [
    '/catalog-media/asset%3Aone/display',
    '/catalog-media/hebrew-jewish/asset%3Aone/thumb',
    '/catalog-media/hebrew-jewish/asset:one/display',
    '/catalog-media/catholic-christian/asset.one_2-three/display'
  ]) {
    assert.equal((await proxyPublicRequest(request(path), env)).status, 200, path);
  }
  assert.deepEqual(calls, [
    '/catalog-media/asset%3Aone/display',
    '/catalog-media/hebrew-jewish/asset%3Aone/thumb',
    '/catalog-media/hebrew-jewish/asset%3Aone/display',
    '/catalog-media/catholic-christian/asset.one_2-three/display'
  ]);

  const invalid = [
    '/catalog-media/asset%2Fone/display',
    '/catalog-media/asset%5Cone/display',
    '/catalog-media/asset%252Fone/display',
    '/catalog-media/asset%/display',
    '/catalog-media/asset%3Aone/display?storefront=hebrew-jewish',
    '/catalog-media/asset%3Aone/display?storefront_key=CATHOLIC_CHRISTIAN',
    `/catalog-media/${'a'.repeat(161)}/display`,
    '/catalog-media//display',
    '/catalog-media/%2E%2E/display',
    '/catalog-media/hebrew-jewish/asset%2Fone/display',
    '/catalog-media/hebrew-jewish/asset%5Cone/display',
    '/catalog-media/hebrew-jewish/asset%252Fone/display',
    '/catalog-media/hebrew-jewish/asset%ZZ/display',
    `/catalog-media/hebrew-jewish/${'a'.repeat(161)}/display`,
    '/catalog-media/hebrew-jewish//display',
    '/catalog-media/hebrew-jewish/%2E%2E/display',
    '/catalog-media/hebrew-jewish/asset%3Aone/original'
  ];
  for (const path of invalid) assert.equal((await proxyPublicRequest(request(path), env)).status, 404, path);
  assert.equal(calls.length, 4);
});

test('quote and checkout accept bounded JSON without caller credentials', async () => {
  const calls = [];
  const env = environment(async req => {
    calls.push({ path: new URL(req.url).pathname, body: await req.json(), authorization: req.headers.get('authorization') });
    return Response.json({ checkout_enabled: false });
  });
  const init = body => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer private' },
    body: JSON.stringify(body)
  });
  assert.equal((await proxyPublicRequest(request('/api/cart/quote', init({ items: [] })), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/checkout', init({ quote_id: 'q' })), env)).status, 200);
  assert.deepEqual(calls.map(call => call.path), ['/api/cart/quote', '/api/checkout']);
  assert.ok(calls.every(call => call.authorization === null));
});

test('storefront server-cart quote proxy forwards capability and stays store-scoped', async () => {
  const calls = [];
  const env = environment(async req => {
    calls.push({
      path: new URL(req.url).pathname,
      capability: req.headers.get('x-nyahsark-cart-capability'),
      authorization: req.headers.get('authorization'),
      body: await req.json()
    });
    return Response.json({ quote_id: 'quote-1', checkout_enabled: false }, {
      headers: { 'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN' }
    });
  });
  const capability = 'A'.repeat(43);
  const quoted = await proxyPublicRequest(request(
    '/api/storefronts/catholic-christian/cart/cart-00000001/quote',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer private',
        'X-Nyahsark-Cart-Capability': capability
      },
      body: JSON.stringify({ idempotency_key: 'quote-cart-00000001', expected_version: 1 })
    }
  ), env);
  assert.equal(quoted.status, 200);
  assert.equal(calls[0].path, '/api/storefronts/catholic-christian/cart/cart-00000001/quote');
  assert.equal(calls[0].capability, capability);
  assert.equal(calls[0].authorization, null);
  assert.equal((await proxyPublicRequest(request(
    '/api/storefronts/catholic-christian/cart/cart-00000001/quote',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }
  ), env)).status, 404);
});

test('unsafe methods, invalid bodies, and absent binding fail closed', async () => {
  const env = environment(async () => Response.json({}));
  assert.equal((await proxyPublicRequest(request('/api/catalog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/storefronts/catholic-christian/catalog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/storefronts/hebrew-jewish/catalog', { method: 'HEAD' }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/catalog-media/hebrew-jewish/asset_123/display', { method: 'DELETE' }), env)).status, 404);
  assert.equal((await proxyPublicRequest(request('/api/cart/quote', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' }), env)).status, 415);
  assert.equal((await proxyPublicRequest(request('/api/cart/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' }), env)).status, 400);
  assert.equal((await proxyPublicRequest(request('/api/catalog'), {})).status, 503);
});

test('worker serves assets outside the narrow API surface', async () => {
  const env = environment(async () => Response.json({}));
  const response = await worker.fetch(request('/site.css'), env);
  assert.equal(await response.text(), 'asset');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
  assert.equal((await worker.fetch(new Request('https://other.example/site.css'), env)).status, 404);
});

test('catalog reads stay Catholic, uncached, and reject a Hebrew scope', async () => {
  const calls = [];
  const env = environment(async req => {
    calls.push({
      url: new URL(req.url).pathname + new URL(req.url).search,
      language: req.headers.get('accept-language'),
      cookie: req.headers.get('cookie')
    });
    return scopedJson('CATHOLIC_CHRISTIAN', {items: [{id: 'art-001'}]}, {headers: {'Cache-Control': 'public, max-age=300'}});
  });
  const headers = {'Accept-Language': 'he', Cookie: 'storefront=hebrew-jewish'};
  const first = await proxyPublicRequest(request('/api/catalog?sort=store', {headers}), env);
  const second = await proxyPublicRequest(request('/api/catalog?storefront=CATHOLIC_CHRISTIAN&sort=store', {headers}), env);
  const denied = await proxyPublicRequest(request('/api/catalog?storefront=HEBREW_JEWISH', {headers}), env);
  const detail = await proxyPublicRequest(request('/api/catalog/art-001?faith=jewish', {headers}), env);
  const religion = await proxyPublicRequest(request('/api/catalog/art-001?religion=jewish', {headers}), env);
  const bare = await proxyPublicRequest(request('/api/catalog?storefront=catholic', {headers}), env);
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.equal(first.headers.get('cache-control'), 'no-store');
  assert.equal(second.headers.get('cache-control'), 'no-store');
  assert.equal(first.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(second.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(denied.status, 404);
  assert.equal(detail.status, 200);
  assert.equal(religion.status, 200);
  assert.equal(bare.status, 404);
  assert.deepEqual(calls, [
    {url: '/api/catalog?sort=store', language: null, cookie: null},
    {url: '/api/catalog?sort=store', language: null, cookie: null},
    {url: '/api/catalog/art-001', language: null, cookie: null},
    {url: '/api/catalog/art-001', language: null, cookie: null}
  ]);
});

test('fixed storefront routes forward exact dual-store list, detail, and media scopes', async () => {
  const calls = [];
  const env = environment(async req => {
    const url = new URL(req.url);
    const scope = url.pathname.includes('/hebrew-jewish/') ? 'HEBREW_JEWISH' : 'CATHOLIC_CHRISTIAN';
    calls.push({
      path: url.pathname + url.search,
      scope,
      authorization: req.headers.get('authorization'),
      cookie: req.headers.get('cookie'),
      privateHeader: req.headers.get('x-private'),
      redirect: req.redirect
    });
    return url.pathname.startsWith('/catalog-media/')
      ? new Response('image', {headers: {'Content-Type': 'image/webp', 'X-Storefront-Scope': scope}})
      : scopedJson(scope, {items: []});
  });
  const privateHeaders = {Authorization: 'Bearer private', Cookie: 'storefront=other', 'X-Private': 'secret'};
  const catholic = await proxyPublicRequest(request('/api/storefronts/catholic-christian/catalog?q=rosary&sort=price_asc&ignored=value', {headers: privateHeaders}), env);
  const hebrew = await proxyPublicRequest(request('/api/storefronts/hebrew-jewish/catalog?page=2&page_size=12&availability=display_only', {headers: privateHeaders}), env);
  const detail = await proxyPublicRequest(request('/api/storefronts/hebrew-jewish/catalog/art-001?faith=catholic', {headers: privateHeaders}), env);
  const media = await proxyPublicRequest(request('/catalog-media/hebrew-jewish/asset_123/display?cache=caller', {headers: privateHeaders}), env);
  const priced = await proxyPublicRequest(request('/api/storefronts/catholic-christian/catalog?price_min=5000&price_max=25000&subject=Saint%20Joseph', {headers: privateHeaders}), env);
  const inverted = await proxyPublicRequest(request('/api/storefronts/hebrew-jewish/catalog?price_min=9&price_max=1', {headers: privateHeaders}), env);
  assert.equal(catholic.status, 200);
  assert.equal(hebrew.status, 200);
  assert.equal(detail.status, 200);
  assert.equal(media.status, 200);
  assert.equal(priced.status, 200);
  assert.equal(inverted.status, 404);
  assert.equal(catholic.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(hebrew.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.equal(detail.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.equal(media.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.equal(media.headers.get('cache-control'), 'no-store');
  assert.deepEqual(calls.map(call => call.path), [
    '/api/storefronts/catholic-christian/catalog?q=rosary&sort=price_asc',
    '/api/storefronts/hebrew-jewish/catalog?page=2&page_size=12&availability=display_only',
    '/api/storefronts/hebrew-jewish/catalog/art-001',
    '/catalog-media/hebrew-jewish/asset_123/display',
    '/api/storefronts/catholic-christian/catalog?price_min=5000&price_max=25000&subject=Saint+Joseph'
  ]);
  assert.ok(calls.every(call => call.authorization === null && call.cookie === null && call.privateHeader === null));
  assert.ok(calls.every(call => call.redirect === 'error'));
});

test('scoped routes reject query authority and hostile or near-match route names', async () => {
  let calls = 0;
  const env = environment(async () => {
    calls += 1;
    return scopedJson('CATHOLIC_CHRISTIAN');
  });
  const paths = [
    '/api/storefronts/catholic-christian/catalog?storefront=catholic-christian',
    '/api/storefronts/catholic-christian/catalog?storefront_key=CATHOLIC_CHRISTIAN',
    '/api/storefronts/catholic-christian/catalog?storefront=x&storefront=y',
    '/api/storefronts/constructor/catalog',
    '/api/storefronts/toString/catalog',
    '/api/storefronts/__proto__/catalog',
    '/api/storefronts/Catholic-Christian/catalog',
    '/api/storefronts/catholic-christian%2Fextra/catalog',
    '/api/storefronts/catholic/catalog',
    '/api/storefronts/hebrew-jewish/catalogue',
    '/catalog-media/constructor/asset_123/display',
    '/catalog-media/hebrew-jewish/asset_123/display?storefront=catholic-christian',
    '/catalog-media/hebrew-jewish/asset_123/display?storefront_key=HEBREW_JEWISH',
    '/catalog-media/Hebrew-Jewish/asset_123/display',
    '/catalog-media/hebrew-jewish%2Fextra/asset_123/display',
    '/catalog-media/hebrew-jewish/asset_123/original'
  ];
  for (const path of paths) assert.equal((await proxyPublicRequest(request(path), env)).status, 404, path);
  assert.equal(calls, 0);
});

test('scoped query values are bounded and unambiguous before forwarding', async () => {
  const calls = [];
  const env = environment(async req => {
    calls.push(new URL(req.url).search);
    return scopedJson('HEBREW_JEWISH');
  });
  const denied = [
    '?page=0',
    '?page=1&page=2',
    '?page_size=49',
    `?q=${'x'.repeat(161)}`,
    `?category=${'x'.repeat(101)}`,
    '?availability=everything',
    '?sort=random'
  ];
  for (const search of denied) {
    const response = await proxyPublicRequest(request(`/api/storefronts/hebrew-jewish/catalog${search}`), env);
    assert.equal(response.status, 404, search);
  }
  assert.deepEqual(calls, []);
});

test('upstream storefront scope must exactly match every successful scoped or legacy response', async () => {
  const cases = [
    [undefined, 502],
    ['HEBREW_JEWISH', 502],
    ['CATHOLIC_CHRISTIAN', 200]
  ];
  for (const [scope, expected] of cases) {
    const env = environment(async () => {
      const headers = scope ? {'X-Storefront-Scope': scope} : {};
      return Response.json({items: [], secret: 'must-not-surface-on-mismatch'}, {headers});
    });
    const response = await proxyPublicRequest(request('/api/storefronts/catholic-christian/catalog'), env);
    assert.equal(response.status, expected, String(scope));
    assert.equal(response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
    if (expected === 502) assert.equal((await response.text()).includes('must-not-surface'), false);
  }
});

test('missing scope on a bounded upstream 404 is replaced with a safe scoped 404', async () => {
  const env = environment(async () => Response.json({error: 'private backend detail'}, {status: 404}));
  const response = await proxyPublicRequest(request('/api/storefronts/hebrew-jewish/catalog/catholic-only-id'), env);
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.deepEqual(await response.json(), {error: 'Not found'});
});
