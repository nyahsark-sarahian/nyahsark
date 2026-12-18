import {authorizedJson, paintSurface, renderJourneyState, requireSession} from '/app/journey.js';
import {createSandboxMarketplaceInterestClient} from './sandbox-marketplace-interest.js';
import {createSandboxMarketplaceListingClient} from './sandbox-marketplace-listing.js';

const PREVIEW_NOTICE = 'Preview only. Photographs, pricing, identity verification, and payments remain disabled.';
const INTEREST_RECOVERY_MESSAGE = 'The TEST_ONLY interest could not be confirmed. Choose Record test interest again for the same listing on this open page to recover the original request safely.';
const INTEREST_REFRESH_MESSAGE = 'The TEST_ONLY interest was confirmed, but the listing view could not be refreshed. The confirmed receipt is preserved below.';
const LISTING_RECOVERY_MESSAGE = 'The TEST_ONLY listing could not be confirmed. Choose Save TEST_ONLY listing again with the same title on this open page to recover the original request safely.';
const LISTING_REFRESH_MESSAGE = 'The TEST_ONLY listing was confirmed, but the marketplace view could not be refreshed. The confirmed receipt is preserved below.';
const sandboxMarketplaceInterestClient = createSandboxMarketplaceInterestClient({request: authorizedJson});
const sandboxMarketplaceListingClient = createSandboxMarketplaceListingClient({request: authorizedJson});

const listingDetail = document.getElementById('listing-detail');
const listingDetailCopy = document.getElementById('listing-detail-copy');
const interestDetail = document.getElementById('interest-detail');

async function showListing(listingId) {
  if (!listingDetail) return false;
  paintSurface(listingDetail, 'loading', 'Loading TEST_ONLY listing…');
  const params = new URLSearchParams(location.search);
  const storefront = params.get('storefront_key') || params.get('storefront');
  let path = `/api/app/marketplace/listing?listing_id=${encodeURIComponent(listingId)}`;
  if (storefront) path += `&storefront_key=${encodeURIComponent(storefront)}`;
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return false;
  if (!listingDetailCopy) return false;
  if (!response.ok) {
    const interest = listingDetail.querySelector('[data-interest]');
    if (interest) interest.hidden = true;
    paintSurface(listingDetail, 'error', payload?.error || 'That listing could not be loaded.');
    return false;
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
  interest.setAttribute('aria-describedby', 'marketplace-interest-recovery');
  interest.setAttribute('aria-controls', 'interest-detail');
  interest.onclick = async () => {
    interest.disabled = true;
    paintSurface(interestDetail, 'loading', 'Recording TEST_ONLY interest…');
    try {
      const outcome = await sandboxMarketplaceInterestClient.submit(payload.listing_id);
      if (outcome.state === 'stale') return;
      if (outcome.state === 'correction') {
        paintSurface(interestDetail, 'error', 'That TEST_ONLY listing cannot accept an interest request.');
        return;
      }
      if (outcome.state === 'rejected') {
        if (!requireSession(outcome.response, outcome.payload)) return;
        const message = outcome.response.status === 409
          ? outcome.payload?.error || 'Duplicate TEST_ONLY interest is refused.'
          : outcome.payload?.error || 'Test interest could not be recorded.';
        paintSurface(interestDetail, 'error', message);
        return;
      }
      if (outcome.state !== 'confirmed') {
        paintSurface(interestDetail, 'error', INTEREST_RECOVERY_MESSAGE);
        return;
      }
      const confirmed = `${outcome.receipt.status} interest confirmed for this Catholic listing. Payments off. Live selling off. Hebrew/Jewish goods are not invented.`;
      paintSurface(interestDetail, 'ready', confirmed);
      try {
        const refreshed = await showListing(outcome.receipt.listing_id);
        paintSurface(interestDetail, 'ready', confirmed);
        if (!refreshed) renderJourneyState('error', INTEREST_REFRESH_MESSAGE);
      } catch {
        paintSurface(interestDetail, 'ready', confirmed);
        renderJourneyState('error', INTEREST_REFRESH_MESSAGE);
      }
    } catch {
      paintSurface(interestDetail, 'error', INTEREST_RECOVERY_MESSAGE);
    } finally {
      interest.disabled = false;
    }
  };
  return true;
}

document.getElementById('marketplace-listing-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('marketplace-listing-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/marketplace/listings/open?status=TEST_ONLY');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'TEST_ONLY' && item?.payments_enabled === false && item?.live === false && item?.hebrew_invented === false && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible test listings keep the title hidden.'
        : (payload?.error || 'Visible test listings could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('marketplace-interest-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('marketplace-interest-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/marketplace/interests/open?status=TEST_ONLY');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'TEST_ONLY' && item?.payments_enabled === false && item?.live === false && item?.hebrew_invented === false && item?.public === false && item?.file_uploaded === false && item?.kyc_live === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible test interests keep the title hidden.'
        : (payload?.error || 'Visible test interests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('interest-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/marketplace/interest/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('interest-detail'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'TEST_ONLY interest command read. The listing title stays hidden. Payments stay off.'
        : (payload?.error || 'The test interest could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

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
    `${payload.title} · ${payload.availability_status || 'no availability'} · seller ${seller.display_name} (${seller.seller_type}, /${seller.slug}). ${PREVIEW_NOTICE} Hebrew/Jewish goods are not invented.`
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
    `${payload.display_name} (${payload.seller_type}, /${payload.slug}). ${PREVIEW_NOTICE} Faith is never inferred, and account subjects remain private.`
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
      + `. ${PREVIEW_NOTICE}`
  );
  if (items[0]?.listing_id) await showVendorItem(items[0].listing_id);
}

async function loadCommunityMerchandise() {
  const panel = document.getElementById('community-merchandise');
  paintSurface(panel, 'loading', 'Loading religious-community merchandise metadata…');
  const listed = await authorizedJson('/api/app/contractor/community-merchandise');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Community merchandise metadata could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No Catholic merchant description is listed. Religious-community production is not attested. Photos and prices stay off. Hebrew/Jewish goods are not invented.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${items.map((item) => `${item.title} · ${item.seller?.display_name || 'seller'}`).join('; ')}. Religious-community production is not attested. ${PREVIEW_NOTICE}`
  );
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
    `Transactions are disabled in this preview. Published buyer-protection, returns, and customer-service terms must be displayed before live checkout is enabled. ${PREVIEW_NOTICE} Hebrew/Jewish goods are not invented.`
  );
}

async function loadMarketplace() {
  renderJourneyState('loading', 'Loading marketplace test mode…');
  const {response, payload} = await authorizedJson('/api/app/marketplace');
  if (!requireSession(response, payload)) return false;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'Marketplace test mode could not be loaded.');
    return false;
  }
  const listingForm = document.getElementById('listing-form');
  if (listingForm) listingForm.hidden = payload.can_write !== true;
  renderListings(payload);
  await loadListings();
  await loadVendorCatalog();
  await loadCommunityMerchandise();
  await loadBuyerProtections();
  const query = new URLSearchParams(location.search);
  if (query.get('listing_id')) await showListing(query.get('listing_id'));
  if (query.get('interest_id')) await showInterest(query.get('interest_id'));
  if (query.get('vendor_listing_id')) await showVendorItem(query.get('vendor_listing_id'));
  return true;
}

document.getElementById('listing-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const write = document.getElementById('listing-write');
  button.disabled = true;
  paintSurface(write, 'loading', 'Saving TEST_ONLY listing…');
  try {
    const outcome = await sandboxMarketplaceListingClient.submit(form.elements.title.value);
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      paintSurface(write, 'error', 'Enter a valid TEST_ONLY listing title of 160 characters or fewer.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      const message = outcome.response.status === 403
        ? outcome.payload?.error || 'TEST_ONLY listing writes stay Catholic sandbox-only.'
        : outcome.payload?.error || 'The TEST_ONLY listing could not be saved.';
      paintSurface(write, 'error', message);
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(write, 'error', LISTING_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.title} · ${outcome.receipt.status}. Payments off. Live selling off. Hebrew/Jewish goods are not invented.`;
    paintSurface(write, 'ready', confirmed);
    form.reset();
    try {
      const refreshed = await loadMarketplace();
      if (refreshed && outcome.receipt.listing_id) await showListing(outcome.receipt.listing_id);
      paintSurface(write, 'ready', confirmed);
      if (!refreshed) renderJourneyState('error', LISTING_REFRESH_MESSAGE);
    } catch {
      paintSurface(write, 'ready', confirmed);
      renderJourneyState('error', LISTING_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(write, 'error', LISTING_RECOVERY_MESSAGE);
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
      + `. ${PREVIEW_NOTICE}`
  );
  if (items[0]?.storefront_id) await showVendorSeller(items[0].storefront_id);
});

loadMarketplace();
