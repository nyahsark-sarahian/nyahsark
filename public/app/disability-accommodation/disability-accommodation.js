import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showProfile(profileId) {
  const panel = document.getElementById('profile-result');
  paintSurface(panel, 'loading', 'Loading accessibility profile…');
  const {response, payload} = await authorizedJson(
    `/api/app/disability-accommodation/profile?profile_id=${encodeURIComponent(profileId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That accessibility profile could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Diagnosis is not captured.`);
}

async function showRequest(requestIdValue) {
  const panel = document.getElementById('request-result');
  paintSurface(panel, 'loading', 'Loading accommodation request…');
  const {response, payload} = await authorizedJson(
    `/api/app/disability-accommodation/request?accommodation_request_id=${encodeURIComponent(requestIdValue)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That accommodation request could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Software does not approve or deny.`);
}

async function showPlan(planId) {
  const panel = document.getElementById('plan-result');
  paintSurface(panel, 'loading', 'Loading accommodation plan…');
  const {response, payload} = await authorizedJson(
    `/api/app/disability-accommodation/plan?plan_id=${encodeURIComponent(planId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That accommodation plan could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.decision}. This is not autonomous theology.`);
}

async function showResource(resourceId) {
  const panel = document.getElementById('resource-result');
  paintSurface(panel, 'loading', 'Loading adapted resource…');
  const {response, payload} = await authorizedJson(
    `/api/app/disability-accommodation/resource?resource_id=${encodeURIComponent(resourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That adapted resource could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Rights-cleared text only.`);
}

async function loadProfiles() {
  const panel = document.getElementById('profile-list');
  paintSurface(panel, 'loading', 'Loading accessibility profiles…');
  const listed = await authorizedJson('/api/app/disability-accommodation/profiles');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Accessibility profiles could not be loaded.');
    return;
  }
  const canPublish = Boolean(listed.payload.can_publish);
  for (const id of ['plan-form', 'resource-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canPublish;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No accessibility profiles are listed. Diagnosis is not captured.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Diagnosis is not captured.');
  if (items[0]?.profile_id) await showProfile(items[0].profile_id);
}

async function loadRequests() {
  const panel = document.getElementById('request-list');
  paintSurface(panel, 'loading', 'Loading accommodation requests…');
  const listed = await authorizedJson('/api/app/disability-accommodation/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Accommodation requests could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No accommodation requests are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Software does not approve or deny.');
  if (items[0]?.accommodation_request_id) await showRequest(items[0].accommodation_request_id);
}

async function loadPlans() {
  const panel = document.getElementById('plan-list');
  paintSurface(panel, 'loading', 'Loading accommodation plans…');
  const listed = await authorizedJson('/api/app/disability-accommodation/plans');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Accommodation plans could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No accommodation plans are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.decision).join('; ') + '. This is not autonomous theology.');
  if (items[0]?.plan_id) await showPlan(items[0].plan_id);
}

async function loadResources() {
  const panel = document.getElementById('resource-list');
  paintSurface(panel, 'loading', 'Loading adapted resources…');
  const listed = await authorizedJson('/api/app/disability-accommodation/resources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Adapted resources could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No adapted resources are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Rights-cleared text only.');
  if (items[0]?.resource_id) await showResource(items[0].resource_id);
}

async function loadAccommodation() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading disability accommodation…',
    empty: 'Sign in to describe accessibility preferences. Diagnosis is not captured.',
    error: home.payload?.error || 'Disability accommodation could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadProfiles();
  await loadRequests();
  await loadPlans();
  await loadResources();
}

document.getElementById('accommodate-profile-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('accommodate-profile-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/profiles/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.diagnosis_captured === false && item?.private === true && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible profiles keep the preference hidden.'
        : (payload?.error || 'Visible profiles could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accommodate-profile-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/profiles/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('profile-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored accessibility profile read. The profile and preferences stay hidden. A diagnosis is not captured. The profile stays private.'
        : (payload?.error || 'The stored accessibility profile could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('profile-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/profiles/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('profile-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Profile command read. The profile and preferences stay hidden. Diagnosis was not captured.'
        : (payload?.error || 'The profile command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('profile-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('profile-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Saving accessibility profile…');
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/profiles', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('acc-prf'),
        preferences_summary: form.elements.preferences_summary.value,
        barriers_summary: form.elements.barriers_summary.value || 'None stated',
        consent: form.elements.consent.checked,
        consent_version: 'consent-v1'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The accessibility profile could not be saved.');
      return;
    }
    await loadProfiles();
    if (payload.profile_id) await showProfile(payload.profile_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accommodation-request-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('accommodation-request-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/requests/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.ai_decision === false && item?.diagnosis_captured === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible requests keep the summary hidden.'
        : (payload?.error || 'Visible requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accommodation-request-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/requests/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored accommodation request read. The summary stays hidden. A diagnosis is not recorded.'
        : (payload?.error || 'The stored accommodation request could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('request-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/requests/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Request command read. The request and summary stay hidden. Software did not decide.'
        : (payload?.error || 'The request command could not be opened.')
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
  paintSurface(panel, 'loading', 'Submitting accommodation request…');
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/requests', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('acc-req'),
        profile_id: form.elements.profile_id.value,
        org_id: form.elements.org_id.value,
        request_summary: form.elements.request_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The accommodation request could not be submitted.');
      return;
    }
    await loadRequests();
    if (payload.accommodation_request_id) await showRequest(payload.accommodation_request_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('plan-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/plans/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored accommodation plan read. The reason, timeline, plan, and request stay hidden. Software did not decide.'
        : (payload?.error || 'The stored accommodation plan could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accommodation-plan-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('accommodation-plan-open-status');
  button.disabled = true;
  try {
    const planStatus = form.elements.status.value;
    const query = planStatus ? `?status=${encodeURIComponent(planStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/plans/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored accommodation plans listed. The reason and timeline stay hidden.'
        : (payload?.error || 'Stored accommodation plans could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('plan-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/plans/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Plan command read. The plan and reason stay hidden. Software did not decide.'
        : (payload?.error || 'The plan command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('plan-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('plan-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording accommodation plan…');
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/plans', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('acc-pln'),
        accommodation_request_id: form.elements.accommodation_request_id.value,
        decision: form.elements.decision.value,
        reason_summary: form.elements.reason_summary.value,
        timeline_summary: form.elements.timeline_summary.value,
        autonomous: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The accommodation plan could not be recorded.');
      return;
    }
    await loadPlans();
    await loadRequests();
    if (payload.plan_id) await showPlan(payload.plan_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('appeal-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/appeals/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Appeal command read. The appeal reason stays hidden. Software did not decide.'
        : (payload?.error || 'The appeal command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('appeal-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('request-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting appeal…');
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/appeals', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('acc-apl'),
        accommodation_request_id: form.elements.accommodation_request_id.value,
        reason_summary: form.elements.reason_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The appeal could not be submitted.');
      return;
    }
    await loadRequests();
    if (payload.accommodation_request_id) await showRequest(payload.accommodation_request_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accommodate-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('accommodate-resource-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/resources/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.rights_status === 'CLEARED' && item?.diagnosis_captured === false && item?.ai_decision === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible resources keep the title hidden.'
        : (payload?.error || 'Visible resources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accommodate-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/resources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored adapted resource read. The resource, slug, and title stay hidden. Rights stay cleared. A diagnosis is not captured.'
        : (payload?.error || 'The stored adapted resource could not be read.')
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
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/disability-accommodation/resources/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resource command read. The resource, slug, and title stay hidden.'
        : (payload?.error || 'The resource command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('resource-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing adapted resource…');
  try {
    const {response, payload} = await authorizedJson('/api/app/disability-accommodation/resources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('acc-res'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        topic_label: form.elements.topic_label.value,
        format_label: form.elements.format_label.value,
        accessibility_metadata: form.elements.accessibility_metadata.value,
        version_label: 'v1',
        rights_status: 'CLEARED'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The adapted resource could not be published.');
      return;
    }
    await loadResources();
    if (payload.resource_id) await showResource(payload.resource_id);
  } finally {
    button.disabled = false;
  }
});

loadAccommodation();
