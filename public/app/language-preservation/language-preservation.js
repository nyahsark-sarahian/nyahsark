import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setForms(canContribute, canCurate) {
  const contribution = document.getElementById('contribution-form');
  if (contribution) contribution.hidden = !canContribute;
  for (const id of ['resource-form', 'publication-form', 'review-form']) {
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

async function loadLanguages() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading language preservation…',
    empty: 'Sign in to read unaltered language metadata. Recordings are never stored.',
    error: home.payload?.error || 'Language preservation could not be loaded.'
  });
  if (!home.response.ok) return;
  const resources = await loadList(
    '/api/app/language-preservation/resources',
    'resource-list',
    'No resources are listed. Resources are not public by default.',
    (items) => items.map((item) => item.title).join('; ') + '. Resources are not public by default.',
    'resource_id',
    (id) => showOne(`/api/app/language-preservation/resource?resource_id=${encodeURIComponent(id)}`, 'resource-result', 'That resource could not be loaded.', (p) => `${p.status}. Resources are not public by default.`)
  );
  setForms(Boolean(resources?.payload?.can_contribute), Boolean(resources?.payload?.can_curate));
  await loadList(
    '/api/app/language-preservation/publications',
    'publication-list',
    'No approved publications are listed. Coverage stays honest.',
    (items) => items.map((item) => item.script_label).join('; ') + '. Coverage stays honest.',
    'publication_id',
    (id) => showOne(`/api/app/language-preservation/publication?publication_id=${encodeURIComponent(id)}`, 'publication-result', 'That publication could not be loaded.', (p) => `${p.status}. Coverage stays honest.`)
  );
  await loadList(
    '/api/app/language-preservation/contributions',
    'contribution-list',
    'No contributions are listed. Human review is required.',
    (items) => items.map((item) => item.status).join('; ') + '. Human review is required.',
    'contribution_id',
    (id) => showOne(`/api/app/language-preservation/contribution?contribution_id=${encodeURIComponent(id)}`, 'contribution-result', 'That contribution could not be loaded.', (p) => `${p.status}. Human review is required.`)
  );
  await loadList(
    '/api/app/language-preservation/reviews',
    'review-list',
    'No reviews are listed. Triple review is required.',
    (items) => items.map((item) => item.decision).join('; ') + '. Triple review is required.',
    'review_id',
    (id) => showOne(`/api/app/language-preservation/review?review_id=${encodeURIComponent(id)}`, 'review-result', 'That review could not be loaded.', (p) => `${p.status}. Triple review is required.`)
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
    await loadLanguages();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('language-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('language-resource-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/language-preservation/resources/open?status=PRESERVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PRESERVED' && item?.speaker_consent === true && item?.public_default === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible language resources keep the title hidden.'
        : (payload?.error || 'Visible language resources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('language-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/language-preservation/resources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored language resource read. Speaker consent stays recorded. The resource, title, and provenance stay hidden. The resource is not public by default.'
        : (payload?.error || 'The stored language resource could not be read.')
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
    const resourceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/language-preservation/resources/command?request_id=${encodeURIComponent(resourceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resource command read. The provenance stays hidden. The reviewed translation command stays reviewed.'
        : (payload?.error || 'The resource command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/language-preservation/resources', {
    request_id: requestId('lan-res'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    language_code: form.elements.language_code.value,
    dialect_label: form.elements.dialect_label.value,
    provenance_label: form.elements.provenance_label.value,
    rights_label: form.elements.rights_label.value,
    speaker_consent: true,
    classification_label: form.elements.classification_label.value,
    sensitivity_label: form.elements.sensitivity_label.value
  }, 'resource-result', 'Preserving resource…', 'The resource could not be preserved.',
  (id) => showOne(`/api/app/language-preservation/resource?resource_id=${encodeURIComponent(id)}`, 'resource-result', 'That resource could not be loaded.', (p) => `${p.status}. Resources are not public by default.`),
  'resource_id');
});

document.getElementById('language-publication-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('language-publication-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/language-preservation/publications/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && item?.public_default === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible language publications keep the script hidden.'
        : (payload?.error || 'Visible language publications could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publication-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const publicationRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/language-preservation/publications/command?request_id=${encodeURIComponent(publicationRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('publication-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Publication command read. The caption text stays hidden. The preserved resource command stays preserved.'
        : (payload?.error || 'The publication command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publication-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/language-preservation/publications', {
    request_id: requestId('lan-pub'),
    resource_id: form.elements.resource_id.value,
    script_label: form.elements.script_label.value,
    transcript_or_captions: form.elements.transcript_or_captions.value,
    coverage_honesty_note: form.elements.coverage_honesty_note.value,
    access_mode: form.elements.access_mode.value
  }, 'publication-result', 'Publishing access…', 'The publication could not be created.',
  (id) => showOne(`/api/app/language-preservation/publication?publication_id=${encodeURIComponent(id)}`, 'publication-result', 'That publication could not be loaded.', (p) => `${p.status}. Coverage stays honest.`),
  'publication_id');
});

document.getElementById('language-contribution-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('language-contribution-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/language-preservation/contributions/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.consent_given === true && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible language contributions keep the material hidden.'
        : (payload?.error || 'Visible language contributions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('language-contribution-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/language-preservation/contributions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('contribution-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored language contribution read. Consent stays recorded. The contribution, summary, and provenance stay hidden.'
        : (payload?.error || 'The stored language contribution could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('contribution-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const contributionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/language-preservation/contributions/command?request_id=${encodeURIComponent(contributionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('contribution-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Contribution command read. The material summary stays hidden. The approved publication command stays approved.'
        : (payload?.error || 'The contribution command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('contribution-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/language-preservation/contributions', {
    request_id: requestId('lan-ctr'),
    public_slug: form.elements.public_slug.value,
    material_summary: form.elements.material_summary.value,
    authority_label: form.elements.authority_label.value,
    provenance_label: form.elements.provenance_label.value,
    consent_given: true,
    desired_access_label: form.elements.desired_access_label.value
  }, 'contribution-result', 'Submitting contribution…', 'The contribution could not be submitted.',
  (id) => showOne(`/api/app/language-preservation/contribution?contribution_id=${encodeURIComponent(id)}`, 'contribution-result', 'That contribution could not be loaded.', (p) => `${p.status}. Human review is required.`),
  'contribution_id');
});

document.getElementById('language-review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('language-review-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/language-preservation/reviews/open?decision=APPROVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && item?.decision === 'APPROVE' && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible language reviews keep the note hidden.'
        : (payload?.error || 'Visible language reviews could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const reviewRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/language-preservation/reviews/command?request_id=${encodeURIComponent(reviewRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Review command read. The review note stays hidden. The submitted contribution command stays submitted.'
        : (payload?.error || 'The review command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/language-preservation/reviews', {
    request_id: requestId('lan-rev'),
    contribution_id: form.elements.contribution_id.value,
    decision: form.elements.decision.value,
    rights_reviewed: true,
    fluent_language_reviewed: true,
    community_reviewed: true,
    note_text: form.elements.note_text.value
  }, 'review-result', 'Recording review…', 'The review could not be recorded.',
  (id) => showOne(`/api/app/language-preservation/review?review_id=${encodeURIComponent(id)}`, 'review-result', 'That review could not be loaded.', (p) => `${p.status}. Triple review is required.`),
  'review_id');
});

loadLanguages();
