import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showProject(projectId) {
  const panel = document.getElementById('project-result');
  paintSurface(panel, 'loading', 'Loading ethics project…');
  const {response, payload} = await authorizedJson(
    `/api/app/ethics/project?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That ethics project could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status}. Personalized advice is refused. This is not autonomous theology.`
  );
}

async function showDocument(documentId) {
  const panel = document.getElementById('document-result');
  paintSurface(panel, 'loading', 'Loading Magisterial document…');
  const {response, payload} = await authorizedJson(
    `/api/app/ethics/document?document_id=${encodeURIComponent(documentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That Magisterial document could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.locator}. Software has no teaching authority.`
  );
}

async function showComparison(comparisonId) {
  const panel = document.getElementById('comparison-result');
  paintSurface(panel, 'loading', 'Loading ethics comparison…');
  const {response, payload} = await authorizedJson(
    `/api/app/ethics/comparison?comparison_id=${encodeURIComponent(comparisonId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That ethics comparison could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status}. Unresolved conflict blocks publication.`
  );
}

async function loadProjects() {
  const panel = document.getElementById('project-list');
  paintSurface(panel, 'loading', 'Loading ethics projects…');
  const listed = await authorizedJson('/api/app/ethics/projects');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Ethics projects could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No ethics projects are listed. Personalized advice is refused.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.title).join('; ')
      + '. Personalized advice is refused.'
  );
  if (items[0]?.project_id) await showProject(items[0].project_id);
}

async function loadDocuments() {
  const panel = document.getElementById('document-list');
  paintSurface(panel, 'loading', 'Loading Magisterial documents…');
  const listed = await authorizedJson('/api/app/ethics/documents');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Magisterial documents could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-document-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published Magisterial documents are listed. Teaching authority is not claimed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.locator}`).join('; ')
      + '. Software has no teaching authority.'
  );
  if (items[0]?.document_id) await showDocument(items[0].document_id);
}

async function loadComparisons() {
  const panel = document.getElementById('comparison-list');
  paintSurface(panel, 'loading', 'Loading ethics comparisons…');
  const listed = await authorizedJson('/api/app/ethics/comparisons');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Ethics comparisons could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No ethics comparisons are listed. Unresolved conflict blocks publication.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.status).join('; ')
      + '. Unresolved conflict blocks publication.'
  );
  if (items[0]?.comparison_id) await showComparison(items[0].comparison_id);
}

async function loadEthicsResearch() {
  renderJourneyState('loading', 'Loading Catholic ethics research…');
  const listed = await authorizedJson('/api/app/ethics/documents');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Catholic ethics research could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published documents yet. This is not autonomous theology. Software has no teaching authority.'
      : 'Catholic ethics research loaded. This is not autonomous theology. Software has no teaching authority.'
  );
  await loadProjects();
  await loadDocuments();
  await loadComparisons();
  const query = new URLSearchParams(location.search);
  if (query.get('project_id')) await showProject(query.get('project_id'));
  if (query.get('document_id')) await showDocument(query.get('document_id'));
  if (query.get('comparison_id')) await showComparison(query.get('comparison_id'));
}

document.getElementById('ethics-project-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ethics-project-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ethics/projects/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['OPEN', 'IN_REVIEW', 'CLOSED', 'WITHDRAWN'].includes(item?.status) && item?.status === 'OPEN' && item?.personalized_advice === false && item?.moral_verdict === false && item?.teaching_authority === false && item?.autonomous_theology === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible projects keep the title hidden.'
        : (payload?.error || 'Visible projects could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ethics-project-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ethics/projects/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('project-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ethics project read. The project, title, and question stay hidden. Personalized advice is refused. No file is uploaded.'
        : (payload?.error || 'The stored ethics project could not be read.')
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ethics/projects/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('project-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Project command read. The project, title, and question summary stay hidden. This open project is not published. Personalized advice is refused. Faith was not inferred and no email was sent.'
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
  paintSurface(panel, 'loading', 'Creating ethics project…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ethics/projects', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eth-project'),
        title: form.elements.title.value,
        question_summary: form.elements.question_summary.value,
        boundary_note: form.elements.boundary_note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The ethics project could not be created.');
      return;
    }
    form.elements.title.value = '';
    form.elements.question_summary.value = '';
    await loadProjects();
    if (payload.project_id) await showProject(payload.project_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ethics-document-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ethics-document-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ethics/documents/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const levels = ['MAGISTERIUM', 'COUNCIL', 'PAPAL', 'DICASTERY', 'CATECHISM', 'OTHER'];
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && levels.includes(item?.authority_level) && item?.moral_verdict === false && item?.personalized_advice === false && item?.teaching_authority === false && item?.autonomous_theology === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible documents keep the title hidden.'
        : (payload?.error || 'Visible documents could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ethics-document-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ethics/documents/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('document-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored magisterial document read. The document, slug, title, edition, and locator stay hidden. This is not catalog approval. Software has no teaching authority. No file is uploaded.'
        : (payload?.error || 'The stored magisterial document could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('document-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ethics/documents/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('document-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Document command read. The document, slug, title, edition, and locator stay hidden. This published document is not catalog approval. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The document command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-document-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('document-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing Magisterial document…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ethics/documents', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eth-document'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        authority_level: form.elements.authority_level.value,
        edition_label: form.elements.edition_label.value,
        locator: form.elements.locator.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The Magisterial document could not be published.');
      return;
    }
    await loadDocuments();
    if (payload.document_id) await showDocument(payload.document_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ethics-comparison-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ethics-comparison-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ethics/comparisons/open?status=BLOCKED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'RECORDED', 'BLOCKED'].includes(item?.status) && item?.status === 'BLOCKED' && item?.unresolved_conflict === true && item?.publication_allowed === false && item?.moral_verdict === false && item?.personalized_advice === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible comparisons keep the summary hidden.'
        : (payload?.error || 'Visible comparisons could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ethics-comparison-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ethics/comparisons/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('comparison-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ethics comparison read. The comparison, project, documents, and summary stay hidden. Publication stays off. No file is uploaded.'
        : (payload?.error || 'The stored ethics comparison could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('comparison-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ethics/comparisons/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('comparison-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Comparison command read. The comparison, project, document ids, and comparison summary stay hidden. This blocked comparison is not published. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The comparison command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('compare-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('comparison-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording ethics comparison…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ethics/comparisons', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('eth-compare'),
        project_id: form.elements.project_id.value,
        document_ids: [form.elements.document_id_a.value, form.elements.document_id_b.value],
        comparison_summary: form.elements.comparison_summary.value,
        unresolved_conflict: form.elements.unresolved_conflict.checked
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The ethics comparison could not be recorded.');
      return;
    }
    await loadComparisons();
    if (payload.comparison_id) await showComparison(payload.comparison_id);
  } finally {
    button.disabled = false;
  }
});

loadEthicsResearch();
