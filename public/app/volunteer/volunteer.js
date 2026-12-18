import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showApplication(applicationId) {
  const panel = document.getElementById('application-result');
  paintSurface(panel, 'loading', 'Loading volunteer application…');
  const {response, payload} = await authorizedJson(
    `/api/app/volunteer/application?application_id=${encodeURIComponent(applicationId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That volunteer application could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.parish_label}. Safeguarding is not guaranteed.`
  );
}

async function showTraining(trainingModuleId) {
  const panel = document.getElementById('training-result');
  paintSurface(panel, 'loading', 'Loading volunteer training…');
  const {response, payload} = await authorizedJson(
    `/api/app/volunteer/module?training_module_id=${encodeURIComponent(trainingModuleId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That volunteer training module could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.required ? 'required' : 'optional'}. Safeguarding is not guaranteed.`
  );
}

async function showCompletion(completionId) {
  const panel = document.getElementById('completion-result');
  paintSurface(panel, 'loading', 'Loading volunteer completion…');
  const {response, payload} = await authorizedJson(
    `/api/app/volunteer/completion?completion_id=${encodeURIComponent(completionId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That volunteer training completion could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status}. This is not an employment decision.`
  );
}

async function showNotification(notificationId) {
  const panel = document.getElementById('notification-result');
  paintSurface(panel, 'loading', 'Loading volunteer renewal notice…');
  const {response, payload} = await authorizedJson(
    `/api/app/volunteer/notification?notification_id=${encodeURIComponent(notificationId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That volunteer renewal notice could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.channel}. Live email is off. Email is not sent.`
  );
}

async function loadApplications() {
  const panel = document.getElementById('application-list');
  paintSurface(panel, 'loading', 'Loading volunteer applications…');
  const listed = await authorizedJson('/api/app/volunteer/applications');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Volunteer applications could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No volunteer applications are listed. Safeguarding is not guaranteed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.parish_label}`).join('; ')
      + '. Safeguarding is not guaranteed.'
  );
  if (items[0]?.application_id) await showApplication(items[0].application_id);
}

async function loadTraining() {
  const panel = document.getElementById('training-list');
  paintSurface(panel, 'loading', 'Loading volunteer training…');
  const listed = await authorizedJson('/api/app/volunteer/training');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Volunteer training could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-training-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published training modules are listed. Safeguarding is not guaranteed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.title).join('; ')
      + '. Safeguarding is not guaranteed.'
  );
  if (items[0]?.training_module_id) await showTraining(items[0].training_module_id);
}

async function loadCompletions() {
  const panel = document.getElementById('completion-list');
  paintSurface(panel, 'loading', 'Loading volunteer completions…');
  const listed = await authorizedJson('/api/app/volunteer/completions');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Volunteer completions could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No training completions are listed. Safeguarding is not guaranteed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.status).join('; ')
      + '. This is not an employment decision.'
  );
  if (items[0]?.completion_id) await showCompletion(items[0].completion_id);
}

async function loadNotifications() {
  const panel = document.getElementById('notification-list');
  paintSurface(panel, 'loading', 'Loading volunteer renewal notices…');
  const listed = await authorizedJson('/api/app/volunteer/notifications');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Volunteer renewal notices could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No renewal notices are listed. Live email is off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.channel}`).join('; ')
      + '. Live email is off. Email is not sent.'
  );
  if (items[0]?.notification_id) await showNotification(items[0].notification_id);
}

async function loadVolunteer() {
  renderJourneyState('loading', 'Loading volunteer compliance…');
  const listed = await authorizedJson('/api/app/volunteer/training');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Volunteer compliance could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published training yet. Safeguarding is not guaranteed. Live email is off.'
      : 'Volunteer compliance loaded. Safeguarding is not guaranteed. Live email is off.'
  );
  await loadApplications();
  await loadTraining();
  await loadCompletions();
  await loadNotifications();
  const query = new URLSearchParams(location.search);
  if (query.get('application_id')) await showApplication(query.get('application_id'));
  if (query.get('training_module_id')) await showTraining(query.get('training_module_id'));
  if (query.get('completion_id')) await showCompletion(query.get('completion_id'));
  if (query.get('notification_id')) await showNotification(query.get('notification_id'));
}

document.getElementById('volunteer-application-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-application-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/applications/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'DECLINED', 'WITHDRAWN'].includes(item?.status) && item?.status === 'SUBMITTED' && item?.safeguarding_guaranteed === false && item?.employment_decision === false && item?.background_check_adjudicated === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible applications keep the parish hidden.'
        : (payload?.error || 'Visible applications could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-application-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/volunteer/applications/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('application-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored volunteer application read. The application, parish, and role stay hidden. Safeguarding is not guaranteed. No employment decision is made. No background check is adjudicated. No file is uploaded.'
        : (payload?.error || 'The stored volunteer application could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('application-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/volunteer/applications/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('application-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Application command read. The application, applicant, parish label, and role interest stay hidden. This submitted application is not published training. Safeguarding is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The application command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('register-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('application-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting volunteer application…');
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/applications', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vol-application'),
        parish_label: form.elements.parish_label.value,
        role_interest: form.elements.role_interest.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The volunteer application could not be submitted.');
      return;
    }
    await loadApplications();
    if (payload.application_id) await showApplication(payload.application_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-training-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-training-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/training/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && (item?.required === true || item?.required === false) && item?.safeguarding_guaranteed === false && item?.employment_decision === false && item?.background_check_adjudicated === false && item?.can_publish === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible training keeps the title hidden.'
        : (payload?.error || 'Visible training could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-training-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/volunteer/training/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('training-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored training module read. The module, slug, and title stay hidden. Safeguarding is not guaranteed. No employment decision is made. No file is uploaded.'
        : (payload?.error || 'The stored training module could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('training-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/volunteer/training/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('training-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Training command read. The training module, slug, and title stay hidden. This published module is not a volunteer registration. Safeguarding is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The training command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-training-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('training-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing volunteer training…');
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/training', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vol-training'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        required: form.elements.required.value === 'true',
        renew_every_days: Number(form.elements.renew_every_days.value)
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The volunteer training module could not be published.');
      return;
    }
    await loadTraining();
    if (payload.training_module_id) await showTraining(payload.training_module_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-completion-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-completion-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/completions/open?status=COMPLETE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['COMPLETE', 'EXPIRED'].includes(item?.status) && item?.status === 'COMPLETE' && item?.safeguarding_guaranteed === false && item?.employment_decision === false && item?.background_check_adjudicated === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible completions keep the module hidden.'
        : (payload?.error || 'Visible completions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('completion-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/volunteer/completions/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('completion-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Completion command read. The completion, applicant, and training module stay hidden. This completed training is not published. Safeguarding is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The completion command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('complete-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('completion-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording volunteer completion…');
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/completions', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vol-completion'),
        training_module_id: form.elements.training_module_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The volunteer training completion could not be recorded.');
      return;
    }
    await loadCompletions();
    if (payload.completion_id) await showCompletion(payload.completion_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-notice-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('volunteer-notice-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/notifications/open?status=QUEUED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['QUEUED', 'RECORDED', 'CANCELLED'].includes(item?.status) && item?.status === 'QUEUED' && ['EMAIL', 'IN_APP'].includes(item?.channel) && item?.email_sent === false && item?.live_email === false && item?.safeguarding_guaranteed === false && item?.employment_decision === false && item?.background_check_adjudicated === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible notices keep the module hidden.'
        : (payload?.error || 'Visible notices could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('volunteer-notice-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/volunteer/notifications/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('notification-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored renewal notice read. The notice, applicant, and training module stay hidden. No email is sent. Safeguarding is not guaranteed. No file is uploaded.'
        : (payload?.error || 'The stored renewal notice could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('notification-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/volunteer/notifications/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('notification-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Renewal notice command read. The notice, applicant, and training module stay hidden. This queued notice is not a completion. Email was not sent. Faith was not inferred.'
        : (payload?.error || 'The renewal notice command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('notify-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('notification-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Queuing volunteer renewal notice…');
  try {
    const {response, payload} = await authorizedJson('/api/app/volunteer/notifications', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('vol-notification'),
        training_module_id: form.elements.training_module_id.value,
        channel: form.elements.channel.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The volunteer renewal notice could not be queued.');
      return;
    }
    await loadNotifications();
    if (payload.notification_id) await showNotification(payload.notification_id);
  } finally {
    button.disabled = false;
  }
});

loadVolunteer();
