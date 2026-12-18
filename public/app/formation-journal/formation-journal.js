import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setWriteForms(canWrite) {
  for (const id of ['entry-form', 'seal-form', 'reading-form', 'progress-form', 'goal-form', 'checkin-form', 'status-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canWrite;
  }
}

async function showEntry(entryId) {
  const panel = document.getElementById('entry-result');
  paintSurface(panel, 'loading', 'Loading entry…');
  const {response, payload} = await authorizedJson(
    `/api/app/formation-journal/entry?entry_id=${encodeURIComponent(entryId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That entry could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. The server cannot read plaintext.`);
}

async function showReading(readingItemId) {
  const panel = document.getElementById('reading-result');
  paintSurface(panel, 'loading', 'Loading reading…');
  const {response, payload} = await authorizedJson(
    `/api/app/formation-journal/reading-item?reading_item_id=${encodeURIComponent(readingItemId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That reading item could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Reading choices never leak.`);
}

async function showProgress(progressId) {
  const panel = document.getElementById('progress-result');
  paintSurface(panel, 'loading', 'Loading progress…');
  const {response, payload} = await authorizedJson(
    `/api/app/formation-journal/progress-record?progress_id=${encodeURIComponent(progressId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That progress record could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Spiritual state is never inferred.`);
}

async function showGoal(goalId) {
  const panel = document.getElementById('goal-result');
  paintSurface(panel, 'loading', 'Loading goal…');
  const {response, payload} = await authorizedJson(
    `/api/app/formation-journal/goal?goal_id=${encodeURIComponent(goalId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That goal could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Spiritual state is never inferred.`);
}

async function showCheckin(checkinId) {
  const panel = document.getElementById('checkin-result');
  paintSurface(panel, 'loading', 'Loading check-in…');
  const {response, payload} = await authorizedJson(
    `/api/app/formation-journal/checkin?checkin_id=${encodeURIComponent(checkinId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That check-in could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Punitive streaks are refused.`);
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

async function loadJournal() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading formation journal…',
    empty: 'Sign in to keep a ciphertext-only formation journal. The server cannot read plaintext.',
    error: home.payload?.error || 'Formation journal could not be loaded.'
  });
  if (!home.response.ok) return;
  const entries = await loadList(
    '/api/app/formation-journal/entries',
    'entry-list',
    'No encrypted entries are listed. The server cannot read plaintext.',
    (items) => items.map((item) => item.status).join('; ') + '. The server cannot read plaintext.',
    'entry_id',
    showEntry
  );
  if (entries?.payload) setWriteForms(Boolean(entries.payload.can_write));
  await loadList(
    '/api/app/formation-journal/reading',
    'reading-list',
    'No private reading items are listed. Reading choices never leak.',
    (items) => items.map((item) => item.title).join('; ') + '. Reading choices never leak.',
    'reading_item_id',
    showReading
  );
  await loadList(
    '/api/app/formation-journal/progress',
    'progress-list',
    'No reading progress is listed.',
    (items) => items.map((item) => item.status).join('; ') + '. Spiritual state is never inferred.',
    'progress_id',
    showProgress
  );
  await loadList(
    '/api/app/formation-journal/goals',
    'goal-list',
    'No formation goals are listed. Spiritual state is never inferred.',
    (items) => items.map((item) => item.title).join('; ') + '. Spiritual state is never inferred.',
    'goal_id',
    showGoal
  );
  await loadList(
    '/api/app/formation-journal/checkins',
    'checkin-list',
    'No goal check-ins are listed.',
    (items) => items.map((item) => item.status).join('; ') + '. Punitive streaks are refused.',
    'checkin_id',
    showCheckin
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
    await loadJournal();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('formation-entry-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('formation-entry-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/formation-journal/entries/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.sealed === false && item?.plaintext_retained === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible journal entries keep the ciphertext hidden.'
        : (payload?.error || 'Visible journal entries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('formation-journal-entry-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/entries/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('entry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored journal entry read. The ciphertext and the key envelope stay hidden. The entry is not sealed. Plaintext is not retained.'
        : (payload?.error || 'The stored journal entry could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('entry-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const entryRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/entries/command?request_id=${encodeURIComponent(entryRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('entry-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Entry command read. The ciphertext stays hidden. The server cannot read plaintext. A later seal does not change this command.'
        : (payload?.error || 'The entry command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('entry-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/formation-journal/entries', {
    request_id: requestId('frm-ent'),
    ciphertext_blob: form.elements.ciphertext_blob.value,
    key_envelope: form.elements.key_envelope.value
  }, 'entry-result', 'Storing entry…', 'The entry could not be stored.', showEntry, 'entry_id');
});

document.getElementById('seal-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const sealRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/seal/command?request_id=${encodeURIComponent(sealRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('entry-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Seal command read. The ciphertext stays hidden. The server cannot read plaintext. A later reading item does not change this command.'
        : (payload?.error || 'The seal command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('seal-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/formation-journal/seal', {
    request_id: requestId('frm-sel'),
    entry_id: form.elements.entry_id.value
  }, 'entry-result', 'Sealing entry…', 'The entry could not be sealed.', showEntry, 'entry_id');
});

document.getElementById('formation-reading-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('formation-reading-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/formation-journal/reading/open?status=IN_PROGRESS');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'IN_PROGRESS' && item?.self === true && item?.public_metadata_leaked === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible reading items keep the title hidden.'
        : (payload?.error || 'Visible reading items could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('formation-journal-reading-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/reading/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reading-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored reading item read. The title, the source, and the private note stay hidden. Reading choices stay off public metadata.'
        : (payload?.error || 'The stored reading item could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('reading-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const readingRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/reading/command?request_id=${encodeURIComponent(readingRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reading-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Reading command read. The title stays hidden. Reading choices never leak. A later progress record does not change this command.'
        : (payload?.error || 'The reading command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('reading-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/formation-journal/reading', {
    request_id: requestId('frm-rdg'),
    title: form.elements.title.value,
    source_label: form.elements.source_label.value,
    private_note_summary: form.elements.private_note_summary.value || undefined
  }, 'reading-result', 'Adding reading…', 'The reading item could not be added.', showReading, 'reading_item_id');
});

document.getElementById('formation-progress-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('formation-progress-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/formation-journal/progress/open?reading_status=IN_PROGRESS');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && item?.reading_status === 'IN_PROGRESS' && item?.self === true && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible reading progress keeps the percent hidden.'
        : (payload?.error || 'Visible reading progress could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('progress-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const progressRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/progress/command?request_id=${encodeURIComponent(progressRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('progress-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Progress command read. The reading item stays hidden. A later goal does not change this command.'
        : (payload?.error || 'The progress command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('progress-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/formation-journal/progress', {
    request_id: requestId('frm-prg'),
    reading_item_id: form.elements.reading_item_id.value,
    progress_percent: Number(form.elements.progress_percent.value)
  }, 'progress-result', 'Recording progress…', 'The progress could not be recorded.', showProgress, 'progress_id');
});

document.getElementById('formation-goal-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('formation-goal-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/formation-journal/goals/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.self === true && item?.spiritual_state_inferred === false && item?.punitive_streak === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible formation goals keep the title hidden.'
        : (payload?.error || 'Visible formation goals could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('formation-journal-goal-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/goals/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('goal-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored goal read. The title and the summary stay hidden. No punitive streak or inferred spiritual state is recorded.'
        : (payload?.error || 'The stored goal could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('goal-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const goalRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/goals/command?request_id=${encodeURIComponent(goalRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('goal-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Goal command read. The title and the summary stay hidden. A later check-in does not change this command.'
        : (payload?.error || 'The goal command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('goal-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/formation-journal/goals', {
    request_id: requestId('frm-gol'),
    title: form.elements.title.value,
    goal_summary: form.elements.goal_summary.value
  }, 'goal-result', 'Creating goal…', 'The goal could not be created.', showGoal, 'goal_id');
});

document.getElementById('formation-checkin-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('formation-checkin-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/formation-journal/checkins/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && item?.self === true && item?.spiritual_state_inferred === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible goal check-ins keep the summary hidden.'
        : (payload?.error || 'Visible goal check-ins could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('formation-checkin-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/checkins/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('checkin-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored check-in read. The summary stays hidden. The goal stays active.'
        : (payload?.error || 'The stored check-in could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('checkin-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const checkinRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/checkins/command?request_id=${encodeURIComponent(checkinRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('checkin-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Check-in command read. The summary stays hidden. A later status update does not change this command.'
        : (payload?.error || 'The check-in command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('checkin-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/formation-journal/checkins', {
    request_id: requestId('frm-chk'),
    goal_id: form.elements.goal_id.value,
    checkin_summary: form.elements.checkin_summary.value
  }, 'checkin-result', 'Recording check-in…', 'The check-in could not be recorded.', showCheckin, 'checkin_id');
});

document.getElementById('status-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const statusRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/formation-journal/status/command?request_id=${encodeURIComponent(statusRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('goal-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Status command read. The goal title stays hidden. The original goal command stays active.'
        : (payload?.error || 'The status command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('status-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/formation-journal/status', {
    request_id: requestId('frm-sts'),
    goal_id: form.elements.goal_id.value,
    status: form.elements.status.value
  }, 'goal-result', 'Updating goal…', 'The goal could not be updated.', showGoal, 'goal_id');
});

loadJournal();
