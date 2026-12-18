import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function setOwnerForms(canDirect) {
  for (const id of ['work-form', 'plan-form', 'resource-form', 'ensemble-form', 'rehearsal-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canDirect;
  }
}

async function showWork(workId) {
  const panel = document.getElementById('work-result');
  paintSurface(panel, 'loading', 'Loading work…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacred-music/work?work_id=${encodeURIComponent(workId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That work could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Choir rosters are never public.`);
}

async function showPlan(planId) {
  const panel = document.getElementById('plan-result');
  paintSurface(panel, 'loading', 'Loading plan…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacred-music/plan?plan_id=${encodeURIComponent(planId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That plan could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Audio files are not stored.`);
}

async function showResource(resourceId) {
  const panel = document.getElementById('resource-result');
  paintSurface(panel, 'loading', 'Loading resource…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacred-music/resource?resource_id=${encodeURIComponent(resourceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That resource could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Audio files are not stored.`);
}

async function showEnsemble(ensembleId) {
  const panel = document.getElementById('ensemble-result');
  paintSurface(panel, 'loading', 'Loading ensemble…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacred-music/ensemble?ensemble_id=${encodeURIComponent(ensembleId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That ensemble could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Choir rosters are never public.`);
}

async function showRehearsal(rehearsalId) {
  const panel = document.getElementById('rehearsal-result');
  paintSurface(panel, 'loading', 'Loading rehearsal…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacred-music/rehearsal?rehearsal_id=${encodeURIComponent(rehearsalId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That rehearsal could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Preparation is never scored.`);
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

async function loadSacredMusic() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading sacred music…',
    empty: 'Sign in to catalog licensed sacred music. Choir rosters are never public.',
    error: home.payload?.error || 'Sacred music could not be loaded.'
  });
  if (!home.response.ok) return;
  const works = await loadList(
    '/api/app/sacred-music/works',
    'work-list',
    'No cataloged sacred music works are listed.',
    (items) => items.map((item) => item.title).join('; ') + '. Choir rosters are never public.',
    'work_id',
    showWork
  );
  if (works?.payload) setOwnerForms(Boolean(works.payload.can_direct));
  await loadList(
    '/api/app/sacred-music/plans',
    'plan-list',
    'No music plans are listed.',
    (items) => items.map((item) => item.title).join('; ') + '. Audio files are not stored.',
    'plan_id',
    showPlan
  );
  await loadList(
    '/api/app/sacred-music/resources',
    'resource-list',
    'No rehearsal resources are listed. Audio files are not stored.',
    (items) => items.map((item) => item.resource_type).join('; ') + '. Audio files are not stored.',
    'resource_id',
    showResource
  );
  await loadList(
    '/api/app/sacred-music/ensembles',
    'ensemble-list',
    'No ensembles are listed. Choir rosters are never public.',
    (items) => items.map((item) => item.title).join('; ') + '. Choir rosters are never public.',
    'ensemble_id',
    showEnsemble
  );
  await loadList(
    '/api/app/sacred-music/rehearsals',
    'rehearsal-list',
    'No rehearsals are listed. Preparation is never scored.',
    (items) => items.map((item) => item.schedule_label).join('; ') + '. Preparation is never scored.',
    'rehearsal_id',
    showRehearsal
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
    await loadSacredMusic();
    if (payload[idKey] && show) await show(payload[idKey]);
  } finally {
    button.disabled = false;
  }
}

document.getElementById('sacred-music-work-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('sacred-music-work-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacred-music/works/open?status=CATALOGED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'CATALOGED' && item?.live_email === false && item?.performance_scored === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible music works keep the title hidden.'
        : (payload?.error || 'Visible music works could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sacred-music-work-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/works/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored music work read. The title stays hidden. No performance score or voice biometrics are recorded.'
        : (payload?.error || 'The stored music work could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/works/command?request_id=${encodeURIComponent(workRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('work-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Work command read. The edition stays hidden. Choir rosters are never public. A later plan does not change this command.'
        : (payload?.error || 'The work command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('work-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/sacred-music/works', {
    request_id: requestId('mus-wrk'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    composer_label: form.elements.composer_label.value,
    edition_label: form.elements.edition_label.value,
    rights_status: form.elements.rights_status.value,
    liturgical_approval: form.elements.liturgical_approval.value
  }, 'work-result', 'Cataloging work…', 'The work could not be cataloged.', showWork, 'work_id');
});

document.getElementById('sacred-music-plan-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('sacred-music-plan-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacred-music/plans/open?status=APPROVED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'APPROVED' && item?.performance_scored === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible music plans keep the title hidden.'
        : (payload?.error || 'Visible music plans could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sacred-music-plan-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/plans/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored music plan read. The celebration stays hidden. No performance score or voice biometrics are recorded.'
        : (payload?.error || 'The stored music plan could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/plans/command?request_id=${encodeURIComponent(planRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Plan command read. The celebration stays hidden. Choir rosters are never public. A later resource does not change this command.'
        : (payload?.error || 'The plan command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('plan-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/sacred-music/plans', {
    request_id: requestId('mus-pln'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value,
    celebration_label: form.elements.celebration_label.value,
    work_id: form.elements.work_id.value
  }, 'plan-result', 'Creating plan…', 'The plan could not be created.', showPlan, 'plan_id');
});

document.getElementById('sacred-music-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('sacred-music-resource-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacred-music/resources/open?status=READY');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'READY' && item?.human_reviewed === true && item?.rights_authorized === true && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible rehearsal resources keep the plan hidden.'
        : (payload?.error || 'Visible rehearsal resources could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sacred-music-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/resources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored rehearsal resource read. The alternative and the expiry note stay hidden. No audio file, performance score, or voice biometrics are recorded.'
        : (payload?.error || 'The stored rehearsal resource could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const resourceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/resources/command?request_id=${encodeURIComponent(resourceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('resource-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Resource command read. The alternative stays hidden. Audio files are not stored. A later ensemble does not change this command.'
        : (payload?.error || 'The resource command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/sacred-music/resources', {
    request_id: requestId('mus-res'),
    plan_id: form.elements.plan_id.value,
    resource_type: form.elements.resource_type.value,
    rights_authorized: true,
    accessible_alternative: form.elements.accessible_alternative.value,
    watermark_or_expiry_note: form.elements.watermark_or_expiry_note.value,
    human_reviewed: true
  }, 'resource-result', 'Creating resource…', 'The resource could not be created.', showResource, 'resource_id');
});

document.getElementById('sacred-music-ensemble-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('sacred-music-ensemble-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacred-music/ensembles/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.public_roster === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible ensembles keep the title hidden.'
        : (payload?.error || 'Visible ensembles could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sacred-music-ensemble-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/ensembles/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ensemble-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored ensemble read. The slug and the title stay hidden. The choir roster is not public. No performance score or voice biometrics are recorded.'
        : (payload?.error || 'The stored ensemble could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ensemble-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const ensembleRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/ensembles/command?request_id=${encodeURIComponent(ensembleRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('ensemble-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Ensemble command read. The title stays hidden. Choir rosters are never public. A later rehearsal does not change this command.'
        : (payload?.error || 'The ensemble command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ensemble-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/sacred-music/ensembles', {
    request_id: requestId('mus-ens'),
    public_slug: form.elements.public_slug.value,
    title: form.elements.title.value
  }, 'ensemble-result', 'Opening ensemble…', 'The ensemble could not be opened.', showEnsemble, 'ensemble_id');
});

document.getElementById('sacred-music-rehearsal-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('sacred-music-rehearsal-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacred-music/rehearsals/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.readiness_status === 'SCHEDULED' && item?.performance_scored === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible rehearsals keep the schedule hidden.'
        : (payload?.error || 'Visible rehearsals could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sacred-music-rehearsal-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/rehearsals/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('rehearsal-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored rehearsal read. The schedule and the assigned part stay hidden. No performance score or voice biometrics are recorded.'
        : (payload?.error || 'The stored rehearsal could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rehearsal-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const rehearsalRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacred-music/rehearsals/command?request_id=${encodeURIComponent(rehearsalRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('rehearsal-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Rehearsal command read. The schedule stays hidden. Preparation is never scored. A later journal entry does not change this command.'
        : (payload?.error || 'The rehearsal command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rehearsal-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  await postForm(form, '/api/app/sacred-music/rehearsals', {
    request_id: requestId('mus-reh'),
    ensemble_id: form.elements.ensemble_id.value,
    plan_id: form.elements.plan_id.value,
    schedule_label: form.elements.schedule_label.value,
    assigned_part_label: form.elements.assigned_part_label.value
  }, 'rehearsal-result', 'Scheduling rehearsal…', 'The rehearsal could not be scheduled.', showRehearsal, 'rehearsal_id');
});

loadSacredMusic();
