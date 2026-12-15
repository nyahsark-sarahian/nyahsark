import test from 'node:test';
import assert from 'node:assert/strict';
import {createJsonClient} from '../http-client.mjs';
import {
  WEBSITE_SURFACE_PATHS,
  attachWebsiteSurfaceAdapter,
  artisanPortfolioClosed,
  artisanRecognitionClosed,
  artisanSellingClosed,
  cartControlsClosed,
  familyMediaClosed,
  openClosedWebsiteSurface,
  privacyHealthClosed,
  technologyOfferingsClosed,
  websiteOrdersClosed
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
  await assert.rejects(client.refuseFamilyMedia(), /0158-0176/);
  await assert.rejects(client.refuseFamilyOccasions(), /0158-0176/);
  await assert.rejects(client.refuseArtisanIndependent(), /0158-0176/);
  await assert.rejects(client.refuseArtisanCatalog(), /0158-0176/);
  await assert.rejects(client.refuseCartControls(), /0158-0176/);
  await assert.rejects(client.refuseCartReserve(), /0158-0176/);
  await assert.rejects(client.refuseCartQuote(), /0158-0176/);
  await assert.rejects(client.refuseCartReconcile(), /0158-0176/);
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
  await assert.rejects(openClosedWebsiteSurface('website-orders', {
    inspectWebsiteOrders: async () => ({...websiteOrdersClosed(), live_email: true})
  }), /website order care/);
  await assert.rejects(openClosedWebsiteSurface('website-orders', {
    inspectWebsiteOrders: async () => ({...websiteOrdersClosed(), return_review_processed: true})
  }), /website order care/);
  await assert.rejects(openClosedWebsiteSurface('technology-offerings', {
    inspectTechnologyOfferings: async () => ({...technologyOfferingsClosed(), native_apps_listed: true})
  }), /technology offerings/);
  await assert.rejects(openClosedWebsiteSurface('artisan-recognition', {
    inspectArtisanRecognition: async () => ({...artisanRecognitionClosed(), ranking_public: true})
  }), /artisan recognition/);
  await assert.rejects(openClosedWebsiteSurface('artisan-portfolio', {
    inspectArtisanPortfolio: async () => ({...artisanPortfolioClosed(), live_storage: true})
  }), /artisan portfolio storage/);
  await assert.rejects(openClosedWebsiteSurface('privacy-health', {
    inspectPrivacyHealth: async () => ({...privacyHealthClosed(), skip_selector: true})
  }), /privacy health/);
});

test('0167-0176 and artisan recognition/portfolio inspect stay local and refuse before fetch', async () => {
  const {client, fetched} = adapter();
  const orders = await client.inspectWebsiteOrders();
  const tech = await client.inspectTechnologyOfferings();
  const recognition = await client.inspectArtisanRecognition();
  const portfolio = await client.inspectArtisanPortfolio();
  const privacy = await client.inspectPrivacyHealth();
  assert.deepEqual(orders, websiteOrdersClosed());
  assert.equal(tech.native_apps_listed, false);
  assert.equal(recognition.ranking_public, false);
  assert.equal(portfolio.file_uploaded, false);
  assert.equal(privacy.skip_selector, false);
  assert.equal(privacy.religious_profiling, false);
  await assert.rejects(client.refuseOrderSupport(), /0158-0176/);
  await assert.rejects(client.refuseOrderSupportCreate(), /0158-0176/);
  await assert.rejects(client.refuseOrderConfirmation(), /0158-0176/);
  await assert.rejects(client.refuseOrderShipment(), /0158-0176/);
  await assert.rejects(client.refuseStaffOrders(), /0158-0176/);
  await assert.rejects(client.refuseTechnologyOfferings(), /0158-0176/);
  await assert.rejects(client.refuseArtisanRecognition(), /0158-0176/);
  await assert.rejects(client.refuseArtisanRecognitionConsent(), /0158-0176/);
  await assert.rejects(client.refuseArtisanPortfolio(), /0158-0176/);
  await assert.rejects(client.refuseArtisanPortfolioConsent(), /0158-0176/);
  await assert.rejects(client.refusePrivacyPreferences(), /0158-0176/);
  await assert.rejects(client.refusePrivacyAccessibility(), /0158-0176/);
  await assert.rejects(client.refusePrivacyRevoke(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealth(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthSnapshots(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthAlerts(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthAlert(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthRollback(), /0158-0176/);
  await assert.rejects(client.refuseMemberOrders(), /0158-0176/);
  await assert.rejects(client.refuseOrderItem(), /0158-0176/);
  await assert.rejects(client.refuseOrderOperation(), /0158-0176/);
  await assert.rejects(client.refuseOrderReturnReviews(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitions(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitionConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioItems(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPrivacyIncidents(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthRollbackGet(), /0158-0176/);
  assert.equal(fetched(), 0);
  assert.equal(WEBSITE_SURFACE_PATHS.orderSupportCase, '/api/app/orders/support-case');
  assert.equal(WEBSITE_SURFACE_PATHS.orderItem, '/api/app/orders/item');
  assert.equal(WEBSITE_SURFACE_PATHS.orderOperation, '/api/app/orders/operation');
  assert.equal(WEBSITE_SURFACE_PATHS.orderReturnReviews, '/api/app/orders/return-reviews');
  assert.equal(WEBSITE_SURFACE_PATHS.artisanRecognitions, '/api/app/artisan/recognitions');
  assert.equal(WEBSITE_SURFACE_PATHS.artisanPortfolio, '/api/app/artisan/portfolio');
  assert.equal(WEBSITE_SURFACE_PATHS.adminArtisanRecognitions, '/api/admin/artisans/recognitions');
  assert.equal(WEBSITE_SURFACE_PATHS.adminArtisanPortfolioItems, '/api/admin/artisans/portfolio-items');
  assert.equal(WEBSITE_SURFACE_PATHS.adminArtisanPrivacyIncidents, '/api/admin/artisans/privacy-incidents');
  assert.equal(WEBSITE_SURFACE_PATHS.privacyPreferences, '/api/app/privacy/preferences');
  assert.equal(WEBSITE_SURFACE_PATHS.privacyAccessibility, '/api/app/privacy/accessibility');
  assert.equal(WEBSITE_SURFACE_PATHS.opsHealthRollback, '/api/app/ops-health/rollback-smoke');
  assert.equal(WEBSITE_SURFACE_PATHS.memberOrders, '/api/app/orders');
});

test('origin leftover /api/app and /api/admin routes after 0176 refuse before fetch', async () => {
  const leftover = [
    WEBSITE_SURFACE_PATHS.orderItem,
    WEBSITE_SURFACE_PATHS.orderOperation,
    WEBSITE_SURFACE_PATHS.orderReturnReviews,
    WEBSITE_SURFACE_PATHS.adminArtisanRecognitions,
    WEBSITE_SURFACE_PATHS.adminArtisanRecognitionConsent,
    WEBSITE_SURFACE_PATHS.adminArtisanPortfolioItems,
    WEBSITE_SURFACE_PATHS.adminArtisanPortfolioConsent,
    WEBSITE_SURFACE_PATHS.adminArtisanPrivacyIncidents
  ];
  const {client, fetched} = adapter();
  assert.equal(websiteOrdersClosed().return_review_processed, false);
  await assert.rejects(client.refuseOrderItem(), /0158-0176/);
  await assert.rejects(client.refuseOrderOperation(), /0158-0176/);
  await assert.rejects(client.refuseOrderReturnReviews(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitions(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanRecognitionConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioItems(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPortfolioConsent(), /0158-0176/);
  await assert.rejects(client.refuseAdminArtisanPrivacyIncidents(), /0158-0176/);
  await assert.rejects(client.refuseOpsHealthRollbackGet(), /0158-0176/);
  assert.equal(fetched(), 0);
  assert.deepEqual(leftover, [
    '/api/app/orders/item',
    '/api/app/orders/operation',
    '/api/app/orders/return-reviews',
    '/api/admin/artisans/recognitions',
    '/api/admin/artisans/recognition-consent',
    '/api/admin/artisans/portfolio-items',
    '/api/admin/artisans/portfolio-consent',
    '/api/admin/artisans/privacy-incidents'
  ]);
});
