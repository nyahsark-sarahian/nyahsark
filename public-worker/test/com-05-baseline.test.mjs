import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import worker from '../gallery-worker.js';
import {
  LOGO_PNG_SHA256,
  LOGO_SVG_SHA256_LF,
  PROPOSED_COPY,
  assessDualEntry
} from '../dual-entry-contract.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path) => readFileSync(join(root, path));
const text = (path) => read(path).toString('utf8');

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex').toUpperCase();
}

function conformingEntry() {
  return `<!doctype html>
<html lang="en">
<body>
  <main>
    <a class="storefront-choice" data-storefront-choice="catholic-christian" data-min-target="44" href="/catholic">
      <img data-lockup="current-production" src="/nyahs-ark-logo.svg" alt="">
      <span lang="en" dir="ltr">${PROPOSED_COPY.catholicEnglish}</span>
    </a>
    <a class="storefront-choice" data-storefront-choice="hebrew-jewish" data-min-target="44" href="/jewish">
      <img data-emblem="extracted-graphic" data-mirror="horizontal" alt="" src="/nyahs-ark-logo.svg" style="transform:scaleX(-1)">
      <span lang="en" dir="ltr">${PROPOSED_COPY.hebrewEnglish}</span>
      <bdi lang="he" dir="rtl">${PROPOSED_COPY.hebrew}</bdi>
      <bdi lang="yi" dir="rtl">${PROPOSED_COPY.yiddish}</bdi>
    </a>
  </main>
</body>
</html>`;
}

test('production emblem files match the recorded hashes and contain no text elements', () => {
  const svg = text('public/nyahs-ark-logo.svg');
  const normalized = svg.replace(/\r\n/g, '\n');
  assert.equal(sha256(Buffer.from(normalized, 'utf8')), LOGO_SVG_SHA256_LF);
  assert.equal(sha256(read('public/logo.png')), LOGO_PNG_SHA256);
  assert.equal(sha256(read('admin/ui/nyahs-ark-logo.svg')), sha256(read('public/nyahs-ark-logo.svg')));
  assert.equal(/<text[\s>]/i.test(svg), false);
  assert.match(svg, /<title>/);
  assert.match(svg, /id="water"/);
  assert.match(svg, /id="boat"/);
});

test('proposed Hebrew and Yiddish copy is NFC and free of hidden bidi controls', () => {
  for (const value of [PROPOSED_COPY.hebrew, PROPOSED_COPY.yiddish, PROPOSED_COPY.catholicEnglish, PROPOSED_COPY.hebrewEnglish]) {
    assert.equal(value.normalize('NFC'), value);
    assert.equal(/[\u202A-\u202E\u2066-\u2069]/.test(value), false);
  }
  assert.equal(PROPOSED_COPY.approval, 'PROPOSED');
  assert.ok([...PROPOSED_COPY.yiddish].includes('\u05B4'));
  assert.deepEqual([...PROPOSED_COPY.hebrew].map((char) => char.codePointAt(0)), [
    0x05E2, 0x05D1, 0x05E8, 0x05D9, 0x20, 0x2F, 0x20, 0x05D9, 0x05D4, 0x05D5, 0x05D3, 0x05D9
  ]);
});

test('the root is a static dual-entry page and the Catholic catalog moved', () => {
  const html = text('public/index.html');
  const catholic = text('public/catholic/index.html');
  assert.equal(html.includes('data-page="catalog"'), false);
  assert.match(html, /data-copy-approval="PROPOSED"/);
  assert.equal(html.includes('<script'), false);
  assert.equal(html.includes('/offertory'), false);
  assert.deepEqual(assessDualEntry(html), {ok: true, violations: []});
  assert.match(catholic, /data-page="catalog"/);
  assert.match(catholic, /src="\/catalog\.js"/);
  assert.match(catholic, /href="\/catholic#collection"/);
  assert.equal(assessDualEntry(catholic).violations.includes('root-is-single-catalog'), true);
});

test('a static two-choice document passes and unsafe variants fail', () => {
  assert.deepEqual(assessDualEntry(conformingEntry()), {ok: true, violations: []});

  const scriptOnly = conformingEntry().replace('<main>', '<script>').replace('</main>', '</script><main></main>');
  assert.equal(assessDualEntry(scriptOnly).ok, false);

  const mirroredLabel = conformingEntry().replace(
    '<span lang="en" dir="ltr">Hebrew/Jewish</span>',
    '<span lang="en" dir="ltr" style="transform:scaleX(-1)">Hebrew/Jewish</span>'
  );
  assert.ok(assessDualEntry(mirroredLabel).violations.includes('mirrored-non-emblem'));

  const mirroredAncestor = conformingEntry().replace('<main>', '<main style="transform:scaleX(-1)">');
  assert.ok(assessDualEntry(mirroredAncestor).violations.includes('mirrored-text-or-ancestor'));

  const inferred = `${conformingEntry()}<script>location.assign(navigator.language.startsWith('he') ? '/jewish' : '/catholic');</script>`;
  assert.ok(assessDualEntry(inferred).violations.includes('inference-routing'));

  const offertory = conformingEntry().replace('</main>', '<a href="/offertory">Offertory</a></main>');
  assert.ok(assessDualEntry(offertory).violations.includes('premature-offertory'));

  const hidden = conformingEntry().replace('data-min-target="44" href="/catholic"', 'data-min-target="44" hidden href="/catholic"');
  assert.ok(assessDualEntry(hidden).violations.includes('choice-not-immediately-operable'));
});

test('storefront code keeps separate cart keys and does not infer a store', () => {
  const catalog = text('public/catalog.js');
  const workerSource = text('public-worker/gallery-worker.js');
  assert.match(catalog, /'catholic-christian': 'nyahsark\.cart\.v1\.catholic-christian'/);
  assert.match(catalog, /'hebrew-jewish': 'nyahsark\.cart\.v1\.hebrew-jewish'/);
  assert.equal(/navigator\.geolocation|navigator\.language/.test(catalog + workerSource), false);
  assert.equal(text('public/privacy.html').includes('analytics scripts'), true);
});

test('storefront shells stay separate and Offertory is still absent', () => {
  for (const path of ['public/offertory.html', 'public/artisans.html', 'public/sitemap.xml', 'public/robots.txt']) {
    assert.throws(() => read(path));
  }
  const jewish = text('public/jewish/index.html');
  const artwork = text('public/artwork.html');
  assert.match(jewish, /data-page="catalog" data-storefront="hebrew-jewish"/);
  assert.match(jewish, /src="\/catalog\.js"/);
  assert.match(jewish, /No merchandise is embedded in this page/);
  assert.equal(jewish.includes('art-001'), false);
  assert.equal(jewish.includes('/cart'), false);
  assert.equal(jewish.includes('/offertory'), false);
  assert.match(artwork, /href="\/catholic#collection"/);
  assert.match(artwork, /data-page="artwork"/);
});

test('public worker does not redirect the root or API catalog reads', async () => {
  const env = {
    GALLERY_ORIGIN: 'https://nyahsark.com',
    CATALOG_PUBLIC_ORIGIN: 'https://nyahsark.com',
      CATHOLIC_STOREFRONT_MODE: 'active',
      HEBREW_JEWISH_STOREFRONT_MODE: 'active',
    PUBLISHED_CATALOG: {fetch: async () => Response.json({total: 9}, {headers: {'X-Storefront-Scope': 'CATHOLIC_CHRISTIAN'}})},
    ASSETS: {fetch: async () => new Response('asset', {status: 200})}
  };
  const rootResponse = await worker.fetch(new Request('https://nyahsark.com/'), env);
  assert.equal(rootResponse.status, 200);
  assert.equal(rootResponse.headers.get('location'), null);
  const catalogResponse = await worker.fetch(new Request('https://nyahsark.com/api/catalog'), env);
  assert.equal(catalogResponse.status, 200);
  assert.equal(catalogResponse.headers.get('cache-control'), 'no-store');
  assert.equal(catalogResponse.headers.get('x-storefront-scope'), 'CATHOLIC_CHRISTIAN');
  const head = await worker.fetch(new Request('https://nyahsark.com/api/catalog', {method: 'HEAD'}), env);
  assert.equal(head.status, 404);
});
