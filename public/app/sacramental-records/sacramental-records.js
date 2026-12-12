import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showCustodian(custodianId) {
  const panel = document.getElementById('custodian-result');
  paintSurface(panel, 'loading', 'Loading sacramental custodian…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacramental-records/custodian?custodian_id=${encodeURIComponent(custodianId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That sacramental custodian could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.display_name} · ${payload.region_code} · ${payload.register_coverage}. Person match is not returned. Register contents are not exposed.`
  );
  const requestForm = document.getElementById('request-form');
  if (requestForm) requestForm.elements.custodian_id.value = payload.custodian_id;
}

async function showRequest(recordRequestId) {
  const panel = document.getElementById('request-result');
  paintSurface(panel, 'loading', 'Loading certificate request…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacramental-records/request?record_request_id=${encodeURIComponent(recordRequestId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That certificate request could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.certificate_type} · ${payload.status} · ${payload.event_year}. Dispatch is not promised. Live KYC is off.`
  );
}

async function loadCustodians() {
  const panel = document.getElementById('custodian-list');
  paintSurface(panel, 'loading', 'Loading sacramental custodians…');
  const listed = await authorizedJson('/api/app/sacramental-records/custodians');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Sacramental custodians could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-custodian-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published custodians are listed. Person match is not returned.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.display_name} · ${item.register_coverage}`).join('; ')
      + '. Person match is not returned.'
  );
  if (items[0]?.custodian_id) await showCustodian(items[0].custodian_id);
}

async function loadRequests() {
  const panel = document.getElementById('request-list');
  paintSurface(panel, 'loading', 'Loading certificate requests…');
  const listed = await authorizedJson('/api/app/sacramental-records/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Certificate requests could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No certificate requests are listed. Dispatch is not promised.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.certificate_type} · ${item.status}`).join('; ')
      + '. Dispatch is not promised. Live KYC is off.'
  );
  if (items[0]?.record_request_id) await showRequest(items[0].record_request_id);
}

async function loadSacramentalRecords() {
  renderJourneyState('loading', 'Loading sacramental records…');
  const listed = await authorizedJson('/api/app/sacramental-records/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Sacramental records could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No certificate requests yet. Dispatch is not promised. Live KYC is off.'
      : 'Sacramental records loaded. Dispatch is not promised. Live KYC is off.'
  );
  await loadCustodians();
  await loadRequests();
  const query = new URLSearchParams(location.search);
  if (query.get('custodian_id')) await showCustodian(query.get('custodian_id'));
  if (query.get('record_request_id')) await showRequest(query.get('record_request_id'));
}

document.getElementById('publish-custodian-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('custodian-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing sacramental custodian…');
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-records/custodians', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sac-custodian'),
        public_slug: form.elements.public_slug.value,
        display_name: form.elements.display_name.value,
        diocese_label: form.elements.diocese_label.value,
        region_code: form.elements.region_code.value,
        register_coverage: form.elements.register_coverage.value,
        contact_summary: form.elements.contact_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The sacramental custodian could not be published.');
      return;
    }
    await loadCustodians();
    if (payload.custodian_id) await showCustodian(payload.custodian_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('request-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('request-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting certificate request…');
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-records/requests', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sac-request'),
        custodian_id: form.elements.custodian_id.value || undefined,
        certificate_type: form.elements.certificate_type.value,
        subject_given_name: form.elements.subject_given_name.value,
        subject_family_name: form.elements.subject_family_name.value,
        event_year: Number(form.elements.event_year.value),
        purpose_summary: form.elements.purpose_summary.value,
        authority_basis: form.elements.authority_basis.value,
        consent_version: form.elements.consent_version.value || 'sandbox-v1'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The certificate request could not be submitted.');
      return;
    }
    form.elements.purpose_summary.value = '';
    await loadSacramentalRecords();
    if (payload.record_request_id) await showRequest(payload.record_request_id);
  } finally {
    button.disabled = false;
  }
});

loadSacramentalRecords();
