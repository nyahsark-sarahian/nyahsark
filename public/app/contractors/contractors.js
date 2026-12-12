import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

const storefrontForm = document.getElementById('storefront-form');
const listingForm = document.getElementById('listing-form');
const customizationForm = document.getElementById('customization-form');
const availabilityForm = document.getElementById('availability-form');

async function openApplication(applicationId) {
  const panel = document.getElementById('application-result');
  paintSurface(panel, 'loading', 'Loading contractor application…');
  const detail = await authorizedJson(
    `/api/app/contractor/application?application_id=${encodeURIComponent(applicationId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Contractor application could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.display_name} (${detail.payload.seller_type}, ${detail.payload.status}). Counsel copy: ${detail.payload.counsel_copy}. Live KYC no. Live payment no. Faith is never inferred.`
  );
}

async function openStorefront(storefrontId) {
  const panel = document.getElementById('storefront-result');
  paintSurface(panel, 'loading', 'Loading contractor storefront…');
  const detail = await authorizedJson(
    `/api/app/contractor/storefront?storefront_id=${encodeURIComponent(storefrontId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Contractor storefront could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.display_name} (/${detail.payload.slug}, ${detail.payload.status}). Counsel copy: ${detail.payload.counsel_copy}. Published no. Live KYC no. Live payment no.`
  );
}

async function openListing(listingId) {
  const panel = document.getElementById('listing-result');
  paintSurface(panel, 'loading', 'Loading product description…');
  const detail = await authorizedJson(
    `/api/app/contractor/listing?listing_id=${encodeURIComponent(listingId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Product description could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.title} (${detail.payload.status}). ${detail.payload.body} Counsel copy: ${detail.payload.counsel_copy}. Photo no. Price no. Live KYC no. Live payment no.`
  );
}

async function openCustomization(customizationId) {
  const panel = document.getElementById('customization-result');
  paintSurface(panel, 'loading', 'Loading customization offer…');
  const detail = await authorizedJson(
    `/api/app/contractor/customization?customization_id=${encodeURIComponent(customizationId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Customization offer could not be loaded.');
    return;
  }
  const lead = detail.payload.lead_time_days == null ? 'no lead time' : `${detail.payload.lead_time_days} days`;
  paintSurface(
    panel,
    'ready',
    `${detail.payload.summary} (${detail.payload.status}, ${lead}). Counsel copy: ${detail.payload.counsel_copy}. Photo no. Price no. Live KYC no. Live payment no.`
  );
}

async function loadCustomizations() {
  const listed = await authorizedJson('/api/app/contractor/customizations');
  if (!requireSession(listed.response, listed.payload)) return;
  const listPanel = document.getElementById('customization-list');
  if (!listed.response.ok) {
    paintSurface(listPanel, 'error', listed.payload?.error || 'Customization offers could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(listPanel, 'empty', 'No customization offer is on file. Photos and prices stay off.');
    return;
  }
  paintSurface(
    listPanel,
    'ready',
    items.map((item) => `${item.summary} (${item.status})`).join('; ')
      + '. Counsel copy is COUNSEL_COPY_PLACEHOLDER. Photo no. Price no.'
  );
  if (items[0]?.customization_id) await openCustomization(items[0].customization_id);
}

async function openAvailability(availabilityId) {
  const panel = document.getElementById('availability-result');
  paintSurface(panel, 'loading', 'Loading availability…');
  const detail = await authorizedJson(
    `/api/app/contractor/availability?availability_id=${encodeURIComponent(availabilityId)}`
  );
  if (!requireSession(detail.response, detail.payload)) return;
  if (!detail.response.ok) {
    paintSurface(panel, 'error', detail.payload?.error || 'Availability could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${detail.payload.availability_status} (${detail.payload.status}). Counsel copy: ${detail.payload.counsel_copy}. Photo no. Price no. Stock no. Live KYC no. Live payment no.`
  );
}

async function loadAvailability() {
  const listed = await authorizedJson('/api/app/contractor/availabilities');
  if (!requireSession(listed.response, listed.payload)) return;
  const listPanel = document.getElementById('availability-list');
  if (!listed.response.ok) {
    paintSurface(listPanel, 'error', listed.payload?.error || 'Availability could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(listPanel, 'empty', 'No availability note is on file. Photos, prices, and stock counts stay off.');
    return;
  }
  paintSurface(
    listPanel,
    'ready',
    items.map((item) => `${item.availability_status} (${item.status})`).join('; ')
      + '. Counsel copy is COUNSEL_COPY_PLACEHOLDER. Photo no. Price no. Stock no.'
  );
  if (items[0]?.availability_id) await openAvailability(items[0].availability_id);
}

async function loadListings() {
  const listed = await authorizedJson('/api/app/contractor/listings');
  if (!requireSession(listed.response, listed.payload)) return [];
  const listPanel = document.getElementById('listing-list');
  if (!listed.response.ok) {
    paintSurface(listPanel, 'error', listed.payload?.error || 'Product descriptions could not be loaded.');
    return [];
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(listPanel, 'empty', 'No product description is on file. Photos and prices stay off.');
    return [];
  }
  paintSurface(
    listPanel,
    'ready',
    items.map((item) => `${item.title} (${item.status})`).join('; ')
      + '. Counsel copy is COUNSEL_COPY_PLACEHOLDER. Photo no. Price no.'
  );
  if (items[0]?.listing_id) await openListing(items[0].listing_id);
  return items;
}

async function loadStorefronts(applicationId) {
  const listed = await authorizedJson('/api/app/contractor/storefronts');
  if (!requireSession(listed.response, listed.payload)) return;
  const listPanel = document.getElementById('storefront-list');
  if (!listed.response.ok) {
    paintSurface(listPanel, 'error', listed.payload?.error || 'Contractor storefronts could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(listPanel, 'empty', 'No individual storefront is on file. Live KYC is off. Live payment is off.');
    return;
  }
  paintSurface(
    listPanel,
    'ready',
    items.map((item) => `${item.display_name} (/${item.slug}, ${item.status})`).join('; ')
      + '. Counsel copy is COUNSEL_COPY_PLACEHOLDER. Published no. Live KYC no. Live payment no.'
  );
  if (items[0]?.storefront_id) await openStorefront(items[0].storefront_id);
}

async function loadWorkspace() {
  renderJourneyState('loading', 'Loading contractor qualification…');
  const listed = await authorizedJson('/api/app/contractor/applications');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Contractor qualification could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  const listPanel = document.getElementById('application-list');
  if (storefrontForm) storefrontForm.hidden = !items.length;
  if (storefrontForm?.elements.application_id) {
    storefrontForm.elements.application_id.value = items[0]?.application_id || '';
  }
  if (!items.length) {
    paintSurface(listPanel, 'empty', 'No contractor application is on file. Live KYC is off.');
    paintSurface(
      document.getElementById('storefront-list'),
      'empty',
      'No individual storefront is on file. Live KYC is off. Live payment is off.'
    );
    if (listingForm) listingForm.hidden = true;
    if (customizationForm) customizationForm.hidden = true;
    if (availabilityForm) availabilityForm.hidden = true;
    paintSurface(
      document.getElementById('listing-list'),
      'empty',
      'No product description is on file. Photos and prices stay off.'
    );
    paintSurface(
      document.getElementById('customization-list'),
      'empty',
      'No customization offer is on file. Photos and prices stay off.'
    );
    paintSurface(
      document.getElementById('availability-list'),
      'empty',
      'No availability note is on file. Photos, prices, and stock counts stay off.'
    );
    renderJourneyState('empty', 'No contractor application is on file. Live KYC is off. Live payment is off.');
    return;
  }
  paintSurface(
    listPanel,
    'ready',
    items.map((item) => `${item.display_name} (${item.seller_type}, ${item.status})`).join('; ')
      + '. Counsel copy is COUNSEL_COPY_PLACEHOLDER. Live KYC no. Live payment no.'
  );
  renderJourneyState(
    'ready',
    `${items.length} sandbox contractor application${items.length === 1 ? '' : 's'}. Live KYC no. Live payment no.`
  );
  if (items[0]?.application_id) await openApplication(items[0].application_id);
  await loadStorefronts(items[0]?.application_id);
  const storefronts = await authorizedJson('/api/app/contractor/storefronts');
  if (!requireSession(storefronts.response, storefronts.payload)) return;
  const storefrontItems = storefronts.payload?.items || [];
  if (listingForm) listingForm.hidden = !storefrontItems.length;
  if (listingForm?.elements.storefront_id) {
    listingForm.elements.storefront_id.value = storefrontItems[0]?.storefront_id || '';
  }
  const listingItems = await loadListings();
  if (customizationForm) customizationForm.hidden = !listingItems.length;
  if (customizationForm?.elements.listing_id) {
    customizationForm.elements.listing_id.value = listingItems[0]?.listing_id || '';
  }
  if (availabilityForm) availabilityForm.hidden = !listingItems.length;
  if (availabilityForm?.elements.listing_id) {
    availabilityForm.elements.listing_id.value = listingItems[0]?.listing_id || '';
  }
  await loadCustomizations();
  await loadAvailability();
}

const form = document.getElementById('application-form');
form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const {response, payload} = await authorizedJson('/api/app/contractor/applications', {
    method: 'POST',
    body: JSON.stringify({
      request_id: requestId('contractor-apply'),
      display_name: String(data.get('display_name') || ''),
      seller_type: String(data.get('seller_type') || ''),
      catholic_attestation: data.get('catholic_attestation') === 'on'
    })
  });
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The contractor application could not be saved.');
    return;
  }
  await loadWorkspace();
  if (payload.application_id) await openApplication(payload.application_id);
});

storefrontForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(storefrontForm);
  const {response, payload} = await authorizedJson('/api/app/contractor/storefronts', {
    method: 'POST',
    body: JSON.stringify({
      request_id: requestId('contractor-storefront'),
      application_id: String(data.get('application_id') || ''),
      display_name: String(data.get('display_name') || ''),
      slug: String(data.get('slug') || '')
    })
  });
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The contractor storefront could not be saved.');
    return;
  }
  await loadWorkspace();
  if (payload.storefront_id) await openStorefront(payload.storefront_id);
});

listingForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(listingForm);
  const {response, payload} = await authorizedJson('/api/app/contractor/listings', {
    method: 'POST',
    body: JSON.stringify({
      request_id: requestId('contractor-listing'),
      storefront_id: String(data.get('storefront_id') || ''),
      title: String(data.get('title') || ''),
      body: String(data.get('body') || '')
    })
  });
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The product description could not be saved.');
    return;
  }
  await loadWorkspace();
  if (payload.listing_id) await openListing(payload.listing_id);
});

customizationForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(customizationForm);
  const leadTime = String(data.get('lead_time_days') || '').trim();
  const {response, payload} = await authorizedJson('/api/app/contractor/customizations', {
    method: 'POST',
    body: JSON.stringify({
      request_id: requestId('contractor-customization'),
      listing_id: String(data.get('listing_id') || ''),
      summary: String(data.get('summary') || ''),
      lead_time_days: leadTime ? Number(leadTime) : undefined
    })
  });
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The customization offer could not be saved.');
    return;
  }
  await loadWorkspace();
  if (payload.customization_id) await openCustomization(payload.customization_id);
});

availabilityForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(availabilityForm);
  const {response, payload} = await authorizedJson('/api/app/contractor/availabilities', {
    method: 'POST',
    body: JSON.stringify({
      request_id: requestId('contractor-availability'),
      listing_id: String(data.get('listing_id') || ''),
      availability_status: String(data.get('availability_status') || ''),
      note: String(data.get('note') || '')
    })
  });
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    renderJourneyState('error', payload?.error || 'The availability note could not be saved.');
    return;
  }
  await loadWorkspace();
  if (payload.availability_id) await openAvailability(payload.availability_id);
});

loadWorkspace();
