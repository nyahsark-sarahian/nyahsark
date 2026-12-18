import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setOwnerForms(canReview) {
  for (const id of [
    'work-form', 'assertion-form', 'evidence-form', 'review-form',
    'permission-form', 'message-form', 'decide-form',
    'license-form', 'term-form', 'check-form'
  ]) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canReview;
  }
}

async function showWork(workId) {
  const panel = document.getElementById('work-result');
  paintSurface(panel, 'loading', 'Loading work…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-rights/work?work_id=${encodeURIComponent(workId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That work could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Ownership assertions are never legal ownership.`);
}

async function showAssertion(assertionId) {
  const panel = document.getElementById('assertion-result');
  paintSurface(panel, 'loading', 'Loading assertion…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-rights/assertion?assertion_id=${encodeURIComponent(assertionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That assertion could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Ownership assertions are never legal ownership.`);
}

async function showPermission(permissionId) {
  const panel = document.getElementById('permission-result');
  paintSurface(panel, 'loading', 'Loading permission request…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-rights/permission?permission_request_id=${encodeURIComponent(permissionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That permission request could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not live email.`);
}

async function showLicense(licenseId) {
  const panel = document.getElementById('license-result');
  paintSurface(panel, 'loading', 'Loading license…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-rights/license?license_id=${encodeURIComponent(licenseId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That license could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Use checks never provide a legal guarantee.`);
}

async function showCheck(checkId) {
  const panel = document.getElementById('check-result');
  paintSurface(panel, 'loading', 'Loading use check…');
  const {response, payload} = await authorizedJson(
    `/api/app/archive-rights/check?use_check_id=${encodeURIComponent(checkId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That use check could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.result_status}. Use checks never provide a legal guarantee.`);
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

async function loadArchiveRights() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading archive rights…',
    empty: 'Sign in to research archive rights. Ownership assertions are never legal ownership.',
    error: home.payload?.error || 'Archive rights could not be loaded.'
  });
  if (!home.response.ok) return;
  const works = await loadList(
    '/api/app/archive-rights/works',
    'work-list',
    'No archive rights works are listed. Assertions are never legal ownership.',
    (items) => items.map((item) => item.title).join('; ') + '. Ownership assertions are never legal ownership.',
    'work_id',
    showWork
  );
  if (works?.payload) setOwnerForms(Boolean(works.payload.can_review));
  await loadList(
    '/api/app/archive-rights/assertions',
    'assertion-list',
    'No ownership assertions are listed.',
    (items) => items.map((item) => item.status).join('; ') + '. Ownership assertions are never legal ownership.',
    'assertion_id',
    showAssertion
  );
  await loadList(
    '/api/app/archive-rights/permissions',
    'permission-list',
    'No permission requests are listed. This is not live email.',
    (items) => items.map((item) => item.status).join('; ') + '. This is not live email.',
    'permission_request_id',
    showPermission
  );
  await loadList(
    '/api/app/archive-rights/licenses',
    'license-list',
    'No licenses are listed. Use checks never provide a legal guarantee.',
    (items) => items.map((item) => item.title).join('; ') + '. Use checks never provide a legal guarantee.',
    'license_id',
    showLicense
  );
  await loadList(
    '/api/app/archive-rights/checks',
    'check-list',
    'No use checks are listed. Use checks never provide a legal guarantee.',
    (items) => items.map((item) => item.result_status).join('; ') + '. Use checks never provide a legal guarantee.',
    'use_check_id',
    showCheck
  );
}

async function postForm(form, path, body, resultId, loadingCopy, errorCopy, reload, show, idKey) {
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
    await reload();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('archive-rights-work-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-rights-work-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-rights/works/open?status=REGISTERED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'REGISTERED' && item?.legal_guarantee === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible archive works keep the title hidden.'
        : (payload?.error || 'Visible archive works could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-rights-work-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/works/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored archive rights work read. The slug, title, and creator stay hidden. No legal ownership is claimed.'
        : (payload?.error || 'The stored archive rights work could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/works/command?request_id=${encodeURIComponent(workRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Work command read. The work, slug, title, and creator stay hidden. Legal ownership is not claimed. The dismissed resolution command stays dismissed.'
        : (payload?.error || 'The work command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/works', {
    request_id: requestId('rgt-wrk'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    work_type: form.elements.work_type.value,
    creator_label: form.elements.creator_label.value
  }, 'work-result', 'Registering work…', 'The work could not be registered.', loadArchiveRights, showWork, 'work_id');
});

document.getElementById('assertion-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const assertionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/assertions/command?request_id=${encodeURIComponent(assertionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assertion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Assertion command read. The assertion, work, candidate owner, and basis stay hidden. Legal ownership is not claimed. The registered work command stays registered.'
        : (payload?.error || 'The assertion command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assertion-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/assertions', {
    request_id: requestId('rgt-own'),
    work_id: form.elements.work_id.value,
    candidate_owner_label: form.elements.candidate_owner_label.value,
    right_type: form.elements.right_type.value,
    basis_summary: form.elements.basis_summary.value
  }, 'assertion-result', 'Recording assertion…', 'The assertion could not be recorded.', loadArchiveRights, showAssertion, 'assertion_id');
});

document.getElementById('evidence-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('evidence-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-rights/evidence/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && item?.legal_guarantee === false && item?.legal_ownership_claimed === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible ownership evidence keeps the summary hidden.'
        : (payload?.error || 'Visible ownership evidence could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('evidence-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/evidence/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assertion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored evidence read. The evidence, assertion, summary, citation, and reliability note stay hidden. No file is uploaded.'
        : (payload?.error || 'The stored evidence could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('evidence-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const evidenceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/evidence/command?request_id=${encodeURIComponent(evidenceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assertion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Evidence command read. The evidence, assertion, summary, citation, and reliability note stay hidden. The asserted ownership command stays asserted.'
        : (payload?.error || 'The evidence command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('evidence-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/evidence', {
    request_id: requestId('rgt-evd'),
    assertion_id: form.elements.assertion_id.value,
    evidence_summary: form.elements.evidence_summary.value,
    source_citation: form.elements.source_citation.value,
    reliability_note: form.elements.reliability_note.value
  }, 'assertion-result', 'Recording evidence…', 'The evidence could not be recorded.', loadArchiveRights, showAssertion, 'assertion_id');
});

document.getElementById('review-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const reviewRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/review/command?request_id=${encodeURIComponent(reviewRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('assertion-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Review command read. The assertion stays hidden. The recorded evidence command stays recorded.'
        : (payload?.error || 'The review command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/review', {
    request_id: requestId('rgt-rev'),
    assertion_id: form.elements.assertion_id.value,
    status: form.elements.status.value
  }, 'assertion-result', 'Reviewing assertion…', 'The assertion could not be reviewed.', loadArchiveRights, showAssertion, 'assertion_id');
});

document.getElementById('permission-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('permission-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-rights/permissions/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.legal_guarantee === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible permission requests keep the intended use hidden.'
        : (payload?.error || 'Visible permission requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('permission-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/permissions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('permission-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored permission request read. The permission, work, requester, and use labels stay hidden. Payments stay off.'
        : (payload?.error || 'The stored permission request could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('permission-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const permissionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/permissions/command?request_id=${encodeURIComponent(permissionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('permission-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Permission command read. The permission, work, requester, intended use, territory, term, media, and audience stay hidden. The disputed review command stays disputed.'
        : (payload?.error || 'The permission command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('permission-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/permissions', {
    request_id: requestId('rgt-prm'),
    work_id: form.elements.work_id.value,
    intended_use_summary: form.elements.intended_use_summary.value,
    territory_label: form.elements.territory_label.value,
    term_label: form.elements.term_label.value,
    media_label: form.elements.media_label.value,
    audience_label: form.elements.audience_label.value
  }, 'permission-result', 'Opening request…', 'The permission request could not be opened.', loadArchiveRights, showPermission, 'permission_request_id');
});

document.getElementById('message-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const messageRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/messages/recorded?request_id=${encodeURIComponent(messageRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('permission-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored archive rights message read. The message, permission, author, and summary stay hidden. Legal ownership is not claimed.'
        : (payload?.error || 'The stored archive rights message could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('message-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const messageRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/messages/command?request_id=${encodeURIComponent(messageRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('permission-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Message command read. The message, permission, author, and summary stay hidden. The submitted permission command stays submitted.'
        : (payload?.error || 'The message command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('message-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/messages', {
    request_id: requestId('rgt-msg'),
    permission_request_id: form.elements.permission_request_id.value,
    message_summary: form.elements.message_summary.value
  }, 'permission-result', 'Recording message…', 'The message could not be recorded.', loadArchiveRights, showPermission, 'permission_request_id');
});

document.getElementById('decide-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const decisionRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/decide/command?request_id=${encodeURIComponent(decisionRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('permission-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Decision command read. The permission stays hidden. The recorded message command stays recorded. The submitted permission command stays submitted.'
        : (payload?.error || 'The decision command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decide-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/decide', {
    request_id: requestId('rgt-dec'),
    permission_request_id: form.elements.permission_request_id.value,
    status: form.elements.status.value
  }, 'permission-result', 'Recording decision…', 'The request could not be decided.', loadArchiveRights, showPermission, 'permission_request_id');
});

document.getElementById('archive-rights-license-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-rights-license-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-rights/licenses/open?status=DRAFT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'DRAFT' && item?.legal_guarantee === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible archive licenses keep the title hidden.'
        : (payload?.error || 'Visible archive licenses could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-rights-license-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/licenses/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('license-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored archive license read. The title and the party stay hidden. No legal ownership is claimed.'
        : (payload?.error || 'The stored archive license could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('license-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const licenseRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/licenses/command?request_id=${encodeURIComponent(licenseRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('license-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'License command read. The title and the party stay hidden. The granted decision command stays granted.'
        : (payload?.error || 'The license command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('license-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/licenses', {
    request_id: requestId('rgt-lic'),
    work_id: form.elements.work_id.value,
    title: form.elements.title.value,
    party_label: form.elements.party_label.value
  }, 'license-result', 'Registering license…', 'The license could not be registered.', loadArchiveRights, showLicense, 'license_id');
});

document.getElementById('archive-rights-term-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-rights-term-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-rights/terms/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const classes = new Set(['ALLOWED', 'PROHIBITED', 'CONDITIONAL', 'EXPIRED', 'UNRESOLVED']);
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && classes.has(item?.restriction_class) && item?.legal_guarantee === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible license terms keep the summary hidden.'
        : (payload?.error || 'Visible license terms could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-rights-term-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/terms/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('license-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored license term read. The summary and the clause stay hidden. No legal ownership is claimed.'
        : (payload?.error || 'The stored license term could not be read.')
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
    const termRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/terms/command?request_id=${encodeURIComponent(termRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('license-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Term command read. The term summary and the clause stay hidden. The active license command stays active.'
        : (payload?.error || 'The term command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('term-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/terms', {
    request_id: requestId('rgt-trm'),
    license_id: form.elements.license_id.value,
    term_summary: form.elements.term_summary.value,
    restriction_class: form.elements.restriction_class.value,
    clause_citation: form.elements.clause_citation.value
  }, 'license-result', 'Recording term…', 'The term could not be recorded.', loadArchiveRights, showLicense, 'license_id');
});

document.getElementById('archive-rights-check-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('archive-rights-check-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/archive-rights/checks/open?status=RECORDED');
    if (!requireSession(response, payload)) return;
    const results = new Set(['ALLOWED', 'PROHIBITED', 'CONDITIONAL', 'EXPIRED', 'UNRESOLVED']);
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'RECORDED' && results.has(item?.result_status) && item?.legal_guarantee === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible use checks keep the proposed use hidden.'
        : (payload?.error || 'Visible use checks could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('archive-rights-check-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/checks/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('check-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored use check read. The proposed use and the cited terms stay hidden. No legal guarantee is recorded.'
        : (payload?.error || 'The stored use check could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('check-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const checkRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/archive-rights/checks/command?request_id=${encodeURIComponent(checkRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('check-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Use-check command read. The proposed use and the cited terms stay hidden. The recorded term command stays recorded and allowed. A legal guarantee is not given.'
        : (payload?.error || 'The use-check command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('check-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/archive-rights/checks', {
    request_id: requestId('rgt-chk'),
    license_id: form.elements.license_id.value,
    proposed_use_summary: form.elements.proposed_use_summary.value
  }, 'check-result', 'Running use check…', 'The use check could not be recorded.', loadArchiveRights, showCheck, 'use_check_id');
});

loadArchiveRights();
