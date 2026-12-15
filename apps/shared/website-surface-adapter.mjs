export const WEBSITE_SURFACE_PATHS = Object.freeze({
  familyMedia: '/api/app/family/media',
  familyMediaItem: '/api/app/family/media/item',
  familyOccasions: '/api/app/family/occasions',
  artisanAgreements: '/api/app/artisan/independent-agreements',
  artisanAgreement: '/api/app/artisan/independent-agreement',
  artisanCatalog: '/api/app/artisan/independent-agreements/catalog',
  cartControls: '/api/app/cart/controls',
  cartControlItem: '/api/app/cart/controls/item',
  cartReserve: '/api/app/cart/controls/reserve',
  cartQuote: '/api/app/cart/controls/quote',
  cartEvent: '/api/app/cart/controls/event',
  cartRecovery: '/api/app/cart/controls/recovery',
  cartReconcile: '/api/app/cart/controls/reconcile',
  orderSupportCase: '/api/app/orders/support-case',
  orderSupportCases: '/api/app/orders/support-cases',
  orderSupportMessages: '/api/app/orders/support-cases/messages',
  orderConfirmation: '/api/app/orders/confirmation',
  orderShipment: '/api/app/orders/shipment',
  orderItem: '/api/app/orders/item',
  orderOperation: '/api/app/orders/operation',
  orderReturnReviews: '/api/app/orders/return-reviews',
  technologyOfferings: '/api/app/technology-offerings',
  staffOrders: '/api/admin/commerce/staff-orders',
  artisanRecognitions: '/api/app/artisan/recognitions',
  artisanRecognition: '/api/app/artisan/recognition',
  artisanRecognitionConsent: '/api/app/artisan/recognitions/consent',
  artisanPortfolio: '/api/app/artisan/portfolio',
  artisanPortfolioItem: '/api/app/artisan/portfolio/item',
  artisanPortfolioConsent: '/api/app/artisan/portfolio/consent',
  adminArtisanRecognitions: '/api/admin/artisans/recognitions',
  adminArtisanRecognitionConsent: '/api/admin/artisans/recognition-consent',
  adminArtisanPortfolioItems: '/api/admin/artisans/portfolio-items',
  adminArtisanPortfolioConsent: '/api/admin/artisans/portfolio-consent',
  adminArtisanPrivacyIncidents: '/api/admin/artisans/privacy-incidents',
  privacyPreferences: '/api/app/privacy/preferences',
  privacyAccessibility: '/api/app/privacy/accessibility',
  privacyRevoke: '/api/app/privacy/preferences/revoke',
  opsHealthStatus: '/api/app/ops-health/status',
  opsHealthSnapshots: '/api/app/ops-health/snapshots',
  opsHealthAlerts: '/api/app/ops-health/alerts',
  opsHealthAlert: '/api/app/ops-health/alert',
  opsHealthRollback: '/api/app/ops-health/rollback-smoke',
  memberOrders: '/api/app/orders',
  websiteOffertorySavedParishes: '/api/app/offertory/saved-parishes',
  websiteOffertoryHomeParish: '/api/app/offertory/home-parish',
  websiteOffertoryPastoral: '/api/app/offertory/pastoral-requests',
  websiteRosaryAccount: '/api/app/rosary/account',
  websiteRosarySessions: '/api/app/rosary/prayer-sessions',
  websiteParishCategories: '/api/app/parish-assistance/categories',
  websiteParishRequests: '/api/app/parish-assistance/requests',
  websiteMyworksProfile: '/api/app/myworks/profile',
  websiteMyworksRequests: '/api/app/myworks/requests',
  websiteMyworksVolunteer: '/api/app/myworks/volunteer-signups',
  appCatalog: '/api/app/catalog',
  appCatalogItem: '/api/app/catalog/item',
  appSession: '/api/app/session',
  appHome: '/api/app/home',
  appBootstrap: '/api/app/bootstrap',
  appCheckouts: '/api/app/checkouts',
  appCartLines: '/api/app/cart/lines',
  appCartQuote: '/api/app/cart/quote',
  appCartSwitch: '/api/app/cart/switch',
  contractorApplications: '/api/app/contractor/applications',
  contractorStorefronts: '/api/app/contractor/storefronts',
  adminOffertoryParishes: '/api/admin/offertory/parishes',
  adminOffertoryRefunds: '/api/admin/offertory/refunds',
  adminArtisanAssignments: '/api/admin/artisans/assignments',
  hebrewCatalogPreview: '/api/admin/storefronts/hebrew-jewish/catalog-preview',
  catholicCatalogPreview: '/api/admin/storefronts/catholic-christian/catalog-preview'
});

export const WEBSITE_SURFACE_KEYS = Object.freeze({
  'family-media': 'familyMedia',
  'artisan-selling': 'artisanSelling',
  'cart-controls': 'cartControls',
  'website-orders': 'websiteOrders',
  'technology-offerings': 'technologyOfferings',
  'artisan-recognition': 'artisanRecognition',
  'artisan-portfolio': 'artisanPortfolio',
  'privacy-health': 'privacyHealth',
  'leftover-website': 'leftoverWebsite'
});

export function familyMediaClosed() {
  return {
    items: [],
    file_bytes_stored: 0,
    live_storage: false,
    live_email: false,
    live_push_sent: false,
    listing_status_public: false,
    website_slice: '0173'
  };
}

export function artisanSellingClosed() {
  return {
    items: [],
    classification: 'INDEPENDENT',
    employment_mixed: false,
    classification_changed: false,
    live_payment_executed: false,
    website_slice: '0174'
  };
}

export function cartControlsClosed() {
  return {
    items: [],
    merge_performed: false,
    hebrew_goods_invented: false,
    live_payment_executed: false,
    reserved_units: 0,
    website_slice: '0175'
  };
}

export function websiteOrdersClosed() {
  return {
    items: [],
    live_email: false,
    live_refund: false,
    tracking_invented: false,
    confirmation_sent: false,
    return_review_processed: false,
    website_slice: '0168-0172'
  };
}

export function technologyOfferingsClosed() {
  return {
    items: [],
    native_apps_listed: false,
    hebrew_goods_invented: false,
    live_payment_executed: false,
    website_slice: '0169'
  };
}

export function artisanRecognitionClosed() {
  return {
    items: [],
    ranking_public: false,
    live_email: false,
    hebrew_goods_invented: false,
    website_slice: '0109-recognition'
  };
}

export function artisanPortfolioClosed() {
  return {
    items: [],
    file_uploaded: false,
    live_storage: false,
    object_key_exposed: false,
    hebrew_goods_invented: false,
    website_slice: '0109-portfolio'
  };
}

export function privacyHealthClosed() {
  return {
    items: [],
    marketing_on: false,
    directory_on: false,
    skip_selector: false,
    religious_profiling: false,
    live_email: false,
    live_deploy: false,
    live_payment_executed: false,
    live_wcag_claimed: false,
    website_slice: '0176'
  };
}

export function leftoverWebsiteClosed() {
  return {
    items: [],
    live_payment_executed: false,
    live_email: false,
    live_refund: false,
    checkout_executed: false,
    hebrew_goods_invented: false,
    native_apps_listed: false,
    website_slice: 'after-0176-local'
  };
}

export function createWebsiteSurfaceState() {
  return {
    familyMedia: familyMediaClosed(),
    artisanSelling: artisanSellingClosed(),
    cartControls: cartControlsClosed(),
    websiteOrders: websiteOrdersClosed(),
    technologyOfferings: technologyOfferingsClosed(),
    artisanRecognition: artisanRecognitionClosed(),
    artisanPortfolio: artisanPortfolioClosed(),
    privacyHealth: privacyHealthClosed(),
    leftoverWebsite: leftoverWebsiteClosed()
  };
}

export const WEBSITE_SURFACE_EMPTY = Object.freeze({
  'family-media': 'FamilyTies media is not on this native app. No file bytes. No live storage.',
  'artisan-selling': 'Independent artisan selling is not on this native app. No live payment.',
  'cart-controls': 'Catholic cart and stock controls stay on the website Worker. Carts are not merged. Nothing is charged.',
  'website-orders': 'Website order care stays on the Worker. No live email. No live refund. Tracking is not invented here.',
  'technology-offerings': 'Catholic technology offerings stay on the website. Native 01, 02, 03, and 08 are not listed.',
  'artisan-recognition': 'Artisan recognitions stay on the website Worker. Ranking stays off. No live email.',
  'artisan-portfolio': 'Artisan portfolio stays on the website Worker. No file bytes. No live storage.',
  'privacy-health': 'Website privacy and ops-health stay on the Worker. Marketing stays off. Dual entry is never skipped.',
  'leftover-website': 'Local website leftover /api/app and /api/admin after 0176 stay on the Worker. Native stays on /api/offertory, /api/rosary, /api/myworks, and /api/parish-assistance. No live checkout. No Hebrew catalog preview.'
});

export function applyWebsiteSurfaceOpened(opened, state) {
  const key = WEBSITE_SURFACE_KEYS[opened.route];
  if (opened.payload && key) state[key] = opened.payload;
  if (opened.payload) {
    return {
      phase: opened.empty ? 'empty' : 'success',
      status: WEBSITE_SURFACE_EMPTY[opened.route]
    };
  }
  return null;
}

export async function openClosedWebsiteSurface(kind, client) {
  if (kind === 'family-media') {
    const payload = await client.inspectFamilyMedia();
    if (payload.live_storage || payload.file_bytes_stored || payload.live_email || payload.live_push_sent || payload.listing_status_public) {
      throw new Error('Native app refused FamilyTies live media.');
    }
    return {route: 'family-media', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'artisan-selling') {
    const payload = await client.inspectArtisanSelling();
    if (payload.live_payment_executed || payload.employment_mixed || payload.classification_changed) {
      throw new Error('Native app refused artisan live selling.');
    }
    return {route: 'artisan-selling', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'cart-controls') {
    const payload = await client.inspectCartControls();
    if (payload.live_payment_executed || payload.merge_performed || payload.hebrew_goods_invented) {
      throw new Error('Native app refused website cart stock.');
    }
    return {route: 'cart-controls', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'website-orders') {
    const payload = await client.inspectWebsiteOrders();
    if (payload.live_email || payload.live_refund || payload.tracking_invented || payload.confirmation_sent || payload.return_review_processed) {
      throw new Error('Native app refused website order care.');
    }
    return {route: 'website-orders', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'technology-offerings') {
    const payload = await client.inspectTechnologyOfferings();
    if (payload.native_apps_listed || payload.live_payment_executed || payload.hebrew_goods_invented) {
      throw new Error('Native app refused website technology offerings.');
    }
    return {route: 'technology-offerings', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'artisan-recognition') {
    const payload = await client.inspectArtisanRecognition();
    if (payload.ranking_public || payload.live_email || payload.hebrew_goods_invented) {
      throw new Error('Native app refused artisan recognition.');
    }
    return {route: 'artisan-recognition', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'artisan-portfolio') {
    const payload = await client.inspectArtisanPortfolio();
    if (payload.file_uploaded || payload.live_storage || payload.object_key_exposed || payload.hebrew_goods_invented) {
      throw new Error('Native app refused artisan portfolio storage.');
    }
    return {route: 'artisan-portfolio', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'privacy-health') {
    const payload = await client.inspectPrivacyHealth();
    if (payload.marketing_on || payload.skip_selector || payload.religious_profiling || payload.live_email || payload.live_deploy || payload.live_payment_executed || payload.live_wcag_claimed) {
      throw new Error('Native app refused website privacy health.');
    }
    return {route: 'privacy-health', payload, empty: !(payload.items && payload.items.length)};
  }
  if (kind === 'leftover-website') {
    const payload = await client.inspectLeftoverWebsite();
    if (payload.live_payment_executed || payload.live_email || payload.live_refund || payload.checkout_executed || payload.hebrew_goods_invented || payload.native_apps_listed) {
      throw new Error('Native app refused leftover website APIs after 0176.');
    }
    return {route: 'leftover-website', payload, empty: !(payload.items && payload.items.length)};
  }
  throw new Error('Website surface is unknown.');
}

function refuseGet(json, path) {
  return json(path);
}

function refusePost(json, path, body) {
  return json(path, {
    method: 'POST',
    body: JSON.stringify(body)
  });
}

export function attachWebsiteSurfaceShell({run, client, apply}) {
  function open(kind) {
    return run(async () => {
      apply(await openClosedWebsiteSurface(kind, client));
    });
  }
  function refuse(route, work) {
    return run(async () => {
      apply({route});
      await work();
    });
  }
  return {
    openFamilyMedia() { return open('family-media'); },
    refuseFamilyMedia() { return refuse('family-media', () => client.refuseFamilyMedia()); },
    refuseFamilyOccasions() { return refuse('family-media', () => client.refuseFamilyOccasions()); },
    openArtisanSelling() { return open('artisan-selling'); },
    refuseArtisanIndependent() { return refuse('artisan-selling', () => client.refuseArtisanIndependent()); },
    refuseArtisanCatalog() { return refuse('artisan-selling', () => client.refuseArtisanCatalog()); },
    openCartControls() { return open('cart-controls'); },
    refuseCartControls() { return refuse('cart-controls', () => client.refuseCartControls()); },
    refuseCartReserve() { return refuse('cart-controls', () => client.refuseCartReserve()); },
    refuseCartQuote() { return refuse('cart-controls', () => client.refuseCartQuote()); },
    refuseCartReconcile() { return refuse('cart-controls', () => client.refuseCartReconcile()); },
    openWebsiteOrders() { return open('website-orders'); },
    refuseOrderSupport() { return refuse('website-orders', () => client.refuseOrderSupport()); },
    refuseOrderConfirmation() { return refuse('website-orders', () => client.refuseOrderConfirmation()); },
    refuseOrderShipment() { return refuse('website-orders', () => client.refuseOrderShipment()); },
    refuseOrderItem() { return refuse('website-orders', () => client.refuseOrderItem()); },
    refuseOrderOperation() { return refuse('website-orders', () => client.refuseOrderOperation()); },
    refuseOrderReturnReviews() { return refuse('website-orders', () => client.refuseOrderReturnReviews()); },
    refuseStaffOrders() { return refuse('website-orders', () => client.refuseStaffOrders()); },
    openTechnologyOfferings() { return open('technology-offerings'); },
    refuseTechnologyOfferings() { return refuse('technology-offerings', () => client.refuseTechnologyOfferings()); },
    openArtisanRecognition() { return open('artisan-recognition'); },
    refuseArtisanRecognition() { return refuse('artisan-recognition', () => client.refuseArtisanRecognition()); },
    refuseArtisanRecognitionConsent() { return refuse('artisan-recognition', () => client.refuseArtisanRecognitionConsent()); },
    refuseAdminArtisanRecognitions() { return refuse('artisan-recognition', () => client.refuseAdminArtisanRecognitions()); },
    refuseAdminArtisanRecognitionConsent() { return refuse('artisan-recognition', () => client.refuseAdminArtisanRecognitionConsent()); },
    openArtisanPortfolio() { return open('artisan-portfolio'); },
    refuseArtisanPortfolio() { return refuse('artisan-portfolio', () => client.refuseArtisanPortfolio()); },
    refuseArtisanPortfolioConsent() { return refuse('artisan-portfolio', () => client.refuseArtisanPortfolioConsent()); },
    refuseAdminArtisanPortfolioItems() { return refuse('artisan-portfolio', () => client.refuseAdminArtisanPortfolioItems()); },
    refuseAdminArtisanPortfolioConsent() { return refuse('artisan-portfolio', () => client.refuseAdminArtisanPortfolioConsent()); },
    refuseAdminArtisanPrivacyIncidents() { return refuse('artisan-portfolio', () => client.refuseAdminArtisanPrivacyIncidents()); },
    openPrivacyHealth() { return open('privacy-health'); },
    refusePrivacyPreferences() { return refuse('privacy-health', () => client.refusePrivacyPreferences()); },
    refuseOpsHealth() { return refuse('privacy-health', () => client.refuseOpsHealth()); },
    refuseOpsHealthRollback() { return refuse('privacy-health', () => client.refuseOpsHealthRollback()); },
    refuseOpsHealthRollbackGet() { return refuse('privacy-health', () => client.refuseOpsHealthRollbackGet()); },
    openLeftoverWebsite() { return open('leftover-website'); },
    refuseWebsiteOffertory() { return refuse('leftover-website', () => client.refuseWebsiteOffertory()); },
    refuseWebsiteRosary() { return refuse('leftover-website', () => client.refuseWebsiteRosary()); },
    refuseWebsiteParish() { return refuse('leftover-website', () => client.refuseWebsiteParish()); },
    refuseWebsiteMyworks() { return refuse('leftover-website', () => client.refuseWebsiteMyworks()); },
    refuseWebsiteCatalog() { return refuse('leftover-website', () => client.refuseWebsiteCatalog()); },
    refuseWebsiteCheckouts() { return refuse('leftover-website', () => client.refuseWebsiteCheckouts()); },
    refuseWebsiteContractor() { return refuse('leftover-website', () => client.refuseWebsiteContractor()); },
    refuseAdminOffertory() { return refuse('leftover-website', () => client.refuseAdminOffertory()); },
    refuseHebrewCatalogPreview() { return refuse('leftover-website', () => client.refuseHebrewCatalogPreview()); }
  };
}

export function attachWebsiteSurfaceAdapter(json) {
  return {
    inspectFamilyMedia() { return Promise.resolve(familyMediaClosed()); },
    refuseFamilyMedia() { return refuseGet(json, WEBSITE_SURFACE_PATHS.familyMedia); },
    refuseFamilyMediaItem() {
      return refuseGet(json, `${WEBSITE_SURFACE_PATHS.familyMediaItem}?media_id=fam-media-item-000000000001`);
    },
    refuseFamilyOccasions() { return refuseGet(json, WEBSITE_SURFACE_PATHS.familyOccasions); },
    inspectArtisanSelling() { return Promise.resolve(artisanSellingClosed()); },
    refuseArtisanIndependent() { return refuseGet(json, WEBSITE_SURFACE_PATHS.artisanAgreements); },
    refuseArtisanCatalog({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.artisanCatalog, {
        request_id: requestId || 'native-refuse-0174',
        live_payment_executed: true
      });
    },
    inspectCartControls() { return Promise.resolve(cartControlsClosed()); },
    refuseCartControls() { return refuseGet(json, WEBSITE_SURFACE_PATHS.cartControls); },
    refuseCartReserve({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.cartReserve, {
        request_id: requestId || 'native-refuse-0175',
        live_payment_executed: true
      });
    },
    refuseCartQuote({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.cartQuote, {
        request_id: requestId || 'native-refuse-0175',
        live_payment_executed: true
      });
    },
    refuseCartReconcile({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.cartReconcile, {
        request_id: requestId || 'native-refuse-0175',
        merge_performed: true
      });
    },
    inspectWebsiteOrders() { return Promise.resolve(websiteOrdersClosed()); },
    refuseOrderSupport() { return refuseGet(json, WEBSITE_SURFACE_PATHS.orderSupportCase); },
    refuseOrderSupportCreate({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.orderSupportCases, {
        request_id: requestId || 'native-refuse-0168',
        live_email: true
      });
    },
    refuseOrderConfirmation() { return refuseGet(json, WEBSITE_SURFACE_PATHS.orderConfirmation); },
    refuseOrderShipment() { return refuseGet(json, WEBSITE_SURFACE_PATHS.orderShipment); },
    refuseOrderItem() { return refuseGet(json, WEBSITE_SURFACE_PATHS.orderItem); },
    refuseOrderOperation({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.orderOperation, {
        request_id: requestId || 'native-refuse-0167',
        live_refund: true
      });
    },
    refuseOrderReturnReviews({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.orderReturnReviews, {
        request_id: requestId || 'native-refuse-return-review',
        live_refund: true
      });
    },
    refuseStaffOrders() { return refuseGet(json, WEBSITE_SURFACE_PATHS.staffOrders); },
    inspectTechnologyOfferings() { return Promise.resolve(technologyOfferingsClosed()); },
    refuseTechnologyOfferings() { return refuseGet(json, WEBSITE_SURFACE_PATHS.technologyOfferings); },
    inspectArtisanRecognition() { return Promise.resolve(artisanRecognitionClosed()); },
    refuseArtisanRecognition() { return refuseGet(json, WEBSITE_SURFACE_PATHS.artisanRecognitions); },
    refuseArtisanRecognitionConsent({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.artisanRecognitionConsent, {
        request_id: requestId || 'native-refuse-0109',
        live_email: true
      });
    },
    refuseAdminArtisanRecognitions() { return refuseGet(json, WEBSITE_SURFACE_PATHS.adminArtisanRecognitions); },
    refuseAdminArtisanRecognitionConsent({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.adminArtisanRecognitionConsent, {
        request_id: requestId || 'native-refuse-0109-admin',
        live_email: true
      });
    },
    inspectArtisanPortfolio() { return Promise.resolve(artisanPortfolioClosed()); },
    refuseArtisanPortfolio() { return refuseGet(json, WEBSITE_SURFACE_PATHS.artisanPortfolio); },
    refuseArtisanPortfolioConsent({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.artisanPortfolioConsent, {
        request_id: requestId || 'native-refuse-0109',
        live_storage: true
      });
    },
    refuseAdminArtisanPortfolioItems() { return refuseGet(json, WEBSITE_SURFACE_PATHS.adminArtisanPortfolioItems); },
    refuseAdminArtisanPortfolioConsent({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.adminArtisanPortfolioConsent, {
        request_id: requestId || 'native-refuse-0109-admin',
        live_storage: true
      });
    },
    refuseAdminArtisanPrivacyIncidents() { return refuseGet(json, WEBSITE_SURFACE_PATHS.adminArtisanPrivacyIncidents); },
    inspectPrivacyHealth() { return Promise.resolve(privacyHealthClosed()); },
    refusePrivacyPreferences() { return refuseGet(json, WEBSITE_SURFACE_PATHS.privacyPreferences); },
    refusePrivacyAccessibility() { return refuseGet(json, WEBSITE_SURFACE_PATHS.privacyAccessibility); },
    refusePrivacyRevoke({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.privacyRevoke, {
        request_id: requestId || 'native-refuse-0176',
        skip_selector: true
      });
    },
    refuseOpsHealth() { return refuseGet(json, WEBSITE_SURFACE_PATHS.opsHealthStatus); },
    refuseOpsHealthSnapshots() { return refuseGet(json, WEBSITE_SURFACE_PATHS.opsHealthSnapshots); },
    refuseOpsHealthAlerts() { return refuseGet(json, WEBSITE_SURFACE_PATHS.opsHealthAlerts); },
    refuseOpsHealthAlert() { return refuseGet(json, WEBSITE_SURFACE_PATHS.opsHealthAlert); },
    refuseOpsHealthRollback({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.opsHealthRollback, {
        request_id: requestId || 'native-refuse-0176',
        live_deploy: true
      });
    },
    refuseOpsHealthRollbackGet() { return refuseGet(json, WEBSITE_SURFACE_PATHS.opsHealthRollback); },
    refuseMemberOrders() { return refuseGet(json, WEBSITE_SURFACE_PATHS.memberOrders); },
    inspectLeftoverWebsite() { return Promise.resolve(leftoverWebsiteClosed()); },
    refuseWebsiteOffertory() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteOffertorySavedParishes); },
    refuseWebsiteOffertoryHome() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteOffertoryHomeParish); },
    refuseWebsiteOffertoryPastoral() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteOffertoryPastoral); },
    refuseWebsiteRosary() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteRosaryAccount); },
    refuseWebsiteRosarySessions() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteRosarySessions); },
    refuseWebsiteParish() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteParishCategories); },
    refuseWebsiteParishRequests() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteParishRequests); },
    refuseWebsiteMyworks() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteMyworksProfile); },
    refuseWebsiteMyworksRequests() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteMyworksRequests); },
    refuseWebsiteMyworksVolunteer() { return refuseGet(json, WEBSITE_SURFACE_PATHS.websiteMyworksVolunteer); },
    refuseWebsiteCatalog() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appCatalog); },
    refuseWebsiteCatalogItem() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appCatalogItem); },
    refuseWebsiteSession() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appSession); },
    refuseWebsiteHome() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appHome); },
    refuseWebsiteBootstrap({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.appBootstrap, {
        request_id: requestId || 'native-refuse-after-0176',
        live_email: true
      });
    },
    refuseWebsiteCheckouts() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appCheckouts); },
    refuseWebsiteCartLines() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appCartLines); },
    refuseWebsiteCartQuote() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appCartQuote); },
    refuseWebsiteCartSwitch() { return refuseGet(json, WEBSITE_SURFACE_PATHS.appCartSwitch); },
    refuseWebsiteContractor() { return refuseGet(json, WEBSITE_SURFACE_PATHS.contractorApplications); },
    refuseWebsiteContractorStorefronts() { return refuseGet(json, WEBSITE_SURFACE_PATHS.contractorStorefronts); },
    refuseAdminOffertory() { return refuseGet(json, WEBSITE_SURFACE_PATHS.adminOffertoryParishes); },
    refuseAdminOffertoryRefunds({requestId} = {}) {
      return refusePost(json, WEBSITE_SURFACE_PATHS.adminOffertoryRefunds, {
        request_id: requestId || 'native-refuse-after-0176',
        live_refund: true
      });
    },
    refuseAdminArtisanAssignments() { return refuseGet(json, WEBSITE_SURFACE_PATHS.adminArtisanAssignments); },
    refuseHebrewCatalogPreview() { return refuseGet(json, WEBSITE_SURFACE_PATHS.hebrewCatalogPreview); },
    refuseCatholicCatalogPreview() { return refuseGet(json, WEBSITE_SURFACE_PATHS.catholicCatalogPreview); }
  };
}
