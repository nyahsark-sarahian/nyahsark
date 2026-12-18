import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showProject(projectId) {
  const panel = document.getElementById('project-result');
  paintSurface(panel, 'loading', 'Loading comparison project…');
  const {response, payload} = await authorizedJson(
    `/api/app/ecumenical-research/project?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That comparison project could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Ranking is not allowed.`);
}

async function showSource(sourceId) {
  const panel = document.getElementById('source-result');
  paintSurface(panel, 'loading', 'Loading verified source…');
  const {response, payload} = await authorizedJson(
    `/api/app/ecumenical-research/source?source_id=${encodeURIComponent(sourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That verified source could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Verified text only.`);
}

async function showReview(reviewId) {
  const panel = document.getElementById('review-result');
  paintSurface(panel, 'loading', 'Loading review…');
  const {response, payload} = await authorizedJson(
    `/api/app/ecumenical-research/review?review_id=${encodeURIComponent(reviewId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That review could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.decision}. Unresolved objection blocks publication.`);
}

async function loadProjects() {
  const panel = document.getElementById('project-list');
  paintSurface(panel, 'loading', 'Loading comparison projects…');
  const listed = await authorizedJson('/api/app/ecumenical-research/projects');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Comparison projects could not be loaded.');
    return;
  }
  const canPublish = Boolean(listed.payload.can_publish);
  const sourceForm = document.getElementById('source-form');
  if (sourceForm) sourceForm.hidden = !canPublish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No comparison projects are listed. Ranking is not allowed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Ranking is not allowed.');
  if (items[0]?.project_id) await showProject(items[0].project_id);
}

async function loadSources() {
  const panel = document.getElementById('source-list');
  paintSurface(panel, 'loading', 'Loading verified sources…');
  const listed = await authorizedJson('/api/app/ecumenical-research/sources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Verified sources could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No verified sources are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Verified text only.');
  if (items[0]?.source_id) await showSource(items[0].source_id);
}

async function loadReviews() {
  const panel = document.getElementById('review-list');
  paintSurface(panel, 'loading', 'Loading reviews…');
  const listed = await authorizedJson('/api/app/ecumenical-research/reviews');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Reviews could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No reviews are listed. Unresolved objection blocks publication.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.decision).join('; ') + '. Unresolved objection blocks publication.');
  if (items[0]?.review_id) await showReview(items[0].review_id);
}

async function loadEcumenical() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading ecumenical research…',
    empty: 'Sign in to compare Christian teachings. Ranking is not allowed.',
    error: home.payload?.error || 'Ecumenical research could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadProjects();
  await loadSources();
  await loadReviews();
}

document.getElementById('ecumenical-project-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ecumenical-project-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ecumenical-research/projects/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.ranking_or_merge === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible projects keep the title hidden.'
        : (payload?.error || 'Visible projects could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ecumenical-project-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ecumenical-research/projects/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('project-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ecumenical project read. The project, topic, and traditions stay hidden. Traditions are not ranked or merged.'
        : (payload?.error || 'The stored ecumenical project could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('project-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ecumenical-research/projects/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('project-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Project command read. The project, title, topic, and traditions stay hidden. Ranking stayed off.'
        : (payload?.error || 'The project command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('project-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('project-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Opening comparison project…');
  try {
    const traditions = form.elements.traditions.value.split(',').map((item) => item.trim()).filter(Boolean);
    const {response, payload} = await authorizedJson('/api/app/ecumenical-research/projects', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ecu-prj'),
        title: form.elements.title.value,
        topic_summary: form.elements.topic_summary.value,
        traditions
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The comparison project could not be opened.');
      return;
    }
    await loadProjects();
    if (payload.project_id) await showProject(payload.project_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ecumenical-source-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ecumenical-source-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ecumenical-research/sources/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.verified === true && item?.ranking_or_merge === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible sources keep the title hidden.'
        : (payload?.error || 'Visible sources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ecumenical-source-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ecumenical-research/sources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ecumenical source read. The source, slug, and title stay hidden. The source stays verified. Traditions are not ranked or merged.'
        : (payload?.error || 'The stored ecumenical source could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('source-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ecumenical-research/sources/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Source command read. The source, slug, title, and locator stay hidden. The source stayed verified.'
        : (payload?.error || 'The source command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('source-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('source-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing verified source…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ecumenical-research/sources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ecu-src'),
        public_slug: form.elements.public_slug.value,
        tradition_label: form.elements.tradition_label.value,
        title: form.elements.title.value,
        issuer_label: form.elements.issuer_label.value,
        edition_label: form.elements.edition_label.value,
        locator: form.elements.locator.value,
        verified: true
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The verified source could not be published.');
      return;
    }
    await loadSources();
    if (payload.source_id) await showSource(payload.source_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ecumenical-review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ecumenical-review-open-status');
  button.disabled = true;
  try {
    const reviewStatus = form.elements.status.value;
    const query = reviewStatus ? `?status=${encodeURIComponent(reviewStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/ecumenical-research/reviews/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored ecumenical reviews listed. The rationale stays hidden.'
        : (payload?.error || 'Stored ecumenical reviews could not be listed.');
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
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ecumenical-research/reviews/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Review command read. The review, project, and rationale stay hidden. Ranking stayed off.'
        : (payload?.error || 'The review command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('review-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording review…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ecumenical-research/reviews', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ecu-rev'),
        project_id: form.elements.project_id.value,
        tradition_scope: form.elements.tradition_scope.value,
        decision: form.elements.decision.value,
        rationale: form.elements.rationale.value,
        autonomous: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The review could not be recorded.');
      return;
    }
    await loadReviews();
    await loadProjects();
    if (payload.review_id) await showReview(payload.review_id);
  } finally {
    button.disabled = false;
  }
});

loadEcumenical();
