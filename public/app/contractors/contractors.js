import {authorizedJson, paintSurface, renderJourneyState, requireSession} from '../journey.js';
import {createSandboxContractorApplicationClient} from './sandbox-contractor-application.js';
import {createSandboxContractorStorefrontClient} from './sandbox-contractor-storefront.js';
import {createSandboxContractorListingClient} from './sandbox-contractor-listing.js';
import {createSandboxContractorCustomizationClient} from './sandbox-contractor-customization.js';
import {createSandboxContractorAvailabilityClient} from './sandbox-contractor-availability.js';

const DRAFT_NOTICE = 'Draft review only. Publishing, photographs, pricing, identity verification, and payments remain disabled.';
const APPLICATION_RECOVERY_MESSAGE = 'The contractor application could not be confirmed. Choose Save sandbox application again with the same details on this open page to recover the original request safely.';
const APPLICATION_REFRESH_MESSAGE = 'The contractor application was confirmed, but the workspace could not be refreshed. The confirmed application remains shown below; reload this page to refresh the workspace.';
const STOREFRONT_RECOVERY_MESSAGE = 'The contractor storefront could not be confirmed. Choose Save sandbox storefront again with the same details on this open page to recover the original request safely.';
const STOREFRONT_REFRESH_MESSAGE = 'The contractor storefront was confirmed, but the workspace could not be refreshed. The confirmed storefront remains shown below; reload this page to refresh the workspace.';
const LISTING_RECOVERY_MESSAGE = 'The product description could not be confirmed. Choose Save sandbox description again with the same details on this open page to recover the original request safely.';
const LISTING_REFRESH_MESSAGE = 'The product description was confirmed, but the workspace could not be refreshed. The confirmed description remains shown below; reload this page to refresh the workspace.';
const CUSTOMIZATION_RECOVERY_MESSAGE = 'The customization offer could not be confirmed. Choose Save sandbox customization again with the same details on this open page to recover the original request safely.';
const CUSTOMIZATION_REFRESH_MESSAGE = 'The customization offer was confirmed, but the workspace could not be refreshed. The confirmed offer remains shown below; reload this page to refresh the workspace.';
const AVAILABILITY_RECOVERY_MESSAGE = 'The availability note could not be confirmed. Choose Save sandbox availability again with the same details on this open page to recover the original request safely.';
const AVAILABILITY_REFRESH_MESSAGE = 'The availability note was confirmed, but the workspace could not be refreshed. The confirmed availability remains shown below; reload this page to refresh the workspace.';

const storefrontForm = document.getElementById('storefront-form');
const listingForm = document.getElementById('listing-form');
const customizationForm = document.getElementById('customization-form');
const availabilityForm = document.getElementById('availability-form');
const sandboxContractorApplicationClient = createSandboxContractorApplicationClient({request: authorizedJson});
const sandboxContractorStorefrontClient = createSandboxContractorStorefrontClient({request: authorizedJson});
const sandboxContractorListingClient = createSandboxContractorListingClient({request: authorizedJson});
const sandboxContractorCustomizationClient = createSandboxContractorCustomizationClient({request: authorizedJson});
const sandboxContractorAvailabilityClient = createSandboxContractorAvailabilityClient({request: authorizedJson});

function applicationReceiptCopy(receipt) {
  return `${receipt.display_name} (${receipt.seller_type}, ${receipt.status}). ${DRAFT_NOTICE} Catholic attestation yes. Live KYC no. Live payment no. Hebrew inventory no. Faith inferred no.`;
}

function storefrontReceiptCopy(receipt) {
  return `${receipt.display_name} (/${receipt.slug}, ${receipt.status}). ${DRAFT_NOTICE} Published no. Live KYC no. Live payment no. Hebrew inventory no. Faith inferred no.`;
}

function listingReceiptCopy(receipt) {
  return `${receipt.title} (${receipt.status}). ${receipt.body} ${DRAFT_NOTICE} Published no. Photo uploaded no. Price set no. File uploaded no. Live KYC no. Live payment no. Hebrew inventory no. Faith inferred no.`;
}

function customizationReceiptCopy(receipt) {
  const lead = receipt.lead_time_days == null ? 'no lead time' : `${receipt.lead_time_days} days`;
  return `${receipt.summary} (${receipt.status}, ${lead}). ${DRAFT_NOTICE} Published no. Photo uploaded no. Price set no. File uploaded no. Live KYC no. Live payment no. Hebrew inventory no. Faith inferred no.`;
}

function availabilityReceiptCopy(receipt) {
  const note = receipt.note == null ? 'No private note.' : receipt.note;
  return `${receipt.availability_status} (${receipt.status}). ${note} ${DRAFT_NOTICE} Published no. Photo uploaded no. Price set no. File uploaded no. Stock counts off. Live KYC no. Live payment no. Hebrew inventory no. Faith inferred no.`;
}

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
    `${detail.payload.display_name} (${detail.payload.seller_type}, ${detail.payload.status}). ${DRAFT_NOTICE} Faith is never inferred.`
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
    `${detail.payload.display_name} (/${detail.payload.slug}, ${detail.payload.status}). ${DRAFT_NOTICE}`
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
    `${detail.payload.title} (${detail.payload.status}). ${detail.payload.body} ${DRAFT_NOTICE}`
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
    `${detail.payload.summary} (${detail.payload.status}, ${lead}). ${DRAFT_NOTICE}`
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
      + `. ${DRAFT_NOTICE}`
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
    `${detail.payload.availability_status} (${detail.payload.status}). ${DRAFT_NOTICE} Stock counts remain private.`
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
      + `. ${DRAFT_NOTICE} Stock counts remain private.`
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
      + `. ${DRAFT_NOTICE}`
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
      + `. ${DRAFT_NOTICE}`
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
      + `. ${DRAFT_NOTICE}`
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

document.getElementById('application-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/applications/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('application-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor application command read. The application, account, display name, and seller type stay hidden. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The contractor application command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('application-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('application-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/contractor/applications/open?status=APPLIED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const sellers = new Set(['MERCHANT', 'ARTIST']);
    const safe = items?.every((item) => item?.status === 'APPLIED' && sellers.has(item?.seller_type) && item?.storefront_key === 'CATHOLIC_CHRISTIAN' && item?.catholic_attestation === true && item?.kyc_live === false && item?.payments_enabled === false && item?.live === false && item?.hebrew_invented === false && item?.faith_inferred === false && item?.faith_scope === 'CATHOLIC' && item?.public === false && item?.file_uploaded === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.kyc_live === false && payload.payments_enabled === false && payload.identity_verification?.enabled === false
        ? 'Visible applications keep the display name hidden.'
        : (payload?.error || 'Visible applications could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('application-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/applications/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('application-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor application record read. The display name and the application stay hidden. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The contractor application record could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

const form = document.getElementById('application-form');
form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const outcome = await sandboxContractorApplicationClient.submit(
      String(data.get('display_name') || ''),
      String(data.get('seller_type') || ''),
      data.get('catholic_attestation') === 'on'
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      const message = 'Enter a valid display name, seller type, and Catholic marketplace attestation.';
      paintSurface(document.getElementById('application-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      const message = outcome.payload?.error || 'The contractor application could not be saved.';
      paintSurface(document.getElementById('application-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(document.getElementById('application-result'), 'error', APPLICATION_RECOVERY_MESSAGE);
      renderJourneyState('error', APPLICATION_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = applicationReceiptCopy(outcome.receipt);
    paintSurface(document.getElementById('application-result'), 'ready', confirmed);
    try {
      await loadWorkspace();
      paintSurface(document.getElementById('application-result'), 'ready', confirmed);
    } catch {
      paintSurface(document.getElementById('application-result'), 'ready', confirmed);
      renderJourneyState('error', APPLICATION_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('application-result'), 'error', APPLICATION_RECOVERY_MESSAGE);
    renderJourneyState('error', APPLICATION_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('storefront-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/storefronts/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('storefront-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor storefront command read. The storefront, application, account, display name, and slug stay hidden. It stays unpublished. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The contractor storefront command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('storefront-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('storefront-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/contractor/storefronts/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.published === false && item?.payments_enabled === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible storefronts keep the name hidden.'
        : (payload?.error || 'Visible storefronts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('storefront-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/storefronts/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('storefront-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor storefront record read. The display name, the slug, and the storefront stay hidden. It stays unpublished. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The contractor storefront record could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

storefrontForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(storefrontForm);
  const button = storefrontForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const outcome = await sandboxContractorStorefrontClient.submit(
      String(data.get('application_id') || ''),
      String(data.get('display_name') || ''),
      String(data.get('slug') || '')
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      const message = 'Enter a valid application, storefront display name, and lowercase storefront slug.';
      paintSurface(document.getElementById('storefront-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      const message = outcome.payload?.error || 'The contractor storefront could not be saved.';
      paintSurface(document.getElementById('storefront-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(document.getElementById('storefront-result'), 'error', STOREFRONT_RECOVERY_MESSAGE);
      renderJourneyState('error', STOREFRONT_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = storefrontReceiptCopy(outcome.receipt);
    paintSurface(document.getElementById('storefront-result'), 'ready', confirmed);
    try {
      await loadWorkspace();
      paintSurface(document.getElementById('storefront-result'), 'ready', confirmed);
    } catch {
      paintSurface(document.getElementById('storefront-result'), 'ready', confirmed);
      renderJourneyState('error', STOREFRONT_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('storefront-result'), 'error', STOREFRONT_RECOVERY_MESSAGE);
    renderJourneyState('error', STOREFRONT_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('listing-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/listings/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('listing-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor listing command read. The listing, storefront, account, title, and description stay hidden. No photograph was uploaded. No price was set. No file was uploaded. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The contractor listing command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('listing-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('listing-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/contractor/listings/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.published === false && item?.price_set === false && item?.photo_uploaded === false && item?.payments_enabled === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible listings keep the title hidden.'
        : (payload?.error || 'Visible listings could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('listing-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/listings/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('listing-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor listing record read. The title, the description, and the listing stay hidden. No photograph was uploaded. No price was set. It stays unpublished. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The contractor listing record could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

listingForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(listingForm);
  const button = listingForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const outcome = await sandboxContractorListingClient.submit(
      String(data.get('storefront_id') || ''),
      String(data.get('title') || ''),
      String(data.get('body') || '')
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      const message = 'Enter a valid storefront, product title, and private draft description.';
      paintSurface(document.getElementById('listing-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      const message = outcome.payload?.error || 'The product description could not be saved.';
      paintSurface(document.getElementById('listing-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(document.getElementById('listing-result'), 'error', LISTING_RECOVERY_MESSAGE);
      renderJourneyState('error', LISTING_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = listingReceiptCopy(outcome.receipt);
    paintSurface(document.getElementById('listing-result'), 'ready', confirmed);
    try {
      await loadWorkspace();
      paintSurface(document.getElementById('listing-result'), 'ready', confirmed);
    } catch {
      paintSurface(document.getElementById('listing-result'), 'ready', confirmed);
      renderJourneyState('error', LISTING_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('listing-result'), 'error', LISTING_RECOVERY_MESSAGE);
    renderJourneyState('error', LISTING_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('customization-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/customizations/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('customization-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor customization command read. The customization, listing, account, and summary stay hidden. No photograph was uploaded. No price was set. No file was uploaded. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The contractor customization command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('customization-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('customization-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/contractor/customizations/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && (item?.lead_time_days == null || (Number.isInteger(item.lead_time_days) && item.lead_time_days >= 1 && item.lead_time_days <= 365)) && item?.published === false && item?.price_set === false && item?.photo_uploaded === false && item?.payments_enabled === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible customizations keep the summary hidden.'
        : (payload?.error || 'Visible customizations could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('customization-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/customizations/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('customization-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor customization record read. The summary and the customization stay hidden. No photograph was uploaded. No price was set. It stays unpublished. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The contractor customization record could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

customizationForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(customizationForm);
  const button = customizationForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const outcome = await sandboxContractorCustomizationClient.submit(
      String(data.get('listing_id') || ''),
      String(data.get('summary') || ''),
      String(data.get('lead_time_days') || '')
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      const message = 'Enter a valid listing, customization summary, and optional lead time from 1 to 365 days.';
      paintSurface(document.getElementById('customization-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      const message = outcome.payload?.error || 'The customization offer could not be saved.';
      paintSurface(document.getElementById('customization-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(document.getElementById('customization-result'), 'error', CUSTOMIZATION_RECOVERY_MESSAGE);
      renderJourneyState('error', CUSTOMIZATION_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = customizationReceiptCopy(outcome.receipt);
    paintSurface(document.getElementById('customization-result'), 'ready', confirmed);
    try {
      await loadWorkspace();
      paintSurface(document.getElementById('customization-result'), 'ready', confirmed);
    } catch {
      paintSurface(document.getElementById('customization-result'), 'ready', confirmed);
      renderJourneyState('error', CUSTOMIZATION_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('customization-result'), 'error', CUSTOMIZATION_RECOVERY_MESSAGE);
    renderJourneyState('error', CUSTOMIZATION_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('availability-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/availabilities/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('availability-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor availability command read. The availability, listing, account, and note stay hidden. No photograph was uploaded. No price was set. No file was uploaded. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The contractor availability command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('availability-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('availability-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/contractor/availabilities/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && ['AVAILABLE', 'UNAVAILABLE', 'MADE_TO_ORDER'].includes(item?.availability_status) && item?.published === false && item?.price_set === false && item?.photo_uploaded === false && item?.payments_enabled === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible availability keeps the note hidden.'
        : (payload?.error || 'Visible availability could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('availability-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/contractor/availabilities/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('availability-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contractor availability record read. The note and the availability stay hidden. No photograph was uploaded. No price was set. No stock count was stored. It stays unpublished. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The contractor availability record could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

availabilityForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(availabilityForm);
  const button = availabilityForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const outcome = await sandboxContractorAvailabilityClient.submit(
      String(data.get('listing_id') || ''),
      String(data.get('availability_status') || ''),
      String(data.get('note') || '')
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      const message = 'Enter a valid listing, availability label, and optional private note.';
      paintSurface(document.getElementById('availability-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      const message = outcome.payload?.error || 'The availability note could not be saved.';
      paintSurface(document.getElementById('availability-result'), 'error', message);
      renderJourneyState('error', message);
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(document.getElementById('availability-result'), 'error', AVAILABILITY_RECOVERY_MESSAGE);
      renderJourneyState('error', AVAILABILITY_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = availabilityReceiptCopy(outcome.receipt);
    paintSurface(document.getElementById('availability-result'), 'ready', confirmed);
    try {
      await loadWorkspace();
      paintSurface(document.getElementById('availability-result'), 'ready', confirmed);
    } catch {
      paintSurface(document.getElementById('availability-result'), 'ready', confirmed);
      renderJourneyState('error', AVAILABILITY_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(document.getElementById('availability-result'), 'error', AVAILABILITY_RECOVERY_MESSAGE);
    renderJourneyState('error', AVAILABILITY_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

loadWorkspace();
