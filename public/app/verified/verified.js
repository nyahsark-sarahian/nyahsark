import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showCheck(checkId) {
  const panel = document.getElementById('check-result');
  paintSurface(panel, 'loading', 'Loading verification check…');
  const {response, payload} = await authorizedJson(
    `/api/app/verified/check?check_id=${encodeURIComponent(checkId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That verification check could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.submitted_code} · ${payload.result}. ${payload.evidence_summary} Faith is never inferred. Live email is off.`
  );
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.hidden = false;
    reviewForm.elements.check_id.value = payload.check_id;
  }
}

async function showReview(reviewId) {
  const panel = document.getElementById('review-result');
  paintSurface(panel, 'loading', 'Loading impersonation review…');
  const {response, payload} = await authorizedJson(
    `/api/app/verified/review?review_id=${encodeURIComponent(reviewId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That impersonation review could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.suspicion_class} · ${payload.status}. ${payload.note} Faith is never inferred. Live email is off.`
  );
}

async function loadChecks() {
  const panel = document.getElementById('check-list');
  paintSurface(panel, 'loading', 'Loading verification checks…');
  const listed = await authorizedJson('/api/app/verified/checks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Verification checks could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No verification checks are listed. Faith is never inferred.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.submitted_code} · ${item.result}`).join('; ')
      + '. Faith is never inferred. Live email is off.'
  );
  if (items[0]?.check_id) await showCheck(items[0].check_id);
}

async function loadReviews() {
  const panel = document.getElementById('review-list');
  paintSurface(panel, 'loading', 'Loading impersonation reviews…');
  const listed = await authorizedJson('/api/app/verified/reviews');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Impersonation reviews could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No impersonation reviews are listed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.suspicion_class} · ${item.status}`).join('; ')
      + '. Faith is never inferred. Live email is off.'
  );
  if (items[0]?.review_id) await showReview(items[0].review_id);
}

async function loadVerified() {
  renderJourneyState('loading', 'Loading verification checks…');
  const listed = await authorizedJson('/api/app/verified/checks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Verification checks could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No verification checks yet. Faith is never inferred. Live email is off.'
      : 'Verification checks loaded. Faith is never inferred. Live email is off.'
  );
  await loadChecks();
  await loadReviews();
  const query = new URLSearchParams(location.search);
  if (query.get('check_id')) await showCheck(query.get('check_id'));
  if (query.get('review_id')) await showReview(query.get('review_id'));
}

document.getElementById('check-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('check-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Checking public code…');
  try {
    const {response, payload} = await authorizedJson('/api/app/verified/checks', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('verified-check'),
        submitted_code: form.elements.submitted_code.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The public code could not be checked.');
      return;
    }
    form.reset();
    await loadVerified();
    if (payload.check_id) await showCheck(payload.check_id);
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
  paintSurface(panel, 'loading', 'Opening impersonation review…');
  try {
    const {response, payload} = await authorizedJson('/api/app/verified/reviews', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('verified-review'),
        check_id: form.elements.check_id.value,
        suspicion_class: form.elements.suspicion_class.value,
        note: form.elements.note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The impersonation review could not be opened.');
      return;
    }
    form.elements.note.value = '';
    await loadVerified();
    if (payload.review_id) await showReview(payload.review_id);
  } finally {
    button.disabled = false;
  }
});

loadVerified();
