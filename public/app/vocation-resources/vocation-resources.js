import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setForms(canReview, canAsk) {
  for (const id of ['path-form', 'community-form', 'director-form', 'acknowledge-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canReview;
  }
  const inquiryForm = document.getElementById('inquiry-form');
  if (inquiryForm) inquiryForm.hidden = !canAsk;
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

async function loadVocations() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading vocation resources…',
    empty: 'Sign in to browse unranked vocation paths. Suitability is never recommended.',
    error: home.payload?.error || 'Vocation resources could not be loaded.'
  });
  if (!home.response.ok) return;
  const paths = await loadList(
    '/api/app/vocation-resources/paths',
    'path-list',
    'No approved vocation paths are listed. Suitability is never recommended.',
    (items) => items.map((item) => item.title).join('; ') + '. Suitability is never recommended.',
    'path_id',
    (id) => showOne(`/api/app/vocation-resources/path?path_id=${encodeURIComponent(id)}`, 'path-result', 'That path could not be loaded.', (p) => `${p.status}. Suitability is never recommended.`)
  );
  setForms(Boolean(paths?.payload?.can_review), true);
  await loadList(
    '/api/app/vocation-resources/communities',
    'community-list',
    'No verified religious communities are listed.',
    (items) => items.map((item) => item.identity_label).join('; ') + '. Suitability is never recommended.',
    'community_id',
    (id) => showOne(`/api/app/vocation-resources/community?community_id=${encodeURIComponent(id)}`, 'community-result', 'That community could not be loaded.', (p) => `${p.status}. ${p.verification_status}.`)
  );
  await loadList(
    '/api/app/vocation-resources/directors',
    'director-list',
    'No verified vocation directors are listed. This is not live email.',
    (items) => items.map((item) => item.display_name).join('; ') + '. This is not live email.',
    'director_id',
    (id) => showOne(`/api/app/vocation-resources/director?director_id=${encodeURIComponent(id)}`, 'director-result', 'That director could not be loaded.', (p) => `${p.status}. This is not live email.`)
  );
  await loadList(
    '/api/app/vocation-resources/inquiries',
    'inquiry-list',
    'No consented inquiries are listed. Outcomes are never promised.',
    (items) => items.map((item) => item.status).join('; ') + '. Outcomes are never promised.',
    'inquiry_id',
    (id) => showOne(`/api/app/vocation-resources/inquiry?inquiry_id=${encodeURIComponent(id)}`, 'inquiry-result', 'That inquiry could not be loaded.', (p) => `${p.status}. Outcomes are never promised.`)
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
    await loadVocations();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('vocation-path-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vocation-path-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vocation-resources/paths/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && item?.suitability_recommendation === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible vocation paths keep the title hidden.'
        : (payload?.error || 'Visible vocation paths could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vocation-path-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/paths/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('path-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored vocation path read. The title and the source stay hidden. No suitability recommendation is recorded.'
        : (payload?.error || 'The stored vocation path could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('path-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const pathRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/paths/command?request_id=${encodeURIComponent(pathRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('path-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Path command read. The dated label stays hidden. This approved path is not a catalog approval.'
        : (payload?.error || 'The path command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('path-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/vocation-resources/paths', {
    request_id: requestId('voc-pth'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    source_label: form.elements.source_label.value,
    dated_label: form.elements.dated_label.value,
    language_label: form.elements.language_label.value,
    accessibility_label: form.elements.accessibility_label.value,
    human_reviewed: true
  }, 'path-result', 'Publishing path…', 'The path could not be published.',
  (id) => showOne(`/api/app/vocation-resources/path?path_id=${encodeURIComponent(id)}`, 'path-result', 'That path could not be loaded.', (p) => `${p.status}. Suitability is never recommended.`),
  'path_id');
});

document.getElementById('vocation-community-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vocation-community-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vocation-resources/communities/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible religious communities keep the name hidden.'
        : (payload?.error || 'Visible religious communities could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vocation-community-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/communities/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('community-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored religious community read. The identity and the location stay hidden. No suitability recommendation is recorded.'
        : (payload?.error || 'The stored religious community could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('community-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const communityRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/communities/command?request_id=${encodeURIComponent(communityRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('community-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Community command read. Eligibility and honest gaps stay hidden. The approved path command stays a path.'
        : (payload?.error || 'The community command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('community-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/vocation-resources/communities', {
    request_id: requestId('voc-com'),
    public_slug: form.elements.public_slug.value,
    identity_label: form.elements.identity_label.value,
    charism_label: form.elements.charism_label.value,
    location_label: form.elements.location_label.value,
    eligibility_information: form.elements.eligibility_information.value,
    verification_status: 'VERIFIED',
    honest_gaps_label: form.elements.honest_gaps_label.value
  }, 'community-result', 'Registering community…', 'The community could not be registered.',
  (id) => showOne(`/api/app/vocation-resources/community?community_id=${encodeURIComponent(id)}`, 'community-result', 'That community could not be loaded.', (p) => `${p.status}. ${p.verification_status}.`),
  'community_id');
});

document.getElementById('director-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/directors/open?status=${encodeURIComponent(status)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('director-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible vocation directors read. The name and the contact channel stay hidden. No suitability recommendation is recorded.'
        : (payload?.error || 'The visible vocation directors could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vocation-director-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/directors/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('director-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored vocation director read. The name and the contact channel stay hidden. No suitability recommendation is recorded.'
        : (payload?.error || 'The stored vocation director could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('director-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const directorRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/directors/command?request_id=${encodeURIComponent(directorRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('director-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Director command read. The contact channel stays hidden. The verified community command stays a community.'
        : (payload?.error || 'The director command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('director-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/vocation-resources/directors', {
    request_id: requestId('voc-dir'),
    community_id: form.elements.community_id.value,
    public_slug: form.elements.public_slug.value,
    display_name: form.elements.display_name.value,
    contact_channel: form.elements.contact_channel.value,
    verified: true
  }, 'director-result', 'Registering director…', 'The director could not be registered.',
  (id) => showOne(`/api/app/vocation-resources/director?director_id=${encodeURIComponent(id)}`, 'director-result', 'That director could not be loaded.', (p) => `${p.status}. This is not live email.`),
  'director_id');
});

document.getElementById('vocation-inquiry-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('vocation-inquiry-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/vocation-resources/inquiries/open?status=QUEUED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'QUEUED' && item?.promise_made === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible vocation inquiries keep the summary hidden.'
        : (payload?.error || 'Visible vocation inquiries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('vocation-inquiry-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/inquiries/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inquiry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored vocation inquiry read. The consented summary stays hidden. No suitability recommendation is recorded. No outcome is promised.'
        : (payload?.error || 'The stored vocation inquiry could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inquiry-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const inquiryRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/inquiries/command?request_id=${encodeURIComponent(inquiryRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inquiry-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Inquiry command read. The consented summary stays hidden. A later acknowledgment does not change this command.'
        : (payload?.error || 'The inquiry command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inquiry-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/vocation-resources/inquiries', {
    request_id: requestId('voc-inq'),
    director_id: form.elements.director_id.value,
    consented_summary: form.elements.consented_summary.value,
    consent_given: true,
    safeguarding_note: form.elements.safeguarding_note.value
  }, 'inquiry-result', 'Submitting inquiry…', 'The inquiry could not be submitted.',
  (id) => showOne(`/api/app/vocation-resources/inquiry?inquiry_id=${encodeURIComponent(id)}`, 'inquiry-result', 'That inquiry could not be loaded.', (p) => `${p.status}. Outcomes are never promised.`),
  'inquiry_id');
});

document.getElementById('acknowledge-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const acknowledgmentRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/vocation-resources/acknowledge/command?request_id=${encodeURIComponent(acknowledgmentRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inquiry-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Acknowledgment command read. The queued inquiry command stays queued. A promise is not made.'
        : (payload?.error || 'The acknowledgment command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('acknowledge-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/vocation-resources/acknowledge', {
    request_id: requestId('voc-ack'),
    inquiry_id: form.elements.inquiry_id.value
  }, 'inquiry-result', 'Acknowledging inquiry…', 'The inquiry could not be acknowledged.',
  (id) => showOne(`/api/app/vocation-resources/inquiry?inquiry_id=${encodeURIComponent(id)}`, 'inquiry-result', 'That inquiry could not be loaded.', (p) => `${p.status}. Outcomes are never promised.`),
  'inquiry_id');
});

loadVocations();
