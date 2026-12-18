import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showSource(sourceDocumentId) {
  const panel = document.getElementById('source-result');
  paintSurface(panel, 'loading', 'Loading translation source…');
  const {response, payload} = await authorizedJson(
    `/api/app/translation/source?source_document_id=${encodeURIComponent(sourceDocumentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That translation source could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title} · ${payload.source_language}. Machine output is never approved.`);
}

async function showProject(projectId) {
  const panel = document.getElementById('project-result');
  paintSurface(panel, 'loading', 'Loading translation project…');
  const {response, payload} = await authorizedJson(
    `/api/app/translation/project?project_id=${encodeURIComponent(projectId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That translation project could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Machine output is never approved.`);
}

async function showTerm(terminologyEntryId) {
  const panel = document.getElementById('term-result');
  paintSurface(panel, 'loading', 'Loading terminology…');
  const {response, payload} = await authorizedJson(
    `/api/app/translation/term?terminology_entry_id=${encodeURIComponent(terminologyEntryId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That terminology entry could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.source_term} → ${payload.target_term}. This is not autonomous theology.`);
}

async function showIssue(issueId) {
  const panel = document.getElementById('issue-result');
  paintSurface(panel, 'loading', 'Loading translation issue…');
  const {response, payload} = await authorizedJson(
    `/api/app/translation/issue?issue_id=${encodeURIComponent(issueId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That translation issue could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status} · ${payload.risk_level}. Software has no teaching authority.`);
}

async function loadSources() {
  const panel = document.getElementById('source-list');
  paintSurface(panel, 'loading', 'Loading translation sources…');
  const listed = await authorizedJson('/api/app/translation/sources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Translation sources could not be loaded.');
    return;
  }
  const registerForm = document.getElementById('register-source-form');
  const termForm = document.getElementById('term-form');
  const resolveForm = document.getElementById('resolve-form');
  if (registerForm) registerForm.hidden = !listed.payload.can_publish;
  if (termForm) termForm.hidden = !listed.payload.can_publish;
  if (resolveForm) resolveForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No translation sources are listed. Machine output is never approved.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Machine output is never approved.');
  if (items[0]?.source_document_id) await showSource(items[0].source_document_id);
}

async function loadProjects() {
  const panel = document.getElementById('project-list');
  paintSurface(panel, 'loading', 'Loading translation projects…');
  const listed = await authorizedJson('/api/app/translation/projects');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Translation projects could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No translation projects are listed. Machine output is never approved.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Machine output is never approved.');
  if (items[0]?.project_id) await showProject(items[0].project_id);
}

async function loadTerms() {
  const panel = document.getElementById('term-list');
  paintSurface(panel, 'loading', 'Loading terminology…');
  const listed = await authorizedJson('/api/app/translation/terms');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Terminology could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No approved terms are listed. This is not autonomous theology.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.source_term).join('; ') + '. This is not autonomous theology.');
  if (items[0]?.terminology_entry_id) await showTerm(items[0].terminology_entry_id);
}

async function loadIssues() {
  const panel = document.getElementById('issue-list');
  paintSurface(panel, 'loading', 'Loading translation issues…');
  const listed = await authorizedJson('/api/app/translation/issues');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Translation issues could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No translation issues are listed. Software has no teaching authority.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Software has no teaching authority.');
  if (items[0]?.issue_id) await showIssue(items[0].issue_id);
}

async function loadTranslation() {
  renderJourneyState('loading', 'Loading ecclesiastical translation…');
  const listed = await authorizedJson('/api/app/translation/sources');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Ecclesiastical translation could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No translation sources yet. Machine output is never approved. This is not autonomous theology.'
      : 'Ecclesiastical translation loaded. Machine output is never approved. This is not autonomous theology.'
  );
  await loadSources();
  await loadProjects();
  await loadTerms();
  await loadIssues();
  const query = new URLSearchParams(location.search);
  if (query.get('source_document_id')) await showSource(query.get('source_document_id'));
  if (query.get('project_id')) await showProject(query.get('project_id'));
  if (query.get('terminology_entry_id')) await showTerm(query.get('terminology_entry_id'));
  if (query.get('issue_id')) await showIssue(query.get('issue_id'));
}

document.getElementById('translation-source-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('translation-source-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/translation/sources/open?status=READY');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'READY' && item?.rights_status === 'CLEARED' && item?.machine_approved === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible sources keep the title hidden.'
        : (payload?.error || 'Visible sources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('translation-source-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/translation/sources/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored translation source read. The source, slug, title, and checksum stay hidden. No file was uploaded. Machine output was not approved.'
        : (payload?.error || 'The stored translation source could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/translation/sources/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Source command read. The source, slug, title, and checksum stay hidden. No file was uploaded. Machine output was not approved. Faith was not inferred.'
        : (payload?.error || 'The source command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('register-source-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('source-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering translation source…');
  try {
    const {response, payload} = await authorizedJson('/api/app/translation/sources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('trn-src'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        source_language: form.elements.source_language.value,
        rights_status: form.elements.rights_status.value,
        content_checksum: form.elements.content_checksum.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The translation source could not be registered.');
      return;
    }
    await loadSources();
    if (payload.source_document_id) await showSource(payload.source_document_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('translation-segment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('translation-segment-open-status');
  button.disabled = true;
  try {
    const segmentStatus = form.elements.status.value;
    const query = segmentStatus ? `?status=${encodeURIComponent(segmentStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/translation/segments/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored translation segments listed. The source text stays hidden.'
        : (payload?.error || 'Stored translation segments could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('translation-project-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('translation-project-open-status');
  button.disabled = true;
  try {
    const projectStatus = form.elements.status.value;
    const query = projectStatus ? `?status=${encodeURIComponent(projectStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/translation/projects/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored translation projects listed. The title and segment text stay hidden.'
        : (payload?.error || 'Stored translation projects could not be listed.');
    }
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
    const {response, payload} = await authorizedJson(`/api/app/translation/projects/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('project-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Project command read. The project, source, title, and segment text stay hidden. Machine output was not approved. No file was uploaded. Faith was not inferred.'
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
  paintSurface(panel, 'loading', 'Opening translation project…');
  try {
    const {response, payload} = await authorizedJson('/api/app/translation/projects', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('trn-prj'),
        source_document_id: form.elements.source_document_id.value,
        title: form.elements.title.value,
        target_language: form.elements.target_language.value,
        expected_source_checksum: form.elements.expected_source_checksum.value,
        segments: [{
          source_text: form.elements.source_text.value,
          target_text: form.elements.target_text.value
        }]
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The translation project could not be opened.');
      return;
    }
    await loadProjects();
    if (payload.project_id) await showProject(payload.project_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('translation-term-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('translation-term-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/translation/terms/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && ['LOW', 'MEDIUM', 'HIGH'].includes(item?.risk_level) && item?.approval_blocked === false && item?.machine_approved === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible terms keep the source term hidden.'
        : (payload?.error || 'Visible terms could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('translation-term-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/translation/terms/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('term-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored terminology entry read. The entry, source term, target term, and context note stay hidden. Machine output was not approved. No file was uploaded.'
        : (payload?.error || 'The stored terminology entry could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('term-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/translation/terms/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('term-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Term command read. The entry, source term, target term, and context note stay hidden. Machine output was not approved. Faith was not inferred.'
        : (payload?.error || 'The term command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('term-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('term-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Comparing terminology…');
  try {
    const {response, payload} = await authorizedJson('/api/app/translation/terms', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('trn-trm'),
        source_term: form.elements.source_term.value,
        target_term: form.elements.target_term.value,
        termbase_version: form.elements.termbase_version.value,
        context_note: form.elements.context_note.value,
        risk_level: form.elements.risk_level.value,
        resolved: form.elements.risk_level.value !== 'HIGH'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The terminology comparison could not be recorded.');
      return;
    }
    await loadTerms();
    if (payload.terminology_entry_id) await showTerm(payload.terminology_entry_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('issue-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/translation/issues/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('issue-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Issue command read. The issue, project, segment, and summary stay hidden. Machine output was not approved. Faith was not inferred.'
        : (payload?.error || 'The issue command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('issue-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('issue-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Flagging translation issue…');
  try {
    const {response, payload} = await authorizedJson('/api/app/translation/issues', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('trn-iss'),
        project_id: form.elements.project_id.value,
        segment_id: form.elements.segment_id.value,
        issue_type: form.elements.issue_type.value,
        summary: form.elements.summary.value,
        risk_level: form.elements.risk_level.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The translation issue could not be flagged.');
      return;
    }
    await loadIssues();
    if (payload.issue_id) await showIssue(payload.issue_id);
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/translation/resolve/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('issue-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resolution command read. The issue and project stay hidden. The project was not approved. Machine output was not approved. Faith was not inferred.'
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
  const panel = document.getElementById('issue-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Resolving translation issue…');
  try {
    const {response, payload} = await authorizedJson('/api/app/translation/resolve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('trn-res'),
        issue_id: form.elements.issue_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The translation issue could not be resolved.');
      return;
    }
    await loadIssues();
    if (payload.issue_id) await showIssue(payload.issue_id);
  } finally {
    button.disabled = false;
  }
});

loadTranslation();
