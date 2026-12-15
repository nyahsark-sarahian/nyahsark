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
  cartReconcile: '/api/app/cart/controls/reconcile'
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

export const WEBSITE_SURFACE_EMPTY = Object.freeze({
  'family-media': 'FamilyTies media is not on this native app. No file bytes. No live storage.',
  'artisan-selling': 'Independent artisan selling is not on this native app. No live payment.',
  'cart-controls': 'Catholic cart and stock controls stay on the website Worker. Carts are not merged. Nothing is charged.'
});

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
  throw new Error('Website surface is unknown.');
}

export function attachWebsiteSurfaceShell({run, client, apply}) {
  return {
    async openFamilyMedia() {
      return run(async () => {
        apply(await openClosedWebsiteSurface('family-media', client));
      });
    },
    async refuseFamilyMedia() {
      return run(async () => {
        apply({route: 'family-media'});
        await client.refuseFamilyMedia();
      });
    },
    async refuseFamilyOccasions() {
      return run(async () => {
        apply({route: 'family-media'});
        await client.refuseFamilyOccasions();
      });
    },
    async openArtisanSelling() {
      return run(async () => {
        apply(await openClosedWebsiteSurface('artisan-selling', client));
      });
    },
    async refuseArtisanIndependent() {
      return run(async () => {
        apply({route: 'artisan-selling'});
        await client.refuseArtisanIndependent();
      });
    },
    async refuseArtisanCatalog() {
      return run(async () => {
        apply({route: 'artisan-selling'});
        await client.refuseArtisanCatalog();
      });
    },
    async openCartControls() {
      return run(async () => {
        apply(await openClosedWebsiteSurface('cart-controls', client));
      });
    },
    async refuseCartControls() {
      return run(async () => {
        apply({route: 'cart-controls'});
        await client.refuseCartControls();
      });
    },
    async refuseCartReserve() {
      return run(async () => {
        apply({route: 'cart-controls'});
        await client.refuseCartReserve();
      });
    },
    async refuseCartQuote() {
      return run(async () => {
        apply({route: 'cart-controls'});
        await client.refuseCartQuote();
      });
    },
    async refuseCartReconcile() {
      return run(async () => {
        apply({route: 'cart-controls'});
        await client.refuseCartReconcile();
      });
    }
  };
}

export function attachWebsiteSurfaceAdapter(json) {
  return {
    inspectFamilyMedia() {
      return Promise.resolve(familyMediaClosed());
    },
    refuseFamilyMedia() {
      return json(WEBSITE_SURFACE_PATHS.familyMedia);
    },
    refuseFamilyMediaItem() {
      return json(`${WEBSITE_SURFACE_PATHS.familyMediaItem}?media_id=fam-media-item-000000000001`);
    },
    refuseFamilyOccasions() {
      return json(WEBSITE_SURFACE_PATHS.familyOccasions);
    },
    inspectArtisanSelling() {
      return Promise.resolve(artisanSellingClosed());
    },
    refuseArtisanIndependent() {
      return json(WEBSITE_SURFACE_PATHS.artisanAgreements);
    },
    refuseArtisanCatalog({requestId} = {}) {
      return json(WEBSITE_SURFACE_PATHS.artisanCatalog, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId || 'native-refuse-0174',
          live_payment_executed: true
        })
      });
    },
    inspectCartControls() {
      return Promise.resolve(cartControlsClosed());
    },
    refuseCartControls() {
      return json(WEBSITE_SURFACE_PATHS.cartControls);
    },
    refuseCartReserve({requestId} = {}) {
      return json(WEBSITE_SURFACE_PATHS.cartReserve, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId || 'native-refuse-0175',
          live_payment_executed: true
        })
      });
    },
    refuseCartQuote({requestId} = {}) {
      return json(WEBSITE_SURFACE_PATHS.cartQuote, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId || 'native-refuse-0175',
          live_payment_executed: true
        })
      });
    },
    refuseCartReconcile({requestId} = {}) {
      return json(WEBSITE_SURFACE_PATHS.cartReconcile, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId || 'native-refuse-0175',
          merge_performed: true
        })
      });
    }
  };
}
