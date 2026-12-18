import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {createSandboxAccommodationRequestClient} from './sandbox-accommodation-request.js';

const REQUEST_RECOVERY_MESSAGE = 'The accommodation request could not be confirmed. Choose Submit request again with the same details on this open page to recover the original request safely.';
const REQUEST_REFRESH_MESSAGE = 'The accommodation request was confirmed, but the request list could not be refreshed. The confirmed receipt is preserved below.';
const sandboxAccommodationRequestClient = createSandboxAccommodationRequestClient({request: authorizedJson});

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
  if (!panel) return false;
  paintSurface(panel, 'loading', 'Loading accommodation request…');
  const {response, payload} = await authorizedJson(
    `/api/app/accessibility/request?accommodation_id=${encodeURIComponent(accommodationId)}`
  );
  if (!requireSession(response, payload)) return false;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That accommodation request could not be loaded.');
    return false;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.need_summary}. Preferred contact ${payload.preferred_contact}. Availability is not promised.`
  );
  return true;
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
  if (!requireSession(listed.response, listed.payload)) return false;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Accommodation requests could not be loaded.');
    return false;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No accommodation requests are listed. Availability is not promised.');
    return true;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.need_summary}`).join('; ')
      + '. Availability is not promised.'
  );
  if (items[0]?.accommodation_id) await showRequest(items[0].accommodation_id);
  return true;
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

document.getElementById('fact-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('fact-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/accessibility/facts/open?parish_public_id=acc-parish-01&feature_category=ENTRANCE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.feature_category === 'ENTRANCE' && item?.file_uploaded === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible parish facts keep the summary hidden.'
        : (payload?.error || 'Visible parish facts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fact-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/accessibility/facts/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('fact-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored accessibility fact read. The fact, parish, summary, and limitations stay hidden. No file is uploaded.'
        : (payload?.error || 'The stored accessibility fact could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fact-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/accessibility/facts/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('fact-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Accessibility fact command read. The fact, parish, summary, limitations, and content hash stay hidden. No file was uploaded. Availability is not promised. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The accessibility fact command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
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

document.getElementById('media-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('media-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/accessibility/captions/open?caption_status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.caption_status === 'PUBLISHED' && item?.file_uploaded === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible captions keep the title hidden.'
        : (payload?.error || 'Visible captions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('media-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('media-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/accessibility/media/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && ['NONE', 'DRAFT', 'PUBLISHED'].includes(item?.caption_status) && ['NONE', 'DRAFT', 'PUBLISHED'].includes(item?.transcript_status) && item?.availability_promised === false && item?.file_uploaded === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible media keeps the title hidden.'
        : (payload?.error || 'Visible media could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('media-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/accessibility/media/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('caption-catalog'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored accessible media read. The title, media reference, and media id stay hidden. No file is uploaded.'
        : (payload?.error || 'The stored accessible media could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('media-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/accessibility/media/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('caption-catalog'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Caption command read. The media, title, media reference, and content hash stay hidden. No file was uploaded. Live storage stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The caption command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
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

document.getElementById('accommodation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('accommodation-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/accessibility/requests/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.availability_promised === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible accommodation requests keep the need note hidden.'
        : (payload?.error || 'Visible accommodation requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accommodation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/accessibility/requests/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored accommodation request read. The request, parish, need, consent, and account stay hidden. Contact stays in the app. Availability is not promised. No file is uploaded.'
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/accessibility/requests/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Accommodation command read. The request, parish, need, consent, and account stay hidden. Contact stays in the app. Availability is not promised. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The accommodation command could not be opened.')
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
    const outcome = await sandboxAccommodationRequestClient.submit(
      form.elements.parish_public_id.value,
      form.elements.need_summary.value
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      paintSurface(panel, 'error', 'Enter a valid Catholic parish public id and need summary of 400 characters or fewer.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      paintSurface(panel, 'error', outcome.payload?.error || 'The accommodation request could not be submitted.');
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(panel, 'error', REQUEST_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.status} for ${outcome.receipt.parish_public_id}. Preferred contact IN_APP. Availability is not promised. No file was uploaded and live storage is off.`;
    paintSurface(panel, 'ready', confirmed);
    form.elements.need_summary.value = '';
    try {
      let refreshed = await loadRequests();
      if (refreshed) refreshed = await showRequest(outcome.receipt.accommodation_id);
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

loadAccessibility();
