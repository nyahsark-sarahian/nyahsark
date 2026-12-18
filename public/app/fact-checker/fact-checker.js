import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showClaim(claimId) {
  const panel = document.getElementById('claim-result');
  paintSurface(panel, 'loading', 'Loading fact claim…');
  const {response, payload} = await authorizedJson(
    `/api/app/fact-checker/claim?claim_id=${encodeURIComponent(claimId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That fact claim could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status}. Claims stay private. Autonomous theology is off.`
  );
}

async function showSource(authoritySourceId) {
  const panel = document.getElementById('source-result');
  paintSurface(panel, 'loading', 'Loading authority source…');
  const {response, payload} = await authorizedJson(
    `/api/app/fact-checker/source?authority_source_id=${encodeURIComponent(authoritySourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That authority source could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.locator}. Teaching authority is not claimed.`
  );
}

async function showReview(reviewId) {
  const panel = document.getElementById('review-result');
  paintSurface(panel, 'loading', 'Loading fact review…');
  const {response, payload} = await authorizedJson(
    `/api/app/fact-checker/review?review_id=${encodeURIComponent(reviewId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That fact review could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.evidence_stance}. This is not AI-authorized.`
  );
}

async function loadClaims() {
  const panel = document.getElementById('claim-list');
  paintSurface(panel, 'loading', 'Loading fact claims…');
  const listed = await authorizedJson('/api/app/fact-checker/claims');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Fact claims could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No fact claims are listed. Claims stay private.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.status).join('; ')
      + '. Claims stay private.'
  );
  if (items[0]?.claim_id) await showClaim(items[0].claim_id);
}

async function loadSources() {
  const panel = document.getElementById('source-list');
  paintSurface(panel, 'loading', 'Loading authority sources…');
  const listed = await authorizedJson('/api/app/fact-checker/sources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Authority sources could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-source-form');
  const reviewForm = document.getElementById('review-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (reviewForm) reviewForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published authority sources are listed. Teaching authority is not claimed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.locator}`).join('; ')
      + '. Teaching authority is not claimed.'
  );
  if (items[0]?.authority_source_id) await showSource(items[0].authority_source_id);
}

async function loadReviews() {
  const panel = document.getElementById('review-list');
  paintSurface(panel, 'loading', 'Loading fact reviews…');
  const listed = await authorizedJson('/api/app/fact-checker/reviews');
  if (!requireSession(listed.response, listed.payload)) return;
  if (listed.response.status === 403) {
    paintSurface(panel, 'empty', 'Human review is owner-recorded. Autonomous theology is off.');
    return;
  }
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Fact reviews could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No fact reviews are listed. Autonomous theology is off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.evidence_stance}`).join('; ')
      + '. This is not AI-authorized.'
  );
  if (items[0]?.review_id) await showReview(items[0].review_id);
}

async function loadFactChecker() {
  renderJourneyState('loading', 'Loading Catholic fact checker…');
  const listed = await authorizedJson('/api/app/fact-checker/sources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Catholic fact checker could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published sources yet. Autonomous theology is off. Teaching authority is not claimed.'
      : 'Catholic fact checker loaded. Autonomous theology is off. Teaching authority is not claimed.'
  );
  await loadClaims();
  await loadSources();
  await loadReviews();
  const query = new URLSearchParams(location.search);
  if (query.get('claim_id')) await showClaim(query.get('claim_id'));
  if (query.get('authority_source_id')) await showSource(query.get('authority_source_id'));
  if (query.get('review_id')) await showReview(query.get('review_id'));
}

document.getElementById('fact-claim-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('fact-claim-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/fact-checker/claims/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['SUBMITTED', 'IN_REVIEW', 'RESOLVED', 'WITHDRAWN'].includes(item?.status) && item?.status === 'SUBMITTED' && item?.ai_authorized === false && item?.public === false && item?.teaching_authority === false && item?.autonomous_theology === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible claims keep the claim hidden.'
        : (payload?.error || 'Visible claims could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fact-claim-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/fact-checker/claims/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('claim-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored fact claim read. The claim, submitter, claim text, and context note stay hidden. The claim is not published. AI is not authorized. No file is uploaded.'
        : (payload?.error || 'The stored fact claim could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('claim-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/fact-checker/claims/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('claim-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Claim command read. The claim, submitter, claim text, and context note stay hidden. This submitted claim is not published. AI is not authorized. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The claim command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('claim-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('claim-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting fact claim…');
  try {
    const {response, payload} = await authorizedJson('/api/app/fact-checker/claims', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fac-claim'),
        claim_text: form.elements.claim_text.value,
        context_note: form.elements.context_note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The fact claim could not be submitted.');
      return;
    }
    form.elements.claim_text.value = '';
    form.elements.context_note.value = '';
    await loadClaims();
    if (payload.claim_id) await showClaim(payload.claim_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fact-source-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('fact-source-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/fact-checker/sources/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && item?.ai_authorized === false && item?.public === false && item?.teaching_authority === false && item?.autonomous_theology === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible sources keep the title hidden.'
        : (payload?.error || 'Visible sources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fact-source-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/fact-checker/sources/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored authority source read. The source, slug, title, edition, locator, and provenance stay hidden. This is not catalog approval. No file is uploaded.'
        : (payload?.error || 'The stored authority source could not be read.')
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/fact-checker/sources/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Source command read. The source, slug, title, edition, locator, and provenance stay hidden. This published source is not catalog approval. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The source command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-source-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('source-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing authority source…');
  try {
    const {response, payload} = await authorizedJson('/api/app/fact-checker/sources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fac-source'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        edition_label: form.elements.edition_label.value,
        locator: form.elements.locator.value,
        provenance_summary: form.elements.provenance_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The authority source could not be published.');
      return;
    }
    await loadSources();
    if (payload.authority_source_id) await showSource(payload.authority_source_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fact-review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('fact-review-open-status');
  button.disabled = true;
  try {
    const reviewStatus = form.elements.status.value;
    const query = reviewStatus ? `?status=${encodeURIComponent(reviewStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/fact-checker/reviews/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored fact reviews listed. The decision stays hidden.'
        : (payload?.error || 'Stored fact reviews could not be listed.');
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/fact-checker/reviews/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Review command read. The review, claim, reviewer, source, and decision summary stay hidden. This recorded review is not published. AI is not authorized. Faith was not inferred and no email was sent.'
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
  paintSurface(panel, 'loading', 'Recording fact review…');
  try {
    const {response, payload} = await authorizedJson('/api/app/fact-checker/reviews', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fac-review'),
        claim_id: form.elements.claim_id.value,
        evidence_stance: form.elements.evidence_stance.value,
        authority_source_id: form.elements.authority_source_id.value || undefined,
        decision_summary: form.elements.decision_summary.value,
        uncertainty_note: form.elements.uncertainty_note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The fact review could not be recorded.');
      return;
    }
    await loadReviews();
    if (payload.review_id) await showReview(payload.review_id);
  } finally {
    button.disabled = false;
  }
});

loadFactChecker();
