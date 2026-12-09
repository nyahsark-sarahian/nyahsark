import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import worker from '../gallery-worker.js';
import {applyArtworkSeoMetadata, normalizeArtwork, normalizeSeoProjection} from '../../public/catalog.js';

const origin = 'https://nyahsark.com';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const template = path => readFileSync(join(root, 'public', path.replace(/^\//, '')), 'utf8');

function scopedResponse(scope, body, status = 200) {
  return Response.json(body, {status, headers: {'X-Storefront-Scope': scope}});
}

function environment(catalog, asset = async request => new Response(template(new URL(request.url).pathname), {
  headers: {'Content-Type': 'text/html; charset=utf-8'}
})) {
  return {
    GALLERY_ORIGIN: origin,
    CATALOG_PUBLIC_ORIGIN: origin,
    CATHOLIC_STOREFRONT_MODE: 'active',
    HEBREW_JEWISH_STOREFRONT_MODE: 'active',
    PUBLISHED_CATALOG: {fetch: catalog},
    ASSETS: {fetch: asset}
  };
}

function item(scope = 'CATHOLIC_CHRISTIAN', overrides = {}) {
  const catholic = scope === 'CATHOLIC_CHRISTIAN';
  return {
    id: 'shared-art-001',
    storefront_key: scope,
    storefront_slug: catholic ? 'catholic-art-001' : 'jewish-art-001',
    locale: catholic ? 'en' : 'he',
    direction: catholic ? 'ltr' : 'rtl',
    title: catholic ? 'Editorial Catholic title' : 'Editorial Hebrew title',
    description: 'Editorial description',
    seo: {
      title: catholic ? 'SEO <Catholic> & title' : 'כותרת קידום',
      meta_description: catholic ? 'Exact "approved" description & more' : 'תיאור מאושר'
    },
    photos: [{
      asset_id: catholic ? 'catholic-photo' : 'jewish-photo',
      url: `/catalog-media/${catholic ? 'catholic-christian/catholic-photo' : 'hebrew-jewish/jewish-photo'}/display`,
      is_main: true
    }],
    ...overrides
  };
}

test('fixed Catholic detail is rendered with exact escaped SEO before JavaScript', async () => {
  const calls = [];
  const env = environment(async request => {
    calls.push(new URL(request.url).pathname);
    return scopedResponse('CATHOLIC_CHRISTIAN', {item: item()});
  });
  const response = await worker.fetch(new Request(`${origin}/catholic/artwork.html?id=shared-art-001`), env);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.deepEqual(calls, ['/api/storefronts/catholic-christian/catalog/shared-art-001']);
  assert.equal(response.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.match(html, /<html lang="en" dir="ltr">/);
  assert.match(html, /<title>SEO &lt;Catholic&gt; &amp; title \| Nyah&#39;s Ark<\/title>/);
  assert.match(html, /name="description" content="Exact &quot;approved&quot; description &amp; more"/);
  assert.match(html, /rel="canonical" href="https:\/\/nyahsark\.com\/catholic\/artwork\.html\?id=catholic-art-001"/);
  assert.match(html, /property="og:type" content="product"/);
  assert.match(html, /property="og:image" content="https:\/\/nyahsark\.com\/catalog-media\/catholic-christian\/catholic-photo\/display"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.doesNotMatch(html, /SEO <Catholic>/);
  assert.doesNotMatch(html, /NYAHSARK_SEO_(?:ROOT|HEAD)/);
});

test('Hebrew and legacy routes retain fixed, independent canonical authority', async () => {
  const calls = [];
  const env = environment(async request => {
    const path = new URL(request.url).pathname;
    calls.push(path);
    if (path.includes('/hebrew-jewish/')) return scopedResponse('HEBREW_JEWISH', {item: item('HEBREW_JEWISH', {
      canonical_url: 'https://attacker.invalid/stolen',
      og_url: 'https://attacker.invalid/og'
    })});
    return scopedResponse('CATHOLIC_CHRISTIAN', {item: item()});
  });
  const jewish = await worker.fetch(new Request(`${origin}/jewish/artwork?id=jewish-art-001`), env);
  const jewishHtml = await jewish.text();
  assert.equal(jewish.status, 200);
  assert.match(jewishHtml, /<html lang="he" dir="rtl">/);
  assert.match(jewishHtml, /https:\/\/nyahsark\.com\/jewish\/artwork\.html\?id=jewish-art-001/);
  assert.doesNotMatch(jewishHtml, /attacker\.invalid|Catholic title/);
  const legacy = await worker.fetch(new Request(`${origin}/artwork.html?id=shared-art-001`), env);
  const legacyHtml = await legacy.text();
  assert.equal(legacy.status, 200);
  assert.match(legacyHtml, /https:\/\/nyahsark\.com\/catholic\/artwork\.html\?id=catholic-art-001/);
  assert.deepEqual(calls, [
    '/api/storefronts/hebrew-jewish/catalog/jewish-art-001',
    '/api/storefronts/catholic-christian/catalog/shared-art-001'
  ]);
});

test('wrong-store, missing SEO, malformed metadata, and broken templates fail closed without disclosure', async () => {
  const secret = 'PEER SECRET TITLE';
  for (const catalog of [
    async () => scopedResponse('HEBREW_JEWISH', {item: item('HEBREW_JEWISH', {seo: {title: secret, meta_description: secret}})}),
    async () => scopedResponse('CATHOLIC_CHRISTIAN', {item: item('CATHOLIC_CHRISTIAN', {seo: undefined})}),
    async () => scopedResponse('CATHOLIC_CHRISTIAN', {item: item('CATHOLIC_CHRISTIAN', {seo: {title: `unsafe\u202e`, meta_description: ''}})})
  ]) {
    const response = await worker.fetch(new Request(`${origin}/catholic/artwork.html?id=shared-art-001`), environment(catalog));
    const html = await response.text();
    assert.equal(response.status, 503);
    assert.match(html, /noindex,nofollow/);
    assert.doesNotMatch(html, new RegExp(secret));
  }
  const broken = environment(
    async () => scopedResponse('CATHOLIC_CHRISTIAN', {item: item()}),
    async () => new Response('<!doctype html><html><head></head><body>broken</body></html>')
  );
  const response = await worker.fetch(new Request(`${origin}/catholic/artwork.html?id=shared-art-001`), broken);
  assert.equal(response.status, 503);
  assert.match(await response.text(), /noindex,nofollow/);
});

test('detail query and method authority are exact and HEAD has no body', async () => {
  let calls = 0;
  const env = environment(async () => {
    calls += 1;
    return scopedResponse('CATHOLIC_CHRISTIAN', {item: item()});
  });
  for (const url of [
    '/catholic/artwork.html',
    '/catholic/artwork.html?id=shared-art-001&id=shared-art-001',
    '/catholic/artwork.html?id=shared-art-001&storefront=hebrew-jewish',
    '/catholic/artwork.html?id=..%2Fescape',
    '/catholic/artwork.html?id=UPPERCASE'
  ]) {
    const response = await worker.fetch(new Request(origin + url), env);
    assert.equal(response.status, 404, url);
    assert.match(await response.text(), /noindex,nofollow/);
  }
  assert.equal(calls, 0);
  const post = await worker.fetch(new Request(`${origin}/catholic/artwork.html?id=shared-art-001`, {method: 'POST'}), env);
  assert.equal(post.status, 404);
  assert.equal(calls, 0);
  const head = await worker.fetch(new Request(`${origin}/catholic/artwork.html?id=shared-art-001`, {method: 'HEAD'}), env);
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.equal(calls, 1);
});

test('not found stays noindex 404 and invalid primary media is omitted without fallback', async () => {
  const missing = environment(async () => scopedResponse('CATHOLIC_CHRISTIAN', {error: 'missing'}, 404));
  const notFound = await worker.fetch(new Request(`${origin}/catholic/artwork.html?id=missing-art`), missing);
  assert.equal(notFound.status, 404);
  assert.match(await notFound.text(), /noindex,nofollow/);

  const invalidImage = environment(async () => scopedResponse('CATHOLIC_CHRISTIAN', {item: item('CATHOLIC_CHRISTIAN', {
    photos: [{asset_id: 'wrong', url: '/catalog-media/hebrew-jewish/wrong/display', is_main: true}]
  })}));
  const response = await worker.fetch(new Request(`${origin}/catholic/artwork.html?id=shared-art-001`), invalidImage);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.doesNotMatch(html, /og:image|twitter:image|hebrew-jewish\/wrong/);
  assert.match(html, /name="twitter:card" content="summary"/);
});

test('browser fallback accepts only the safe SEO object and derives URLs locally', () => {
  assert.deepEqual(normalizeSeoProjection({title: 'Exact title', meta_description: 'Exact description'}), {
    title: 'Exact title', meta_description: 'Exact description'
  });
  assert.equal(normalizeSeoProjection({title: 'Exact', meta_description: '', canonical_url: 'https://bad.invalid'}), null);
  assert.equal(normalizeSeoProjection({title: `bad\u202e`, meta_description: ''}), null);
  assert.equal(normalizeSeoProjection({title: 'x'.repeat(161), meta_description: ''}), null);

  const artwork = normalizeArtwork(item(), 'catholic-christian');
  const nodes = new Map();
  const canonical = {values: new Map(), setAttribute(name, value) { this.values.set(name, value); }};
  const documentRef = {
    title: '',
    documentElement: {values: new Map(), setAttribute(name, value) { this.values.set(name, value); }},
    head: {append(node) { nodes.set([...node.values.entries()].map(([a, b]) => `${a}=${b}`).join(';'), node); }},
    createElement() {
      return {values: new Map(), setAttribute(name, value) { this.values.set(name, value); }};
    },
    querySelector(selector) { return selector === 'link[rel="canonical"]' ? canonical : null; }
  };
  const localCanonical = 'https://nyahsark.com/catholic/artwork.html?id=catholic-art-001';
  assert.equal(applyArtworkSeoMetadata(documentRef, artwork, localCanonical), true);
  assert.equal(documentRef.title, `SEO <Catholic> & title | Nyah's Ark`);
  assert.equal(documentRef.documentElement.values.get('lang'), 'en');
  assert.equal(documentRef.documentElement.values.get('dir'), 'ltr');
  const contents = [...nodes.values()].map(node => node.values.get('content'));
  assert.equal(contents.includes('https://nyahsark.com/catalog-media/catholic-christian/catholic-photo/display'), true);
  assert.equal(contents.includes('https://attacker.invalid'), false);
});

test('all detail templates contain one strict SEO root and head marker pair', () => {
  for (const path of ['/artwork.html', '/catholic/artwork.html', '/jewish/artwork.html']) {
    const html = template(path);
    for (const marker of [
      'NYAHSARK_SEO_ROOT_START', 'NYAHSARK_SEO_ROOT_END',
      'NYAHSARK_SEO_HEAD_START', 'NYAHSARK_SEO_HEAD_END'
    ]) assert.equal(html.split(marker).length - 1, 1, `${path}: ${marker}`);
  }
});
