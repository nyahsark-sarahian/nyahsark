import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import worker, {escapeXmlText, proxyPublicRequest} from '../gallery-worker.js';
import {artworkCanonicalUrl, loadItemController} from '../../public/catalog.js';

const origin = 'https://nyahsark.com';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const file = (path) => readFileSync(join(root, path), 'utf8');
const request = (path, init = {}) => new Request(origin + path, init);

function environment(handler) {
  return {
    GALLERY_ORIGIN: origin,
    CATALOG_PUBLIC_ORIGIN: origin,
    CATHOLIC_STOREFRONT_MODE: 'active',
    HEBREW_JEWISH_STOREFRONT_MODE: 'active',
    PUBLISHED_CATALOG: {fetch: handler},
    ASSETS: {fetch: async () => new Response('asset')}
  };
}

function scopedJson(scope, body, init = {}) {
  const headers = new Headers(init.headers || {});
  headers.set('X-Storefront-Scope', scope);
  const payload = body && typeof body === 'object' && !Array.isArray(body) && Array.isArray(body.items)
    && !Object.hasOwn(body, 'order_version')
    ? {...body, order_version: 1}
    : body;
  return Response.json(payload, {...init, headers});
}

function item(storefrontSlug, id, overrides = {}) {
  return {
    storefront_key: storefrontSlug === 'hebrew-jewish' ? 'HEBREW_JEWISH' : 'CATHOLIC_CHRISTIAN',
    storefront_slug: `${id}-public`,
    id,
    title: `Published ${id}`,
    description: `Sealed description for ${id}`,
    offered_for_sale: false,
    photos: [],
    ...overrides
  };
}

test('Catholic feed is fixed-scope, credential-free, and uses only sealed top-level fields', async () => {
  let observed;
  const env = environment(async (upstream) => {
    observed = upstream;
    return scopedJson('CATHOLIC_CHRISTIAN', {
      page: 1,
      pages: 1,
      items: [item('catholic-christian', 'sealed-art-001', {
        title: 'Sealed & Catholic title',
        description: 'Bound <description> & "copy"',
        locale: 'en-US',
        photos: [{url: '/catalog-media/catholic-christian/asset%3Aone/display'}],
        published_revision: {snapshot: {
          title: 'UNSEALED HEBREW TITLE',
          description: 'PRIVATE SHARED REVISION SECRET',
          photos: [{url: '/catalog-media/hebrew-jewish/leaked/display'}]
        }}
      })]
    });
  });

  const response = await proxyPublicRequest(request('/catholic/feed.json', {
    headers: {
      Authorization: 'Bearer must-not-forward',
      Cookie: 'private=yes',
      'X-Private': 'must-not-forward',
      'Accept-Language': 'he'
    }
  }), env);

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'application/feed+json; charset=utf-8');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(observed.method, 'GET');
  assert.equal(observed.redirect, 'error');
  assert.equal(new URL(observed.url).pathname + new URL(observed.url).search,
    '/api/storefronts/catholic-christian/catalog?page=1&page_size=48&availability=all&sort=store');
  assert.equal(observed.headers.get('accept'), 'application/json');
  assert.equal(observed.headers.get('authorization'), null);
  assert.equal(observed.headers.get('cookie'), null);
  assert.equal(observed.headers.get('x-private'), null);
  assert.equal(observed.headers.get('accept-language'), null);

  const feedText = await response.text();
  const feed = JSON.parse(feedText);
  assert.equal(feed.home_page_url, 'https://nyahsark.com/catholic');
  assert.equal(feed.feed_url, 'https://nyahsark.com/catholic/feed.json');
  assert.deepEqual(feed.items, [{
    id: 'https://nyahsark.com/catholic/artwork.html?id=sealed-art-001-public',
    url: 'https://nyahsark.com/catholic/artwork.html?id=sealed-art-001-public',
    title: 'Sealed & Catholic title',
    content_text: 'Bound <description> & "copy"',
    language: 'en-US',
    image: 'https://nyahsark.com/catalog-media/catholic-christian/asset%3Aone/display'
  }]);
  assert.doesNotMatch(feedText, /UNSEALED|PRIVATE|hebrew-jewish|leaked/);
});

test('Hebrew/Jewish feed and sitemap truthfully remain empty and exactly scoped', async () => {
  const calls = [];
  const env = environment(async (upstream) => {
    const target = new URL(upstream.url);
    calls.push(target.pathname + target.search);
    assert.match(target.pathname, /^\/api\/storefronts\/hebrew-jewish\/catalog$/);
    return scopedJson('HEBREW_JEWISH', {page: 1, pages: 1, items: []});
  });

  const feedResponse = await proxyPublicRequest(request('/jewish/feed.json'), env);
  const sitemapResponse = await proxyPublicRequest(request('/jewish/sitemap.xml'), env);
  const feed = await feedResponse.json();
  const sitemap = await sitemapResponse.text();

  assert.equal(feedResponse.status, 200);
  assert.equal(feedResponse.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.deepEqual(feed.items, []);
  assert.equal(feed.home_page_url, 'https://nyahsark.com/jewish');
  assert.equal(sitemapResponse.status, 200);
  assert.equal(sitemapResponse.headers.get('x-storefront-scope'), 'HEBREW_JEWISH');
  assert.equal(sitemapResponse.headers.get('content-type'), 'application/xml; charset=utf-8');
  assert.match(sitemap, /<loc>https:\/\/nyahsark\.com\/jewish<\/loc>/);
  assert.doesNotMatch(sitemap, /catholic|artwork\.html|cart|checkout/i);
  assert.deepEqual(calls, [
    '/api/storefronts/hebrew-jewish/catalog?page=1&page_size=48&availability=all&sort=store',
    '/api/storefronts/hebrew-jewish/catalog?page=1&page_size=48&availability=all&sort=store'
  ]);
});

test('wrong-store rows and untrusted upstream responses fail closed without disclosure', async () => {
  const cases = [
    {
      name: 'wrong storefront key',
      response: () => scopedJson('CATHOLIC_CHRISTIAN', {
        page: 1,
        pages: 1,
        items: [item('hebrew-jewish', 'wrong-store-001', {title: 'DO NOT DISCLOSE WRONG STORE'})]
      })
    },
    {
      name: 'missing storefront key',
      response: () => scopedJson('CATHOLIC_CHRISTIAN', {
        page: 1,
        pages: 1,
        items: [item('catholic-christian', 'sealed-art-001', {storefront_key: undefined})]
      })
    },
    {
      name: 'missing local public slug',
      response: () => scopedJson('CATHOLIC_CHRISTIAN', {
        page: 1,
        pages: 1,
        items: [item('catholic-christian', 'sealed-art-001', {storefront_slug: undefined})]
      })
    },
    {
      name: 'invalid local public slug',
      response: () => scopedJson('CATHOLIC_CHRISTIAN', {
        page: 1,
        pages: 1,
        items: [item('catholic-christian', 'sealed-art-001', {storefront_slug: '../escape'})]
      })
    },
    {
      name: 'wrong scope header',
      response: () => scopedJson('HEBREW_JEWISH', {
        page: 1,
        pages: 1,
        items: [item('catholic-christian', 'sealed-art-001')]
      })
    },
    {
      name: 'missing scope header',
      response: () => Response.json({page: 1, pages: 1, items: []})
    },
    {
      name: 'redirect',
      response: () => new Response(null, {status: 302, headers: {Location: 'https://evil.example/private'}})
    },
    {
      name: 'declared oversized body',
      response: () => scopedJson('CATHOLIC_CHRISTIAN', {page: 1, pages: 1, items: []}, {
        headers: {'Content-Length': String(256 * 1024 + 1)}
      })
    },
    {
      name: 'unbounded pagination',
      response: () => scopedJson('CATHOLIC_CHRISTIAN', {page: 1, pages: 6, items: []})
    }
  ];

  for (const entry of cases) {
    const response = await proxyPublicRequest(request('/catholic/feed.json'), environment(async () => entry.response()));
    const body = await response.text();
    assert.equal(response.status, 503, entry.name);
    assert.equal(response.headers.get('cache-control'), 'no-store', entry.name);
    assert.equal(response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN', entry.name);
    assert.doesNotMatch(body, /DO NOT DISCLOSE|evil\.example|wrong-store-001/, entry.name);
  }
});

test('distribution pagination is bounded, deterministic, and rejects duplicates', async () => {
  const calls = [];
  const env = environment(async (upstream) => {
    const target = new URL(upstream.url);
    const page = Number(target.searchParams.get('page'));
    calls.push({page, orderVersion: target.searchParams.get('order_version')});
    return scopedJson('CATHOLIC_CHRISTIAN', {
      page,
      pages: 2,
      order_version: 37,
      items: [item('catholic-christian', `page-${page}-item`)]
    });
  });
  const response = await proxyPublicRequest(request('/catholic/sitemap.xml'), env);
  const body = await response.text();
  assert.equal(response.status, 200);
  assert.deepEqual(calls, [
    {page: 1, orderVersion: null},
    {page: 2, orderVersion: '37'}
  ]);
  assert.match(body, /artwork\.html\?id=page-1-item-public/);
  assert.match(body, /artwork\.html\?id=page-2-item-public/);

  const duplicate = await proxyPublicRequest(request('/catholic/feed.json'), environment(async (upstream) => {
    const page = Number(new URL(upstream.url).searchParams.get('page'));
    return scopedJson('CATHOLIC_CHRISTIAN', {
      page,
      pages: 2,
      items: [item('catholic-christian', 'duplicate-item')]
    });
  }));
  assert.equal(duplicate.status, 503);
  assert.doesNotMatch(await duplicate.text(), /duplicate-item/);
});

test('distribution rejects missing or changed membership-order versions instead of mixing pages', async () => {
  const missing = await proxyPublicRequest(request('/catholic/feed.json'), environment(async () => scopedJson(
    'CATHOLIC_CHRISTIAN',
    {page: 1, pages: 1, items: [], order_version: undefined}
  )));
  assert.equal(missing.status, 503);

  const calls = [];
  const changed = await proxyPublicRequest(request('/catholic/sitemap.xml'), environment(async (upstream) => {
    const target = new URL(upstream.url);
    const page = Number(target.searchParams.get('page'));
    calls.push(target.pathname + target.search);
    return scopedJson('CATHOLIC_CHRISTIAN', {
      page,
      pages: 2,
      order_version: page === 1 ? 8 : 9,
      items: [item('catholic-christian', `versioned-${page}`)]
    });
  }));
  assert.equal(changed.status, 503);
  assert.deepEqual(calls, [
    '/api/storefronts/catholic-christian/catalog?page=1&page_size=48&availability=all&sort=store',
    '/api/storefronts/catholic-christian/catalog?page=2&page_size=48&availability=all&sort=store&order_version=8'
  ]);
  assert.doesNotMatch(await changed.text(), /versioned-/);
});

test('canonical catalog proxy forwards only a bounded storefront order-version pin', async () => {
  let observed = '';
  const env = environment(async (upstream) => {
    const target = new URL(upstream.url);
    observed = target.pathname + target.search;
    return scopedJson('CATHOLIC_CHRISTIAN', {page: 2, pages: 3, order_version: 42, items: []});
  });
  const valid = await proxyPublicRequest(request(
    '/api/storefronts/catholic-christian/catalog?page=2&order_version=42'
  ), env);
  assert.equal(valid.status, 200);
  assert.equal(observed, '/api/storefronts/catholic-christian/catalog?page=2&order_version=42');

  for (const value of ['-1', '1.5', '9007199254740992']) {
    const invalid = await proxyPublicRequest(request(
      `/api/storefronts/catholic-christian/catalog?order_version=${value}`
    ), env);
    assert.equal(invalid.status, 404, value);
  }
});

test('distribution output size is capped independently of upstream page size', async () => {
  const largeDescription = 'x'.repeat(9_000);
  const response = await proxyPublicRequest(request('/catholic/feed.json'), environment(async (upstream) => {
    const page = Number(new URL(upstream.url).searchParams.get('page'));
    return scopedJson('CATHOLIC_CHRISTIAN', {
      page,
      pages: 3,
      items: Array.from({length: 24}, (_, index) => item(
        'catholic-christian',
        `large-${page}-${String(index).padStart(2, '0')}`,
        {description: largeDescription}
      ))
    });
  }));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.deepEqual(await response.json(), {error: 'Distribution output temporarily unavailable'});
});

test('fixed distribution routes reject caller authority, hostile paths, and unsafe methods', async () => {
  let calls = 0;
  const env = environment(async () => {
    calls += 1;
    return scopedJson('CATHOLIC_CHRISTIAN', {page: 1, pages: 1, items: []});
  });
  const rejected = [
    request('/catholic/feed.json?storefront=hebrew-jewish'),
    request('/catholic/feed.json?storefront_key=HEBREW_JEWISH'),
    request('/catholic/feed.json?anything=1'),
    request('/Catholic/feed.json'),
    request('/catholic/feed.json/'),
    request('/catholic/feed.xml'),
    request('/constructor'),
    request('/catholic/feed.json', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{"storefront":"hebrew-jewish"}'}),
    request('/catholic/sitemap.xml', {method: 'DELETE'})
  ];
  for (const hostile of rejected) {
    assert.equal((await proxyPublicRequest(hostile, env)).status, 404, hostile.url);
  }
  assert.equal(calls, 0);

  const head = await proxyPublicRequest(request('/catholic/feed.json', {method: 'HEAD'}), env);
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('content-type'), 'application/feed+json; charset=utf-8');
  assert.equal(head.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(await head.text(), '');
  assert.equal(calls, 1);
});

test('sitemap XML is escaped and the root index has only fixed storefront maps', async () => {
  assert.equal(escapeXmlText('&<>"\''), '&amp;&lt;&gt;&quot;&apos;');
  let calls = 0;
  const response = await proxyPublicRequest(request('/sitemap.xml'), environment(async () => {
    calls += 1;
    throw new Error('root index must not fetch a catalog');
  }));
  const body = await response.text();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'application/xml; charset=utf-8');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-storefront-scope'), null);
  assert.equal(calls, 0);
  assert.match(body, /<loc>https:\/\/nyahsark\.com\/catholic\/sitemap\.xml<\/loc>/);
  assert.match(body, /<loc>https:\/\/nyahsark\.com\/jewish\/sitemap\.xml<\/loc>/);
  assert.doesNotMatch(body, /api\/|admin|checkout|cart/i);
});

test('worker distribution routes reject a noncanonical public origin', async () => {
  let calls = 0;
  const env = environment(async () => {
    calls += 1;
    return scopedJson('CATHOLIC_CHRISTIAN', {page: 1, pages: 1, items: []});
  });
  const response = await worker.fetch(new Request('https://nyahsark.com.evil.example/catholic/feed.json'), env);
  assert.equal(response.status, 404);
  assert.equal(calls, 0);
});

test('canonical helpers map only fixed storefront contexts and safe IDs', async () => {
  assert.equal(
    artworkCanonicalUrl('catholic-christian', undefined, 'safe-art-001'),
    'https://nyahsark.com/catholic/artwork.html?id=safe-art-001'
  );
  assert.equal(
    artworkCanonicalUrl('hebrew-jewish', undefined, 'safe-art-001'),
    'https://nyahsark.com/jewish/artwork.html?id=safe-art-001'
  );
  assert.equal(
    artworkCanonicalUrl(undefined, 'legacy-catholic', 'safe-art-001'),
    'https://nyahsark.com/catholic/artwork.html?id=safe-art-001'
  );
  for (const [storefront, mode, id] of [
    ['constructor', undefined, 'safe-art-001'],
    ['hebrew-jewish', undefined, '../escape'],
    ['hebrew-jewish', undefined, 'UPPERCASE'],
    [undefined, 'legacy-jewish', 'safe-art-001']
  ]) assert.equal(artworkCanonicalUrl(storefront, mode, id), '');

  const status = {textContent: '', setAttribute() {}};
  const canonicalAttributes = new Map();
  const canonical = {setAttribute(name, value) { canonicalAttributes.set(name, value); }};
  const documentRef = {
    body: {dataset: {storefront: 'hebrew-jewish'}},
    title: '',
    querySelector(selector) {
      if (selector === '#item-status') return status;
      if (selector === 'link[rel="canonical"]') return canonical;
      return null;
    }
  };
  let requested = '';
  await loadItemController({
    documentRef,
    locationRef: {search: '?id=safe-art-001'},
    request: async (path) => {
      requested = path;
      return item('hebrew-jewish', 'safe-art-001', {title: 'Approved item'});
    },
    render() {}
  });
  assert.equal(requested, '/api/storefronts/hebrew-jewish/catalog/safe-art-001');
  assert.equal(canonicalAttributes.get('href'), 'https://nyahsark.com/jewish/artwork.html?id=safe-art-001-public');

  canonicalAttributes.clear();
  requested = '';
  await loadItemController({
    documentRef,
    locationRef: {search: '?id=safe-art-001'},
    request: async () => {
      requested = 'called';
      return item('catholic-christian', 'safe-art-001', {title: 'Wrong-store item'});
    },
    render() {}
  });
  assert.equal(requested, 'called');
  assert.equal(canonicalAttributes.has('href'), false);
  assert.equal(status.textContent, 'Artwork not found.');

  canonicalAttributes.clear();
  requested = '';
  await loadItemController({
    documentRef,
    locationRef: {search: '?id=safe-art-001'},
    request: async () => {
      requested = 'called';
      return item('hebrew-jewish', 'safe-art-001', {storefront_slug: undefined});
    },
    render() {}
  });
  assert.equal(requested, 'called');
  assert.equal(canonicalAttributes.has('href'), false);
  assert.equal(status.textContent, 'Artwork not found.');

  canonicalAttributes.clear();
  requested = '';
  await loadItemController({
    documentRef,
    locationRef: {search: '?id=../escape'},
    request: async () => { requested = 'called'; },
    render() {}
  });
  assert.equal(requested, '');
  assert.equal(canonicalAttributes.has('href'), false);
  assert.equal(status.textContent, 'Artwork not found.');
});

test('static shells declare exact canonical, feed, and sitemap routes without Jewish commerce', () => {
  const home = file('public/index.html');
  const catholic = file('public/catholic/index.html');
  const jewish = file('public/jewish/index.html');
  const legacyDetail = file('public/artwork.html');
  const catholicDetail = file('public/catholic/artwork.html');
  const jewishDetail = file('public/jewish/artwork.html');

  assert.match(home, /<link rel="canonical" href="https:\/\/nyahsark\.com\/">/);
  assert.match(home, /href="https:\/\/nyahsark\.com\/sitemap\.xml"/);
  assert.match(catholic, /<link rel="canonical" href="https:\/\/nyahsark\.com\/catholic">/);
  assert.match(catholic, /href="https:\/\/nyahsark\.com\/catholic\/feed\.json"/);
  assert.match(catholic, /href="https:\/\/nyahsark\.com\/catholic\/sitemap\.xml"/);
  assert.match(jewish, /<link rel="canonical" href="https:\/\/nyahsark\.com\/jewish">/);
  assert.match(jewish, /href="https:\/\/nyahsark\.com\/jewish\/feed\.json"/);
  assert.match(jewish, /href="https:\/\/nyahsark\.com\/jewish\/sitemap\.xml"/);

  for (const detail of [legacyDetail, catholicDetail, jewishDetail]) {
    assert.match(detail, /<link id="canonical-url" rel="canonical">/);
    assert.doesNotMatch(detail, /<link id="canonical-url" rel="canonical" href=/);
  }
  assert.match(legacyDetail, /href="https:\/\/nyahsark\.com\/catholic\/feed\.json"/);
  assert.match(catholicDetail, /href="https:\/\/nyahsark\.com\/catholic\/feed\.json"/);
  assert.match(jewishDetail, /href="https:\/\/nyahsark\.com\/jewish\/feed\.json"/);
  assert.doesNotMatch(jewish + jewishDetail, /\/cart\.html|\/api\/checkout|data-action="add-to-cart"/i);

  const config = JSON.parse(file('wrangler.jsonc').replace(/^\s*\/\/.*$/gm, ''));
  const workerFirst = config.assets.run_worker_first;
  assert.equal(workerFirst.includes('/sitemap.xml'), true, '/sitemap.xml');
  assert.equal(workerFirst.includes('/*'), false, 'the Worker must not intercept every asset');
  for (const maintenanceRoute of ['/catholic', '/catholic/*', '/jewish', '/jewish/*']) {
    assert.equal(workerFirst.includes(maintenanceRoute), true, maintenanceRoute);
  }
});
