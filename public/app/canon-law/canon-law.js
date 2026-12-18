import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setOwnerForms(canReview) {
  for (const id of ['source-form', 'provision-form', 'search-form', 'jurisprudence-form', 'matter-form', 'flag-form', 'dispose-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canReview;
  }
}

async function showSource(sourceId) {
  const panel = document.getElementById('source-result');
  paintSurface(panel, 'loading', 'Loading source…');
  const {response, payload} = await authorizedJson(
    `/api/app/canon-law/source?source_id=${encodeURIComponent(sourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That source could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not legal advice.`);
}

async function showSearch(searchRunId) {
  const panel = document.getElementById('search-result');
  paintSurface(panel, 'loading', 'Loading search run…');
  const {response, payload} = await authorizedJson(
    `/api/app/canon-law/search-run?search_run_id=${encodeURIComponent(searchRunId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That search run could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.result_count} results. This is not legal advice.`);
}

async function showDecision(jurisprudenceId) {
  const panel = document.getElementById('jurisprudence-result');
  paintSurface(panel, 'loading', 'Loading decision…');
  const {response, payload} = await authorizedJson(
    `/api/app/canon-law/decision?jurisprudence_id=${encodeURIComponent(jurisprudenceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That decision could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Private decisions stay compartmented.`);
}

async function showFlag(flagId) {
  const panel = document.getElementById('flag-result');
  paintSurface(panel, 'loading', 'Loading flag…');
  const {response, payload} = await authorizedJson(
    `/api/app/canon-law/flag?flag_id=${encodeURIComponent(flagId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That flag could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Issue flags are never findings.`);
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

async function loadCanonLaw() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading canon law research…',
    empty: 'Sign in to search verified canon sources. This is not legal advice.',
    error: home.payload?.error || 'Canon law research could not be loaded.'
  });
  if (!home.response.ok) return;
  const sources = await loadList(
    '/api/app/canon-law/sources',
    'source-list',
    'No verified canon sources are listed. This is not legal advice.',
    (items) => items.map((item) => item.title).join('; ') + '. This is not legal advice.',
    'source_id',
    showSource
  );
  if (sources?.payload) setOwnerForms(Boolean(sources.payload.can_review));
  await loadList(
    '/api/app/canon-law/jurisprudence',
    'jurisprudence-list',
    'No licensed jurisprudence is listed. Private decisions stay compartmented.',
    (items) => items.map((item) => item.tribunal_label).join('; ') + '. Private decisions stay compartmented.',
    'jurisprudence_id',
    showDecision
  );
  await loadList(
    '/api/app/canon-law/flags',
    'flag-list',
    'No potential issues are listed. Issue flags are never findings.',
    (items) => items.map((item) => item.status).join('; ') + '. Issue flags are never findings.',
    'flag_id',
    showFlag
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
    await loadCanonLaw();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('canon-source-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('canon-source-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/canon-law/sources/open?status=VERIFIED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'VERIFIED' && item?.is_finding === false && item?.legal_advice === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible canon sources keep the title hidden.'
        : (payload?.error || 'Visible canon sources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('canon-source-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/sources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored source read. The slug, title, jurisdiction, and version stay hidden. This is not a finding and is not legal advice.'
        : (payload?.error || 'The stored source could not be read.')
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
    const sourceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/sources/command?request_id=${encodeURIComponent(sourceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Source command read. The title stays hidden. This is not a finding and is not legal advice. A later provision does not change this command.'
        : (payload?.error || 'The source command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('source-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/canon-law/sources', {
    request_id: requestId('can-src'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    jurisdiction_label: form.elements.jurisdiction_label.value,
    version_label: form.elements.version_label.value
  }, 'source-result', 'Publishing source…', 'The source could not be published.', showSource, 'source_id');
});

document.getElementById('canon-provision-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('canon-provision-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/canon-law/provisions/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.is_finding === false && item?.legal_advice === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible canon provisions keep the citation hidden.'
        : (payload?.error || 'Visible canon provisions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('canon-provision-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/provisions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored provision read. The citation, topic, and snippet stay hidden. The source stays verified.'
        : (payload?.error || 'The stored provision could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('provision-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const provisionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/provisions/command?request_id=${encodeURIComponent(provisionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('source-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Provision command read. The citation stays hidden. This is not a finding and is not legal advice. A later search does not change this command.'
        : (payload?.error || 'The provision command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('provision-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/canon-law/provisions', {
    request_id: requestId('can-prv'),
    source_id: form.elements.source_id.value,
    citation_label: form.elements.citation_label.value,
    topic_label: form.elements.topic_label.value,
    snippet_summary: form.elements.snippet_summary.value
  }, 'source-result', 'Adding provision…', 'The provision could not be added.', showSource, 'source_id');
});

document.getElementById('canon-search-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('canon-search-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/canon-law/search/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && Number.isInteger(item?.result_count) && item?.result_count >= 0 && item?.is_finding === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible canon searches keep the query hidden.'
        : (payload?.error || 'Visible canon searches could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('canon-search-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/search/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('search-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored search read. The query stays hidden. No matching provision is returned.'
        : (payload?.error || 'The stored search could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('search-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const searchRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/search/command?request_id=${encodeURIComponent(searchRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('search-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Search command read. The query stays hidden. This is not a finding and is not legal advice. A later decision does not change this command.'
        : (payload?.error || 'The search command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('search-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/canon-law/search', {
    request_id: requestId('can-run'),
    q: form.elements.q.value,
    jurisdiction_label: form.elements.jurisdiction_label.value || undefined
  }, 'search-result', 'Recording search…', 'The search could not be recorded.', showSearch, 'search_run_id');
});

document.getElementById('canon-jurisprudence-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('canon-jurisprudence-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/canon-law/jurisprudence/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.access_class === 'LICENSED' && item?.is_finding === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible jurisprudence keeps the tribunal hidden.'
        : (payload?.error || 'Visible jurisprudence could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('canon-jurisprudence-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/jurisprudence/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('jurisprudence-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored decision read. The treatment stays hidden. This published decision is licensed.'
        : (payload?.error || 'The stored decision could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('jurisprudence-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const decisionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/jurisprudence/command?request_id=${encodeURIComponent(decisionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('jurisprudence-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Decision command read. The treatment stays hidden. This published decision is licensed. This is not a finding and is not legal advice. A later private decision does not change this command.'
        : (payload?.error || 'The decision command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('jurisprudence-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/canon-law/jurisprudence', {
    request_id: requestId('can-jur'),
    public_slug: form.elements.public_slug.value,
    tribunal_label: form.elements.tribunal_label.value,
    decision_date_label: form.elements.decision_date_label.value,
    procedural_posture: form.elements.procedural_posture.value,
    stable_locator: form.elements.stable_locator.value,
    treatment_summary: form.elements.treatment_summary.value,
    access_class: form.elements.access_class.value
  }, 'jurisprudence-result', 'Publishing decision…', 'The decision could not be published.', showDecision, 'jurisprudence_id');
});

document.getElementById('canon-matter-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('canon-matter-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/canon-law/matters/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.is_finding === false && item?.legal_advice === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible canon matters keep the title hidden.'
        : (payload?.error || 'Visible canon matters could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('canon-matter-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/matters/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('flag-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored matter read. The title stays hidden. This open matter is not a finding.'
        : (payload?.error || 'The stored matter could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/canon-law/matters/command?request_id=${encodeURIComponent(matterRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('flag-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Matter command read. The title stays hidden. This is not a finding and is not legal advice. A later flag does not change this command.'
        : (payload?.error || 'The matter command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('matter-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/canon-law/matters', {
    request_id: requestId('can-mat'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    document_version_label: form.elements.document_version_label.value
  }, 'flag-result', 'Opening matter…', 'The matter could not be opened.', null, 'matter_id');
});

document.getElementById('canon-flag-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('canon-flag-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/canon-law/flags/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.is_finding === false && item?.legal_advice === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible canon flags keep the issue hidden.'
        : (payload?.error || 'Visible canon flags could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('canon-flag-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/flags/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('flag-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored flag read. The issue stays hidden. This open flag is not a finding.'
        : (payload?.error || 'The stored flag could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('flag-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const flagRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/flags/command?request_id=${encodeURIComponent(flagRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('flag-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Flag command read. The issue stays hidden. This is not a finding and is not legal advice. A later dismissal does not change this command.'
        : (payload?.error || 'The flag command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('flag-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/canon-law/flags', {
    request_id: requestId('can-flg'),
    matter_id: form.elements.matter_id.value,
    issue_summary: form.elements.issue_summary.value,
    evidence_summary: form.elements.evidence_summary.value
  }, 'flag-result', 'Recording flag…', 'The flag could not be recorded.', showFlag, 'flag_id');
});

document.getElementById('dispose-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const dispositionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/canon-law/dispose/command?request_id=${encodeURIComponent(dispositionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('flag-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Disposition command read. The flag stays hidden. This is not a finding and is not legal advice. A later photo refusal does not change this command.'
        : (payload?.error || 'The disposition command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('dispose-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/canon-law/dispose', {
    request_id: requestId('can-dsp'),
    flag_id: form.elements.flag_id.value,
    status: form.elements.status.value
  }, 'flag-result', 'Recording disposition…', 'The flag could not be disposed.', showFlag, 'flag_id');
});

loadCanonLaw();
