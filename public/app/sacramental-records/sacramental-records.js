import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {createSandboxSacramentalRecordRequestClient} from './sandbox-sacramental-record-request.js';

const REQUEST_RECOVERY_MESSAGE = 'The certificate request could not be confirmed. Choose Submit request again with the same details on this open page to recover the original request safely.';
const REQUEST_REFRESH_MESSAGE = 'The certificate request was confirmed, but the request list could not be refreshed. The confirmed receipt is preserved below.';
const sandboxSacramentalRecordRequestClient = createSandboxSacramentalRecordRequestClient({request: authorizedJson});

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
  if (!panel) return false;
  paintSurface(panel, 'loading', 'Loading certificate request…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacramental-records/request?record_request_id=${encodeURIComponent(recordRequestId)}`
  );
  if (!requireSession(response, payload)) return false;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That certificate request could not be loaded.');
    return false;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.certificate_type} · ${payload.status} · ${payload.event_year}. Dispatch is not promised. Live KYC is off.`
  );
  return true;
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
  if (!requireSession(listed.response, listed.payload)) return false;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Certificate requests could not be loaded.');
    return false;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No certificate requests are listed. Dispatch is not promised.');
    return true;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.certificate_type} · ${item.status}`).join('; ')
      + '. Dispatch is not promised. Live KYC is off.'
  );
  if (items[0]?.record_request_id) await showRequest(items[0].record_request_id);
  return true;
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

document.getElementById('custodian-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('custodian-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-records/custodians/open?register_coverage=BAPTISM');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.register_coverage === 'BAPTISM' && item?.kyc_live === false && item?.dispatch_promised === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible custodians keep the contact note hidden.'
        : (payload?.error || 'Visible custodians could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('custodian-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-records/custodians/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('custodian-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored sacramental custodian read. The custodian, slug, name, diocese, and contact stay hidden. Person match is not returned. Dispatch is not promised. No file is uploaded.'
        : (payload?.error || 'The stored sacramental custodian could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('custodian-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-records/custodians/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('custodian-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Custodian command read. The custodian, slug, name, diocese, contact, and account stay hidden. Person match is not returned. Dispatch is not promised. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The custodian command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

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

document.getElementById('record-request-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('record-request-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-records/requests/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['SUBMITTED', 'NEEDS_INFO', 'IN_REVIEW', 'FULFILLED', 'DECLINED', 'CANCELLED'].includes(item?.status) && item?.status === 'SUBMITTED' && ['BAPTISM', 'CONFIRMATION', 'MARRIAGE', 'DEATH', 'OTHER'].includes(item?.certificate_type) && ['SELF', 'PARENT_GUARDIAN', 'SPOUSE', 'LEGAL_REP', 'CLERGY', 'OTHER'].includes(item?.authority_basis) && item?.person_match_returned === false && item?.register_contents_exposed === false && item?.certificate_issued === false && item?.identity_verified === false && item?.dispatch_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible requests keep the names hidden.'
        : (payload?.error || 'Visible requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('record-request-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-records/requests/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored certificate request read. The request, names, purpose, consent, and account stay hidden. Register contents stay hidden. Dispatch is not promised. No file is uploaded.'
        : (payload?.error || 'The stored certificate request could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('record-request-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-records/requests/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Certificate request command read. The request, custodian, names, purpose, consent, and account stay hidden. Register contents stay hidden. Dispatch is not promised. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The certificate request command could not be opened.')
    );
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
    const outcome = await sandboxSacramentalRecordRequestClient.submit({
      custodianId: form.elements.custodian_id.value,
      certificateType: form.elements.certificate_type.value,
      subjectGivenName: form.elements.subject_given_name.value,
      subjectFamilyName: form.elements.subject_family_name.value,
      eventYear: form.elements.event_year.value,
      purposeSummary: form.elements.purpose_summary.value,
      authorityBasis: form.elements.authority_basis.value
    });
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      paintSurface(panel, 'error', 'Enter valid certificate details, names, event year, authority, and purpose before submitting.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      paintSurface(panel, 'error', outcome.payload?.error || 'The certificate request could not be submitted.');
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(panel, 'error', REQUEST_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.certificate_type} certificate request ${outcome.receipt.status} for event year ${outcome.receipt.event_year}. Dispatch is not promised. Live KYC and identity verification remain off.`;
    paintSurface(panel, 'ready', confirmed);
    form.elements.purpose_summary.value = '';
    try {
      let refreshed = await loadRequests();
      if (refreshed) refreshed = await showRequest(outcome.receipt.record_request_id);
      paintSurface(panel, 'ready', confirmed);
      if (!refreshed) renderJourneyState('error', REQUEST_REFRESH_MESSAGE);
    } catch {
      paintSurface(panel, 'ready', confirmed);
      renderJourneyState('error', REQUEST_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(panel, 'error', REQUEST_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

loadSacramentalRecords();
