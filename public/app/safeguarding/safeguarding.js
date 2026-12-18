import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {createSandboxSafeguardingReportClient} from './sandbox-safeguarding-report.js';

const REPORT_RECOVERY_MESSAGE = 'The safeguarding report could not be confirmed. Choose Submit report again with the same details on this open page to recover the original request safely.';
const REPORT_REFRESH_MESSAGE = 'The safeguarding report was confirmed, but the portal could not be refreshed. The confirmed receipt is preserved below.';
const sandboxSafeguardingReportClient = createSandboxSafeguardingReportClient({request: authorizedJson});

async function showReport(reportId) {
  const panel = document.getElementById('report-result');
  if (!panel) return false;
  paintSurface(panel, 'loading', 'Loading safeguarding report…');
  const {response, payload} = await authorizedJson(
    `/api/app/safeguarding/report?report_id=${encodeURIComponent(reportId)}`
  );
  if (!requireSession(response, payload)) return false;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That safeguarding report could not be loaded.');
    return false;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.jurisdiction_code} · ${payload.concern_category} · ${payload.status}. Emergency dispatch is off. AI triage is off.`
  );
  const referralForm = document.getElementById('referral-form');
  if (referralForm && !referralForm.hidden) {
    referralForm.elements.report_id.value = payload.report_id;
  }
  return true;
}

async function showResource(resourceId) {
  const panel = document.getElementById('resource-result');
  paintSurface(panel, 'loading', 'Loading reporting resource…');
  const {response, payload} = await authorizedJson(
    `/api/app/safeguarding/resource?resource_id=${encodeURIComponent(resourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That reporting resource could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.jurisdiction_code}. This resource is informational and is not legal advice. File uploads remain disabled.`
  );
}

async function showReferral(referralId) {
  const panel = document.getElementById('referral-result');
  paintSurface(panel, 'loading', 'Loading safeguarding referral…');
  const {response, payload} = await authorizedJson(
    `/api/app/safeguarding/referral?referral_id=${encodeURIComponent(referralId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That safeguarding referral could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.partner_label} · ${payload.status}. AI triage is off. Live email is off.`
  );
}

async function loadReports() {
  const panel = document.getElementById('report-list');
  paintSurface(panel, 'loading', 'Loading safeguarding reports…');
  const listed = await authorizedJson('/api/app/safeguarding/reports');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Safeguarding reports could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-resource-form');
  const referralForm = document.getElementById('referral-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (referralForm) referralForm.hidden = !listed.payload.can_refer;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No safeguarding reports are listed. Emergency dispatch is off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.concern_category} · ${item.status}`).join('; ')
      + '. Emergency dispatch is off. AI triage is off.'
  );
  if (items[0]?.report_id) await showReport(items[0].report_id);
}

async function loadResources() {
  const panel = document.getElementById('resource-list');
  paintSurface(panel, 'loading', 'Loading reporting resources…');
  const listed = await authorizedJson('/api/app/safeguarding/resources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Reporting resources could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No reporting resources are currently listed. Contact the appropriate local authority or safeguarding office for current guidance.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.jurisdiction_code}`).join('; ')
      + '. Each resource is informational and does not provide legal advice.'
  );
  if (items[0]?.resource_id) await showResource(items[0].resource_id);
}

async function loadReferrals() {
  const panel = document.getElementById('referral-list');
  paintSurface(panel, 'loading', 'Loading safeguarding referrals…');
  const listed = await authorizedJson('/api/app/safeguarding/referrals');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Safeguarding referrals could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No safeguarding referrals are listed. AI triage is off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.partner_label} · ${item.status}`).join('; ')
      + '. AI triage is off.'
  );
  if (items[0]?.referral_id) await showReferral(items[0].referral_id);
}

async function loadSafeguarding() {
  renderJourneyState('loading', 'Loading safeguarding portal…');
  const listed = await authorizedJson('/api/app/safeguarding/reports');
  if (!requireSession(listed.response, listed.payload)) return false;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Safeguarding portal could not be loaded.');
    return false;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No safeguarding reports yet. Emergency dispatch is off. AI triage is off.'
      : 'Safeguarding portal loaded. Emergency dispatch is off. AI triage is off.'
  );
  await loadReports();
  await loadResources();
  await loadReferrals();
  const query = new URLSearchParams(location.search);
  if (query.get('report_id')) await showReport(query.get('report_id'));
  if (query.get('resource_id')) await showResource(query.get('resource_id'));
  if (query.get('referral_id')) await showReferral(query.get('referral_id'));
  return true;
}

document.getElementById('safeguarding-report-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('safeguarding-report-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/safeguarding/reports/open?concern_category=OTHER');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.concern_category === 'OTHER' && item?.immediate_danger_indicated === false && item?.emergency_response === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.emergency_response === false && payload.identity_verification?.enabled === false
        ? 'Visible reports keep the concern note hidden.'
        : (payload?.error || 'Visible reports could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('safeguarding-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/safeguarding/reports/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('report-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored safeguarding report read. The report, status token, concern, and account stay hidden. Emergency dispatch stays off. No file is uploaded.'
        : (payload?.error || 'The stored safeguarding report could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('report-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/safeguarding/reports/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('report-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Safeguarding report command read. The report, status token, concern, and account stay hidden. Emergency dispatch stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The safeguarding report command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('report-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('report-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting safeguarding report…');
  try {
    const outcome = await sandboxSafeguardingReportClient.submit(
      form.elements.jurisdiction_code.value,
      form.elements.concern_category.value,
      form.elements.concern_summary.value
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      paintSurface(panel, 'error', 'Enter a valid jurisdiction, concern category, and nonemergency summary of 800 characters or fewer.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      paintSurface(panel, 'error', outcome.payload?.error || 'The safeguarding report could not be submitted.');
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(panel, 'error', REPORT_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.jurisdiction_code} · ${outcome.receipt.concern_category} · ${outcome.receipt.status}. Emergency dispatch is off. AI triage is off. No file was uploaded.`;
    paintSurface(panel, 'ready', confirmed);
    form.elements.concern_summary.value = '';
    try {
      let refreshed = await loadSafeguarding();
      if (refreshed) refreshed = await showReport(outcome.receipt.report_id);
      paintSurface(panel, 'ready', confirmed);
      if (!refreshed) renderJourneyState('error', REPORT_REFRESH_MESSAGE);
    } catch {
      paintSurface(panel, 'ready', confirmed);
      renderJourneyState('error', REPORT_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(panel, 'error', REPORT_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('safeguarding-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('safeguarding-resource-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/safeguarding/resources/open?audience=PUBLIC');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.audience === 'PUBLIC' && item?.emergency_response === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.emergency_response === false && payload.identity_verification?.enabled === false
        ? 'Visible resources keep the summary hidden.'
        : (payload?.error || 'Visible resources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('safeguarding-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/safeguarding/resources/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored safeguarding resource read. The resource, slug, title, summary, address, and account stay hidden. No file is uploaded.'
        : (payload?.error || 'The stored safeguarding resource could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/safeguarding/resources/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Safeguarding resource command read. The resource, slug, title, summary, address, and account stay hidden. Emergency dispatch stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The safeguarding resource command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-resource-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('resource-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing reporting resource…');
  try {
    const {response, payload} = await authorizedJson('/api/app/safeguarding/resources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('safe-resource'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        audience: form.elements.audience.value,
        jurisdiction_code: form.elements.jurisdiction_code.value,
        summary: form.elements.summary.value,
        resource_url: form.elements.resource_url.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The reporting resource could not be published.');
      return;
    }
    await loadResources();
    if (payload.resource_id) await showResource(payload.resource_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('safeguarding-referral-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('safeguarding-referral-open-status');
  button.disabled = true;
  try {
    const referralStatus = form.elements.status.value;
    const query = referralStatus ? `?status=${encodeURIComponent(referralStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/safeguarding/referrals/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored safeguarding referrals listed. The partner and the note stay hidden.'
        : (payload?.error || 'Stored safeguarding referrals could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/safeguarding/referrals/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Safeguarding referral command read. The referral, report, partner, note, and account stay hidden. AI triage stays off. Emergency dispatch stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The safeguarding referral command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('referral-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording safeguarding referral…');
  try {
    const {response, payload} = await authorizedJson('/api/app/safeguarding/referrals', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('safe-referral'),
        report_id: form.elements.report_id.value,
        partner_label: form.elements.partner_label.value,
        referral_note: form.elements.referral_note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The safeguarding referral could not be recorded.');
      return;
    }
    form.elements.referral_note.value = '';
    await loadReferrals();
    if (payload.referral_id) await showReferral(payload.referral_id);
  } finally {
    button.disabled = false;
  }
});

loadSafeguarding();
