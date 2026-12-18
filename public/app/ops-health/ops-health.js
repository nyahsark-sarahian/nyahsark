import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function openAlert(alertId) {
  const panel = document.getElementById('alert-detail');
  paintSurface(panel, 'loading', 'Loading alert…');
  const {response, payload} = await authorizedJson(
    `/api/app/ops-health/alert?alert_id=${encodeURIComponent(alertId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Health alert could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.kind}: ${payload.summary}. Religious profiling ${payload.religious_profiling}. Live email ${payload.live_email_sent}.`
  );
}

async function loadWorkspace() {
  renderJourneyState('loading', 'Loading production health…');
  const status = await authorizedJson('/api/app/ops-health/status');
  if (!requireSession(status.response, status.payload)) return;
  if (!status.response.ok) {
    renderJourneyState('error', status.payload?.error || 'Production health could not be loaded.');
    return;
  }
  const healthPanel = document.getElementById('health-status');
  paintSurface(
    healthPanel,
    'ready',
    `${status.payload.status}${status.payload.recorded ? ' recorded' : ' default'}. Dual entry retained. Catholic-only root ${status.payload.catholic_only_root}. Religious profiling ${status.payload.religious_profiling}. Live deploy ${status.payload.live_deploy_executed}.`
  );
  const canRecord = status.payload.can_record === true;
  for (const id of ['snapshot-form', 'alert-form', 'rollback-form', 'alert-list']) {
    const node = document.getElementById(id);
    if (node) node.hidden = !canRecord;
  }
  if (canRecord) {
    const listed = await authorizedJson('/api/app/ops-health/alerts');
    if (!requireSession(listed.response, listed.payload)) return;
    const list = document.getElementById('alert-items');
    if (list) {
      list.replaceChildren();
      for (const item of listed.payload.items || []) {
        const row = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button light';
        button.textContent = `${item.kind}: ${item.summary}`;
        button.addEventListener('click', () => openAlert(item.alert_id));
        row.append(button);
        list.append(row);
      }
    }
    const smoke = await authorizedJson('/api/app/ops-health/rollback-smoke');
    if (!requireSession(smoke.response, smoke.payload)) return;
    const smokePanel = document.getElementById('rollback-result');
    paintSurface(
      smokePanel,
      smoke.payload.state === 'empty' ? 'empty' : 'ready',
      smoke.payload.state === 'empty'
        ? 'No rollback smoke is recorded. Dual entry is retained.'
        : `${smoke.payload.summary} Dual entry ${smoke.payload.dual_entry_retained}. Catholic-only root ${smoke.payload.catholic_only_root}. Live deploy ${smoke.payload.live_deploy_executed}.`
    );
  }
  renderJourneyState('ready', 'Production health is ready. Religious profiling stays off.');
}

const snapshotRecordedForm = document.getElementById('ops-snapshot-recorded-read-form');
if (snapshotRecordedForm) {
  snapshotRecordedForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = snapshotRecordedForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const recordedRequestId = snapshotRecordedForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/ops-health/snapshots/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('health-status'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Stored snapshot read. The summary stays hidden. Live payment stays off. Dual entry stays in place.'
          : (payload?.error || 'The stored snapshot could not be read.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const snapshotCommandForm = document.getElementById('snapshot-command-read-form');
if (snapshotCommandForm) {
  snapshotCommandForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = snapshotCommandForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const snapshotRequestId = snapshotCommandForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/ops-health/snapshots/command?request_id=${encodeURIComponent(snapshotRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('health-status'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Snapshot command read. The summary stays hidden. The revoke command stays revoked.'
          : (payload?.error || 'The snapshot command could not be opened.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const snapshotForm = document.getElementById('snapshot-form');
if (snapshotForm) {
  snapshotForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const {response, payload} = await authorizedJson('/api/app/ops-health/snapshots', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ops-snap'),
        status: snapshotForm.status.value,
        summary: snapshotForm.summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'Snapshot could not be recorded.');
      return;
    }
    await loadWorkspace();
  });
}

const snapshotOpenForm = document.getElementById('ops-snapshot-open-read-form');
if (snapshotOpenForm) {
  snapshotOpenForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = snapshotOpenForm.querySelector('button[type="submit"]');
    const snapshotStatus = document.getElementById('ops-snapshot-open-status');
    button.disabled = true;
    try {
      const selected = snapshotOpenForm.elements.status.value;
      const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
      const {response, payload} = await authorizedJson(`/api/app/ops-health/snapshots/open${query}`);
      if (!requireSession(response, payload)) return;
      if (snapshotStatus) {
        snapshotStatus.textContent = response.ok
          ? 'Stored health snapshots listed. The summary stays hidden. Nothing was deployed.'
          : (payload?.error || 'Stored health snapshots could not be listed.');
      }
    } finally {
      button.disabled = false;
    }
  });
}

const alertOpenForm = document.getElementById('ops-alert-open-read-form');
if (alertOpenForm) {
  alertOpenForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = alertOpenForm.querySelector('button[type="submit"]');
    const status = document.getElementById('ops-alert-open-status');
    button.disabled = true;
    try {
      const {response, payload} = await authorizedJson('/api/app/ops-health/alerts/open');
      if (!requireSession(response, payload)) return;
      const items = Array.isArray(payload?.items) ? payload.items : null;
      const safe = items?.every((item) => item?.religious_profiling === false && item.live_email_sent === false && typeof item.kind === 'string');
      if (status) {
        status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false
          ? 'Open health alerts keep summaries hidden.'
          : (payload?.error || 'Open health alerts could not be read.');
      }
    } finally {
      button.disabled = false;
    }
  });
}

const alertRecordedForm = document.getElementById('ops-alert-recorded-read-form');
if (alertRecordedForm) {
  alertRecordedForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = alertRecordedForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const recordedRequestId = alertRecordedForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/ops-health/alerts/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('health-status'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Stored alert read. The summary stays hidden. Live email stays off.'
          : (payload?.error || 'The stored alert could not be read.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const alertCommandForm = document.getElementById('alert-command-read-form');
if (alertCommandForm) {
  alertCommandForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = alertCommandForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const alertRequestId = alertCommandForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/ops-health/alerts/command?request_id=${encodeURIComponent(alertRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('alert-detail'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Alert command read. The alert summary stays hidden. The snapshot command stays rollback-ready.'
          : (payload?.error || 'The alert command could not be opened.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const alertForm = document.getElementById('alert-form');
if (alertForm) {
  alertForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const {response, payload} = await authorizedJson('/api/app/ops-health/alerts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ops-alert'),
        kind: alertForm.kind.value,
        summary: alertForm.summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'Alert could not be recorded.');
      return;
    }
    await loadWorkspace();
    if (payload.alert_id) await openAlert(payload.alert_id);
  });
}

const statusFlagsForm = document.getElementById('ops-status-flags-read-form');
statusFlagsForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = statusFlagsForm.querySelector('button[type="submit"]');
  const status = document.getElementById('ops-status-flags-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ops-health/status/flags');
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        && payload.dual_entry_retained === true
        && payload.catholic_only_root === false
        && payload.live_deploy_executed === false
        && payload.payment_executed === false
        && payload.religious_profiling === false
        ? 'Health status flags keep the summary hidden.'
        : (payload?.error || 'Health status flags could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

const rollbackOpenForm = document.getElementById('ops-rollback-open-read-form');
if (rollbackOpenForm) {
  rollbackOpenForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = rollbackOpenForm.querySelector('button[type="submit"]');
    const rollbackStatus = document.getElementById('ops-rollback-open-status');
    button.disabled = true;
    try {
      const {response, payload} = await authorizedJson('/api/app/ops-health/rollback-smoke/open');
      if (!requireSession(response, payload)) return;
      if (rollbackStatus) {
        rollbackStatus.textContent = response.ok && payload?.dual_entry_retained === true && payload.catholic_only_root === false
          ? 'Stored rollback smokes listed. The summary stays hidden. Both choices stay in place.'
          : (payload?.error || 'Stored rollback smokes could not be listed.');
      }
    } finally {
      button.disabled = false;
    }
  });
}

const rollbackLatestForm = document.getElementById('ops-rollback-latest-read-form');
if (rollbackLatestForm) {
  rollbackLatestForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = rollbackLatestForm.querySelector('button[type="submit"]');
    const status = document.getElementById('ops-rollback-latest-status');
    button.disabled = true;
    try {
      const {response, payload} = await authorizedJson('/api/app/ops-health/rollback-smoke/latest');
      if (!requireSession(response, payload)) return;
      if (status) {
        status.textContent = response.ok && payload?.dual_entry_retained === true && payload.catholic_only_root === false && payload.live_deploy_executed === false && payload.payment_executed === false
          ? 'Latest rollback smoke retains both choices.'
          : (payload?.error || 'The latest rollback smoke could not be read.');
      }
    } finally {
      button.disabled = false;
    }
  });
}

const rollbackRecordedForm = document.getElementById('ops-rollback-recorded-read-form');
if (rollbackRecordedForm) {
  rollbackRecordedForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = rollbackRecordedForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const recordedRequestId = rollbackRecordedForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/ops-health/rollback-smoke/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('health-status'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Stored rollback smoke read. The summary stays hidden. Dual entry stays in place. Live deploy stays off.'
          : (payload?.error || 'The stored rollback smoke could not be read.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const rollbackCommandForm = document.getElementById('rollback-command-read-form');
if (rollbackCommandForm) {
  rollbackCommandForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = rollbackCommandForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const rollbackRequestId = rollbackCommandForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/ops-health/rollback-smoke/command?request_id=${encodeURIComponent(rollbackRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('rollback-result'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Rollback command read. The smoke summary stays hidden. The alert command stays an isolation alert.'
          : (payload?.error || 'The rollback command could not be opened.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const rollbackForm = document.getElementById('rollback-form');
if (rollbackForm) {
  rollbackForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const {response, payload} = await authorizedJson('/api/app/ops-health/rollback-smoke', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ops-rollback'),
        summary: rollbackForm.summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'Rollback smoke could not be recorded.');
      return;
    }
    await loadWorkspace();
  });
}

document.getElementById('calibration-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ops-health/calibration');
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('health-status'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? (payload.calibration_mode
          ? 'Calibration mode is on. Publication and checkout stay blocked by calibration. No payment was taken.'
          : 'Calibration mode is off. No listing was published and no payment was taken.')
        : (payload?.error || 'Calibration mode could not be opened.')
    );
  } finally {
    submit.disabled = false;
  }
});

loadWorkspace();
