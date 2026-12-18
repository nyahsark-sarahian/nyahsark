import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showReport(reportId) {
  const panel = document.getElementById('report-result');
  paintSurface(panel, 'loading', 'Loading report…');
  const {response, payload} = await authorizedJson(
    `/api/app/crisis-coordination/report?report_id=${encodeURIComponent(reportId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That report could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.category}. This system does not dispatch responders.`);
}

async function showIncident(incidentId) {
  const panel = document.getElementById('incident-result');
  paintSurface(panel, 'loading', 'Loading incident…');
  const {response, payload} = await authorizedJson(
    `/api/app/crisis-coordination/incident?incident_id=${encodeURIComponent(incidentId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That incident could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.mode} ${payload.severity}. Automation cannot dispatch.`);
}

async function showAlert(alertId) {
  const panel = document.getElementById('alert-result');
  paintSurface(panel, 'loading', 'Loading alert…');
  const {response, payload} = await authorizedJson(
    `/api/app/crisis-coordination/alert?alert_id=${encodeURIComponent(alertId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That alert could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.delivery_mode}. This is not live email.`);
}

async function showTask(taskId) {
  const panel = document.getElementById('task-result');
  paintSurface(panel, 'loading', 'Loading task…');
  const {response, payload} = await authorizedJson(
    `/api/app/crisis-coordination/task?task_id=${encodeURIComponent(taskId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That task could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not autonomous theology.`);
}

async function loadReports() {
  const panel = document.getElementById('report-list');
  paintSurface(panel, 'loading', 'Loading reports…');
  const listed = await authorizedJson('/api/app/crisis-coordination/reports');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Reports could not be loaded.');
    return;
  }
  const canCommand = Boolean(listed.payload.can_command);
  for (const id of ['incident-form', 'alert-form', 'task-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canCommand;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No crisis reports are listed. This system does not dispatch responders.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.category).join('; ') + '. This system does not dispatch responders.');
  if (items[0]?.report_id) await showReport(items[0].report_id);
}

async function loadIncidents() {
  const panel = document.getElementById('incident-list');
  paintSurface(panel, 'loading', 'Loading incidents…');
  const listed = await authorizedJson('/api/app/crisis-coordination/incidents');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Incidents could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No incidents are listed. Automation cannot dispatch.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.mode).join('; ') + '. Automation cannot dispatch.');
  if (items[0]?.incident_id) await showIncident(items[0].incident_id);
}

async function loadAlerts() {
  const panel = document.getElementById('alert-list');
  paintSurface(panel, 'loading', 'Loading alerts…');
  const listed = await authorizedJson('/api/app/crisis-coordination/alerts');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Alerts could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No alerts are queued. This is not live email.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.delivery_mode).join('; ') + '. This is not live email.');
  if (items[0]?.alert_id) await showAlert(items[0].alert_id);
}

async function loadTasks() {
  const panel = document.getElementById('task-list');
  paintSurface(panel, 'loading', 'Loading tasks…');
  const listed = await authorizedJson('/api/app/crisis-coordination/tasks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Tasks could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No crisis tasks are listed. This is not autonomous theology.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. This is not autonomous theology.');
  if (items[0]?.task_id) await showTask(items[0].task_id);
}

async function loadCrisisCoordination() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading crisis coordination…',
    empty: 'Sign in to submit a crisis report. This system does not dispatch responders.',
    error: home.payload?.error || 'Crisis coordination could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadReports();
  await loadIncidents();
  await loadAlerts();
  await loadTasks();
}

document.getElementById('crisis-report-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('crisis-report-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/crisis-coordination/reports/open?status=RECEIVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECEIVED' && item?.imminent_danger === true && item?.declares_incident === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible reports keep the parish hidden.'
        : (payload?.error || 'Visible reports could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('crisis-report-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/crisis-coordination/reports/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('report-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored crisis report read. Imminent danger stays recorded. The report, organization, and factual summary stay hidden. No responder is dispatched.'
        : (payload?.error || 'The stored crisis report could not be read.')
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
    const receivedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/crisis-coordination/reports/command?request_id=${encodeURIComponent(receivedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('report-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Crisis report command read. The report, organization, and factual summary stay hidden. This system does not dispatch responders.'
        : (payload?.error || 'The crisis report command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('report-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('report-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting report…');
  try {
    const {response, payload} = await authorizedJson('/api/app/crisis-coordination/reports', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('crs-rpt'),
        organization_label: form.elements.organization_label.value,
        category: form.elements.category.value,
        factual_summary: form.elements.factual_summary.value,
        imminent_danger: form.elements.imminent_danger.checked
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The report could not be submitted.');
      return;
    }
    await loadReports();
    if (payload.report_id) await showReport(payload.report_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('incident-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const declaredRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/crisis-coordination/incidents/command?request_id=${encodeURIComponent(declaredRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('incident-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Incident command read. The incident, report, organization, and commander stay hidden. Automation cannot dispatch.'
        : (payload?.error || 'The incident command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('incident-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('incident-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Declaring incident…');
  try {
    const {response, payload} = await authorizedJson('/api/app/crisis-coordination/incidents', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('crs-inc'),
        report_id: form.elements.report_id.value,
        mode: form.elements.mode.value,
        severity: form.elements.severity.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The incident could not be declared.');
      return;
    }
    await loadIncidents();
    if (payload.incident_id) await showIncident(payload.incident_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('crisis-alert-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('crisis-alert-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/crisis-coordination/alerts/open?status=QUEUED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'QUEUED' && item?.delivery_mode === 'DRILL_SANDBOX' && item?.live_send === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible alerts keep the audience hidden.'
        : (payload?.error || 'Visible alerts could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('alert-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const queuedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/crisis-coordination/alerts/command?request_id=${encodeURIComponent(queuedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('alert-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Alert command read. The alert, incident, message, and approver stay hidden. This is not live email.'
        : (payload?.error || 'The alert command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('alert-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('alert-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Queuing alert…');
  try {
    const {response, payload} = await authorizedJson('/api/app/crisis-coordination/alerts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('crs-alt'),
        incident_id: form.elements.incident_id.value,
        message_summary: form.elements.message_summary.value,
        audience_summary: form.elements.audience_summary.value,
        approved: form.elements.approved.checked
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The alert could not be queued.');
      return;
    }
    await loadAlerts();
    if (payload.alert_id) await showAlert(payload.alert_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('crisis-task-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('crisis-task-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/crisis-coordination/tasks/open?status=ASSIGNED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ASSIGNED' && item?.version === 1 && item?.capacity_fabricated === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible tasks keep the instruction hidden.'
        : (payload?.error || 'Visible tasks could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('task-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const assignedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/crisis-coordination/tasks/command?request_id=${encodeURIComponent(assignedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('task-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Task command read. The task, incident, assignee, and instruction stay hidden.'
        : (payload?.error || 'The task command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('task-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('task-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Assigning task…');
  try {
    const {response, payload} = await authorizedJson('/api/app/crisis-coordination/tasks', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('crs-tsk'),
        incident_id: form.elements.incident_id.value,
        instruction_summary: form.elements.instruction_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The task could not be assigned.');
      return;
    }
    await loadTasks();
    if (payload.task_id) await showTask(payload.task_id);
  } finally {
    button.disabled = false;
  }
});

loadCrisisCoordination();
