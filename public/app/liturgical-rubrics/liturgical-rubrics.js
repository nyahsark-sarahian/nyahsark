import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setOwnerForms(canReview) {
  for (const id of ['norm-form', 'passage-form', 'applicability-form', 'confirm-form', 'plan-form', 'item-form', 'approve-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canReview;
  }
}

async function showNorm(normId) {
  const panel = document.getElementById('norm-result');
  paintSurface(panel, 'loading', 'Loading norm…');
  const {response, payload} = await authorizedJson(
    `/api/app/liturgical-rubrics/norm?norm_id=${encodeURIComponent(normId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That norm could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Jurisdiction is never chosen silently.`);
}

async function showRun(runId) {
  const panel = document.getElementById('run-result');
  paintSurface(panel, 'loading', 'Loading applicability run…');
  const {response, payload} = await authorizedJson(
    `/api/app/liturgical-rubrics/run?applicability_run_id=${encodeURIComponent(runId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That applicability run could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Human confirmation is required.`);
}

async function showPlan(planId) {
  const panel = document.getElementById('plan-result');
  paintSurface(panel, 'loading', 'Loading plan…');
  const {response, payload} = await authorizedJson(
    `/api/app/liturgical-rubrics/plan?plan_id=${encodeURIComponent(planId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That plan could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Approval is never a validity guarantee.`);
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

async function loadLiturgicalRubrics() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading liturgical rubrics…',
    empty: 'Sign in to search verified liturgical requirements. Jurisdiction is never chosen silently.',
    error: home.payload?.error || 'Liturgical rubrics could not be loaded.'
  });
  if (!home.response.ok) return;
  const norms = await loadList(
    '/api/app/liturgical-rubrics/norms',
    'norm-list',
    'No verified liturgical norms are listed. Jurisdiction is never chosen silently.',
    (items) => items.map((item) => item.title).join('; ') + '. Jurisdiction is never chosen silently.',
    'norm_id',
    showNorm
  );
  if (norms?.payload) setOwnerForms(Boolean(norms.payload.can_review));
  await loadList(
    '/api/app/liturgical-rubrics/applicability',
    'run-list',
    'No applicability runs are listed. Human confirmation is required.',
    (items) => items.map((item) => item.status).join('; ') + '. Human confirmation is required.',
    'applicability_run_id',
    showRun
  );
  await loadList(
    '/api/app/liturgical-rubrics/plans',
    'plan-list',
    'No celebration plans are listed. Approval is never a validity guarantee.',
    (items) => items.map((item) => item.title).join('; ') + '. Approval is never a validity guarantee.',
    'plan_id',
    showPlan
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
    await loadLiturgicalRubrics();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('liturgy-norm-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('liturgy-norm-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/liturgical-rubrics/norms/open?status=VERIFIED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'VERIFIED' && item?.silent_jurisdiction === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible liturgy norms keep the title hidden.'
        : (payload?.error || 'Visible liturgy norms could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('liturgy-norm-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/norms/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('norm-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored norm read. The jurisdiction stays hidden. Jurisdiction is never chosen silently.'
        : (payload?.error || 'The stored norm could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('norm-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const normRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/norms/command?request_id=${encodeURIComponent(normRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('norm-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Norm command read. The jurisdiction stays hidden. Jurisdiction is never chosen silently. A later passage does not change this command.'
        : (payload?.error || 'The norm command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('norm-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/liturgical-rubrics/norms', {
    request_id: requestId('lit-nrm'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    celebration_label: form.elements.celebration_label.value,
    rite_label: form.elements.rite_label.value,
    jurisdiction_label: form.elements.jurisdiction_label.value,
    edition_label: form.elements.edition_label.value,
    authority_label: form.elements.authority_label.value
  }, 'norm-result', 'Publishing norm…', 'The norm could not be published.', showNorm, 'norm_id');
});

document.getElementById('liturgy-passage-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('liturgy-passage-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/liturgical-rubrics/passages/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.silent_jurisdiction === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible rubric passages keep the locator hidden.'
        : (payload?.error || 'Visible rubric passages could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('liturgy-passage-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/passages/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('norm-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored passage read. The summary stays hidden. Jurisdiction is never chosen silently.'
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
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/passages/command?request_id=${encodeURIComponent(passageRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('norm-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Passage command read. The summary stays hidden. Jurisdiction is never chosen silently. A later applicability run does not change this command.'
        : (payload?.error || 'The passage command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('passage-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/liturgical-rubrics/passages', {
    request_id: requestId('lit-rbc'),
    norm_id: form.elements.norm_id.value,
    locator_label: form.elements.locator_label.value,
    passage_summary: form.elements.passage_summary.value,
    limitations_summary: form.elements.limitations_summary.value
  }, 'norm-result', 'Adding passage…', 'The passage could not be added.', showNorm, 'norm_id');
});

document.getElementById('search-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const panel = document.getElementById('search-result');
  const params = new URLSearchParams();
  for (const key of ['celebration_label', 'rite_label', 'jurisdiction_label']) {
    const value = form.elements[key].value.trim();
    if (value) params.set(key, value);
  }
  paintSurface(panel, 'loading', 'Searching requirements…');
  const path = params.toString()
    ? `/api/app/liturgical-rubrics/search?${params.toString()}`
    : '/api/app/liturgical-rubrics/search';
  const {response, payload} = await authorizedJson(path);
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Requirement search could not be loaded.');
    return;
  }
  const items = payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', (payload.gaps && payload.gaps[0]) || 'No verified norm matched.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Jurisdiction is never chosen silently.');
});

document.getElementById('liturgy-applicability-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('liturgy-applicability-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/liturgical-rubrics/applicability/open?status=CANDIDATE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'CANDIDATE' && item?.human_confirmed === false && item?.silent_jurisdiction === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible applicability runs keep the celebration hidden.'
        : (payload?.error || 'Visible applicability runs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('liturgy-applicability-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/applicability/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('run-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored applicability run read. The date stays hidden. Jurisdiction is never chosen silently. This run is not confirmed.'
        : (payload?.error || 'The stored applicability run could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('applicability-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const applicabilityRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/applicability/command?request_id=${encodeURIComponent(applicabilityRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('run-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Applicability command read. The date stays hidden. Jurisdiction is never chosen silently. A later confirmation does not change this command.'
        : (payload?.error || 'The applicability command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('applicability-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/liturgical-rubrics/applicability', {
    request_id: requestId('lit-app'),
    celebration_label: form.elements.celebration_label.value,
    rite_label: form.elements.rite_label.value,
    jurisdiction_label: form.elements.jurisdiction_label.value,
    date_label: form.elements.date_label.value
  }, 'run-result', 'Recording applicability…', 'The applicability run could not be recorded.', showRun, 'applicability_run_id');
});

document.getElementById('confirm-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const confirmationRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/confirm/command?request_id=${encodeURIComponent(confirmationRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('run-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Confirmation command read. The run stays hidden. A later plan does not change this command.'
        : (payload?.error || 'The confirmation command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('confirm-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/liturgical-rubrics/confirm', {
    request_id: requestId('lit-cnf'),
    applicability_run_id: form.elements.applicability_run_id.value,
    human_confirmed: true
  }, 'run-result', 'Confirming applicability…', 'The run could not be confirmed.', showRun, 'applicability_run_id');
});

document.getElementById('liturgy-plan-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('liturgy-plan-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/liturgical-rubrics/plans/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.validity_guaranteed === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible celebration plans keep the title hidden.'
        : (payload?.error || 'Visible celebration plans could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('liturgy-plan-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/plans/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored plan read. The celebration stays hidden. Approval is never a validity guarantee.'
        : (payload?.error || 'The stored plan could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('plan-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const planRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/plans/command?request_id=${encodeURIComponent(planRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Plan command read. The celebration stays hidden. Approval is never a validity guarantee. A later item does not change this command.'
        : (payload?.error || 'The plan command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('plan-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/liturgical-rubrics/plans', {
    request_id: requestId('lit-pln'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    celebration_label: form.elements.celebration_label.value
  }, 'plan-result', 'Creating plan…', 'The plan could not be created.', showPlan, 'plan_id');
});

document.getElementById('liturgy-item-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('liturgy-item-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/liturgical-rubrics/items/open?status=PENDING');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PENDING' && item?.self === true && item?.live_email === false && item?.validity_guaranteed === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible plan items keep the summary hidden.'
        : (payload?.error || 'Visible plan items could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('liturgy-item-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/items/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored plan item read. The summary stays hidden. No assignee is stored.'
        : (payload?.error || 'The stored plan item could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('item-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const itemRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/items/command?request_id=${encodeURIComponent(itemRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Item command read. The summary stays hidden. No assignee is stored. A later approval does not change this command.'
        : (payload?.error || 'The item command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('item-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/liturgical-rubrics/items', {
    request_id: requestId('lit-itm'),
    plan_id: form.elements.plan_id.value,
    item_summary: form.elements.item_summary.value
  }, 'plan-result', 'Adding item…', 'The item could not be added.', showPlan, 'plan_id');
});

document.getElementById('approve-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const approvalRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/liturgical-rubrics/approve/command?request_id=${encodeURIComponent(approvalRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Approval command read. The plan stays hidden. Approval is never a validity guarantee. The draft plan command does not change.'
        : (payload?.error || 'The approval command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('approve-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/liturgical-rubrics/approve', {
    request_id: requestId('lit-apr'),
    plan_id: form.elements.plan_id.value
  }, 'plan-result', 'Approving plan…', 'The plan could not be approved.', showPlan, 'plan_id');
});

loadLiturgicalRubrics();
