import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showModule(moduleId) {
  const panel = document.getElementById('module-result');
  paintSurface(panel, 'loading', 'Loading cyber learning module…');
  const {response, payload} = await authorizedJson(
    `/api/app/cyber-coach/module?module_id=${encodeURIComponent(moduleId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That cyber learning module could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.topic}. This does not guarantee a message is safe.`
  );
}

async function showGuidance(guidanceId) {
  const panel = document.getElementById('guidance-result');
  paintSurface(panel, 'loading', 'Loading cyber guidance…');
  const {response, payload} = await authorizedJson(
    `/api/app/cyber-coach/guide?guidance_id=${encodeURIComponent(guidanceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That cyber guidance could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.risk_level}. Automated account action is off.`
  );
}

async function showCheck(checkId) {
  const panel = document.getElementById('check-result');
  paintSurface(panel, 'loading', 'Loading cyber check…');
  const {response, payload} = await authorizedJson(
    `/api/app/cyber-coach/check?check_id=${encodeURIComponent(checkId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That cyber check could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.assessed_risk}. This does not guarantee a message is safe. Live email is off.`
  );
}

async function loadModules() {
  const panel = document.getElementById('module-list');
  paintSurface(panel, 'loading', 'Loading cyber learning modules…');
  const listed = await authorizedJson('/api/app/cyber-coach/modules');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Cyber learning modules could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-module-form');
  const guidanceForm = document.getElementById('publish-guidance-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (guidanceForm) guidanceForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published learning modules are listed. This does not guarantee a message is safe.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.topic}`).join('; ')
      + '. This does not guarantee a message is safe.'
  );
  if (items[0]?.module_id) await showModule(items[0].module_id);
}

async function loadGuidance() {
  const panel = document.getElementById('guidance-list');
  paintSurface(panel, 'loading', 'Loading cyber guidance…');
  const listed = await authorizedJson('/api/app/cyber-coach/guidance');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Cyber guidance could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published guidance is listed. This does not guarantee a message is safe.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.risk_level}`).join('; ')
      + '. Automated account action is off.'
  );
  if (items[0]?.guidance_id) await showGuidance(items[0].guidance_id);
}

async function loadChecks() {
  const panel = document.getElementById('check-list');
  paintSurface(panel, 'loading', 'Loading cyber checks…');
  const listed = await authorizedJson('/api/app/cyber-coach/checks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Cyber checks could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No message checks are listed. This does not guarantee a message is safe.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.assessed_risk}`).join('; ')
      + '. Live email is off.'
  );
  if (items[0]?.check_id) await showCheck(items[0].check_id);
}

async function loadCyberCoach() {
  renderJourneyState('loading', 'Loading cyber coach…');
  const listed = await authorizedJson('/api/app/cyber-coach/modules');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Cyber coach could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published learning modules yet. This does not guarantee a message is safe. Live email is off.'
      : 'Cyber coach loaded. This does not guarantee a message is safe. Live email is off.'
  );
  await loadModules();
  await loadGuidance();
  await loadChecks();
  const query = new URLSearchParams(location.search);
  if (query.get('module_id')) await showModule(query.get('module_id'));
  if (query.get('guidance_id')) await showGuidance(query.get('guidance_id'));
  if (query.get('check_id')) await showCheck(query.get('check_id'));
}

document.getElementById('publish-module-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('module-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing cyber learning module…');
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/modules', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cyc-module'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        summary: form.elements.summary.value,
        topic: form.elements.topic.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The cyber learning module could not be published.');
      return;
    }
    await loadCyberCoach();
    if (payload.module_id) await showModule(payload.module_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-guidance-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('guidance-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing cyber guidance…');
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/guidance', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cyc-guidance'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        risk_level: form.elements.risk_level.value,
        guidance_body: form.elements.guidance_body.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The cyber guidance could not be published.');
      return;
    }
    await loadGuidance();
    if (payload.guidance_id) await showGuidance(payload.guidance_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('check-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('check-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Assessing redacted excerpt…');
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/checks', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cyc-check'),
        channel: form.elements.channel.value,
        redacted_excerpt: form.elements.redacted_excerpt.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The cyber check could not be submitted.');
      return;
    }
    form.elements.redacted_excerpt.value = '';
    await loadChecks();
    if (payload.check_id) await showCheck(payload.check_id);
  } finally {
    button.disabled = false;
  }
});

loadCyberCoach();
