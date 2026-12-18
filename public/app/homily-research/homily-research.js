import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setOwnerForms(canReview) {
  for (const id of ['edition-form', 'passage-form', 'work-form', 'patristic-form', 'context-form', 'packet-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canReview;
  }
}

async function showEdition(editionId) {
  const panel = document.getElementById('edition-result');
  paintSurface(panel, 'loading', 'Loading edition…');
  const {response, payload} = await authorizedJson(
    `/api/app/homily-research/edition?edition_id=${encodeURIComponent(editionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That edition could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Scripture is never invented.`);
}

async function showWork(workId) {
  const panel = document.getElementById('work-result');
  paintSurface(panel, 'loading', 'Loading work…');
  const {response, payload} = await authorizedJson(
    `/api/app/homily-research/work?work_id=${encodeURIComponent(workId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That work could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Qualification is required.`);
}

async function showContext(entryId) {
  const panel = document.getElementById('context-result');
  paintSurface(panel, 'loading', 'Loading context…');
  const {response, payload} = await authorizedJson(
    `/api/app/homily-research/context-entry?context_entry_id=${encodeURIComponent(entryId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That context entry could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Assistance is never doctrine.`);
}

async function showPacket(packetId) {
  const panel = document.getElementById('packet-result');
  paintSurface(panel, 'loading', 'Loading packet…');
  const {response, payload} = await authorizedJson(
    `/api/app/homily-research/packet?packet_id=${encodeURIComponent(packetId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That packet could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Assistance is never doctrine.`);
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

async function loadHomilyResearch() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading homily research…',
    empty: 'Sign in to search authorized Scripture editions. Scripture is never invented.',
    error: home.payload?.error || 'Homily research could not be loaded.'
  });
  if (!home.response.ok) return;
  const editions = await loadList(
    '/api/app/homily-research/editions',
    'edition-list',
    'No authorized Scripture editions are listed. Scripture is never invented.',
    (items) => items.map((item) => item.title).join('; ') + '. Scripture is never invented.',
    'edition_id',
    showEdition
  );
  if (editions?.payload) setOwnerForms(Boolean(editions.payload.can_review));
  await loadList(
    '/api/app/homily-research/works',
    'work-list',
    'No qualified patristic works are listed.',
    (items) => items.map((item) => item.title).join('; ') + '. Qualification is required.',
    'work_id',
    showWork
  );
  await loadList(
    '/api/app/homily-research/context',
    'context-list',
    'No reviewed context is listed. Assistance is never doctrine.',
    (items) => items.map((item) => item.title).join('; ') + '. Assistance is never doctrine.',
    'context_entry_id',
    showContext
  );
  await loadList(
    '/api/app/homily-research/packets',
    'packet-list',
    'No research packets are listed. Assistance is never doctrine.',
    (items) => items.map((item) => item.title).join('; ') + '. Assistance is never doctrine.',
    'packet_id',
    showPacket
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
    await loadHomilyResearch();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('homily-edition-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('homily-edition-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/homily-research/editions/open?status=AUTHORIZED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'AUTHORIZED' && item?.invented_or_conflated === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible scripture editions keep the title hidden.'
        : (payload?.error || 'Visible scripture editions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('homily-edition-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/editions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('edition-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored edition read. The title stays hidden. Scripture is not invented.'
        : (payload?.error || 'The stored edition could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('edition-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const editionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/editions/command?request_id=${encodeURIComponent(editionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('edition-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Edition command read. The title stays hidden. Scripture is not invented. A later passage does not change this command.'
        : (payload?.error || 'The edition command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('edition-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/homily-research/editions', {
    request_id: requestId('hom-edt'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    language_tag: form.elements.language_tag.value
  }, 'edition-result', 'Publishing edition…', 'The edition could not be published.', showEdition, 'edition_id');
});

document.getElementById('homily-passage-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('homily-passage-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/homily-research/passages/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.invented_or_conflated === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible scripture passages keep the citation hidden.'
        : (payload?.error || 'Visible scripture passages could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('homily-passage-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/passages/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('scripture-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored passage read. The verse stays hidden. Scripture is not invented.'
        : (payload?.error || 'The stored passage could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('passage-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const passageRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/passages/command?request_id=${encodeURIComponent(passageRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('scripture-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Passage command read. The verse stays hidden. Scripture is not invented. A later work does not change this command.'
        : (payload?.error || 'The passage command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('passage-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/homily-research/passages', {
    request_id: requestId('hom-scp'),
    edition_id: form.elements.edition_id.value,
    citation_label: form.elements.citation_label.value,
    lectionary_label: form.elements.lectionary_label.value || undefined,
    verse_text: form.elements.verse_text.value,
    source_link: form.elements.source_link.value
  }, 'scripture-result', 'Adding passage…', 'The passage could not be added.', null, 'passage_id');
});

document.getElementById('scripture-search-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const panel = document.getElementById('scripture-result');
  const q = form.elements.q.value.trim();
  paintSurface(panel, 'loading', 'Searching Scripture…');
  const path = q
    ? `/api/app/homily-research/scripture-search?q=${encodeURIComponent(q)}`
    : '/api/app/homily-research/scripture-search';
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Scripture search could not be loaded.');
    return;
  }
  const items = payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No authorized Scripture matches. Scripture is never invented.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.citation_label).join('; ') + '. Scripture is never invented.');
});

document.getElementById('homily-work-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('homily-work-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/homily-research/works/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && (item?.rights_class === 'PUBLIC_DOMAIN' || item?.rights_class === 'LICENSED') && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible patristic works keep the title hidden.'
        : (payload?.error || 'Visible patristic works could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('homily-work-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/works/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored work read. The title stays hidden. This published work is public domain.'
        : (payload?.error || 'The stored work could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const workRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/works/command?request_id=${encodeURIComponent(workRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Work command read. The translator stays hidden. Scripture is not invented. A later passage does not change this command.'
        : (payload?.error || 'The work command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/homily-research/works', {
    request_id: requestId('hom-pat'),
    public_slug: form.elements.public_slug.value,
    author_label: form.elements.author_label.value,
    title: form.elements.title.value,
    edition_label: form.elements.edition_label.value,
    translator_label: form.elements.translator_label.value || undefined,
    rights_class: form.elements.rights_class.value
  }, 'work-result', 'Publishing work…', 'The work could not be published.', showWork, 'work_id');
});

document.getElementById('homily-patristic-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('homily-patristic-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/homily-research/patristic-passages/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.presented_as_doctrine === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible patristic passages keep the locator hidden.'
        : (payload?.error || 'Visible patristic passages could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('homily-patristic-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/patristic-passages/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('patristic-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored patristic passage read. The summary stays hidden. Scripture is not invented.'
        : (payload?.error || 'The stored patristic passage could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('patristic-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const patristicRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/patristic-passages/command?request_id=${encodeURIComponent(patristicRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('patristic-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Patristic command read. The summary stays hidden. Scripture is not invented. A later context note does not change this command.'
        : (payload?.error || 'The patristic command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('patristic-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/homily-research/patristic-passages', {
    request_id: requestId('hom-pps'),
    work_id: form.elements.work_id.value,
    locator_label: form.elements.locator_label.value,
    theme_label: form.elements.theme_label.value,
    passage_summary: form.elements.passage_summary.value,
    qualification_note: form.elements.qualification_note.value
  }, 'patristic-result', 'Adding passage…', 'The passage could not be added.', null, 'passage_id');
});

document.getElementById('patristics-search-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const panel = document.getElementById('patristic-result');
  const q = form.elements.q.value.trim();
  paintSurface(panel, 'loading', 'Searching patristics…');
  const path = q
    ? `/api/app/homily-research/patristics-search?q=${encodeURIComponent(q)}`
    : '/api/app/homily-research/patristics-search';
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Patristic search could not be loaded.');
    return;
  }
  const items = payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No qualified patristic matches.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.locator_label).join('; ') + '. Qualification is required.');
});

document.getElementById('homily-context-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('homily-context-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/homily-research/context/open?status=REVIEWED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'REVIEWED' && item?.human_reviewed === true && item?.presented_as_doctrine === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible homily context keeps the title hidden.'
        : (payload?.error || 'Visible homily context could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('homily-context-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/context/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('context-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored context note read. The summary stays hidden. This note is not doctrine.'
        : (payload?.error || 'The stored context note could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('context-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const contextRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/context/command?request_id=${encodeURIComponent(contextRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('context-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Context command read. The summary stays hidden. This note is not doctrine. A later packet does not change this command.'
        : (payload?.error || 'The context command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('context-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/homily-research/context', {
    request_id: requestId('hom-ctx'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    context_summary: form.elements.context_summary.value,
    source_citation: form.elements.source_citation.value,
    limitations_summary: form.elements.limitations_summary.value,
    human_reviewed: true
  }, 'context-result', 'Reviewing context…', 'The context could not be reviewed.', showContext, 'context_entry_id');
});

document.getElementById('homily-packet-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('homily-packet-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/homily-research/packets/open?status=REVIEWED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'REVIEWED' && item?.presented_as_doctrine === false && item?.final_homily === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible homily packets keep the title hidden.'
        : (payload?.error || 'Visible homily packets could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('homily-packet-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/packets/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('packet-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored packet read. The title stays hidden. This packet is not doctrine.'
        : (payload?.error || 'The stored packet could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('packet-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const packetRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/homily-research/packets/command?request_id=${encodeURIComponent(packetRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('packet-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Packet command read. The title stays hidden. This packet is not doctrine. A later photo refusal does not change this command.'
        : (payload?.error || 'The packet command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('packet-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/homily-research/packets', {
    request_id: requestId('hom-pkt'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    scripture_passage_id: form.elements.scripture_passage_id.value,
    patristic_passage_id: form.elements.patristic_passage_id.value,
    context_entry_id: form.elements.context_entry_id.value
  }, 'packet-result', 'Creating packet…', 'The packet could not be created.', showPacket, 'packet_id');
});

loadHomilyResearch();
