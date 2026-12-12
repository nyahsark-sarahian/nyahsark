import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showFact(factId) {
  const panel = document.getElementById('fact-result');
  paintSurface(panel, 'loading', 'Loading accessibility fact…');
  const {response, payload} = await authorizedJson(
    `/api/app/accessibility/fact?fact_id=${encodeURIComponent(factId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That accessibility fact could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.feature_category} · ${payload.fact_summary}. Availability is not promised. File uploaded is off.`
  );
}

async function showMedia(mediaPublicId) {
  const panel = document.getElementById('media-result');
  paintSurface(panel, 'loading', 'Loading accessible media…');
  const {response, payload} = await authorizedJson(
    `/api/app/accessibility/media?media_public_id=${encodeURIComponent(mediaPublicId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That accessible media could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · captions ${payload.caption_status}, transcript ${payload.transcript_status}. media_ref is text. File uploaded is off.`
  );
}

async function showRequest(accommodationId) {
  const panel = document.getElementById('request-result');
  paintSurface(panel, 'loading', 'Loading accommodation request…');
  const {response, payload} = await authorizedJson(
    `/api/app/accessibility/request?accommodation_id=${encodeURIComponent(accommodationId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That accommodation request could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.need_summary}. Preferred contact ${payload.preferred_contact}. Availability is not promised.`
  );
}

async function loadParish(parishPublicId) {
  const panel = document.getElementById('fact-list');
  paintSurface(panel, 'loading', 'Loading parish accessibility facts…');
  const listed = await authorizedJson(
    `/api/app/accessibility/parish?parish_public_id=${encodeURIComponent(parishPublicId)}`
  );
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Parish accessibility facts could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-fact-form');
  const mediaForm = document.getElementById('publish-media-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (mediaForm) mediaForm.hidden = !listed.payload.can_publish;
  if (publishForm && listed.payload.can_publish && parishPublicId) {
    publishForm.elements.parish_public_id.value = parishPublicId;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No parish accessibility facts are listed. Availability is not promised.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.feature_category} · ${item.fact_summary}`).join('; ')
      + '. Availability is not promised. File uploaded is off.'
  );
  if (items[0]?.fact_id) await showFact(items[0].fact_id);
}

async function loadRequests() {
  const panel = document.getElementById('request-list');
  paintSurface(panel, 'loading', 'Loading accommodation requests…');
  const listed = await authorizedJson('/api/app/accessibility/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Accommodation requests could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No accommodation requests are listed. Availability is not promised.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.need_summary}`).join('; ')
      + '. Availability is not promised.'
  );
  if (items[0]?.accommodation_id) await showRequest(items[0].accommodation_id);
}

async function loadParishes() {
  const panel = document.getElementById('parish-directory');
  paintSurface(panel, 'loading', 'Loading participating parishes…');
  const listed = await authorizedJson('/api/app/accessibility/parishes');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Participating parishes could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No participating Catholic parishes are listed. Availability is not promised.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.parish_public_id).join('; ')
      + '. Availability is not promised. File uploaded is off.'
  );
}

async function loadCaptions() {
  const panel = document.getElementById('caption-catalog');
  paintSurface(panel, 'loading', 'Loading caption and transcript catalog…');
  const listed = await authorizedJson('/api/app/accessibility/captions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Caption catalog could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No caption or transcript metadata is listed. File uploaded is off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · captions ${item.caption_status}`).join('; ')
      + '. File uploaded is off.'
  );
  if (items[0]?.media_public_id) await showMedia(items[0].media_public_id);
}

async function loadAccessibility() {
  renderJourneyState('loading', 'Loading parish accessibility…');
  const listed = await authorizedJson('/api/app/accessibility/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Parish accessibility could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No accommodation requests yet. Availability is not promised. File uploaded is off.'
      : 'Parish accessibility loaded. Availability is not promised. File uploaded is off.'
  );
  await loadParishes();
  await loadCaptions();
  await loadRequests();
  const query = new URLSearchParams(location.search);
  if (query.get('parish_public_id')) {
    const parishForm = document.getElementById('parish-form');
    if (parishForm) parishForm.elements.parish_public_id.value = query.get('parish_public_id');
    await loadParish(query.get('parish_public_id'));
  }
  if (query.get('fact_id')) await showFact(query.get('fact_id'));
  if (query.get('media_public_id')) await showMedia(query.get('media_public_id'));
  if (query.get('accommodation_id')) await showRequest(query.get('accommodation_id'));
}

document.getElementById('parish-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await loadParish(form.elements.parish_public_id.value);
});

document.getElementById('publish-fact-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('fact-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing accessibility fact…');
  try {
    const {response, payload} = await authorizedJson('/api/app/accessibility/facts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('access-fact'),
        parish_public_id: form.elements.parish_public_id.value,
        feature_category: form.elements.feature_category.value,
        fact_summary: form.elements.fact_summary.value,
        limitations_note: form.elements.limitations_note.value,
        verified_on_date: form.elements.verified_on_date.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The accessibility fact could not be published.');
      return;
    }
    await loadParish(form.elements.parish_public_id.value);
    if (payload.fact_id) await showFact(payload.fact_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('media-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await showMedia(form.elements.media_public_id.value);
});

document.getElementById('publish-media-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('media-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing accessible media…');
  try {
    const {response, payload} = await authorizedJson('/api/app/accessibility/media', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('access-media'),
        media_public_id: form.elements.media_public_id.value,
        title: form.elements.title.value,
        language_tag: form.elements.language_tag.value,
        caption_status: form.elements.caption_status.value,
        transcript_status: form.elements.transcript_status.value,
        media_ref: form.elements.media_ref.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The accessible media could not be published.');
      return;
    }
    if (payload.media_public_id) await showMedia(payload.media_public_id);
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
    const {response, payload} = await authorizedJson('/api/app/accessibility/requests', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('access-req'),
        parish_public_id: form.elements.parish_public_id.value,
        need_summary: form.elements.need_summary.value,
        preferred_contact: 'IN_APP',
        consent_version: form.elements.consent_version.value || 'sandbox-v1'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The accommodation request could not be submitted.');
      return;
    }
    form.elements.need_summary.value = '';
    await loadRequests();
    if (payload.accommodation_id) await showRequest(payload.accommodation_id);
  } finally {
    button.disabled = false;
  }
});

loadAccessibility();
