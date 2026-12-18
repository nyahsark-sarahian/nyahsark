import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showMatter(matterId) {
  const panel = document.getElementById('matter-result');
  paintSurface(panel, 'loading', 'Loading matter…');
  const {response, payload} = await authorizedJson(
    `/api/app/curial-drafting/matter?matter_id=${encodeURIComponent(matterId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That matter could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Drafts are never represented as issued.`);
}

async function showDraft(draftId) {
  const panel = document.getElementById('draft-result');
  paintSurface(panel, 'loading', 'Loading draft…');
  const {response, payload} = await authorizedJson(
    `/api/app/curial-drafting/draft?draft_id=${encodeURIComponent(draftId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That draft could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Drafts are never represented as issued.`);
}

async function showRevision(revisionId) {
  const panel = document.getElementById('revision-result');
  paintSurface(panel, 'loading', 'Loading revision…');
  const {response, payload} = await authorizedJson(
    `/api/app/curial-drafting/revision?revision_id=${encodeURIComponent(revisionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That revision could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `Revision ${payload.revision_number}. Drafts are never represented as issued.`);
}

async function showPrecedent(precedentId) {
  const panel = document.getElementById('precedent-result');
  paintSurface(panel, 'loading', 'Loading precedent…');
  const {response, payload} = await authorizedJson(
    `/api/app/curial-drafting/precedent?precedent_id=${encodeURIComponent(precedentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That precedent could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Precedents are never a binding determination.`);
}

async function showFinding(findingId) {
  const panel = document.getElementById('finding-result');
  paintSurface(panel, 'loading', 'Loading finding…');
  const {response, payload} = await authorizedJson(
    `/api/app/curial-drafting/finding?finding_id=${encodeURIComponent(findingId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That finding could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. A human must resolve each result.`);
}

function setOwnerForms(canAuthor) {
  for (const id of ['matter-form', 'draft-form', 'revision-form', 'precedent-form', 'finding-form', 'resolve-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canAuthor;
  }
}

async function loadMatters() {
  const panel = document.getElementById('matter-list');
  paintSurface(panel, 'loading', 'Loading matters…');
  const listed = await authorizedJson('/api/app/curial-drafting/matters');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Matters could not be loaded.');
    return;
  }
  setOwnerForms(Boolean(listed.payload.can_author));
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No curial matters are listed. Drafts are never represented as issued.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Drafts are never represented as issued.');
  if (items[0]?.matter_id) await showMatter(items[0].matter_id);
}

async function loadDrafts() {
  const panel = document.getElementById('draft-list');
  paintSurface(panel, 'loading', 'Loading drafts…');
  const listed = await authorizedJson('/api/app/curial-drafting/drafts');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Drafts could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No drafts are listed. Drafts are never represented as issued.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Drafts are never represented as issued.');
  if (items[0]?.draft_id) await showDraft(items[0].draft_id);
}

async function loadRevisions() {
  const panel = document.getElementById('revision-list');
  paintSurface(panel, 'loading', 'Loading revisions…');
  const listed = await authorizedJson('/api/app/curial-drafting/revisions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Revisions could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No revisions are listed. Drafts are never represented as issued.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => `Revision ${item.revision_number}`).join('; ') + '. Drafts are never represented as issued.');
  if (items[0]?.revision_id) await showRevision(items[0].revision_id);
}

async function loadPrecedents() {
  const panel = document.getElementById('precedent-list');
  paintSurface(panel, 'loading', 'Loading precedents…');
  const listed = await authorizedJson('/api/app/curial-drafting/precedents');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Precedents could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published precedents are listed. They are never a binding determination.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Precedents are never a binding determination.');
  if (items[0]?.precedent_id) await showPrecedent(items[0].precedent_id);
}

async function loadFindings() {
  const panel = document.getElementById('finding-list');
  paintSurface(panel, 'loading', 'Loading findings…');
  const listed = await authorizedJson('/api/app/curial-drafting/findings');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Findings could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No check findings are listed. A human must resolve each result.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. A human must resolve each result.');
  if (items[0]?.finding_id) await showFinding(items[0].finding_id);
}

async function loadCurialDrafting() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading curial drafting…',
    empty: 'Sign in to draft ecclesiastical documents. Drafts are never represented as issued.',
    error: home.payload?.error || 'Curial drafting could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadMatters();
  await loadDrafts();
  await loadRevisions();
  await loadPrecedents();
  await loadFindings();
}

document.getElementById('curial-matter-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('curial-matter-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/matters/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.represented_as_issued === false && item?.binding_determination === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible matters keep the title hidden.'
        : (payload?.error || 'Visible matters could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('curial-matter-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/matters/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('matter-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored curial matter read. The slug, title, and jurisdiction stay hidden. It is not represented as issued.'
        : (payload?.error || 'The stored curial matter could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('matter-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const matterRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/matters/command?request_id=${encodeURIComponent(matterRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('matter-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Matter command read. The matter, slug, title, and jurisdiction stay hidden. The present inventory entry stays present.'
        : (payload?.error || 'The matter command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('matter-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('matter-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Opening matter…');
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/matters', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cdw-mat'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        jurisdiction_label: form.elements.jurisdiction_label.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The matter could not be opened.');
      return;
    }
    await loadMatters();
    if (payload.matter_id) await showMatter(payload.matter_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('curial-draft-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('curial-draft-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/drafts/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.represented_as_issued === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible drafts keep the title hidden.'
        : (payload?.error || 'Visible drafts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('draft-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const draftRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/drafts/command?request_id=${encodeURIComponent(draftRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('draft-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft command read. The draft, matter, title, and body stay hidden. The open matter command stays open.'
        : (payload?.error || 'The draft command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('draft-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('draft-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating draft…');
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/drafts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cdw-dft'),
        matter_id: form.elements.matter_id.value,
        title: form.elements.title.value,
        body_summary: form.elements.body_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The draft could not be created.');
      return;
    }
    await loadDrafts();
    await loadRevisions();
    if (payload.draft_id) await showDraft(payload.draft_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('curial-revision-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('curial-revision-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/revisions/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && item?.represented_as_issued === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible revisions keep the body hidden.'
        : (payload?.error || 'Visible revisions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('curial-revision-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/revisions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('revision-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored revision read. The body, draft, and author stay hidden. The revision stays unissued.'
        : (payload?.error || 'The stored revision could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('revision-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const revisionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/revisions/command?request_id=${encodeURIComponent(revisionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('revision-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Revision command read. The revision, draft, author, and body stay hidden. The draft command stays the first unissued revision.'
        : (payload?.error || 'The revision command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('revision-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('revision-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Adding revision…');
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/revisions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cdw-rev'),
        draft_id: form.elements.draft_id.value,
        body_summary: form.elements.body_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The revision could not be added.');
      return;
    }
    await loadRevisions();
    if (payload.revision_id) await showRevision(payload.revision_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('curial-precedent-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('curial-precedent-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/precedents/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.effective_status === 'EFFECTIVE' && item?.binding_determination === false && item?.represented_as_issued === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible precedents keep the title hidden.'
        : (payload?.error || 'Visible precedents could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('curial-precedent-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/precedents/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('precedent-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored curial precedent read. The slug, title, issuer, jurisdiction, and snippet stay hidden. It is not a binding determination.'
        : (payload?.error || 'The stored curial precedent could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('precedent-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const precedentRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/precedents/command?request_id=${encodeURIComponent(precedentRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('precedent-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Precedent command read. The precedent, slug, title, issuer, jurisdiction, and snippet stay hidden. The recorded revision command stays recorded.'
        : (payload?.error || 'The precedent command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('precedent-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('precedent-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing precedent…');
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/precedents', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cdw-pre'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        issuer_label: form.elements.issuer_label.value,
        jurisdiction_label: form.elements.jurisdiction_label.value,
        effective_status: form.elements.effective_status.value,
        snippet_summary: form.elements.snippet_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The precedent could not be published.');
      return;
    }
    await loadPrecedents();
    if (payload.precedent_id) await showPrecedent(payload.precedent_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finding-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('finding-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/findings/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.finding_type === 'CITATION' && item?.represented_as_issued === false && item?.binding_determination === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible check findings keep the summaries hidden.'
        : (payload?.error || 'Visible check findings could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finding-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/findings/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('finding-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored finding read. The finding, draft, and summaries stay hidden. Payments stay off.'
        : (payload?.error || 'The stored finding could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finding-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const findingRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/findings/command?request_id=${encodeURIComponent(findingRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('finding-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Finding command read. The finding, draft, finding summary, and evidence summary stay hidden. The published precedent command stays published.'
        : (payload?.error || 'The finding command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finding-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('finding-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording finding…');
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/findings', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cdw-fnd'),
        draft_id: form.elements.draft_id.value,
        finding_type: form.elements.finding_type.value,
        finding_summary: form.elements.finding_summary.value,
        evidence_summary: form.elements.evidence_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The finding could not be recorded.');
      return;
    }
    await loadFindings();
    if (payload.finding_id) await showFinding(payload.finding_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resolve-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const resolveRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/curial-drafting/resolve/command?request_id=${encodeURIComponent(resolveRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('finding-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resolution command read. The finding stays hidden. The open finding command stays open.'
        : (payload?.error || 'The resolution command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resolve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('finding-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Resolving finding…');
  try {
    const {response, payload} = await authorizedJson('/api/app/curial-drafting/resolve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cdw-res'),
        finding_id: form.elements.finding_id.value,
        status: form.elements.status.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The finding could not be resolved.');
      return;
    }
    await loadFindings();
    if (payload.finding_id) await showFinding(payload.finding_id);
  } finally {
    button.disabled = false;
  }
});

loadCurialDrafting();
