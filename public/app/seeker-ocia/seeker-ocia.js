import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showTopic(topicId) {
  const panel = document.getElementById('topic-result');
  paintSurface(panel, 'loading', 'Loading formation topic…');
  const {response, payload} = await authorizedJson(
    `/api/app/ocia/topic?topic_id=${encodeURIComponent(topicId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That formation topic could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. Faith is never inferred.`);
}

async function showProgram(programId) {
  const panel = document.getElementById('program-result');
  paintSurface(panel, 'loading', 'Loading OCIA program…');
  const {response, payload} = await authorizedJson(
    `/api/app/ocia/program?program_id=${encodeURIComponent(programId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That OCIA program could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.parish_label}. Location is not retained.`);
}

async function showPlan(planId) {
  const panel = document.getElementById('plan-result');
  paintSurface(panel, 'loading', 'Loading formation plan…');
  const {response, payload} = await authorizedJson(
    `/api/app/ocia/plan?plan_id=${encodeURIComponent(planId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That formation plan could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Enrollment is not automatic.`);
}

async function showInquiry(inquiryId) {
  const panel = document.getElementById('inquiry-result');
  paintSurface(panel, 'loading', 'Loading OCIA inquiry…');
  const {response, payload} = await authorizedJson(
    `/api/app/ocia/inquiry?inquiry_id=${encodeURIComponent(inquiryId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That OCIA inquiry could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Enrollment is not automatic.`);
}

async function loadTopics() {
  const panel = document.getElementById('topic-list');
  paintSurface(panel, 'loading', 'Loading formation topics…');
  const listed = await authorizedJson('/api/app/ocia/topics');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Formation topics could not be loaded.');
    return;
  }
  const topicForm = document.getElementById('topic-form');
  const programForm = document.getElementById('program-form');
  if (topicForm) topicForm.hidden = !listed.payload.can_publish;
  if (programForm) programForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No formation topics are listed. Faith is never inferred.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. Faith is never inferred.');
  if (items[0]?.topic_id) await showTopic(items[0].topic_id);
}

async function loadPrograms() {
  const panel = document.getElementById('program-list');
  paintSurface(panel, 'loading', 'Loading OCIA programs…');
  const listed = await authorizedJson('/api/app/ocia/programs');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'OCIA programs could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No OCIA programs are listed. Location is not retained.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.parish_label).join('; ') + '. Location is not retained.');
  if (items[0]?.program_id) await showProgram(items[0].program_id);
}

async function loadPlans() {
  const panel = document.getElementById('plan-list');
  paintSurface(panel, 'loading', 'Loading formation plans…');
  const listed = await authorizedJson('/api/app/ocia/plans');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Formation plans could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No formation plans are listed. Enrollment is not automatic.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Enrollment is not automatic.');
  if (items[0]?.plan_id) await showPlan(items[0].plan_id);
}

async function loadInquiries() {
  const panel = document.getElementById('inquiry-list');
  paintSurface(panel, 'loading', 'Loading OCIA inquiries…');
  const listed = await authorizedJson('/api/app/ocia/inquiries');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'OCIA inquiries could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No OCIA inquiries are listed. Enrollment is not automatic.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Enrollment is not automatic.');
  if (items[0]?.inquiry_id) await showInquiry(items[0].inquiry_id);
}

async function loadOcia() {
  renderJourneyState('loading', 'Loading seeker and OCIA…');
  const listed = await authorizedJson('/api/app/ocia/topics');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Seeker and OCIA could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No formation topics yet. Faith is never inferred. Enrollment is not automatic.'
      : 'Seeker and OCIA loaded. Faith is never inferred. Enrollment is not automatic.'
  );
  await loadTopics();
  await loadPrograms();
  await loadPlans();
  await loadInquiries();
  const query = new URLSearchParams(location.search);
  if (query.get('topic_id')) await showTopic(query.get('topic_id'));
  if (query.get('program_id')) await showProgram(query.get('program_id'));
  if (query.get('plan_id')) await showPlan(query.get('plan_id'));
  if (query.get('inquiry_id')) await showInquiry(query.get('inquiry_id'));
}

document.getElementById('ocia-topic-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ocia-topic-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/topics/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.account_required === false && item?.faith_inference === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible topics keep the title hidden.'
        : (payload?.error || 'Visible topics could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ocia-topic-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/topics/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('topic-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored formation topic read. The topic, slug, title, and summary stay hidden. An account is not required. Faith was not inferred. No file was uploaded.'
        : (payload?.error || 'The stored formation topic could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('topic-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/topics/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('topic-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Topic command read. The topic, slug, title, and summary stay hidden. Faith was not inferred.'
        : (payload?.error || 'The topic command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('topic-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('topic-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing formation topic…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/topics', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ocia-top'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        summary: form.elements.summary.value,
        sources_summary: form.elements.sources_summary.value,
        accessibility_formats: form.elements.accessibility_formats.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The formation topic could not be published.');
      return;
    }
    await loadTopics();
    if (payload.topic_id) await showTopic(payload.topic_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ocia-program-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ocia-program-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/programs/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && item?.location_retained === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible programs keep the parish label hidden.'
        : (payload?.error || 'Visible programs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ocia-program-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/programs/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored OCIA program read. The program, slug, and parish label stay hidden. Location was not retained. No file was uploaded.'
        : (payload?.error || 'The stored OCIA program could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('program-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/programs/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Program command read. The program, slug, and parish label stay hidden. Location was not retained. Faith was not inferred.'
        : (payload?.error || 'The program command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('program-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('program-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing OCIA program…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/programs', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ocia-prg'),
        public_slug: form.elements.public_slug.value,
        parish_label: form.elements.parish_label.value,
        region_code: form.elements.region_code.value,
        schedule_summary: form.elements.schedule_summary.value,
        accessibility_summary: form.elements.accessibility_summary.value,
        contact_summary: form.elements.contact_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The OCIA program could not be published.');
      return;
    }
    await loadPrograms();
    if (payload.program_id) await showProgram(payload.program_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ocia-plan-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ocia-plan-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/plans/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.automatic_enrollment === false && item?.cross_parish_sharing === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible plans keep the title hidden.'
        : (payload?.error || 'Visible plans could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ocia-plan-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/plans/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored formation plan read. The plan, title, and interests stay hidden. Enrollment is not automatic. The plan is not shared across parishes. No file was uploaded.'
        : (payload?.error || 'The stored formation plan could not be read.')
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/plans/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Plan command read. The plan, title, and interests stay hidden. Enrollment was not automatic. Faith was not inferred.'
        : (payload?.error || 'The plan command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('plan-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('plan-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating formation plan…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/plans', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ocia-pln'),
        title: form.elements.title.value,
        language_preference: form.elements.language_preference.value,
        accessibility_needs: form.elements.accessibility_needs.value,
        interests: [form.elements.topic_id.value]
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The formation plan could not be created.');
      return;
    }
    await loadPlans();
    if (payload.plan_id) await showPlan(payload.plan_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clear-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/plans/clear/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('plan-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Cleared plan command read. The plan command stays active. The inquiry command stays submitted. The plan and interests stay hidden. Faith was not inferred.'
        : (payload?.error || 'The cleared plan could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clear-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('plan-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Clearing formation plan…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/plans/clear', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ocia-clr'),
        plan_id: form.elements.plan_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The formation plan could not be cleared.');
      return;
    }
    await loadPlans();
    if (payload.plan_id) await showPlan(payload.plan_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ocia-inquiry-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('ocia-inquiry-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/inquiries/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'SUBMITTED' && item?.automatic_enrollment === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible inquiries keep the message hidden.'
        : (payload?.error || 'Visible inquiries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('ocia-inquiry-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/inquiries/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inquiry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored OCIA inquiry read. The inquiry and message stay hidden. Enrollment is not automatic. No file was uploaded.'
        : (payload?.error || 'The stored OCIA inquiry could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inquiry-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/ocia/inquiries/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inquiry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Inquiry command read. The inquiry and message summary stay hidden. Enrollment was not automatic. Faith was not inferred.'
        : (payload?.error || 'The inquiry command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('inquiry-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('inquiry-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting OCIA inquiry…');
  try {
    const {response, payload} = await authorizedJson('/api/app/ocia/inquiries', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('ocia-inq'),
        program_id: form.elements.program_id.value,
        plan_id: form.elements.plan_id.value || undefined,
        consent: form.elements.consent.checked,
        consent_version: 'consent-v1',
        message_summary: form.elements.message_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The OCIA inquiry could not be submitted.');
      return;
    }
    await loadInquiries();
    if (payload.inquiry_id) await showInquiry(payload.inquiry_id);
  } finally {
    button.disabled = false;
  }
});

loadOcia();
