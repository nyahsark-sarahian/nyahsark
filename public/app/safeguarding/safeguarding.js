import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showReport(reportId) {
  const panel = document.getElementById('report-result');
  paintSurface(panel, 'loading', 'Loading safeguarding report…');
  const {response, payload} = await authorizedJson(
    `/api/app/safeguarding/report?report_id=${encodeURIComponent(reportId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That safeguarding report could not be loaded.');
    return;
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
    `${payload.title} · ${payload.jurisdiction_code}. ${payload.legal_copy}. File uploaded is off.`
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
    paintSurface(panel, 'empty', 'No reporting resources are listed. Legal copy is a placeholder.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.jurisdiction_code}`).join('; ')
      + '. Legal copy is a placeholder.'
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
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Safeguarding portal could not be loaded.');
    return;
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
}

document.getElementById('report-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('report-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting safeguarding report…');
  try {
    const {response, payload} = await authorizedJson('/api/app/safeguarding/reports', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('safe-report'),
        jurisdiction_code: form.elements.jurisdiction_code.value,
        concern_category: form.elements.concern_category.value,
        concern_summary: form.elements.concern_summary.value,
        immediate_danger_indicated: false,
        safe_contact: 'IN_APP',
        consent_version: form.elements.consent_version.value || 'sandbox-v1'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The safeguarding report could not be submitted.');
      return;
    }
    form.elements.concern_summary.value = '';
    await loadSafeguarding();
    if (payload.report_id) await showReport(payload.report_id);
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
