import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import worker, {proxyPublicRequest} from '../gallery-worker.js';
import {
  rootFallbackResponse,
  storefrontMaintenanceResponse,
  storefrontMode,
  storefrontRoute
} from '../storefront-availability.js';

const origin = 'https://nyahsark.com';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const publicRoot = readFileSync(join(root, 'public', 'index.html'), 'utf8');
const request = (path, init = {}) => new Request(origin + path, init);

function environment({catholic = 'active', hebrew = 'active', assetStatus = 200, assetThrows = false} = {}) {
  const calls = {assets: [], catalog: []};
  const env = {
    GALLERY_ORIGIN: origin,
    CATALOG_PUBLIC_ORIGIN: origin,
    CATHOLIC_STOREFRONT_MODE: catholic,
    HEBREW_JEWISH_STOREFRONT_MODE: hebrew,
    ASSETS: {
      async fetch(assetRequest) {
        calls.assets.push(new URL(assetRequest.url).pathname);
        if (assetThrows) throw new Error('private asset failure');
        const body = assetRequest.method === 'HEAD' ? null : (new URL(assetRequest.url).pathname === '/' ? publicRoot : 'asset');
        return new Response(body, {status: assetStatus, headers: {'Content-Type': 'text/html; charset=utf-8'}});
      }
    },
    PUBLISHED_CATALOG: {
      async fetch(catalogRequest) {
        const target = new URL(catalogRequest.url);
        calls.catalog.push(target.pathname + target.search);
        const scope = target.pathname.includes('/hebrew-jewish/') ? 'HEBREW_JEWISH' : 'CATHOLIC_CHRISTIAN';
        return Response.json({items: [], page: 1, pages: 1}, {headers: {'X-Storefront-Scope': scope}});
      }
    }
  };
  return {env, calls};
}

function assertHardened(response, scope) {
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
  assert.equal(response.headers.get('retry-after'), '300');
  assert.equal(response.headers.get('x-storefront-scope'), scope);
}

test('storefront modes accept only exact own active or maintenance data values', () => {
  assert.equal(storefrontMode({CATHOLIC_STOREFRONT_MODE: 'active'}, 'catholic-christian'), 'active');
  assert.equal(storefrontMode({CATHOLIC_STOREFRONT_MODE: 'maintenance'}, 'catholic-christian'), 'maintenance');
  assert.equal(storefrontMode({HEBREW_JEWISH_STOREFRONT_MODE: 'active'}, 'hebrew-jewish'), 'active');

  const inherited = Object.create({CATHOLIC_STOREFRONT_MODE: 'active'});
  assert.equal(storefrontMode(inherited, 'catholic-christian'), 'maintenance');
  const accessor = {};
  Object.defineProperty(accessor, 'CATHOLIC_STOREFRONT_MODE', {get: () => 'active'});
  assert.equal(storefrontMode(accessor, 'catholic-christian'), 'maintenance');

  for (const invalid of [undefined, '', 'ACTIVE', ' active', 'active ', 'disabled', 1, true, {}, ['active']]) {
    const env = {};
    if (invalid !== undefined) env.CATHOLIC_STOREFRONT_MODE = invalid;
    assert.equal(storefrontMode(env, 'catholic-christian'), 'maintenance', String(invalid));
  }
  assert.equal(storefrontMode({CATHOLIC_STOREFRONT_MODE: 'active'}, 'constructor'), 'maintenance');
  assert.equal(storefrontMode({CATHOLIC_STOREFRONT_MODE: 'active'}, '__proto__'), 'maintenance');
});

test('route ownership is fixed, complete, and rejects near names', () => {
  const catholic = [
    '/catholic', '/catholic/', '/catholic/artwork.html', '/catholic/feed.json', '/catholic/sitemap.xml',
    '/api/storefronts/catholic-christian/catalog', '/api/storefronts/catholic-christian/catalog/item',
    '/catalog-media/catholic-christian/asset/display', '/api/catalog', '/api/catalog/item',
    '/catalog-media/asset/display', '/api/cart/quote', '/api/checkout', '/artwork', '/artwork.html',
    '/cart', '/cart.html', '/art-001-1.jpg'
  ];
  for (const path of catholic) assert.equal(storefrontRoute(path)?.scopeKey, 'CATHOLIC_CHRISTIAN', path);
  const jewish = [
    '/jewish', '/jewish/', '/jewish/artwork.html', '/jewish/feed.json', '/jewish/sitemap.xml',
    '/api/storefronts/hebrew-jewish/catalog', '/api/storefronts/hebrew-jewish/catalog/item',
    '/catalog-media/hebrew-jewish/asset/display'
  ];
  for (const path of jewish) assert.equal(storefrontRoute(path)?.scopeKey, 'HEBREW_JEWISH', path);
  for (const path of [
    '/', '/sitemap.xml', '/catholicism', '/jewishness', '/api/catalogue',
    '/api/storefronts/catholic-christian/catalogue', '/api/storefronts/hebrew-jewish/catalogue',
    '/catalog-media/catholic-christianity/asset/display', '/artworkish', '/cartoon', '/artisans',
    '/art-010-1.jpg', '/art-001-5.jpg'
  ]) assert.equal(storefrontRoute(path), null, path);
});

test('root keeps both choices under every active and maintenance combination', async () => {
  for (const catholic of ['active', 'maintenance']) {
    for (const hebrew of ['active', 'maintenance']) {
      const {env, calls} = environment({catholic, hebrew});
      const response = await worker.fetch(request('/', {
        headers: {Cookie: 'last_store=hebrew-jewish', 'Accept-Language': 'he', Authorization: 'Bearer private'}
      }), env);
      const body = await response.text();
      assert.equal(response.status, 200, `${catholic}/${hebrew}`);
      assert.equal(response.headers.get('location'), null);
      assert.match(body, /data-storefront-choice="catholic-christian"[^>]*href="\/catholic"/);
      assert.match(body, /data-storefront-choice="hebrew-jewish"[^>]*href="\/jewish"/);
      assert.equal(calls.catalog.length, 0);
      assert.deepEqual(calls.assets, ['/']);
    }
  }
});

test('root has a self-contained two-choice fallback for every asset failure', async () => {
  const cases = [
    {},
    {ASSETS: {fetch: async () => { throw new Error('private failure detail'); }}},
    {ASSETS: {fetch: async () => new Response('private asset failure body', {status: 503})}},
    {ASSETS: {fetch: async () => new Response(null, {status: 204})}},
    {ASSETS: {fetch: async () => new Response('<!doctype html><title>Missing choices</title>', {status: 200, headers: {'Content-Type': 'text/html'}})}}
  ];
  for (const partial of cases) {
    const env = {
      GALLERY_ORIGIN: origin,
      CATHOLIC_STOREFRONT_MODE: 'maintenance',
      HEBREW_JEWISH_STOREFRONT_MODE: 'maintenance',
      ...partial
    };
    const response = await worker.fetch(request('/'), env);
    const body = await response.text();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
    assert.match(response.headers.get('content-security-policy'), /default-src 'none'/);
    assert.match(body, /href="\/catholic"/);
    assert.match(body, /href="\/jewish"/);
    assert.doesNotMatch(body, /private failure/);
    assert.doesNotMatch(body, /<script\b/i);
  }
  const head = rootFallbackResponse(request('/', {method: 'HEAD'}));
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

test('Catholic maintenance gates every owned surface before catalog or asset access', async () => {
  const {env, calls} = environment({catholic: 'maintenance', hebrew: 'active'});
  const routes = [
    ['/catholic', {}],
    ['/catholic/artwork.html?id=private', {}],
    ['/catholic/feed.json', {}],
    ['/catholic/sitemap.xml', {}],
    ['/api/storefronts/catholic-christian/catalog?q=private', {}],
    ['/api/storefronts/catholic-christian/catalog/private', {}],
    ['/catalog-media/catholic-christian/private/display', {}],
    ['/api/catalog?storefront=HEBREW_JEWISH', {}],
    ['/api/catalog/private', {}],
    ['/catalog-media/private/display', {}],
    ['/api/cart/quote', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{"secret":"private"}'}],
    ['/api/checkout', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{"secret":"private"}'}],
    ['/artwork', {}], ['/artwork.html', {}], ['/cart', {}], ['/cart.html', {}], ['/art-001-1.jpg', {}]
  ];
  for (const [path, init] of routes) {
    const response = await worker.fetch(request(path, {
      ...init,
      headers: {...(init.headers || {}), Authorization: 'Bearer private', Cookie: 'store=hebrew', 'Accept-Language': 'he'}
    }), env);
    assertHardened(response, 'CATHOLIC_CHRISTIAN');
    const body = await response.text();
    assert.match(body, /Catholic\/Christian storefront temporarily unavailable/);
    assert.doesNotMatch(body, /Bearer|secret|Accept-Language|store=hebrew/i);
  }
  assert.deepEqual(calls, {assets: [], catalog: []});
});

test('Hebrew/Jewish maintenance gates only its exact surfaces and leaves Catholic active', async () => {
  const {env, calls} = environment({catholic: 'active', hebrew: 'maintenance'});
  for (const path of [
    '/jewish', '/jewish/artwork.html?id=private', '/jewish/feed.json', '/jewish/sitemap.xml',
    '/api/storefronts/hebrew-jewish/catalog', '/api/storefronts/hebrew-jewish/catalog/private',
    '/catalog-media/hebrew-jewish/private/display'
  ]) {
    const response = await worker.fetch(request(path), env);
    assertHardened(response, 'HEBREW_JEWISH');
    assert.match(await response.text(), /Hebrew\/Jewish storefront temporarily unavailable/);
  }
  assert.equal(calls.assets.length, 0);
  assert.equal(calls.catalog.length, 0);

  assert.equal((await worker.fetch(request('/catholic'), env)).status, 200);
  assert.equal((await proxyPublicRequest(request('/api/storefronts/catholic-christian/catalog'), env)).status, 200);
  assert.deepEqual(calls.assets, ['/catholic']);
  assert.deepEqual(calls.catalog, ['/api/storefronts/catholic-christian/catalog']);
});

test('maintenance response types, HEAD behavior, and peer isolation are exact', async () => {
  const {env, calls} = environment({catholic: 'maintenance', hebrew: 'active'});
  const cases = [
    ['/catholic', 'text/html; charset=utf-8'],
    ['/api/catalog', 'application/json; charset=utf-8'],
    ['/catholic/feed.json', 'application/feed+json; charset=utf-8'],
    ['/catholic/sitemap.xml', 'application/xml; charset=utf-8'],
    ['/catalog-media/catholic-christian/asset/display', 'text/plain; charset=utf-8']
  ];
  for (const [path, type] of cases) {
    const response = storefrontMaintenanceResponse(request(path), env);
    assertHardened(response, 'CATHOLIC_CHRISTIAN');
    assert.equal(response.headers.get('content-type'), type);
  }
  const head = await worker.fetch(request('/catholic', {method: 'HEAD'}), env);
  assertHardened(head, 'CATHOLIC_CHRISTIAN');
  assert.equal(await head.text(), '');
  const html = await (await worker.fetch(request('/catholic'), env)).text();
  assert.match(html, /<title>Catholic\/Christian storefront temporarily unavailable/);
  assert.match(html, /<h1>Catholic\/Christian storefront temporarily unavailable<\/h1>/);
  assert.match(html, /<a href="\/">Return to both storefront choices<\/a>/);
  assert.doesNotMatch(html, /<script\b/i);

  const jewish = await proxyPublicRequest(request('/api/storefronts/hebrew-jewish/catalog'), env);
  assert.equal(jewish.status, 200);
  assert.equal(jewish.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.deepEqual(calls.catalog, ['/api/storefronts/hebrew-jewish/catalog']);
});

test('mode transitions are stateless and reversible', async () => {
  const {env, calls} = environment({catholic: 'active', hebrew: 'active'});
  const path = '/api/storefronts/catholic-christian/catalog';
  assert.equal((await proxyPublicRequest(request(path), env)).status, 200);
  env.CATHOLIC_STOREFRONT_MODE = 'maintenance';
  assert.equal((await proxyPublicRequest(request(path), env)).status, 503);
  env.CATHOLIC_STOREFRONT_MODE = 'active';
  assert.equal((await proxyPublicRequest(request(path), env)).status, 200);
  assert.deepEqual(calls.catalog, [path, path]);
});

test('near routes are not captured by maintenance and config routes every owned surface through the Worker', async () => {
  const {env, calls} = environment({catholic: 'maintenance', hebrew: 'maintenance'});
  for (const path of ['/catholicism', '/jewishness', '/artworkish', '/cartoon', '/artisans']) {
    const response = await worker.fetch(request(path), env);
    assert.equal(response.status, 200, path);
  }
  for (const path of [
    '/api/catalogue', '/api/storefronts/catholic-christian/catalogue',
    '/catalog-media/catholic-christianity/asset/display'
  ]) assert.equal((await worker.fetch(request(path), env)).status, 404, path);
  assert.deepEqual(calls.assets, ['/catholicism', '/jewishness', '/artworkish', '/cartoon', '/artisans']);
  assert.deepEqual(calls.catalog, []);

  const config = readFileSync(join(root, 'wrangler.jsonc'), 'utf8');
  const required = [
    '"/"', '"/api/*"', '"/catalog-media/*"', '"/catholic"', '"/catholic/*"',
    '"/jewish"', '"/jewish/*"', '"/artwork"', '"/artwork.html"', '"/cart"',
    '"/cart.html"', '"/art-*"', '"/sitemap.xml"'
  ];
  for (const token of required) assert.match(config, new RegExp(token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.equal((config.match(/"CATHOLIC_STOREFRONT_MODE": "active"/g) || []).length, 2);
  assert.equal((config.match(/"HEBREW_JEWISH_STOREFRONT_MODE": "active"/g) || []).length, 2);
});
