import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {createSandboxSupportRequestClient} from './sandbox-support-request.js';

const REQUEST_RECOVERY_MESSAGE = 'The support request could not be confirmed. Choose Submit request again with the same details on this open page to recover the original request safely.';
const REQUEST_REFRESH_MESSAGE = 'The support request was confirmed, but the request list could not be refreshed. The confirmed receipt is preserved below.';
const sandboxSupportRequestClient = createSandboxSupportRequestClient({request: authorizedJson});

async function showResource(resourceId) {
  const panel = document.getElementById('resource-result');
  paintSurface(panel, 'loading', 'Loading support toolkit resource…');
  const {response, payload} = await authorizedJson(
    `/api/app/support-toolkit/resource?resource_id=${encodeURIComponent(resourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That support toolkit resource could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.resource_kind}. Safety is not guaranteed.`
  );
}

async function showGuide(guideId) {
  const panel = document.getElementById('guide-result');
  paintSurface(panel, 'loading', 'Loading communication guide…');
  const {response, payload} = await authorizedJson(
    `/api/app/support-toolkit/guide?guide_id=${encodeURIComponent(guideId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That communication guide could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title}. This does not teach law evasion.`
  );
}

async function showRequest(supportRequestId) {
  const panel = document.getElementById('request-result');
  if (!panel) return false;
  paintSurface(panel, 'loading', 'Loading support request…');
  const {response, payload} = await authorizedJson(
    `/api/app/support-toolkit/request?support_request_id=${encodeURIComponent(supportRequestId)}`
  );
  if (!requireSession(response, payload)) return false;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That support request could not be loaded.');
    return false;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.region_code}. Dispatch is not promised. Live email is off.`
  );
  return true;
}

async function loadResources() {
  const panel = document.getElementById('resource-list');
  paintSurface(panel, 'loading', 'Loading support toolkit resources…');
  const listed = await authorizedJson('/api/app/support-toolkit/resources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Support toolkit resources could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-resource-form');
  const guideForm = document.getElementById('publish-guide-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (guideForm) guideForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published resources are listed. Safety is not guaranteed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.resource_kind}`).join('; ')
      + '. Safety is not guaranteed.'
  );
  if (items[0]?.resource_id) await showResource(items[0].resource_id);
}

async function loadGuides() {
  const panel = document.getElementById('guide-list');
  paintSurface(panel, 'loading', 'Loading communication guides…');
  const listed = await authorizedJson('/api/app/support-toolkit/guides');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Communication guides could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published communication guides are listed. This does not teach law evasion.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.title).join('; ')
      + '. This does not teach law evasion.'
  );
  if (items[0]?.guide_id) await showGuide(items[0].guide_id);
}

async function loadRequests() {
  const panel = document.getElementById('request-list');
  paintSurface(panel, 'loading', 'Loading support requests…');
  const listed = await authorizedJson('/api/app/support-toolkit/requests');
  if (!requireSession(listed.response, listed.payload)) return false;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Support requests could not be loaded.');
    return false;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No support requests are listed. Dispatch is not promised.');
    return true;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.region_code}`).join('; ')
      + '. Live email is off. Anonymity is not promised.'
  );
  if (items[0]?.support_request_id) await showRequest(items[0].support_request_id);
  return true;
}

async function loadSupportToolkit() {
  renderJourneyState('loading', 'Loading support toolkit…');
  const listed = await authorizedJson('/api/app/support-toolkit/resources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Support toolkit could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published resources yet. Safety is not guaranteed. Dispatch is not promised. Live email is off.'
      : 'Support toolkit loaded. Safety is not guaranteed. Dispatch is not promised. Live email is off.'
  );
  await loadResources();
  await loadGuides();
  await loadRequests();
  const query = new URLSearchParams(location.search);
  if (query.get('resource_id')) await showResource(query.get('resource_id'));
  if (query.get('guide_id')) await showGuide(query.get('guide_id'));
  if (query.get('support_request_id')) await showRequest(query.get('support_request_id'));
}

document.getElementById('toolkit-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('toolkit-resource-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/support-toolkit/resources/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && ['PRAYER', 'SCRIPTURE', 'SAFETY', 'CONTACT', 'OTHER'].includes(item?.resource_kind) && (item?.discreet_mode === true || item?.discreet_mode === false) && item?.safety_guaranteed === false && item?.anonymity_promised === false && item?.dispatch_promised === false && item?.law_evasion === false && item?.can_publish === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible toolkit resources keep the title hidden.'
        : (payload?.error || 'Visible toolkit resources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('toolkit-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/support-toolkit/resources/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored toolkit resource read. The resource, slug, title, and summary stay hidden. Safety is not guaranteed. Dispatch is not promised. Anonymity is not promised. No file is uploaded.'
        : (payload?.error || 'The stored toolkit resource could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/support-toolkit/resources/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resource command read. The resource, slug, title, summary, and account stay hidden. Safety is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The resource command could not be opened.')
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
  paintSurface(panel, 'loading', 'Publishing support toolkit resource…');
  try {
    const {response, payload} = await authorizedJson('/api/app/support-toolkit/resources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('pct-resource'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        summary: form.elements.summary.value,
        resource_kind: form.elements.resource_kind.value,
        discreet_mode: form.elements.discreet_mode.value === 'true'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The support toolkit resource could not be published.');
      return;
    }
    await loadSupportToolkit();
    if (payload.resource_id) await showResource(payload.resource_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('toolkit-guide-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('toolkit-guide-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/support-toolkit/guides/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && item?.law_evasion === false && item?.safety_guaranteed === false && item?.anonymity_promised === false && item?.dispatch_promised === false && item?.can_publish === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible guides keep the text hidden.'
        : (payload?.error || 'Visible guides could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('toolkit-guide-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/support-toolkit/guides/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('guide-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored communication guide read. The guide, slug, title, summary, and body stay hidden. Law evasion stays off. Safety is not guaranteed. No file is uploaded.'
        : (payload?.error || 'The stored communication guide could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('guide-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/support-toolkit/guides/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('guide-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Guide command read. The guide, slug, title, summary, body, and account stay hidden. Law evasion stays off. Safety is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The guide command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-guide-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('guide-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing communication guide…');
  try {
    const {response, payload} = await authorizedJson('/api/app/support-toolkit/guides', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('pct-guide'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        summary: form.elements.summary.value,
        guide_body: form.elements.guide_body.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The communication guide could not be published.');
      return;
    }
    await loadGuides();
    if (payload.guide_id) await showGuide(payload.guide_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('toolkit-support-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('toolkit-support-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/support-toolkit/requests/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['SUBMITTED', 'REVIEWING', 'ROUTED', 'CLOSED'].includes(item?.status) && item?.status === 'SUBMITTED' && item?.anonymous_allowed === false && item?.safety_guaranteed === false && item?.anonymity_promised === false && item?.dispatch_promised === false && item?.law_evasion === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible requests keep the need hidden.'
        : (payload?.error || 'Visible requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('toolkit-support-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/support-toolkit/requests/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored support request read. The request, the requester, and the need stay hidden. Anonymity is not promised. Safety is not guaranteed. No file is uploaded.'
        : (payload?.error || 'The stored support request could not be read.')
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/support-toolkit/requests/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Support request command read. The support request, requester, and need summary stay hidden. This submitted request is not a published guide. Safety is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The support request command could not be opened.')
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
  paintSurface(panel, 'loading', 'Submitting support request…');
  try {
    const outcome = await sandboxSupportRequestClient.submit(
      form.elements.region_code.value,
      form.elements.need_summary.value
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      paintSurface(panel, 'error', 'Enter a valid region and an identified in-app need summary of 400 characters or fewer.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      paintSurface(panel, 'error', outcome.payload?.error || 'The support request could not be submitted.');
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(panel, 'error', REQUEST_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.status} · ${outcome.receipt.region_code}. Contact remains IN_APP. Safety and anonymity are not guaranteed; dispatch and live email remain off.`;
    paintSurface(panel, 'ready', confirmed);
    form.elements.need_summary.value = '';
    try {
      let refreshed = await loadRequests();
      if (refreshed) refreshed = await showRequest(outcome.receipt.support_request_id);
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

loadSupportToolkit();
