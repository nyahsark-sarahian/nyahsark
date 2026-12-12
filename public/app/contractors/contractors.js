import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

const storefrontForm = document.getElementById('storefront-form');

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

loadWorkspace();
