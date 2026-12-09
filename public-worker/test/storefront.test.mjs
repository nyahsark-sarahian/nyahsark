import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cartCapabilityStorageKey,
  cartOfferFromArtwork,
  cartSessionStorageKey,
  cartStorageKey,
  configurationPrice,
  encodeGuestCartCapability,
  formatEighths,
  idempotencyKeyForQuote,
  money,
  normalizeArtwork,
  sanitizeCart,
  catholicCatalogListAllowed,
  serverCartPath
} from '../../public/catalog.js';

test('cart persistence contains references and quantities only', () => {
  const cart = sanitizeCart([
    { artwork_id: 'art-001', configuration_id: 'frame_a', quantity: 2, title: 'must be removed', price: 1 },
    { artwork_id: 'bad id', configuration_id: 'x', quantity: 1 },
    { artwork_id: 'art-001', configuration_id: 'frame_a', quantity: 3 }
  ]);
  assert.deepEqual(cart, [{ artwork_id: 'art-001', configuration_id: 'frame_a', quantity: 2 }]);
});

test('checkout retries reuse one idempotency key for the same quote', () => {
  const state = {quoteId: null, key: null};
  let calls = 0;
  const create = () => `checkout-key-${++calls}`;
  assert.equal(idempotencyKeyForQuote('quote-0001', state, create), 'checkout-key-1');
  assert.equal(idempotencyKeyForQuote('quote-0001', state, create), 'checkout-key-1');
  assert.equal(idempotencyKeyForQuote('quote-0002', state, create), 'checkout-key-2');
});

test('normalizes a revisioned published artwork without inventing values', () => {
  const art = normalizeArtwork({
    stable_id: 'art-001', available_quantity: 1, sale_ready: true,
    published_revision: { snapshot: { title: 'Test', description: 'Description', category: 'Devotional art', base_price_cents: 10000, width_eighths: 99, height_eighths: 80, offered_for_sale: true, photos: [{ asset_id: 'photo_a', alt: 'View', position: 0, is_main: true }], configurations: [{ id: 'frame_a', label: 'Frame', enabled: true, price_add_on_cents: 2500, packing_profile_id: 'pack_a' }] } }
  });
  assert.equal(art.title, 'Test');
  assert.equal(art.photos[0].url, '/catalog-media/photo_a/display');
  assert.equal(configurationPrice(art, art.configurations[0]), 12500);
  assert.equal(formatEighths(art.width_eighths), '12 3/8 in');
});

test('display-only and unknown values stay unknown', () => {
  const art = normalizeArtwork({ id: 'art-009', title: 'Display', offered_for_sale: false, photos: [{ path: '/art-009-1.jpg' }] });
  assert.equal(art.base_price_cents, null);
  assert.equal(art.available_quantity, null);
  assert.equal(art.sale_ready, false);
  assert.equal(money(null), null);
});

test('sale readiness stays false without inventory or packing data', () => {
  const art = normalizeArtwork({ id: 'art-003', title: 'Incomplete', offered_for_sale: true, base_price_cents: 1000, sale_ready: true, configurations: [{ id: 'frame_a', label: 'Frame', enabled: true, price_add_on_cents: 0 }] });
  assert.equal(art.sale_ready, false);
  assert.equal(art.available_quantity, null);
});

test('Hebrew/Jewish scoped listings never become sale-ready even if a payload claims a sale', () => {
  const art = normalizeArtwork({
    id: 'jewish-art-001',
    storefront_slug: 'jewish-art-001',
    title: 'Display only',
    offered_for_sale: true,
    base_price_cents: 5000,
    available_quantity: 4,
    sale_ready: true,
    configurations: [{
      id: 'frame_a', label: 'Frame', enabled: true, price_add_on_cents: 0, packing_profile_id: 'pack_a'
    }]
  }, 'hebrew-jewish');
  assert.equal(art.offered_for_sale, false);
  assert.equal(art.sale_ready, false);
});

test('Catholic scoped listings are sale-ready only with price, stock, and packing', () => {
  const art = normalizeArtwork({
    id: 'catholic-art-001',
    storefront_slug: 'catholic-art-001',
    title: 'Offered',
    offered_for_sale: true,
    base_price_cents: 5000,
    available_quantity: 4,
    artwork_id: '10000000-0000-5000-8000-000000000001',
    membership_id: 'membership-sale-001',
    membership_content_version: 1,
    membership_content_hash: 'a'.repeat(64),
    revision_id: '10000000-0000-5001-8000-000000000001',
    artwork_revision_hash: 'revision-hash-value-01',
    configurations: [{
      id: 'frame_a', label: 'Frame', enabled: true, price_add_on_cents: 0, packing_profile_id: 'pack_a'
    }]
  }, 'catholic-christian');
  assert.equal(art.offered_for_sale, true);
  assert.equal(art.sale_ready, true);
  const offer = cartOfferFromArtwork(art);
  assert.equal(offer.artwork_id, art.artwork_id);
  assert.equal(offer.membership_id, art.membership_id);
  assert.equal(cartOfferFromArtwork({...art, offered_for_sale: false}), null);
});

test('guest cart storage and server-cart paths stay separate by storefront', () => {
  assert.notEqual(cartStorageKey('catholic-christian'), cartStorageKey('hebrew-jewish'));
  assert.notEqual(cartCapabilityStorageKey('catholic-christian'), cartCapabilityStorageKey('hebrew-jewish'));
  assert.notEqual(cartSessionStorageKey('catholic-christian'), cartSessionStorageKey('hebrew-jewish'));
  assert.equal(cartCapabilityStorageKey('invented-store'), '');
  assert.equal(serverCartPath('catholic-christian'), '/api/storefronts/catholic-christian/cart');
  assert.equal(
    serverCartPath('catholic-christian', 'cart-00000001', 'quote'),
    '/api/storefronts/catholic-christian/cart/cart-00000001/quote'
  );
  assert.equal(
    serverCartPath('catholic-christian', 'cart-00000001', 'quantity', 'line-00000001'),
    '/api/storefronts/catholic-christian/cart/cart-00000001/lines/line-00000001/quantity'
  );
  assert.equal(serverCartPath('hebrew-jewish', 'cart-00000002', 'lines'), '/api/storefronts/hebrew-jewish/cart/cart-00000002/lines');
  assert.equal(serverCartPath('invented-store'), '');
  const capability = encodeGuestCartCapability(new Uint8Array(32).fill(7));
  assert.equal(capability.length, 43);
  assert.match(capability, /^[A-Za-z0-9_-]{43}$/);
});

test('an explicit main photo is not overridden by sequence order', () => {
  const art = normalizeArtwork({ id: 'art-002', title: 'Views', photos: [{ path: '/one.jpg', is_main: false }, { path: '/two.jpg', is_main: true }] });
  assert.equal(art.photos[0].is_main, false);
  assert.equal(art.photos[1].is_main, true);
});

test('the catalog list runs only for the Catholic storefront page', () => {
  assert.equal(catholicCatalogListAllowed('catalog', 'catholic-christian'), true);
  assert.equal(catholicCatalogListAllowed('catalog', 'hebrew-jewish'), false);
  assert.equal(catholicCatalogListAllowed('catalog', undefined), false);
  assert.equal(catholicCatalogListAllowed('artwork', 'catholic-christian'), false);
  assert.equal(catholicCatalogListAllowed('storefront-shell', 'hebrew-jewish'), false);
});
