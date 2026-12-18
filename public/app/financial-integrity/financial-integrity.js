import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showFund(fundId) {
  const panel = document.getElementById('fund-result');
  paintSurface(panel, 'loading', 'Loading designated fund…');
  const {response, payload} = await authorizedJson(
    `/api/app/financial-integrity/fund?fund_id=${encodeURIComponent(fundId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That designated fund could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Money is not moved.`);
}

async function showBatch(batchId) {
  const panel = document.getElementById('batch-result');
  paintSurface(panel, 'loading', 'Loading financial batch…');
  const {response, payload} = await authorizedJson(
    `/api/app/financial-integrity/batch?batch_id=${encodeURIComponent(batchId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That financial batch could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Money is not moved.`);
}

async function showReport(reportId) {
  const panel = document.getElementById('report-result');
  paintSurface(panel, 'loading', 'Loading financial report…');
  const {response, payload} = await authorizedJson(
    `/api/app/financial-integrity/report?report_id=${encodeURIComponent(reportId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That financial report could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.review_status}. This is not live payment.`);
}

async function showAnomaly(anomalyId) {
  const panel = document.getElementById('anomaly-result');
  paintSurface(panel, 'loading', 'Loading anomaly…');
  const {response, payload} = await authorizedJson(
    `/api/app/financial-integrity/anomaly?anomaly_id=${encodeURIComponent(anomalyId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That anomaly could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not an accusation.`);
}

async function loadFunds() {
  const panel = document.getElementById('fund-list');
  paintSurface(panel, 'loading', 'Loading designated funds…');
  const listed = await authorizedJson('/api/app/financial-integrity/funds');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Designated funds could not be loaded.');
    return;
  }
  const canPublish = Boolean(listed.payload.can_publish);
  for (const id of ['fund-form', 'batch-form', 'report-form', 'anomaly-form', 'resolve-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canPublish;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No designated funds are listed. Money is not moved.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Money is not moved.');
  if (items[0]?.fund_id) await showFund(items[0].fund_id);
}

async function loadBatches() {
  const panel = document.getElementById('batch-list');
  paintSurface(panel, 'loading', 'Loading financial batches…');
  const listed = await authorizedJson('/api/app/financial-integrity/batches');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Financial batches could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No financial batches are listed. Money is not moved.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Money is not moved.');
  if (items[0]?.batch_id) await showBatch(items[0].batch_id);
}

async function loadReports() {
  const panel = document.getElementById('report-list');
  paintSurface(panel, 'loading', 'Loading financial reports…');
  const listed = await authorizedJson('/api/app/financial-integrity/reports');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Financial reports could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No financial reports are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.review_status).join('; ') + '. This is not live payment.');
  if (items[0]?.report_id) await showReport(items[0].report_id);
}

async function loadAnomalies() {
  const panel = document.getElementById('anomaly-list');
  paintSurface(panel, 'loading', 'Loading anomalies…');
  const listed = await authorizedJson('/api/app/financial-integrity/anomalies');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Anomalies could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No anomalies are listed. This is not an accusation.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. This is not an accusation.');
  if (items[0]?.anomaly_id) await showAnomaly(items[0].anomaly_id);
}

async function loadFinance() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading financial integrity…',
    empty: 'Sign in to review reconciled Catholic reports. Money is not moved.',
    error: home.payload?.error || 'Financial integrity could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadFunds();
  await loadBatches();
  await loadReports();
  await loadAnomalies();
}

document.getElementById('finance-fund-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('finance-fund-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/financial-integrity/funds/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.silent_move_allowed === false && item?.money_moved === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible funds keep the title hidden.'
        : (payload?.error || 'Visible funds could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finance-fund-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/financial-integrity/funds/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('fund-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored designated fund read. The fund, slug, and restriction stay hidden. Money was not moved. A silent move stays off.'
        : (payload?.error || 'The stored designated fund could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fund-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/financial-integrity/funds/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('fund-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Fund command read. The fund, slug, and title stay hidden. Money was not moved.'
        : (payload?.error || 'The fund command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fund-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('fund-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering designated fund…');
  try {
    const {response, payload} = await authorizedJson('/api/app/financial-integrity/funds', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fin-fnd'),
        org_id: form.elements.org_id.value,
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        restriction_version: 'rest-v1',
        restriction_summary: form.elements.restriction_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The designated fund could not be registered.');
      return;
    }
    await loadFunds();
    if (payload.fund_id) await showFund(payload.fund_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('fund-activity-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('fund-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Checking fund activity…');
  try {
    const fundId = form.elements.fund_id.value;
    const {response, payload} = await authorizedJson(
      `/api/app/financial-integrity/fund/activity?fund_id=${encodeURIComponent(fundId)}`
    );
    if (!requireSession(response, payload)) return;
    paintSurface(
      panel,
      response.ok ? 'ready' : 'error',
      response.ok
        ? `Fund activity opened. ${payload.activity_count} movements are recorded. Amounts stay hidden and money was not moved.`
        : (payload?.error || 'Fund activity could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('batch-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/financial-integrity/batches/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('batch-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Batch command read. The batch, checksum, memos, and amounts stay hidden. Money was not moved.'
        : (payload?.error || 'The batch command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('batch-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('batch-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Importing financial batch…');
  try {
    const fundId = form.elements.fund_id.value.trim();
    const inflow = Number(form.elements.inflow_cents.value);
    const outflow = Number(form.elements.outflow_cents.value);
    const {response, payload} = await authorizedJson('/api/app/financial-integrity/batches', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fin-bat'),
        org_id: form.elements.org_id.value,
        period_label: form.elements.period_label.value,
        source_checksum: form.elements.source_checksum.value,
        transactions: [
          {direction: 'INFLOW', amount_cents: inflow, memo: 'Sandbox designated inflow', fund_id: fundId || undefined},
          {direction: 'OUTFLOW', amount_cents: outflow, memo: 'Sandbox designated outflow', fund_id: fundId || undefined}
        ]
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The financial batch could not be imported.');
      return;
    }
    await loadBatches();
    if (payload.batch_id) await showBatch(payload.batch_id);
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
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/financial-integrity/reports/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('report-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Report command read. The report, checksum, and amounts stay hidden. Money was not moved.'
        : (payload?.error || 'The report command could not be opened.')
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
  paintSurface(panel, 'loading', 'Creating financial report…');
  try {
    const {response, payload} = await authorizedJson('/api/app/financial-integrity/reports', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fin-rpt'),
        batch_id: form.elements.batch_id.value,
        expected_inflow_cents: Number(form.elements.expected_inflow_cents.value),
        expected_outflow_cents: Number(form.elements.expected_outflow_cents.value),
        autonomous: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The financial report could not be created.');
      return;
    }
    await loadReports();
    if (payload.report_id) await showReport(payload.report_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finance-anomaly-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('finance-anomaly-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/financial-integrity/anomalies/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.conclusive === false && item?.automated_accusation === false && item?.money_moved === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible anomalies keep the rationale hidden.'
        : (payload?.error || 'Visible anomalies could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('finance-anomaly-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/financial-integrity/anomalies/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('anomaly-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored financial anomaly read. The rationale stays hidden. The flag is not conclusive. Money was not moved. An automated accusation stays off.'
        : (payload?.error || 'The stored financial anomaly could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('anomaly-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/financial-integrity/anomalies/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('anomaly-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Anomaly command read. The anomaly and rationale stay hidden. This is not an accusation.'
        : (payload?.error || 'The anomaly command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('anomaly-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('anomaly-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Flagging anomaly…');
  try {
    const {response, payload} = await authorizedJson('/api/app/financial-integrity/anomalies', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fin-anm'),
        transaction_id: form.elements.transaction_id.value,
        rule_version: 'rule-v1',
        rationale: form.elements.rationale.value,
        autonomous: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The anomaly could not be flagged.');
      return;
    }
    await loadAnomalies();
    if (payload.anomaly_id) await showAnomaly(payload.anomaly_id);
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
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/financial-integrity/anomalies/resolve/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('anomaly-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resolution command read. The anomaly and explanation stay hidden. Automated action stayed off.'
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
  const panel = document.getElementById('anomaly-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Resolving anomaly…');
  try {
    const {response, payload} = await authorizedJson('/api/app/financial-integrity/anomalies/resolve', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('fin-res'),
        anomaly_id: form.elements.anomaly_id.value,
        decision: form.elements.decision.value,
        explanation: form.elements.explanation.value,
        autonomous: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The anomaly could not be resolved.');
      return;
    }
    await loadAnomalies();
    if (payload.anomaly_id) await showAnomaly(payload.anomaly_id);
  } finally {
    button.disabled = false;
  }
});

loadFinance();
