import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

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
  paintSurface(panel, 'loading', 'Loading support request…');
  const {response, payload} = await authorizedJson(
    `/api/app/support-toolkit/request?support_request_id=${encodeURIComponent(supportRequestId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That support request could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.region_code}. Dispatch is not promised. Live email is off.`
  );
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
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Support requests could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No support requests are listed. Dispatch is not promised.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.region_code}`).join('; ')
      + '. Live email is off. Anonymity is not promised.'
  );
  if (items[0]?.support_request_id) await showRequest(items[0].support_request_id);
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

document.getElementById('request-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('request-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting support request…');
  try {
    const {response, payload} = await authorizedJson('/api/app/support-toolkit/requests', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('pct-support'),
        region_code: form.elements.region_code.value,
        need_summary: form.elements.need_summary.value,
        preferred_contact: form.elements.preferred_contact.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The support request could not be submitted.');
      return;
    }
    form.elements.need_summary.value = '';
    await loadRequests();
    if (payload.support_request_id) await showRequest(payload.support_request_id);
  } finally {
    button.disabled = false;
  }
});

loadSupportToolkit();
