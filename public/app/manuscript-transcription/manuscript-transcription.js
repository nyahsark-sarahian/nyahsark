import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setForms(canCurate) {
  for (const id of ['work-form', 'page-form', 'transcription-form', 'verify-form', 'translation-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canCurate;
  }
}

async function showOne(path, panelId, errorCopy, readyCopy) {
  const panel = document.getElementById(panelId);
  paintSurface(panel, 'loading', 'Loading…');
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || errorCopy);
    return;
  }
  paintSurface(panel, 'ready', readyCopy(payload));
}

async function loadList(path, panelId, emptyCopy, readyCopy, firstId, show) {
  const panel = document.getElementById(panelId);
  paintSurface(panel, 'loading', 'Loading…');
  const listed = await authorizedJson(path);
  if (!requireSession(listed.response, listed.payload)) return listed;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'The list could not be loaded.');
    return listed;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', emptyCopy);
    return listed;
  }
  paintSurface(panel, 'ready', readyCopy(items));
  if (items[0]?.[firstId] && show) await show(items[0][firstId]);
  return listed;
}

async function loadManuscripts() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading manuscript transcription…',
    empty: 'Sign in to read unaltered manuscript metadata. Source files are never stored.',
    error: home.payload?.error || 'Manuscript transcription could not be loaded.'
  });
  if (!home.response.ok) return;
  const works = await loadList(
    '/api/app/manuscript-transcription/works',
    'work-list',
    'No manuscripts are listed. Source files stay unaltered.',
    (items) => items.map((item) => item.title).join('; ') + '. Source files stay unaltered.',
    'manuscript_id',
    (id) => showOne(`/api/app/manuscript-transcription/work?manuscript_id=${encodeURIComponent(id)}`, 'work-result', 'That manuscript could not be loaded.', (p) => `${p.status}. Source files stay unaltered.`)
  );
  setForms(Boolean(works?.payload?.can_curate));
  await loadList(
    '/api/app/manuscript-transcription/pages',
    'page-list',
    'No pages are listed. Vault bytes are not stored.',
    (items) => items.map((item) => item.page_order).join('; ') + '. Vault bytes are not stored.',
    'page_id',
    (id) => showOne(`/api/app/manuscript-transcription/page?page_id=${encodeURIComponent(id)}`, 'page-result', 'That page could not be loaded.', (p) => `${p.status}. Vault bytes are not stored.`)
  );
  await loadList(
    '/api/app/manuscript-transcription/transcriptions',
    'transcription-list',
    'No transcriptions are listed. Machine text is suggestion-only.',
    (items) => items.map((item) => item.status).join('; ') + '. Machine text is suggestion-only.',
    'transcription_id',
    (id) => showOne(`/api/app/manuscript-transcription/transcription?transcription_id=${encodeURIComponent(id)}`, 'transcription-result', 'That transcription could not be loaded.', (p) => `${p.status}. Machine text is suggestion-only.`)
  );
  await loadList(
    '/api/app/manuscript-transcription/translations',
    'translation-list',
    'No translations are listed. Human review is required.',
    (items) => items.map((item) => item.language_label).join('; ') + '. Human review is required.',
    'translation_id',
    (id) => showOne(`/api/app/manuscript-transcription/translation?translation_id=${encodeURIComponent(id)}`, 'translation-result', 'That translation could not be loaded.', (p) => `${p.status}. Human review is required.`)
  );
}

async function postForm(form, path, body, resultId, loadingCopy, errorCopy, show, idKey) {
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById(resultId);
  button.disabled = true;
  paintSurface(panel, 'loading', loadingCopy);
  try {
    const {response, payload} = await authorizedJson(path, {method: 'POST', body: JSON.stringify(body)});
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || errorCopy);
      return;
    }
    await loadManuscripts();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('manuscript-work-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('manuscript-work-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/manuscript-transcription/works/open?status=INGESTING');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'INGESTING' && item?.source_altered === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible manuscripts keep the title hidden.'
        : (payload?.error || 'Visible manuscripts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('manuscript-work-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/works/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored manuscript read. The source stays unaltered. The manuscript, title, rights, and provenance stay hidden.'
        : (payload?.error || 'The stored manuscript could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const manuscriptRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/works/command?request_id=${encodeURIComponent(manuscriptRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Manuscript command read. The provenance stays hidden. The source stays unaltered.'
        : (payload?.error || 'The manuscript command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/manuscript-transcription/works', {
    request_id: requestId('mss-wrk'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    rights_label: form.elements.rights_label.value,
    provenance_label: form.elements.provenance_label.value
  }, 'work-result', 'Ingesting manuscript…', 'The manuscript could not be ingested.',
  (id) => showOne(`/api/app/manuscript-transcription/work?manuscript_id=${encodeURIComponent(id)}`, 'work-result', 'That manuscript could not be loaded.', (p) => `${p.status}. Source files stay unaltered.`),
  'manuscript_id');
});

document.getElementById('manuscript-page-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('manuscript-page-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/manuscript-transcription/pages/open?status=CAPTURED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'CAPTURED' && item?.source_altered === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible manuscript pages keep the color hidden.'
        : (payload?.error || 'Visible manuscript pages could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('page-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const pageRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/pages/command?request_id=${encodeURIComponent(pageRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('page-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Page command read. The image hash stays hidden. The ingesting manuscript command stays ingesting.'
        : (payload?.error || 'The page command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('page-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/manuscript-transcription/pages', {
    request_id: requestId('mss-pg'),
    manuscript_id: form.elements.manuscript_id.value,
    page_order: Number(form.elements.page_order.value),
    color_label: form.elements.color_label.value,
    scale_label: form.elements.scale_label.value,
    image_hash: form.elements.image_hash.value
  }, 'page-result', 'Capturing page…', 'The page could not be captured.',
  (id) => showOne(`/api/app/manuscript-transcription/page?page_id=${encodeURIComponent(id)}`, 'page-result', 'That page could not be loaded.', (p) => `${p.status}. Vault bytes are not stored.`),
  'page_id');
});

document.getElementById('manuscript-transcription-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('manuscript-transcription-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/manuscript-transcription/transcriptions/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.machine_suggestion_only === true && item?.human_verified === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible transcriptions keep the text hidden.'
        : (payload?.error || 'Visible transcriptions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('manuscript-transcription-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/transcriptions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('transcription-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored transcription read. The text stays hidden. The draft is not human verified.'
        : (payload?.error || 'The stored transcription could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('transcription-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const transcriptionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/transcriptions/command?request_id=${encodeURIComponent(transcriptionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('transcription-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Transcription command read. Diplomatic text stays hidden. The captured page command stays captured.'
        : (payload?.error || 'The transcription command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('transcription-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/manuscript-transcription/transcriptions', {
    request_id: requestId('mss-tr'),
    page_id: form.elements.page_id.value,
    diplomatic_text: form.elements.diplomatic_text.value,
    normalized_text: form.elements.normalized_text.value,
    uncertainty_note: form.elements.uncertainty_note.value
  }, 'transcription-result', 'Recording transcription…', 'The transcription could not be recorded.',
  (id) => showOne(`/api/app/manuscript-transcription/transcription?transcription_id=${encodeURIComponent(id)}`, 'transcription-result', 'That transcription could not be loaded.', (p) => `${p.status}. Machine text is suggestion-only.`),
  'transcription_id');
});

document.getElementById('verify-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const verifyRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/verify/command?request_id=${encodeURIComponent(verifyRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('transcription-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Verify command read. Diplomatic text stays hidden. The draft transcription command stays a draft.'
        : (payload?.error || 'The verify command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('verify-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/manuscript-transcription/verify', {
    request_id: requestId('mss-vr'),
    transcription_id: form.elements.transcription_id.value,
    human_verified: true
  }, 'transcription-result', 'Verifying transcription…', 'The transcription could not be verified.',
  (id) => showOne(`/api/app/manuscript-transcription/transcription?transcription_id=${encodeURIComponent(id)}`, 'transcription-result', 'That transcription could not be loaded.', (p) => `${p.status}. Machine text is suggestion-only.`),
  'transcription_id');
});

document.getElementById('manuscript-translation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('manuscript-translation-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/manuscript-transcription/translations/open?status=REVIEWED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'REVIEWED' && item?.illegible_claim === false && item?.human_reviewed === true && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible translations keep the language hidden.'
        : (payload?.error || 'Visible translations could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('manuscript-translation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/translations/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('translation-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored translation read. The translation text stays hidden. An illegible source is not translated.'
        : (payload?.error || 'The stored translation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('translation-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const translationRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/manuscript-transcription/translations/command?request_id=${encodeURIComponent(translationRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('translation-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Translation command read. The translation text stays hidden. The verified command stays verified.'
        : (payload?.error || 'The translation command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('translation-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/manuscript-transcription/translations', {
    request_id: requestId('mss-tl'),
    transcription_id: form.elements.transcription_id.value,
    language_label: form.elements.language_label.value,
    translation_text: form.elements.translation_text.value,
    uncertainty_note: form.elements.uncertainty_note.value,
    human_reviewed: true
  }, 'translation-result', 'Creating translation…', 'The translation could not be created.',
  (id) => showOne(`/api/app/manuscript-transcription/translation?translation_id=${encodeURIComponent(id)}`, 'translation-result', 'That translation could not be loaded.', (p) => `${p.status}. Human review is required.`),
  'translation_id');
});

loadManuscripts();
