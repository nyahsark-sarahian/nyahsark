import test from 'node:test';
import assert from 'node:assert/strict';
import {createJsonClient} from '../http-client.mjs';
import {
  WEBSITE_SURFACE_PATHS,
  attachWebsiteSurfaceAdapter,
  artisanSellingClosed,
  cartControlsClosed,
  familyMediaClosed,
  openClosedWebsiteSurface
} from '../website-surface-adapter.mjs';

function adapter() {
  let fetched = 0;
  const inner = createJsonClient({
    baseUrl: 'http://native.local',
    fetchImpl: async () => {
      fetched += 1;
      return new Response('{}', {status: 200});
    }
  });
  const json = (path, init) => inner.json(path, init);
  return {client: attachWebsiteSurfaceAdapter(json), fetched: () => fetched};
}

test('0173-0175 inspect overlays stay local and empty', async () => {
  const {client, fetched} = adapter();
  const family = await client.inspectFamilyMedia();
  const artisan = await client.inspectArtisanSelling();
  const cart = await client.inspectCartControls();
  assert.deepEqual(family, familyMediaClosed());
  assert.deepEqual(artisan, artisanSellingClosed());
  assert.deepEqual(cart, cartControlsClosed());
  assert.equal(family.file_bytes_stored, 0);
  assert.equal(family.live_storage, false);
  assert.equal(artisan.live_payment_executed, false);
  assert.equal(artisan.employment_mixed, false);
  assert.equal(cart.merge_performed, false);
  assert.equal(cart.hebrew_goods_invented, false);
  assert.equal(cart.reserved_units, 0);
  assert.equal(fetched(), 0);
  const opened = await openClosedWebsiteSurface('family-media', client);
  assert.equal(opened.empty, true);
  assert.equal(opened.route, 'family-media');
});

test('0173-0175 refuse adapters throw before fetch', async () => {
  const {client, fetched} = adapter();
  await assert.rejects(client.refuseFamilyMedia(), /0158-0175/);
  await assert.rejects(client.refuseFamilyOccasions(), /0158-0175/);
  await assert.rejects(client.refuseArtisanIndependent(), /0158-0175/);
  await assert.rejects(client.refuseArtisanCatalog(), /0158-0175/);
  await assert.rejects(client.refuseCartControls(), /0158-0175/);
  await assert.rejects(client.refuseCartReserve(), /0158-0175/);
  await assert.rejects(client.refuseCartQuote(), /0158-0175/);
  await assert.rejects(client.refuseCartReconcile(), /0158-0175/);
  assert.equal(fetched(), 0);
  assert.equal(WEBSITE_SURFACE_PATHS.familyMedia, '/api/app/family/media');
  assert.equal(WEBSITE_SURFACE_PATHS.artisanAgreements, '/api/app/artisan/independent-agreements');
  assert.equal(WEBSITE_SURFACE_PATHS.cartControls, '/api/app/cart/controls');
});

test('closed website surfaces refuse live flags without a Worker call', async () => {
  await assert.rejects(openClosedWebsiteSurface('family-media', {
    inspectFamilyMedia: async () => ({...familyMediaClosed(), live_storage: true})
  }), /FamilyTies live media/);
  await assert.rejects(openClosedWebsiteSurface('artisan-selling', {
    inspectArtisanSelling: async () => ({...artisanSellingClosed(), live_payment_executed: true})
  }), /artisan live selling/);
  await assert.rejects(openClosedWebsiteSurface('cart-controls', {
    inspectCartControls: async () => ({...cartControlsClosed(), merge_performed: true})
  }), /website cart stock/);
});
