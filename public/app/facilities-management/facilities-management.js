import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setForms(canCoordinate, canReport) {
  for (const id of ['work-order-form', 'transition-form', 'meter-form', 'reading-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canCoordinate;
  }
  const reportForm = document.getElementById('report-form');
  if (reportForm) reportForm.hidden = !canReport;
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

async function loadFacilities() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading facilities management…',
    empty: 'Sign in to report a maintenance need. Human triage is required.',
    error: home.payload?.error || 'Facilities management could not be loaded.'
  });
  if (!home.response.ok) return;
  const reports = await loadList(
    '/api/app/facilities-management/reports',
    'report-list',
    'No maintenance reports are listed. Human triage is required.',
    (items) => items.map((item) => item.status).join('; ') + '. Human triage is required.',
    'report_id',
    (id) => showOne(`/api/app/facilities-management/report?report_id=${encodeURIComponent(id)}`, 'report-result', 'That report could not be loaded.', (p) => `${p.status}. This is not emergency dispatch.`)
  );
  setForms(Boolean(reports?.payload?.can_coordinate), true);
  await loadList(
    '/api/app/facilities-management/work-orders',
    'work-order-list',
    'No work orders are listed. Authorization is human.',
    (items) => items.map((item) => item.status).join('; ') + '. Authorization is human.',
    'work_order_id',
    (id) => showOne(`/api/app/facilities-management/work-order?work_order_id=${encodeURIComponent(id)}`, 'work-order-result', 'That work order could not be loaded.', (p) => `${p.status}. Authorization is human.`)
  );
  await loadList(
    '/api/app/facilities-management/transitions',
    'transition-list',
    'No work-order transitions are listed.',
    (items) => items.map((item) => item.to_status).join('; ') + '.',
    'transition_id',
    (id) => showOne(`/api/app/facilities-management/transition?transition_id=${encodeURIComponent(id)}`, 'transition-result', 'That transition could not be loaded.', (p) => `${p.to_status}.`)
  );
  await loadList(
    '/api/app/facilities-management/meters',
    'meter-list',
    'No meters are listed. Surveillance and control are off.',
    (items) => items.map((item) => item.meter_label).join('; ') + '. Surveillance and control are off.',
    'meter_id',
    (id) => showOne(`/api/app/facilities-management/meter?meter_id=${encodeURIComponent(id)}`, 'meter-result', 'That meter could not be loaded.', (p) => `${p.status}. Surveillance and control are off.`)
  );
  await loadList(
    '/api/app/facilities-management/readings',
    'reading-list',
    'No meter readings are listed. Anomalies require human review.',
    (items) => items.map((item) => item.status).join('; ') + '. Anomalies require human review.',
    'reading_id',
    (id) => showOne(`/api/app/facilities-management/reading?reading_id=${encodeURIComponent(id)}`, 'reading-result', 'That reading could not be loaded.', (p) => `${p.status}. Anomalies require human review.`)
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
    await loadFacilities();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('facilities-report-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('facilities-report-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/facilities-management/reports/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.human_triage_required === true && item?.emergency_dispatch === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible maintenance reports keep the site hidden.'
        : (payload?.error || 'Visible maintenance reports could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('facilities-report-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/reports/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('report-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored maintenance report read. Human triage stays required. The report, site, and description stay hidden. No responder is dispatched.'
        : (payload?.error || 'The stored maintenance report could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('report-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const reportRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/reports/command?request_id=${encodeURIComponent(reportRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('report-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Report command read. The description stays hidden. Human triage is required. This is not emergency dispatch.'
        : (payload?.error || 'The report command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('report-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/facilities-management/reports', {
    request_id: requestId('fac-rpt'),
    public_slug: form.elements.public_slug.value,
    site_label: form.elements.site_label.value,
    asset_label: form.elements.asset_label.value,
    category_label: form.elements.category_label.value,
    description_text: form.elements.description_text.value,
    urgency_label: form.elements.urgency_label.value,
    safety_notice: 'Human triage required. This is not emergency dispatch. EMERGENCY_NOTICE_PLACEHOLDER'
  }, 'report-result', 'Submitting report…', 'The report could not be submitted.',
  (id) => showOne(`/api/app/facilities-management/report?report_id=${encodeURIComponent(id)}`, 'report-result', 'That report could not be loaded.', (p) => `${p.status}. This is not emergency dispatch.`),
  'report_id');
});

document.getElementById('facilities-work-order-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('facilities-work-order-open-status');
  button.disabled = true;
  try {
    const workStatus = form.elements.status.value;
    const query = workStatus ? `?status=${encodeURIComponent(workStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/work-orders/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored work orders listed. The assignee, estimate, and parts stay hidden.'
        : (payload?.error || 'Stored work orders could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-order-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const workOrderRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/work-orders/command?request_id=${encodeURIComponent(workOrderRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-order-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Work order command read. The parts label stays hidden. The submitted report command stays submitted.'
        : (payload?.error || 'The work order command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-order-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/facilities-management/work-orders', {
    request_id: requestId('fac-wo'),
    report_id: form.elements.report_id.value,
    assignee_label: form.elements.assignee_label.value,
    estimate_label: form.elements.estimate_label.value,
    parts_label: form.elements.parts_label.value,
    authorization_approved: true
  }, 'work-order-result', 'Opening work order…', 'The work order could not be opened.',
  (id) => showOne(`/api/app/facilities-management/work-order?work_order_id=${encodeURIComponent(id)}`, 'work-order-result', 'That work order could not be loaded.', (p) => `${p.status}. Authorization is human.`),
  'work_order_id');
});

document.getElementById('facilities-transition-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('facilities-transition-open-status');
  button.disabled = true;
  try {
    const transitionStatus = form.elements.status.value;
    const query = transitionStatus ? `?status=${encodeURIComponent(transitionStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/transitions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored work order transitions listed. The note stays hidden.'
        : (payload?.error || 'Stored work order transitions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('transition-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const transitionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/transitions/command?request_id=${encodeURIComponent(transitionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('transition-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Transition command read. The note stays hidden. The open work order command stays open.'
        : (payload?.error || 'The transition command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('transition-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/facilities-management/transitions', {
    request_id: requestId('fac-trn'),
    work_order_id: form.elements.work_order_id.value,
    to_status: form.elements.to_status.value,
    note_text: form.elements.note_text.value
  }, 'transition-result', 'Recording transition…', 'The transition could not be recorded.',
  (id) => showOne(`/api/app/facilities-management/transition?transition_id=${encodeURIComponent(id)}`, 'transition-result', 'That transition could not be loaded.', (p) => `${p.to_status}.`),
  'transition_id');
});

document.getElementById('facilities-meter-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('facilities-meter-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/facilities-management/meters/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.surveillance_or_control === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible facility meters keep the label hidden.'
        : (payload?.error || 'Visible facility meters could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('facilities-meter-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/meters/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('meter-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored meter read. Surveillance and control stay off. The meter, source, interval, and baseline stay hidden.'
        : (payload?.error || 'The stored meter could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('meter-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const meterRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/meters/command?request_id=${encodeURIComponent(meterRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('meter-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Meter command read. The baseline stays hidden. Surveillance and control stay off.'
        : (payload?.error || 'The meter command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('meter-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/facilities-management/meters', {
    request_id: requestId('fac-mtr'),
    public_slug: form.elements.public_slug.value,
    meter_label: form.elements.meter_label.value,
    source_label: form.elements.source_label.value,
    interval_label: form.elements.interval_label.value,
    baseline_label: form.elements.baseline_label.value
  }, 'meter-result', 'Registering meter…', 'The meter could not be registered.',
  (id) => showOne(`/api/app/facilities-management/meter?meter_id=${encodeURIComponent(id)}`, 'meter-result', 'That meter could not be loaded.', (p) => `${p.status}. Surveillance and control are off.`),
  'meter_id');
});

document.getElementById('facilities-reading-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('facilities-reading-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/facilities-management/readings/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && item?.anomaly_flagged === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible meter readings keep the value hidden.'
        : (payload?.error || 'Visible meter readings could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('facilities-reading-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/readings/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reading-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored meter reading read. The reading is not flagged and was not reviewed. The reading and the meter stay hidden.'
        : (payload?.error || 'The stored meter reading could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/facilities-management/readings/command?request_id=${encodeURIComponent(readingRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('reading-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Reading command read. The reading value stays hidden. The active meter command stays active.'
        : (payload?.error || 'The reading command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('reading-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/facilities-management/readings', {
    request_id: requestId('fac-rdg'),
    meter_id: form.elements.meter_id.value,
    reading_value: form.elements.reading_value.value,
    quality_label: form.elements.quality_label.value
  }, 'reading-result', 'Recording reading…', 'The reading could not be recorded.',
  (id) => showOne(`/api/app/facilities-management/reading?reading_id=${encodeURIComponent(id)}`, 'reading-result', 'That reading could not be loaded.', (p) => `${p.status}. Anomalies require human review.`),
  'reading_id');
});

loadFacilities();
