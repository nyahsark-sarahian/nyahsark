import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {
  artworkCatalogContext,
  catalogAvailabilityQueryValue,
  cartStorageKey,
  catalogPriceQueryCents,
  catalogSearchQueryValue,
  catalogSortQueryValue,
  loadItemController,
  normalizeArtwork,
  payloadItems,
  safeCatalogDirection,
  safeCatalogLanguage,
  storefrontCatalogApiPath,
  storefrontCatalogContext,
  storefrontCatalogListAllowed
} from '../../public/catalog.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const text = (path) => readFileSync(join(root, path), 'utf8');

test('browser carts stay separate by storefront and never share one key', () => {
  assert.equal(cartStorageKey('catholic-christian'), 'nyahsark.cart.v1.catholic-christian');
  assert.equal(cartStorageKey('hebrew-jewish'), 'nyahsark.cart.v1.hebrew-jewish');
  assert.notEqual(cartStorageKey('catholic-christian'), cartStorageKey('hebrew-jewish'));
  assert.equal(cartStorageKey('constructor'), 'nyahsark.cart.v1.catholic-christian');
});

test('static page authority selects only the two fixed storefront catalogs', () => {
  assert.equal(storefrontCatalogListAllowed('catalog', 'catholic-christian'), true);
  assert.equal(storefrontCatalogListAllowed('catalog', 'hebrew-jewish'), true);
  assert.equal(storefrontCatalogListAllowed('artwork', 'hebrew-jewish'), false);
  for (const hostile of ['constructor', 'toString', '__proto__', 'CATHOLIC-CHRISTIAN', '', null]) {
    assert.equal(storefrontCatalogContext('catalog', hostile), null);
    assert.equal(storefrontCatalogApiPath(hostile), null);
  }
  assert.equal(storefrontCatalogApiPath('catholic-christian'), '/api/storefronts/catholic-christian/catalog');
  assert.equal(storefrontCatalogApiPath('hebrew-jewish', 'shared-art-001'), '/api/storefronts/hebrew-jewish/catalog/shared-art-001');
});

test('catalog filter controls map to the exact backend vocabulary and fail closed', () => {
  assert.equal(catalogAvailabilityQueryValue('available'), 'in_stock');
  assert.equal(catalogAvailabilityQueryValue('display'), 'display_only');
  assert.equal(catalogAvailabilityQueryValue('sold_out'), 'sold_out');
  assert.equal(catalogAvailabilityQueryValue('constructor'), 'all');
  assert.equal(catalogAvailabilityQueryValue('__proto__'), 'all');
  assert.equal(catalogSortQueryValue('price_asc'), 'price_asc');
  assert.equal(catalogSortQueryValue('price_desc'), 'price_desc');
  assert.equal(catalogSortQueryValue('toString'), 'store');
  assert.equal(catalogPriceQueryCents('50'), '5000');
  assert.equal(catalogPriceQueryCents('50.5'), '5050');
  assert.equal(catalogPriceQueryCents(''), '');
  assert.equal(catalogPriceQueryCents('50.555'), null);
  assert.equal(catalogPriceQueryCents('-1'), null);
  assert.equal(catalogSearchQueryValue('  approved object  '), 'approved object');
  assert.equal(catalogSearchQueryValue(`\u061c${'x'.repeat(180)}\u200f`).length, 160);
  assert.equal(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/.test(catalogSearchQueryValue('\u061cquery\u200e')), false);
});

test('catalog list rows require the exact server-owned scope key and a safe membership-local slug', () => {
  const catholicContext = storefrontCatalogContext('catalog', 'catholic-christian');
  const jewishContext = storefrontCatalogContext('catalog', 'hebrew-jewish');
  const catholic = {
    id: 'shared-art-001', storefront_key: 'CATHOLIC_CHRISTIAN', storefront_slug: 'catholic-shared-001',
    title: 'Catholic sealed title', description: '', offered_for_sale: false, photos: []
  };
  const jewish = {
    id: 'shared-art-001', storefront_key: 'HEBREW_JEWISH', storefront_slug: 'jewish-shared-001',
    title: 'Jewish sealed title', description: '', offered_for_sale: false, photos: []
  };
  const missingKey = {...catholic};
  delete missingKey.storefront_key;
  const missingSlug = {...catholic};
  delete missingSlug.storefront_slug;
  const invalidSlug = {...catholic, storefront_slug: '../escape'};
  const payload = {items: [catholic, jewish, missingKey, missingSlug, invalidSlug]};

  assert.deepEqual(payloadItems(payload, catholicContext).map((row) => row.title), ['Catholic sealed title']);
  assert.deepEqual(payloadItems(payload, jewishContext).map((row) => row.title), ['Jewish sealed title']);
  assert.deepEqual(payloadItems({items: [jewish, missingKey]}, catholicContext), []);
  assert.deepEqual(payloadItems(payload, {scopeKey: 'CATHOLIC_CHRISTIAN', slug: 'constructor'}), []);
  assert.equal(normalizeArtwork(missingSlug, 'catholic-christian'), null);
  assert.equal(normalizeArtwork(invalidSlug, 'catholic-christian'), null);
});

test('membership projection wins over the shared revision and hostile bidi controls are removed', () => {
  const item = normalizeArtwork({
    id: 'shared-art-001',
    storefront_slug: 'jewish-shared-001',
    title: '\u05d0\u05e8\u05d5\u05df \u202e\u05e7\u05d5\u05d3\u05e9',
    description: '\u05ea\u05d9\u05d0\u05d5\u05e8 \u2066\u05de\u05d0\u05d5\u05e9\u05e8',
    category: '\u05d9\u05d5\u05d3\u05d0\u05d9\u05e7\u05d4',
    locale: 'he',
    direction: 'rtl',
    offered_for_sale: false,
    base_price_cents: null,
    photos: [{asset_id: 'jewish-photo', alt: '\u05ea\u05de\u05d5\u05e0\u05d4\u202e', is_main: true}],
    published_revision: {snapshot: {
      title: 'Catholic shared title',
      description: 'Catholic shared description',
      category: 'Catholic category',
      offered_for_sale: true,
      base_price_cents: 10000,
      photos: [{asset_id: 'catholic-photo', is_main: true}]
    }}
  }, 'hebrew-jewish');
  assert.equal(item.title, '\u05d0\u05e8\u05d5\u05df \u05e7\u05d5\u05d3\u05e9');
  assert.equal(item.description, '\u05ea\u05d9\u05d0\u05d5\u05e8 \u05de\u05d0\u05d5\u05e9\u05e8');
  assert.equal(item.locale, 'he');
  assert.equal(item.direction, 'rtl');
  assert.equal(item.offered_for_sale, false);
  assert.equal(item.base_price_cents, null);
  assert.equal(item.photos[0].asset_id, 'jewish-photo');
  assert.equal(item.photos[0].url, '/catalog-media/hebrew-jewish/jewish-photo/display');
  assert.equal(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/.test(JSON.stringify(item)), false);
});

test('scoped normalization never falls back to nested shared-revision customer data', () => {
  const response = {
    id: 'shared-art-002', storefront_slug: 'jewish-shared-002', locale: 'he', direction: 'rtl',
    published_revision: {snapshot: {
      title: 'Catholic nested title', description: 'Catholic nested description', category: 'Catholic nested category',
      offered_for_sale: true, base_price_cents: 9900, width_eighths: 88, height_eighths: 96,
      photos: [{asset_id: 'catholic-photo', source_kind: 'managed'}],
      configurations: [{id: 'catholic-frame', label: 'Catholic frame', enabled: true, price_add_on_cents: 0, packing_profile_id: 'pack-catholic'}]
    }},
    inventory: {available_quantity: 7}
  };
  const scoped = normalizeArtwork(response, 'hebrew-jewish');
  assert.equal(scoped.title, 'Untitled artwork');
  assert.equal(scoped.description, '');
  assert.equal(scoped.category, null);
  assert.equal(scoped.offered_for_sale, false);
  assert.equal(scoped.sale_ready, false);
  assert.equal(scoped.base_price_cents, null);
  assert.equal(scoped.width_eighths, null);
  assert.equal(scoped.height_eighths, null);
  assert.equal(scoped.available_quantity, null);
  assert.deepEqual(scoped.photos, []);
  assert.deepEqual(scoped.configurations, []);

  const legacy = normalizeArtwork(response);
  assert.equal(legacy.title, 'Catholic nested title');
  assert.equal(legacy.offered_for_sale, true);
  assert.equal(legacy.base_price_cents, 9900);
  assert.equal(legacy.photos[0].url, '/catalog-media/catholic-photo/display');
});

test('catalog language and direction metadata fail closed', () => {
  assert.equal(safeCatalogLanguage('he'), 'he');
  assert.equal(safeCatalogLanguage('en-US'), 'en-US');
  assert.equal(safeCatalogLanguage('he\u202e'), '');
  assert.equal(safeCatalogLanguage('constructor'), '');
  assert.equal(safeCatalogDirection('rtl'), 'rtl');
  assert.equal(safeCatalogDirection('auto'), 'auto');
  assert.equal(safeCatalogDirection('rtl\u202e'), '');
  assert.equal(safeCatalogDirection('__proto__'), '');
});

test('scoped media ignores response-provided managed URLs and bounds legacy public paths', () => {
  const item = normalizeArtwork({
    id: 'safe-art-001', storefront_slug: 'jewish-safe-001', title: 'Safe', offered_for_sale: false,
    photos: [
      {asset_id: 'safe-photo', source_kind: 'managed', url: '/catalog-media/catholic-christian/safe-photo/display', is_main: true},
      {asset_id: 'unscoped-photo', source_kind: 'managed', url: '/catalog-media/unscoped-photo/display'},
      {asset_id: 'admin-photo', source_kind: 'managed', url: '/api/admin/media/admin-photo/display'},
      {asset_id: 'unknown-photo', source_kind: 'unexpected', url: '/catalog-media/catholic-christian/unknown-photo/display'}
    ]
  }, 'hebrew-jewish');
  assert.deepEqual(item.photos.map((photo) => photo.url), [
    '/catalog-media/hebrew-jewish/safe-photo/display',
    '/catalog-media/hebrew-jewish/unscoped-photo/display',
    '/catalog-media/hebrew-jewish/admin-photo/display',
    '/catalog-media/hebrew-jewish/unknown-photo/display'
  ]);
  const boundedLegacy = normalizeArtwork({
    id: 'safe-art-legacy', storefront_slug: 'jewish-safe-legacy', title: 'Safe', offered_for_sale: false,
    photos: [
      {asset_id: 'legacy-good', source_kind: 'legacy_public', url: '/art-001-1.jpg'},
      {asset_id: 'legacy-query', source_kind: 'legacy_public', url: '/art-001-1.jpg?cross=store'},
      {asset_id: 'legacy-api', source_kind: 'legacy_public', url: '/api/catalog'},
      {asset_id: 'legacy-media', source_kind: 'legacy_public', url: '/catalog-media/catholic-christian/legacy-media/display'},
      {asset_id: 'legacy-other', source_kind: 'legacy_public', url: '/other.jpg'}
    ]
  }, 'hebrew-jewish');
  assert.deepEqual(boundedLegacy.photos.map((photo) => photo.url), ['/art-001-1.jpg']);
  const omitted = normalizeArtwork({
    id: 'safe-art-002', storefront_slug: 'jewish-safe-002', title: 'Safe', offered_for_sale: false,
    photos: [{asset_id: '../escape', source_kind: 'managed', url: 'javascript:alert(1)', is_main: true}]
  }, 'hebrew-jewish');
  assert.deepEqual(omitted.photos, []);
  const malformed = normalizeArtwork({
    id: 'safe-art-003', storefront_slug: 'jewish-safe-003', title: 'Safe', offered_for_sale: false,
    photos: [null, 'bad', {asset_id: 'valid-photo'}], configurations: [null, 'bad']
  }, 'hebrew-jewish');
  assert.equal(malformed.photos.length, 1);
  assert.deepEqual(malformed.configurations, []);
});

test('complete bidi controls are scrubbed from normalized and rendered item content', async () => {
  const allBidiControls = '\u061c\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069';
  const raw = {
    id: 'bidi-art-001',
    storefront_key: 'HEBREW_JEWISH', storefront_slug: 'bidi-art-public',
    title: `${allBidiControls}\u05d0\u05e8\u05d5\u05df${allBidiControls}`,
    description: `${allBidiControls}\u05ea\u05d9\u05d0\u05d5\u05e8${allBidiControls}`,
    category: `${allBidiControls}\u05d9\u05d5\u05d3\u05d0\u05d9\u05e7\u05d4${allBidiControls}`,
    locale: 'he', direction: 'rtl', offered_for_sale: false,
    photos: [{asset_id: 'bidi-photo', source_kind: 'managed', alt: `${allBidiControls}\u05ea\u05de\u05d5\u05e0\u05d4${allBidiControls}`}]
  };
  const item = normalizeArtwork(raw, 'hebrew-jewish');
  const forbidden = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/;
  assert.equal(forbidden.test(item.title + item.description + item.category + item.photos[0].alt), false);
  assert.match(item.title, /\u05d0\u05e8\u05d5\u05df/);

  const status = {textContent: '', setAttribute() {}};
  const documentRef = {body: {dataset: {storefront: 'hebrew-jewish'}}, title: '', querySelector: () => status};
  let rendered;
  await loadItemController({
    documentRef,
    locationRef: {search: '?id=bidi-art-001'},
    request: async () => ({item: raw}),
    render: (artwork) => { rendered = artwork; }
  });
  assert.equal(forbidden.test(documentRef.title), false);
  assert.equal(forbidden.test(rendered.title + rendered.description + rendered.category + rendered.photos[0].alt), false);
});

test('artwork controller fetches only for exact scoped or marked legacy pages', async () => {
  const status = () => ({textContent: '', setAttribute() {}});
  async function run(dataset) {
    const node = status();
    const calls = [];
    await loadItemController({
      documentRef: {body: {dataset}, title: '', querySelector: () => node},
      locationRef: {search: '?id=art-001'},
      request: async (path) => { calls.push(path); throw new Error('stop before render'); }
    });
    return {calls, status: node.textContent};
  }
  assert.deepEqual((await run({})).calls, []);
  assert.deepEqual((await run({catalogMode: 'legacy'})).calls, []);
  assert.deepEqual((await run({storefront: 'constructor', catalogMode: 'legacy-catholic'})).calls, []);
  assert.deepEqual((await run({storefront: 'hebrew-jewish'})).calls, ['/api/storefronts/hebrew-jewish/catalog/art-001']);
  assert.deepEqual((await run({catalogMode: 'legacy-catholic'})).calls, ['/api/catalog/art-001']);
  assert.equal(artworkCatalogContext('', 'legacy-catholic')?.legacy, true);
});

test('both storefront shells are fixed catalog pages and Jewish markup embeds no merchandise or cart flow', () => {
  const catholic = text('public/catholic/index.html');
  const jewish = text('public/jewish/index.html');
  const legacyDetail = text('public/artwork.html');
  const catholicDetail = text('public/catholic/artwork.html');
  const jewishDetail = text('public/jewish/artwork.html');
  assert.match(catholic, /data-page="catalog" data-storefront="catholic-christian"/);
  assert.match(jewish, /data-page="catalog" data-storefront="hebrew-jewish"/);
  assert.match(jewish, /src="\/catalog\.js"/);
  assert.match(catholic, /type="search" name="q" maxlength="160"/);
  assert.match(jewish, /type="search" name="q" maxlength="160"/);
  assert.match(catholic, /name="subject"/);
  assert.match(jewish, /name="subject"/);
  assert.match(catholic, /name="price_min"/);
  assert.match(catholic, /name="price_max"/);
  assert.match(jewish, /name="price_min"/);
  assert.match(jewish, /name="price_max"/);
  assert.match(catholic, /type="reset">Reset/);
  assert.match(jewish, /type="reset">Reset/);
  assert.match(jewish, /No merchandise is embedded in this page/);
  assert.equal(jewish.includes('art-001'), false);
  assert.equal(jewish.includes('/cart'), false);
  assert.match(legacyDetail, /data-page="artwork" data-catalog-mode="legacy-catholic"/);
  assert.match(catholicDetail, /data-page="artwork" data-storefront="catholic-christian"/);
  assert.match(jewishDetail, /data-page="artwork" data-storefront="hebrew-jewish"/);
  assert.equal(jewishDetail.includes('/cart'), false);
});

test('COM-05-03 Jewish catalog keeps cart, checkout, and Offertory out of that storefront', () => {
  const jewish = text('public/jewish/index.html');
  const jewishDetail = text('public/jewish/artwork.html');
  const cart = text('public/cart.html');
  const jewishContext = storefrontCatalogContext('catalog', 'hebrew-jewish');
  const catholicContext = storefrontCatalogContext('catalog', 'catholic-christian');
  assert.equal(jewishContext.allowCart, false);
  assert.equal(catholicContext.allowCart, true);
  assert.equal(storefrontCatalogContext('artwork', 'hebrew-jewish').allowCart, false);
  for (const html of [jewish, jewishDetail]) {
    assert.equal(html.includes('/cart'), false);
    assert.equal(html.includes('/checkout'), false);
    assert.equal(html.includes('/offertory'), false);
  }
  assert.match(cart, /data-page="cart" data-storefront="catholic-christian"/);
  assert.equal(cart.includes('hebrew-jewish'), false);
  assert.equal(cart.includes('/offertory'), false);
});

test('storefront kind shells stay empty-honest and never invent Hebrew merchandise', () => {
  const jewish = [
    text('public/jewish/index.html'),
    text('public/jewish/artwork.html'),
    text('public/jewish/subjects/index.html'),
    text('public/jewish/price-browse/index.html')
  ];
  for (const html of jewish) {
    assert.equal(html.includes('/cart'), false);
    assert.equal(html.includes('/checkout'), false);
    assert.equal(html.includes('/offertory'), false);
    assert.equal(/SKU|Buy now|Add to cart/i.test(html), false);
  }
  assert.match(text('public/jewish/subjects/index.html'), /truthfully empty/);
  assert.match(text('public/catalog.js'), /No approved merchandise is published in this storefront/);

  for (const path of [
    'public/catholic/originals/index.html',
    'public/catholic/rosaries/index.html',
    'public/catholic/jewelry/index.html',
    'public/catholic/statues/index.html',
    'public/catholic/reproductions/index.html'
  ]) {
    const html = text(path);
    assert.match(html, /empty result means none are currently published/i);
    assert.equal(/distinct SKUs|actual specifications/.test(html), false);
    assert.equal(html.includes('/offertory'), false);
    assert.match(html, /Hebrew\/Jewish/);
  }
});
