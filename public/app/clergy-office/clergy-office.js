import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showOffice(officeId) {
  const panel = document.getElementById('office-result');
  paintSurface(panel, 'loading', 'Loading office…');
  const {response, payload} = await authorizedJson(
    `/api/app/clergy-office/office?office_id=${encodeURIComponent(officeId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That office could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.name}. Confession content is not collected.`);
}

async function showAppointment(appointmentRequestId) {
  const panel = document.getElementById('appointment-result');
  paintSurface(panel, 'loading', 'Loading appointment…');
  const {response, payload} = await authorizedJson(
    `/api/app/clergy-office/appointment?appointment_request_id=${encodeURIComponent(appointmentRequestId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That appointment could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.request_type}. Eligibility is not implied.`);
}

async function showOffer(offerId) {
  const panel = document.getElementById('offer-result');
  paintSurface(panel, 'loading', 'Loading offer…');
  const {response, payload} = await authorizedJson(
    `/api/app/clergy-office/offer?offer_id=${encodeURIComponent(offerId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That offer could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.status}. Double-booking is refused.`);
}

async function showCorrespondence(correspondenceId) {
  const panel = document.getElementById('correspondence-result');
  paintSurface(panel, 'loading', 'Loading correspondence…');
  const {response, payload} = await authorizedJson(
    `/api/app/clergy-office/item?correspondence_id=${encodeURIComponent(correspondenceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That correspondence item could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.confidentiality}. Restricted items do not leak.`);
}

async function showDraft(draftId) {
  const panel = document.getElementById('draft-result');
  paintSurface(panel, 'loading', 'Loading draft…');
  const {response, payload} = await authorizedJson(
    `/api/app/clergy-office/draft?draft_id=${encodeURIComponent(draftId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That draft could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.approval_state}. Drafts cannot send autonomously.`);
}

async function showTask(taskId) {
  const panel = document.getElementById('task-result');
  paintSurface(panel, 'loading', 'Loading task…');
  const {response, payload} = await authorizedJson(
    `/api/app/clergy-office/task?task_id=${encodeURIComponent(taskId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That task could not be loaded.');
    return;
  }
  paintSurface(panel, 'ready', `${payload.title}. This is not autonomous theology.`);
}

async function loadOffices() {
  const panel = document.getElementById('office-list');
  paintSurface(panel, 'loading', 'Loading offices…');
  const listed = await authorizedJson('/api/app/clergy-office/offices');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Offices could not be loaded.');
    return;
  }
  const canOffice = Boolean(listed.payload.can_office);
  for (const id of ['office-form', 'offer-form', 'correspondence-form', 'draft-form', 'task-form']) {
    const form = document.getElementById(id);
    if (form) form.hidden = !canOffice;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No clergy offices are listed. Confession content is not collected.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.name).join('; ') + '. Confession content is not collected.');
  if (items[0]?.office_id) await showOffice(items[0].office_id);
}

async function loadAppointments() {
  const panel = document.getElementById('appointment-list');
  paintSurface(panel, 'loading', 'Loading appointments…');
  const listed = await authorizedJson('/api/app/clergy-office/appointments');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Appointments could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No appointment requests are listed. Eligibility is not implied.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.request_type).join('; ') + '. Eligibility is not implied.');
  if (items[0]?.appointment_request_id) await showAppointment(items[0].appointment_request_id);
}

async function loadOffers() {
  const panel = document.getElementById('offer-list');
  paintSurface(panel, 'loading', 'Loading offers…');
  const listed = await authorizedJson('/api/app/clergy-office/offers');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Offers could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No calendar offers are listed. Double-booking is refused.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.status).join('; ') + '. Double-booking is refused.');
  if (items[0]?.offer_id) await showOffer(items[0].offer_id);
}

async function loadCorrespondence() {
  const panel = document.getElementById('correspondence-list');
  paintSurface(panel, 'loading', 'Loading correspondence…');
  const listed = await authorizedJson('/api/app/clergy-office/correspondence');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Correspondence could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No correspondence is listed. Restricted items do not leak.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.confidentiality).join('; ') + '. Restricted items do not leak.');
  if (items[0]?.correspondence_id) await showCorrespondence(items[0].correspondence_id);
}

async function loadDrafts() {
  const panel = document.getElementById('draft-list');
  paintSurface(panel, 'loading', 'Loading drafts…');
  const listed = await authorizedJson('/api/app/clergy-office/drafts');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, listed.response.status === 403 ? 'empty' : 'error', listed.response.status === 403
      ? 'Drafts are office-only. Drafts cannot send autonomously.'
      : (listed.payload?.error || 'Drafts could not be loaded.'));
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No drafts are listed. Drafts cannot send autonomously.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.approval_state).join('; ') + '. Drafts cannot send autonomously.');
  if (items[0]?.draft_id) await showDraft(items[0].draft_id);
}

async function loadTasks() {
  const panel = document.getElementById('task-list');
  paintSurface(panel, 'loading', 'Loading tasks…');
  const listed = await authorizedJson('/api/app/clergy-office/tasks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, listed.response.status === 403 ? 'empty' : 'error', listed.response.status === 403
      ? 'Office tasks are office-only. This is not autonomous theology.'
      : (listed.payload?.error || 'Tasks could not be loaded.'));
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No office tasks are listed. This is not autonomous theology.');
    return;
  }
  paintSurface(panel, 'ready', items.map((item) => item.title).join('; ') + '. This is not autonomous theology.');
  if (items[0]?.task_id) await showTask(items[0].task_id);
}

async function loadClergyOffice() {
  const home = await authorizedJson('/api/app/home');
  if (!requireSession(home.response, home.payload)) return;
  renderJourneyState(home.response, home.payload, {
    loading: 'Loading clergy office…',
    empty: 'Sign in to request a parish meeting. Confession content is not collected.',
    error: home.payload?.error || 'Clergy office could not be loaded.'
  });
  if (!home.response.ok) return;
  await loadOffices();
  await loadAppointments();
  await loadOffers();
  await loadCorrespondence();
  await loadDrafts();
  await loadTasks();
}

document.getElementById('clergy-office-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('clergy-office-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/offices/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'ACTIVE' && item?.faith_scope === 'CATHOLIC' && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible offices keep the name hidden.'
        : (payload?.error || 'Visible offices could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-office-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/offices/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('office-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored clergy office read. The name and the principal stay hidden. Confession content is not collected.'
        : (payload?.error || 'The stored clergy office could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('office-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const registeredRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/offices/command?request_id=${encodeURIComponent(registeredRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('office-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Office command read. The office, slug, name, and principal stay hidden. Confession content is not collected.'
        : (payload?.error || 'The office command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('office-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('office-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering office…');
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/offices', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('caa-off'),
        public_slug: form.elements.public_slug.value,
        name: form.elements.name.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The office could not be registered.');
      return;
    }
    await loadOffices();
    if (payload.office_id) await showOffice(payload.office_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-appointment-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('clergy-appointment-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/appointments/open?status=REQUESTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'REQUESTED' && item?.version === 1 && item?.eligibility_implied === false && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible appointment requests keep the window hidden.'
        : (payload?.error || 'Visible appointment requests could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-appointment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/appointments/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('appointment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored clergy appointment read. The window stays hidden. Eligibility is not implied.'
        : (payload?.error || 'The stored clergy appointment could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('appointment-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const requestedAppointmentId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/appointments/command?request_id=${encodeURIComponent(requestedAppointmentId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('appointment-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Appointment command read. The appointment, office, requester, and preferred window stay hidden. Confession content is not collected.'
        : (payload?.error || 'The appointment command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('appointment-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('appointment-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Submitting appointment…');
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/appointments', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('caa-apr'),
        office_id: form.elements.office_id.value,
        request_type: form.elements.request_type.value,
        preferred_window_summary: form.elements.preferred_window_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The appointment could not be requested.');
      return;
    }
    await loadAppointments();
    if (payload.appointment_request_id) await showAppointment(payload.appointment_request_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offer-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const offeredRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/offers/recorded?request_id=${encodeURIComponent(offeredRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored clergy time offer read. The offer and appointment stay hidden. Eligibility is not implied.'
        : (payload?.error || 'The stored clergy time offer could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-time-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('clergy-time-open-status');
  button.disabled = true;
  try {
    const offerStatus = form.elements.status.value;
    const query = offerStatus ? `?status=${encodeURIComponent(offerStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/offers/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored clergy time offers listed. The times stay hidden.'
        : (payload?.error || 'Stored clergy time offers could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offer-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const offeredRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/offers/command?request_id=${encodeURIComponent(offeredRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Offer command read. The offer and appointment stay hidden. Accepting later does not change this command.'
        : (payload?.error || 'The offer command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offer-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('offer-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Offering time…');
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/offers', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('caa-offr'),
        appointment_request_id: form.elements.appointment_request_id.value,
        starts_at: Number(form.elements.starts_at.value),
        ends_at: Number(form.elements.ends_at.value),
        expires_at: Number(form.elements.expires_at.value)
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The offer could not be created.');
      return;
    }
    await loadOffers();
    if (payload.offer_id) await showOffer(payload.offer_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accept-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const acceptedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/accept/command?request_id=${encodeURIComponent(acceptedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-result'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Accept command read. The offer and appointment stay hidden. This confirmation is not the offered command.'
        : (payload?.error || 'The accept command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('accept-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('offer-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Accepting offer…');
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/accept', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('caa-acc'),
        offer_id: form.elements.offer_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The offer could not be accepted.');
      return;
    }
    await loadOffers();
    await loadAppointments();
    if (payload.offer_id) await showOffer(payload.offer_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-correspondence-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('clergy-correspondence-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/correspondence/open?status=CLASSIFIED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'CLASSIFIED' && item?.confidentiality === 'GENERAL' && item?.version === 1 && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible correspondence keeps the subject hidden.'
        : (payload?.error || 'Visible correspondence could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-correspondence-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/correspondence/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('correspondence-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored clergy correspondence read. The subject stays hidden. Eligibility is not implied.'
        : (payload?.error || 'The stored clergy correspondence could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('correspondence-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const correspondenceRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/correspondence/command?request_id=${encodeURIComponent(correspondenceRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('correspondence-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Correspondence command read. The item, office, and subject stay hidden. A later draft does not change this command.'
        : (payload?.error || 'The correspondence command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('correspondence-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('correspondence-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating correspondence…');
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/correspondence', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('caa-cor'),
        office_id: form.elements.office_id.value,
        subject_summary: form.elements.subject_summary.value,
        confidentiality: form.elements.confidentiality.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The correspondence could not be created.');
      return;
    }
    await loadCorrespondence();
    if (payload.correspondence_id) await showCorrespondence(payload.correspondence_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-draft-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('clergy-draft-open-status');
  button.disabled = true;
  try {
    const draftStatus = form.elements.status.value;
    const query = draftStatus ? `?status=${encodeURIComponent(draftStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/drafts/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored clergy drafts listed. The summary stays hidden.'
        : (payload?.error || 'Stored clergy drafts could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('draft-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const draftRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/drafts/command?request_id=${encodeURIComponent(draftRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('draft-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Draft command read. The draft, correspondence, author, and summary stay hidden. This review is not the classified command.'
        : (payload?.error || 'The draft command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('draft-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('draft-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Creating draft…');
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/drafts', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('caa-dft'),
        correspondence_id: form.elements.correspondence_id.value,
        template_version: form.elements.template_version.value,
        draft_summary: form.elements.draft_summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The draft could not be created.');
      return;
    }
    await loadDrafts();
    if (payload.draft_id) await showDraft(payload.draft_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-task-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('clergy-task-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/tasks/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.status === 'OPEN' && item?.version === 1 && item?.cancelable === true && item?.confession_content === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible tasks keep the title hidden.'
        : (payload?.error || 'Visible tasks could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('clergy-task-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/tasks/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('task-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored clergy office task read. The title and the recurrence stay hidden. The task stays cancelable.'
        : (payload?.error || 'The stored clergy office task could not be read.')
    );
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
    const taskRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/clergy-office/tasks/command?request_id=${encodeURIComponent(taskRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('task-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Task command read. The task, office, owner, and title stay hidden. This open task is not the draft command.'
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
  paintSurface(panel, 'loading', 'Creating task…');
  try {
    const {response, payload} = await authorizedJson('/api/app/clergy-office/tasks', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('caa-tsk'),
        office_id: form.elements.office_id.value,
        title: form.elements.title.value,
        recurrence_rule: form.elements.recurrence_rule.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The task could not be created.');
      return;
    }
    await loadTasks();
    if (payload.task_id) await showTask(payload.task_id);
  } finally {
    button.disabled = false;
  }
});

loadClergyOffice();
