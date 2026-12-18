import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showRequest(requestIdValue) {
  const panel = document.getElementById('request-result');
  paintSurface(panel, 'loading', 'Loading assistance request…');
  const {response, payload} = await authorizedJson(
    `/api/app/assistance-triage/request?triage_request_id=${encodeURIComponent(requestIdValue)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That assistance request could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Aid is not promised.`);
}

async function showMinistry(ministryId) {
  const panel = document.getElementById('ministry-result');
  paintSurface(panel, 'loading', 'Loading ministry…');
  const {response, payload} = await authorizedJson(
    `/api/app/assistance-triage/ministry?ministry_id=${encodeURIComponent(ministryId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That ministry could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.display_name}. Capacity is not a promise of aid.`);
}

async function showDecision(decisionId) {
  const panel = document.getElementById('decision-result');
  paintSurface(panel, 'loading', 'Loading triage decision…');
  const {response, payload} = await authorizedJson(
    `/api/app/assistance-triage/decision?decision_id=${encodeURIComponent(decisionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That triage decision could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. This is not autonomous theology.`);
}

async function showReferral(referralId) {
  const panel = document.getElementById('referral-result');
  paintSurface(panel, 'loading', 'Loading referral…');
  const {response, payload} = await authorizedJson(
    `/api/app/assistance-triage/referral?referral_id=${encodeURIComponent(referralId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That referral could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Aid is not promised.`);
}

async function loadRequests() {
  const panel = document.getElementById('request-list');
  paintSurface(panel, 'loading', 'Loading assistance requests…');
  const listed = await authorizedJson('/api/app/assistance-triage/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Assistance requests could not be loaded.');
    return;
  }
  const canPublish = Boolean(listed.payload.can_publish);
  for (const id of ['ministry-form', 'decision-form', 'referral-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canPublish;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No assistance requests are listed. Aid is not promised.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Aid is not promised.');
  if (items[0]?.triage_request_id) await showRequest(items[0].triage_request_id);
}

async function loadMinistries() {
  const panel = document.getElementById('ministry-list');
  paintSurface(panel, 'loading', 'Loading ministries…');
  const listed = await authorizedJson('/api/app/assistance-triage/ministries');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Ministries could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No ministries are listed. Capacity is not a promise of aid.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.display_name).join('; ') + '. Capacity is not a promise of aid.');
  if (items[0]?.ministry_id) await showMinistry(items[0].ministry_id);
}

async function loadDecisions() {
  const panel = document.getElementById('decision-list');
  paintSurface(panel, 'loading', 'Loading triage decisions…');
  const listed = await authorizedJson('/api/app/assistance-triage/decisions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Triage decisions could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No triage decisions are listed.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. This is not autonomous theology.');
  if (items[0]?.decision_id) await showDecision(items[0].decision_id);
}

async function loadReferrals() {
  const panel = document.getElementById('referral-list');
  paintSurface(panel, 'loading', 'Loading referrals…');
  const listed = await authorizedJson('/api/app/assistance-triage/referrals');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Referrals could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No referrals are listed. Aid is not promised.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Aid is not promised.');
  if (items[0]?.referral_id) await showReferral(items[0].referral_id);
}

async function loadTriage() {
  renderJourneyState('loading', 'Loading assistance triage…');
  const listed = await authorizedJson('/api/app/assistance-triage/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Assistance triage could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No assistance requests yet. Aid is not promised. This is not emergency dispatch.'
      : 'Assistance triage loaded. Aid is not promised. This is not emergency dispatch.'
  );
  await loadRequests();
  await loadMinistries();
  await loadDecisions();
  await loadReferrals();
  const query = new URLSearchParams(location.search);
  if (query.get('triage_request_id')) await showRequest(query.get('triage_request_id'));
  if (query.get('ministry_id')) await showMinistry(query.get('ministry_id'));
  if (query.get('decision_id')) await showDecision(query.get('decision_id'));
  if (query.get('referral_id')) await showReferral(query.get('referral_id'));
}

document.getElementById('triage-request-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('triage-request-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/requests/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.risk_screen === 'CLEAR' && item?.aid_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible requests keep the need hidden.'
        : (payload?.error || 'Visible requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('triage-request-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/requests/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored assistance request read. The request, parish, need, and contact stay hidden. Aid is not promised. The risk screen stays clear.'
        : (payload?.error || 'The stored assistance request could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('request-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/requests/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Request command read. The request and need stay hidden. Aid is not promised. This is not emergency dispatch.'
        : (payload?.error || 'The request command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('request-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('request-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting assistance request…');
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/requests', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('triage-req'),
        parish_id: form.elements.parish_id.value,
        need_summary: form.elements.need_summary.value,
        safe_contact_preference: form.elements.safe_contact_preference.value,
        preferred_contact: 'IN_APP',
        risk_screen: 'CLEAR'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The assistance request could not be submitted.');
      return;
    }
    await loadRequests();
    if (payload.triage_request_id) await showRequest(payload.triage_request_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('triage-ministry-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('triage-ministry-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/ministries/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.aid_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible ministries keep the name hidden.'
        : (payload?.error || 'Visible ministries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('triage-ministry-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/ministries/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ministry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ministry profile read. The ministry, slug, and display name stay hidden. Aid is not promised. No file was uploaded.'
        : (payload?.error || 'The stored ministry profile could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ministry-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/ministries/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ministry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Ministry command read. The ministry and display name stay hidden. Aid is not promised.'
        : (payload?.error || 'The ministry command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ministry-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('ministry-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing ministry…');
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/ministries', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('triage-min'),
        public_slug: form.elements.public_slug.value,
        parish_id: form.elements.parish_id.value,
        display_name: form.elements.display_name.value,
        service_area: form.elements.service_area.value,
        capacity_note: form.elements.capacity_note.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The ministry could not be published.');
      return;
    }
    await loadMinistries();
    if (payload.ministry_id) await showMinistry(payload.ministry_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decision-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/decisions/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('decision-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored triage decision read. The rationale, decision, request, and ministry stay hidden. The match is not autonomous.'
        : (payload?.error || 'The stored triage decision could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('triage-decision-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('triage-decision-open-status');
  button.disabled = true;
  try {
    const decisionStatus = form.elements.status.value;
    const query = decisionStatus ? `?status=${encodeURIComponent(decisionStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/decisions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored triage decisions listed. The rationale stays hidden.'
        : (payload?.error || 'Stored triage decisions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decision-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/decisions/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('decision-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Decision command read. The decision and rationale stay hidden. The match is not autonomous.'
        : (payload?.error || 'The decision command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decision-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('decision-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording triage decision…');
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/decisions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('triage-dec'),
        triage_request_id: form.elements.triage_request_id.value,
        ministry_id: form.elements.ministry_id.value || undefined,
        rationale: form.elements.rationale.value,
        autonomous: false
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The triage decision could not be recorded.');
      return;
    }
    await loadDecisions();
    if (payload.decision_id) await showDecision(payload.decision_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('triage-referral-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('triage-referral-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/referrals/open?status=PENDING_CONSENT');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PENDING_CONSENT' && item?.aid_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible referrals keep the shared fields hidden.'
        : (payload?.error || 'Visible referrals could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/referrals/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored triage referral read. The shared fields, referral, request, and ministry stay hidden. Aid is not promised.'
        : (payload?.error || 'The stored triage referral could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/referrals/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Referral command read. The referral and shared fields stay hidden. Aid is not promised.'
        : (payload?.error || 'The referral command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('referral-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('referral-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating referral…');
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/referrals', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('triage-ref'),
        triage_request_id: form.elements.triage_request_id.value,
        ministry_id: form.elements.ministry_id.value,
        consent_version: 'consent-v1',
        shared_fields: ['need_summary', 'safe_contact_preference', 'parish_id']
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The referral could not be created.');
      return;
    }
    await loadReferrals();
    if (payload.referral_id) await showReferral(payload.referral_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decide-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/assistance-triage/referrals/decide/command?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('referral-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Approval command read. The referral and shared fields stay hidden. Aid is not promised.'
        : (payload?.error || 'The approval command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('decide-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('referral-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording referral decision…');
  try {
    const {response, payload} = await authorizedJson('/api/app/assistance-triage/referrals/decide', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('triage-ok'),
        referral_id: form.elements.referral_id.value,
        decision: form.elements.decision.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The referral decision could not be recorded.');
      return;
    }
    await loadReferrals();
    await loadRequests();
    if (payload.referral_id) await showReferral(payload.referral_id);
  } finally {
    button.disabled = false;
  }
});

loadTriage();
