import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '/app/journey.js';

const listingDetail = document.getElementById('listing-detail');
const listingDetailCopy = document.getElementById('listing-detail-copy');

async function showListing(listingId) {
  if (!listingDetail) return;
  paintSurface(listingDetail, 'loading', 'Loading TEST_ONLY listing…');
  const params = new URLSearchParams(location.search);
  const storefront = params.get('storefront_key') || params.get('storefront');
  let path = `/api/app/marketplace/listing?listing_id=${encodeURIComponent(listingId)}`;
  if (storefront) path += `&storefront_key=${encodeURIComponent(storefront)}`;
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!listingDetailCopy) return;
  if (!response.ok) {
    const interest = listingDetail.querySelector('[data-interest]');
    if (interest) interest.hidden = true;
    paintSurface(listingDetail, 'error', payload?.error || 'That listing could not be loaded.');
    return;
  }
  paintSurface(
    listingDetail,
    'ready',
    `${payload.title} · ${payload.status}. Payments off. Live selling off. Hebrew/Jewish goods are not invented. Test interest: ${payload.interest_count || 0}.`
  );
  let interest = listingDetail.querySelector('[data-interest]');
  if (!interest) {
    interest = document.createElement('button');
    interest.type = 'button';
    interest.className = 'button light';
    interest.dataset.interest = 'true';
    listingDetail.append(interest);
  }
  interest.hidden = false;
  interest.textContent = payload.interested ? 'Duplicate interest is refused' : 'Record test interest';
  interest.onclick = async () => {
    interest.disabled = true;
    try {
      const recorded = await authorizedJson('/api/app/marketplace/interest', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId('market-interest'),
          listing_id: payload.listing_id
        })
      });
      if (!requireSession(recorded.response, recorded.payload)) return;
      if (recorded.response.status === 409) {
        paintSurface(listingDetail, 'error', recorded.payload?.error || 'Duplicate TEST_ONLY interest is refused.');
        return;
      }
      if (!recorded.response.ok) {
        paintSurface(listingDetail, 'error', recorded.payload?.error || 'Test interest could not be recorded.');
        return;
      }
      await showListing(payload.listing_id);
    } finally {
      interest.disabled = false;
    }
  };
}

async function showInterest(interestId) {
  const panel = document.getElementById('interest-detail');
  if (!panel) return;
  paintSurface(panel, 'loading', 'Loading TEST_ONLY interest…');
  const params = new URLSearchParams(location.search);
  const storefront = params.get('storefront_key') || params.get('storefront');
  let path = `/api/app/marketplace/interest?interest_id=${encodeURIComponent(interestId)}`;
  if (storefront) path += `&storefront_key=${encodeURIComponent(storefront)}`;
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That interest could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.status}. Payments off. Live selling off. Hebrew/Jewish goods are not invented.`
  );
}

function renderListings(payload) {
  const kind = payload.state === 'ready' ? 'ready' : 'empty';
  renderJourneyState(kind, kind === 'empty' ? 'No test-mode marketplace listings yet.' : 'Marketplace test listings loaded.', (node) => {
    const heading = document.createElement('h2');
    heading.textContent = kind === 'empty' ? 'Test mode is empty' : 'Test-mode listings';
    const copy = document.createElement('p');
    copy.textContent = 'Payments are off. Live selling is off. Hebrew/Jewish goods are not invented.';
    node.append(heading, copy);
    const list = document.createElement('ul');
    for (const item of payload.items || []) {
      const row = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button light';
      button.textContent = `${item.title} · ${item.status || 'TEST_ONLY'} · payments off`;
      button.addEventListener('click', () => showListing(item.listing_id));
      row.append(button);
      list.append(row);
    }
    if (list.children.length) node.append(list);
    if ((payload.interests || []).length) {
      const interestHeading = document.createElement('h3');
      interestHeading.textContent = 'Your TEST_ONLY interests';
      const interests = document.createElement('ul');
      for (const item of payload.interests) {
        const row = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        button.textContent = `${item.title} · ${item.status} · payments off · live no`;
        button.addEventListener('click', () => showInterest(item.interest_id));
        row.append(button);
        interests.append(row);
      }
      node.append(interestHeading, interests);
    }
  });
}

async function loadListings() {
  const panel = document.getElementById('listings-list');
  paintSurface(panel, 'loading', 'Loading TEST_ONLY listings…');
  const listed = await authorizedJson('/api/app/marketplace/listings');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'TEST_ONLY listings could not be loaded.');
    return;
  }
  const titles = (listed.payload.items || []).map((item) => item.title).filter(Boolean).join(', ');
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  paintSurface(
    panel,
    kind,
    kind === 'empty'
      ? 'No TEST_ONLY listings yet. Payments stay off. Hebrew/Jewish goods are not invented.'
      : `${titles}. Payments off. Live selling off. Hebrew/Jewish goods are not invented.`
  );
}

async function showVendorItem(listingId) {
  const panel = document.getElementById('vendor-item');
  paintSurface(panel, 'loading', 'Loading contractor description…');
  const {response, payload} = await authorizedJson(
    `/api/app/contractor/catalog/item?listing_id=${encodeURIComponent(listingId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That contractor description could not be loaded.');
    return;
  }
  const seller = payload.seller || {};
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.availability_status || 'no availability'} · seller ${seller.display_name} (${seller.seller_type}, /${seller.slug}). Counsel copy is COUNSEL_COPY_PLACEHOLDER. Photo no. Price no. Hebrew/Jewish goods are not invented.`
  );
  if (seller.storefront_id) await showVendorSeller(seller.storefront_id);
}

async function showVendorSeller(storefrontId) {
  const panel = document.getElementById('vendor-seller');
  paintSurface(panel, 'loading', 'Loading actual seller…');
  const {response, payload} = await authorizedJson(
    `/api/app/contractor/seller?storefront_id=${encodeURIComponent(storefrontId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That seller could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.display_name} (${payload.seller_type}, /${payload.slug}). Counsel copy is COUNSEL_COPY_PLACEHOLDER. Faith is never inferred. Account subjects stay off. Photo no. Price no.`
  );
}

async function loadVendorCatalog() {
  const panel = document.getElementById('vendor-catalog');
  paintSurface(panel, 'loading', 'Loading Catholic vendor descriptions…');
  const listed = await authorizedJson('/api/app/contractor/catalog');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Contractor descriptions could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No sandbox contractor descriptions are listed. Photos and prices stay off. Hebrew/Jewish goods are not invented.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.seller?.display_name || 'seller'} (${item.seller?.seller_type || ''})`).join('; ')
      + '. Counsel copy is COUNSEL_COPY_PLACEHOLDER. Photo no. Price no.'
  );
  if (items[0]?.listing_id) await showVendorItem(items[0].listing_id);
}

async function loadBuyerProtections() {
  const panel = document.getElementById('buyer-protections');
  paintSurface(panel, 'loading', 'Loading buyer protections…');
  const {response, payload} = await authorizedJson('/api/app/contractor/protections');
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Buyer protections could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `Buyer protections are ${payload.buyer_protections}. Customer service is ${payload.customer_service}. Counsel copy is ${payload.counsel_copy}. Live KYC is off. Payments stay off. Photo no. Price no. Hebrew/Jewish goods are not invented.`
  );
}

async function loadMarketplace() {
  renderJourneyState('loading', 'Loading marketplace test mode…');
  const {response, payload} = await authorizedJson('/api/app/marketplace');
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'Marketplace test mode could not be loaded.');
    return;
  }
  const listingForm = document.getElementById('listing-form');
  if (listingForm) listingForm.hidden = payload.can_write !== true;
  renderListings(payload);
  await loadListings();
  await loadVendorCatalog();
  await loadBuyerProtections();
  const query = new URLSearchParams(location.search);
  if (query.get('listing_id')) await showListing(query.get('listing_id'));
  if (query.get('interest_id')) await showInterest(query.get('interest_id'));
  if (query.get('vendor_listing_id')) await showVendorItem(query.get('vendor_listing_id'));
}

document.getElementById('listing-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const write = document.getElementById('listing-write');
  button.disabled = true;
  paintSurface(write, 'loading', 'Saving TEST_ONLY listing…');
  try {
    const {response, payload} = await authorizedJson('/api/app/marketplace/listings', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('market-listing'),
        title: form.elements.title.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (response.status === 403) {
      paintSurface(write, 'error', payload?.error || 'TEST_ONLY listing writes stay Catholic sandbox-only.');
      return;
    }
    if (!response.ok) {
      paintSurface(write, 'error', payload?.error || 'The TEST_ONLY listing could not be saved.');
      return;
    }
    paintSurface(
      write,
      'ready',
      `${payload.title} · ${payload.status}. Payments off. Live selling off. Hebrew/Jewish goods are not invented.`
    );
    form.reset();
    await loadMarketplace();
    if (payload.listing_id) await showListing(payload.listing_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('artist-search-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const query = String(form.elements.q.value || '').trim();
  const panel = document.getElementById('artist-search');
  paintSurface(panel, 'loading', 'Searching independent religious artists…');
  const {response, payload} = await authorizedJson(
    `/api/app/contractor/artists?q=${encodeURIComponent(query)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Artist search could not run.');
    return;
  }
  const items = payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No independent religious artists match that name. Photos and prices stay off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.display_name} (/${item.slug}, ${item.seller_type})`).join('; ')
      + '. Counsel copy is COUNSEL_COPY_PLACEHOLDER. Photo no. Price no.'
  );
  if (items[0]?.storefront_id) await showVendorSeller(items[0].storefront_id);
});

loadMarketplace();
