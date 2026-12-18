import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showProject(projectId) {
  const panel = document.getElementById('project-result');
  paintSurface(panel, 'loading', 'Loading healthcare ethics project…');
  const {response, payload} = await authorizedJson(
    `/api/app/healthcare-ethics/project?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That healthcare ethics project could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not clinical advice.`);
}

async function showDirective(directiveId) {
  const panel = document.getElementById('directive-result');
  paintSurface(panel, 'loading', 'Loading healthcare directive…');
  const {response, payload} = await authorizedJson(
    `/api/app/healthcare-ethics/directive?directive_id=${encodeURIComponent(directiveId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That healthcare directive could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title} · ${payload.edition_label}. Software has no teaching authority.`);
}

async function showFinding(findingId) {
  const panel = document.getElementById('finding-result');
  paintSurface(panel, 'loading', 'Loading healthcare ethics finding…');
  const {response, payload} = await authorizedJson(
    `/api/app/healthcare-ethics/finding?finding_id=${encodeURIComponent(findingId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That healthcare ethics finding could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not autonomous theology.`);
}

async function loadProjects() {
  const panel = document.getElementById('project-list');
  paintSurface(panel, 'loading', 'Loading healthcare ethics projects…');
  const listed = await authorizedJson('/api/app/healthcare-ethics/projects');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Healthcare ethics projects could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No healthcare ethics projects are listed. This is not clinical advice.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. This is not clinical advice.');
  if (items[0]?.project_id) await showProject(items[0].project_id);
}

async function loadDirectives() {
  const panel = document.getElementById('directive-list');
  paintSurface(panel, 'loading', 'Loading healthcare directives…');
  const listed = await authorizedJson('/api/app/healthcare-ethics/directives');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Healthcare directives could not be loaded.');
    return;
  }
  const directiveForm = document.getElementById('directive-form');
  if (directiveForm) directiveForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No healthcare directives are listed. Software has no teaching authority.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Software has no teaching authority.');
  if (items[0]?.directive_id) await showDirective(items[0].directive_id);
}

async function loadFindings() {
  const panel = document.getElementById('finding-list');
  paintSurface(panel, 'loading', 'Loading healthcare ethics findings…');
  const listed = await authorizedJson('/api/app/healthcare-ethics/findings');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Healthcare ethics findings could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No healthcare ethics findings are listed. This is not autonomous theology.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. This is not autonomous theology.');
  if (items[0]?.finding_id) await showFinding(items[0].finding_id);
}

async function loadHealth() {
  renderJourneyState('loading', 'Loading healthcare ethics…');
  const listed = await authorizedJson('/api/app/healthcare-ethics/projects');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Healthcare ethics could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No healthcare ethics projects yet. This is not clinical advice. This is not autonomous theology.'
      : 'Healthcare ethics loaded. This is not clinical advice. This is not autonomous theology.'
  );
  await loadProjects();
  await loadDirectives();
  await loadFindings();
  const query = new URLSearchParams(location.search);
  if (query.get('project_id')) await showProject(query.get('project_id'));
  if (query.get('directive_id')) await showDirective(query.get('directive_id'));
  if (query.get('finding_id')) await showFinding(query.get('finding_id'));
}

document.getElementById('health-project-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('health-project-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/healthcare-ethics/projects/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.deidentified === true && item?.clinical_advice === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible projects keep the title hidden.'
        : (payload?.error || 'Visible projects could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('health-project-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/healthcare-ethics/projects/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('project-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored healthcare project read. The project, title, and question summary stay hidden. This is not clinical advice. No file was uploaded.'
        : (payload?.error || 'The stored healthcare project could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('health-project-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/healthcare-ethics/projects/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('project-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Project command read. The project, title, and question summary stay hidden. This is not clinical advice. Faith was not inferred.'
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
  paintSurface(panel, 'loading', 'Opening healthcare ethics project…');
  try {
    const {response, payload} = await authorizedJson('/api/app/healthcare-ethics/projects', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('hlth-prj'),
        title: form.elements.title.value,
        question_summary: form.elements.question_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The healthcare ethics project could not be opened.');
      return;
    }
    await loadProjects();
    if (payload.project_id) await showProject(payload.project_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('health-directive-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('health-directive-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/healthcare-ethics/directives/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.applicable === true && item?.superseded_or_inapplicable === false && item?.clinical_advice === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible directives keep the title hidden.'
        : (payload?.error || 'Visible directives could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('health-directive-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/healthcare-ethics/directives/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('directive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored healthcare directive read. The directive, slug, title, issuer, and checksum stay hidden. This is not an uploaded file. Clinical advice is not given.'
        : (payload?.error || 'The stored healthcare directive could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('directive-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/healthcare-ethics/directives/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('directive-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Directive command read. The directive, slug, title, issuer, and checksum stay hidden. This is not an uploaded file. Faith was not inferred.'
        : (payload?.error || 'The directive command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('directive-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('directive-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing healthcare directive…');
  try {
    const {response, payload} = await authorizedJson('/api/app/healthcare-ethics/directives', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('hlth-dir'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        issuer_label: form.elements.issuer_label.value,
        jurisdiction_code: form.elements.jurisdiction_code.value,
        edition_label: form.elements.edition_label.value,
        effective_from: Number(form.elements.effective_from.value),
        content_checksum: form.elements.content_checksum.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The healthcare directive could not be published.');
      return;
    }
    await loadDirectives();
    if (payload.directive_id) await showDirective(payload.directive_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('health-finding-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('health-finding-open-status');
  button.disabled = true;
  try {
    const findingStatus = form.elements.status.value;
    const query = findingStatus ? `?status=${encodeURIComponent(findingStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/healthcare-ethics/findings/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored healthcare ethics findings listed. The citation and the summary stay hidden.'
        : (payload?.error || 'Stored healthcare ethics findings could not be listed.');
    }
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/healthcare-ethics/findings/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('finding-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Finding command read. The finding, citation, and summary stay hidden. This is not clinical advice. Faith was not inferred.'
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
  paintSurface(panel, 'loading', 'Recording healthcare ethics finding…');
  try {
    const {response, payload} = await authorizedJson('/api/app/healthcare-ethics/findings', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('hlth-fnd'),
        project_id: form.elements.project_id.value,
        directive_id: form.elements.directive_id.value,
        teaching_citation: form.elements.teaching_citation.value,
        finding_summary: form.elements.finding_summary.value,
        uncertainty_note: form.elements.uncertainty_note.value,
        unresolved_review: form.elements.unresolved_review.value === 'true'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The healthcare ethics finding could not be recorded.');
      return;
    }
    await loadFindings();
    if (payload.finding_id) await showFinding(payload.finding_id);
  } finally {
    button.disabled = false;
  }
});

loadHealth();
