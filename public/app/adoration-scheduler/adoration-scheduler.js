import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setForms(canCoordinate, canReserve) {
  for (const id of ['schedule-form', 'reminder-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canCoordinate;
  }
  for (const id of ['reserve-form', 'preference-form', 'substitute-form', 'offer-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canReserve;
  }
}

async function showOne(path, panelId, errorCopy, readyCopy) {
  const panel = document.getElementById(panelId);
  paintSurface(panel, 'loading', 'Loading…');
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || errorCopy);
    return;
  }
  paintSurface(panel, 'ready', readyCopy(payload));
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

async function loadAdoration() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading adoration scheduler…',
    empty: 'Sign in to reserve a capacity-one adoration hour. Public rosters are never shown.',
    error: home.payload?.error || 'Adoration scheduler could not be loaded.'
  });
  if (!home.response.ok) return;
  const schedules = await loadList(
    '/api/app/adoration-scheduler/schedules',
    'schedule-list',
    'No open adoration hours are listed. Capacity is one.',
    (items) => items.map((item) => item.title).join('; ') + '. Capacity is one.',
    'schedule_id',
    (id) => showOne(`/api/app/adoration-scheduler/schedule?schedule_id=${encodeURIComponent(id)}`, 'schedule-result', 'That schedule could not be loaded.', (p) => `${p.status}. Capacity is one.`)
  );
  setForms(Boolean(schedules?.payload?.can_coordinate), true);
  await loadList(
    '/api/app/adoration-scheduler/commitments',
    'commitment-list',
    'No reserved hours are listed. Public rosters are never shown.',
    (items) => items.map((item) => item.status).join('; ') + '. Public rosters are never shown.',
    'commitment_id',
    (id) => showOne(`/api/app/adoration-scheduler/commitment?commitment_id=${encodeURIComponent(id)}`, 'commitment-result', 'That commitment could not be loaded.', (p) => `${p.status}. Public rosters are never shown.`)
  );
  await loadList(
    '/api/app/adoration-scheduler/preferences',
    'preference-list',
    'No reminder preferences are listed. This is not live email.',
    (items) => items.map((item) => item.status).join('; ') + '. This is not live email.',
    'preference_id',
    (id) => showOne(`/api/app/adoration-scheduler/preference?preference_id=${encodeURIComponent(id)}`, 'preference-result', 'That preference could not be loaded.', (p) => `${p.status}. This is not live email.`)
  );
  await loadList(
    '/api/app/adoration-scheduler/reminders',
    'reminder-list',
    'No queued reminders are listed. This is not live email.',
    (items) => items.map((item) => item.status).join('; ') + '. This is not live email.',
    'reminder_id',
    (id) => showOne(`/api/app/adoration-scheduler/reminder?reminder_id=${encodeURIComponent(id)}`, 'reminder-result', 'That reminder could not be loaded.', (p) => `${p.status}. This is not live email.`)
  );
  await loadList(
    '/api/app/adoration-scheduler/substitutes',
    'substitute-list',
    'No substitute requests are listed. Public identity is never exposed.',
    (items) => items.map((item) => item.status).join('; ') + '. Public identity is never exposed.',
    'substitute_request_id',
    (id) => showOne(`/api/app/adoration-scheduler/substitute?substitute_request_id=${encodeURIComponent(id)}`, 'substitute-result', 'That substitute request could not be loaded.', (p) => `${p.status}. Public identity is never exposed.`)
  );
  await loadList(
    '/api/app/adoration-scheduler/offers',
    'offer-list',
    'No substitute offers are listed.',
    (items) => items.map((item) => item.status).join('; ') + '.',
    'offer_id',
    (id) => showOne(`/api/app/adoration-scheduler/offer?offer_id=${encodeURIComponent(id)}`, 'offer-result', 'That offer could not be loaded.', (p) => `${p.status}.`)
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
    await loadAdoration();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('adoration-schedule-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('adoration-schedule-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/adoration-scheduler/schedules/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.public_roster === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible adoration schedules keep the title hidden.'
        : (payload?.error || 'Visible adoration schedules could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('adoration-schedule-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/schedules/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('schedule-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored adoration hour read. Capacity stays one. The hour, title, and timezone stay hidden. No commitment is attached.'
        : (payload?.error || 'The stored adoration hour could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('schedule-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const scheduleRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/schedules/command?request_id=${encodeURIComponent(scheduleRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('schedule-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Schedule command read. The hour label stays hidden. A later reservation does not change this command.'
        : (payload?.error || 'The schedule command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('schedule-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/adoration-scheduler/schedules', {
    request_id: requestId('ado-sch'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    hour_label: form.elements.hour_label.value,
    timezone_label: form.elements.timezone_label.value
  }, 'schedule-result', 'Opening schedule…', 'The schedule could not be opened.',
  (id) => showOne(`/api/app/adoration-scheduler/schedule?schedule_id=${encodeURIComponent(id)}`, 'schedule-result', 'That schedule could not be loaded.', (p) => `${p.status}. Capacity is one.`),
  'schedule_id');
});

document.getElementById('adoration-commitment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('adoration-commitment-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/adoration-scheduler/commitments/open?status=RESERVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RESERVED' && item?.confirmation === true && item?.public_roster === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible adoration reservations keep the hour hidden.'
        : (payload?.error || 'Visible adoration reservations could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('adoration-commitment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/commitments/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('commitment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored reservation read. Confirmation stays recorded. The holder, the hour, and the schedule stay hidden.'
        : (payload?.error || 'The stored reservation could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('commitment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const reservationRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/commitments/command?request_id=${encodeURIComponent(reservationRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('commitment-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Reservation command read. The schedule id stays hidden. The open schedule command stays capacity one.'
        : (payload?.error || 'The reservation command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('reserve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/adoration-scheduler/commitments', {
    request_id: requestId('ado-cmt'),
    schedule_id: form.elements.schedule_id.value
  }, 'commitment-result', 'Reserving hour…', 'The hour could not be reserved.',
  (id) => showOne(`/api/app/adoration-scheduler/commitment?commitment_id=${encodeURIComponent(id)}`, 'commitment-result', 'That commitment could not be loaded.', (p) => `${p.status}. Public rosters are never shown.`),
  'commitment_id');
});

document.getElementById('adoration-preference-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('adoration-preference-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/adoration-scheduler/preferences/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible reminder preferences keep the channel hidden.'
        : (payload?.error || 'Visible reminder preferences could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('adoration-preference-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/preferences/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('preference-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored reminder preference read. Consent stays recorded and the preference stays opted in. The channel, timing, and owner stay hidden.'
        : (payload?.error || 'The stored reminder preference could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('preference-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const preferenceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/preferences/command?request_id=${encodeURIComponent(preferenceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('preference-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Preference command read. The timing label stays hidden. The reserved hour command stays reserved.'
        : (payload?.error || 'The preference command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('preference-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/adoration-scheduler/preferences', {
    request_id: requestId('ado-prf'),
    channel_label: form.elements.channel_label.value,
    timing_label: form.elements.timing_label.value,
    timezone_label: form.elements.timezone_label.value,
    consent_given: true
  }, 'preference-result', 'Saving preference…', 'The preference could not be saved.',
  (id) => showOne(`/api/app/adoration-scheduler/preference?preference_id=${encodeURIComponent(id)}`, 'preference-result', 'That preference could not be loaded.', (p) => `${p.status}. This is not live email.`),
  'preference_id');
});

document.getElementById('reminder-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const status = form.elements.namedItem('status').value;
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/reminders/open?status=${encodeURIComponent(status)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reminder-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Visible adoration reminders read. The message stays hidden. No email is sent.'
        : (payload?.error || 'The visible adoration reminders could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('adoration-reminder-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/reminders/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reminder-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored reminder read. The message stays hidden. No email is sent.'
        : (payload?.error || 'The stored reminder could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('reminder-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const reminderRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/reminders/command?request_id=${encodeURIComponent(reminderRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reminder-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Reminder command read. The generic message stays hidden. The active preference command stays active.'
        : (payload?.error || 'The reminder command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('reminder-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/adoration-scheduler/reminders', {
    request_id: requestId('ado-rmd'),
    commitment_id: form.elements.commitment_id.value,
    preference_id: form.elements.preference_id.value,
    generic_message: form.elements.generic_message.value
  }, 'reminder-result', 'Queuing reminder…', 'The reminder could not be queued.',
  (id) => showOne(`/api/app/adoration-scheduler/reminder?reminder_id=${encodeURIComponent(id)}`, 'reminder-result', 'That reminder could not be loaded.', (p) => `${p.status}. This is not live email.`),
  'reminder_id');
});

document.getElementById('adoration-substitute-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('adoration-substitute-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/adoration-scheduler/substitutes/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.public_identity_exposed === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible substitute requests keep the requester hidden.'
        : (payload?.error || 'Visible substitute requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('adoration-substitute-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/substitutes/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('substitute-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored substitute request read. Identity stays private. The requester and the hour stay hidden.'
        : (payload?.error || 'The stored substitute request could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('substitute-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const substituteRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/substitutes/command?request_id=${encodeURIComponent(substituteRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('substitute-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Substitute command read. The commitment id stays hidden. This open request is not the open schedule.'
        : (payload?.error || 'The substitute command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('substitute-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/adoration-scheduler/substitutes', {
    request_id: requestId('ado-sub'),
    commitment_id: form.elements.commitment_id.value
  }, 'substitute-result', 'Requesting substitute…', 'The substitute could not be requested.',
  (id) => showOne(`/api/app/adoration-scheduler/substitute?substitute_request_id=${encodeURIComponent(id)}`, 'substitute-result', 'That substitute request could not be loaded.', (p) => `${p.status}. Public identity is never exposed.`),
  'substitute_request_id');
});

document.getElementById('offer-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const acceptanceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/offers/recorded?request_id=${encodeURIComponent(acceptanceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored substitute acceptance read. The volunteer, offer, and commitment stay hidden. A public roster is not shown.'
        : (payload?.error || 'The stored substitute acceptance could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offer-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const acceptanceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/adoration-scheduler/offers/command?request_id=${encodeURIComponent(acceptanceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Acceptance command read. The volunteer stays hidden. The open substitute command stays open.'
        : (payload?.error || 'The acceptance command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offer-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/adoration-scheduler/offers', {
    request_id: requestId('ado-off'),
    substitute_request_id: form.elements.substitute_request_id.value
  }, 'offer-result', 'Accepting substitute…', 'The substitute could not be accepted.',
  (id) => showOne(`/api/app/adoration-scheduler/offer?offer_id=${encodeURIComponent(id)}`, 'offer-result', 'That offer could not be loaded.', (p) => `${p.status}.`),
  'offer_id');
});

loadAdoration();
