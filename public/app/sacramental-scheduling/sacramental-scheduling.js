import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showOffering(offeringId) {
  const panel = document.getElementById('offering-result');
  paintSurface(panel, 'loading', 'Loading sacrament offering…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacramental-scheduling/offering?offering_id=${encodeURIComponent(offeringId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That sacrament offering could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.preparation_version}. Eligibility is not implied.`
  );
}

async function showRequest(appointmentRequestId) {
  const panel = document.getElementById('request-result');
  paintSurface(panel, 'loading', 'Loading sacramental appointment request…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacramental-scheduling/request?appointment_request_id=${encodeURIComponent(appointmentRequestId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That sacramental appointment request could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status}. Appointment is not implied.`
  );
}

async function showPrep(preparationItemId) {
  const panel = document.getElementById('prep-result');
  paintSurface(panel, 'loading', 'Loading preparation item…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacramental-scheduling/item?preparation_item_id=${encodeURIComponent(preparationItemId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That preparation item could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status}. Eligibility is not implied.`
  );
}

async function showOffer(offerId) {
  const panel = document.getElementById('offer-result');
  paintSurface(panel, 'loading', 'Loading sacramental offer…');
  const {response, payload} = await authorizedJson(
    `/api/app/sacramental-scheduling/offer?offer_id=${encodeURIComponent(offerId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That sacramental offer could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.notification_status}. Live email is off.`
  );
}

async function loadOfferings() {
  const panel = document.getElementById('offering-list');
  paintSurface(panel, 'loading', 'Loading sacrament offerings…');
  const listed = await authorizedJson('/api/app/sacramental-scheduling/offerings');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Sacrament offerings could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-offering-form');
  const offerForm = document.getElementById('offer-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (offerForm) offerForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published sacrament offerings are listed. Eligibility is not implied.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.preparation_version}`).join('; ')
      + '. Eligibility is not implied.'
  );
  if (items[0]?.offering_id) await showOffering(items[0].offering_id);
}

async function loadRequests() {
  const panel = document.getElementById('request-list');
  paintSurface(panel, 'loading', 'Loading sacramental appointment requests…');
  const listed = await authorizedJson('/api/app/sacramental-scheduling/requests');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Sacramental appointment requests could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No sacramental appointment requests are listed. Appointment is not implied.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.status).join('; ')
      + '. Appointment is not implied.'
  );
  if (items[0]?.appointment_request_id) await showRequest(items[0].appointment_request_id);
}

async function loadPrep() {
  const panel = document.getElementById('prep-list');
  paintSurface(panel, 'loading', 'Loading preparation items…');
  const listed = await authorizedJson('/api/app/sacramental-scheduling/preparation');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Preparation items could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No preparation items are listed. Eligibility is not implied.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.status).join('; ')
      + '. Eligibility is not implied.'
  );
  if (items[0]?.preparation_item_id) await showPrep(items[0].preparation_item_id);
}

async function loadOffers() {
  const panel = document.getElementById('offer-list');
  paintSurface(panel, 'loading', 'Loading sacramental offers…');
  const listed = await authorizedJson('/api/app/sacramental-scheduling/offers');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Sacramental offers could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No sacramental offers are listed. Live email is off.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.notification_status}`).join('; ')
      + '. Live email is off.'
  );
  if (items[0]?.offer_id) await showOffer(items[0].offer_id);
}

async function loadScheduling() {
  renderJourneyState('loading', 'Loading sacramental scheduling…');
  const listed = await authorizedJson('/api/app/sacramental-scheduling/offerings');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Sacramental scheduling could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published offerings yet. Appointment is not implied. Eligibility is not implied.'
      : 'Sacramental scheduling loaded. Appointment is not implied. Eligibility is not implied.'
  );
  await loadOfferings();
  await loadRequests();
  await loadPrep();
  await loadOffers();
  const query = new URLSearchParams(location.search);
  if (query.get('offering_id')) await showOffering(query.get('offering_id'));
  if (query.get('appointment_request_id')) await showRequest(query.get('appointment_request_id'));
  if (query.get('preparation_item_id')) await showPrep(query.get('preparation_item_id'));
  if (query.get('offer_id')) await showOffer(query.get('offer_id'));
}

document.getElementById('scheduling-offering-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('scheduling-offering-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-scheduling/offerings/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const types = ['BAPTISM', 'CONFIRMATION', 'FIRST_COMMUNION', 'MARRIAGE', 'RECONCILIATION', 'ANOINTING', 'OTHER'];
    const safe = items?.every((item) => item?.status === 'PUBLISHED' && types.includes(item?.sacrament_type) && item?.eligibility_implied === false && item?.appointment_implied === false && item?.dispatch_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.identity_verification?.enabled === false
        ? 'Visible offerings keep the title hidden.'
        : (payload?.error || 'Visible offerings could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('scheduling-offering-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/offerings/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offering-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored offering read. The offering, parish, slug, title, and preparation summary stay hidden. Eligibility is not implied. No file is uploaded.'
        : (payload?.error || 'The stored offering could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offering-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/offerings/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offering-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Offering command read. The offering, parish, slug, title, and preparation summary stay hidden. This published offering is not catalog approval. Eligibility is not implied. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The offering command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-offering-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('offering-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing sacrament offering…');
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-scheduling/offerings', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sac-offering'),
        parish_id: form.elements.parish_id.value,
        public_slug: form.elements.public_slug.value,
        sacrament_type: form.elements.sacrament_type.value,
        title: form.elements.title.value,
        preparation_version: form.elements.preparation_version.value,
        preparation_summary: form.elements.preparation_summary.value,
        capacity_per_slot: Number(form.elements.capacity_per_slot.value)
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The sacrament offering could not be published.');
      return;
    }
    await loadOfferings();
    if (payload.offering_id) await showOffering(payload.offering_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('preparation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/requests/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Recorded preparation item read. The label, candidate, offering, and request stay hidden. Appointment is not implied. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The recorded preparation item could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('scheduling-appointment-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/appointment-requests/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored appointment request read. The request, offering, candidate names, and preference window stay hidden. Appointment is not implied. Eligibility is not implied. No file is uploaded.'
        : (payload?.error || 'The stored appointment request could not be read.')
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/requests/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('request-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Request command read. The request, offering, candidate names, and preference window stay hidden. This submitted request is not published. Appointment is not implied. Faith was not inferred and no email was sent.'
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
  paintSurface(panel, 'loading', 'Submitting sacramental appointment request…');
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-scheduling/requests', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sac-request'),
        offering_id: form.elements.offering_id.value,
        candidate_given_name: form.elements.candidate_given_name.value,
        candidate_family_name: form.elements.candidate_family_name.value,
        preference_window: form.elements.preference_window.value,
        authority_basis: form.elements.authority_basis.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The sacramental appointment request could not be submitted.');
      return;
    }
    await loadRequests();
    await loadPrep();
    if (payload.appointment_request_id) await showRequest(payload.appointment_request_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('prep-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/preparation/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('prep-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Preparation command read. The appointment request and the item label stay hidden. This submitted item is not published. Evidence stays private. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The preparation command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('prep-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('prep-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Recording preparation…');
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-scheduling/preparation', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sac-prep'),
        appointment_request_id: form.elements.appointment_request_id.value,
        item_code: form.elements.item_code.value,
        status: form.elements.status.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The preparation item could not be recorded.');
      return;
    }
    await loadPrep();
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/offers/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Recorded slot offer read. The offer, appointment request, and offering stay hidden. Notification stays queued. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The recorded slot offer could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('sacramental-offer-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('sacramental-offer-open-status');
  button.disabled = true;
  try {
    const offerStatus = form.elements.status.value;
    const query = offerStatus ? `?status=${encodeURIComponent(offerStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/offers/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored sacramental offers listed. The names and the times stay hidden.'
        : (payload?.error || 'Stored sacramental offers could not be listed.');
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/offers/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Offer command read. The offer, appointment request, offering, and slot times stay hidden. Notification stays queued. Live email stays off. Faith was not inferred and no email was sent.'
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
  paintSurface(panel, 'loading', 'Offering sacramental slot…');
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-scheduling/offers', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sac-slot'),
        appointment_request_id: form.elements.appointment_request_id.value,
        slot_start_at: Number(form.elements.slot_start_at.value),
        expires_at: Number(form.elements.expires_at.value)
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The sacramental slot could not be offered.');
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/sacramental-scheduling/accept/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('offer-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Acceptance command read. The offer, appointment request, and slot time stay hidden. Notification stays queued. Live email stays off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The acceptance command could not be opened.')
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
  paintSurface(panel, 'loading', 'Accepting sacramental offer…');
  try {
    const {response, payload} = await authorizedJson('/api/app/sacramental-scheduling/accept', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('sac-accept'),
        offer_id: form.elements.offer_id.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The sacramental offer could not be accepted.');
      return;
    }
    await loadOffers();
    if (payload.offer_id) await showOffer(payload.offer_id);
  } finally {
    button.disabled = false;
  }
});

loadScheduling();
