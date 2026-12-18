import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

async function showCharity(charityId) {
  const panel = document.getElementById('charity-result');
  paintSurface(panel, 'loading', 'Loading Catholic charity…');
  const {response, payload} = await authorizedJson(
    `/api/app/catholic-charities/charity?charity_id=${encodeURIComponent(charityId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That Catholic charity could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.display_name} · ${payload.focus_area}. Aid is not promised. Live payment is off.`
  );
  const programForm = document.getElementById('publish-program-form');
  const inquiryForm = document.getElementById('inquiry-form');
  const compareForm = document.getElementById('compare-form');
  if (programForm) programForm.elements.charity_id.value = payload.charity_id;
  if (inquiryForm) inquiryForm.elements.charity_id.value = payload.charity_id;
  if (compareForm) {
    if (!compareForm.elements.charity_id_a.value) compareForm.elements.charity_id_a.value = payload.charity_id;
    else if (compareForm.elements.charity_id_a.value !== payload.charity_id) {
      compareForm.elements.charity_id_b.value = payload.charity_id;
    }
  }
}

async function showProgram(programId) {
  const panel = document.getElementById('program-result');
  paintSurface(panel, 'loading', 'Loading charity program…');
  const {response, payload} = await authorizedJson(
    `/api/app/catholic-charities/program?program_id=${encodeURIComponent(programId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That charity program could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.program_kind}. Eligibility is not guaranteed.`
  );
  const inquiryForm = document.getElementById('inquiry-form');
  if (inquiryForm) inquiryForm.elements.program_id.value = payload.program_id;
}

async function showComparison(comparisonId) {
  const panel = document.getElementById('comparison-result');
  paintSurface(panel, 'loading', 'Loading charity comparison…');
  const {response, payload} = await authorizedJson(
    `/api/app/catholic-charities/comparison?comparison_id=${encodeURIComponent(comparisonId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That charity comparison could not be loaded.');
    return;
  }
  const names = (payload.charities || []).map((item) => item.display_name).join(' · ');
  paintSurface(panel, 'ready', `${names}. Aid is not promised. Live payment is off.`);
}

async function showInquiry(inquiryId) {
  const panel = document.getElementById('inquiry-result');
  paintSurface(panel, 'loading', 'Loading assistance inquiry…');
  const {response, payload} = await authorizedJson(
    `/api/app/catholic-charities/inquiry?inquiry_id=${encodeURIComponent(inquiryId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That assistance inquiry could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.preferred_contact}. Aid is not promised. Eligibility is not guaranteed.`
  );
}

async function loadCharities() {
  const panel = document.getElementById('charity-list');
  paintSurface(panel, 'loading', 'Loading Catholic charities…');
  const listed = await authorizedJson('/api/app/catholic-charities');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Catholic charities could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-charity-form');
  const programForm = document.getElementById('publish-program-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (programForm) programForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published Catholic charities are listed. Aid is not promised.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.display_name} · ${item.focus_area}`).join('; ')
      + '. Aid is not promised.'
  );
  if (items[0]?.charity_id) await showCharity(items[0].charity_id);
  if (items[1]?.charity_id) {
    const compareForm = document.getElementById('compare-form');
    if (compareForm) {
      compareForm.elements.charity_id_a.value = items[0].charity_id;
      compareForm.elements.charity_id_b.value = items[1].charity_id;
    }
  }
}

async function loadPrograms() {
  const panel = document.getElementById('program-list');
  paintSurface(panel, 'loading', 'Loading charity programs…');
  const listed = await authorizedJson('/api/app/catholic-charities/programs');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Charity programs could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published programs are listed. Eligibility is not guaranteed.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.program_kind}`).join('; ')
      + '. Eligibility is not guaranteed.'
  );
  if (items[0]?.program_id) await showProgram(items[0].program_id);
}

async function loadComparisons() {
  const panel = document.getElementById('comparison-list');
  paintSurface(panel, 'loading', 'Loading charity comparisons…');
  const listed = await authorizedJson('/api/app/catholic-charities/comparisons');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Charity comparisons could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No mission comparisons are listed.');
    return;
  }
  paintSurface(panel, 'ready', `${items.length} comparison(s). Live payment is off.`);
  if (items[0]?.comparison_id) await showComparison(items[0].comparison_id);
}

async function loadInquiries() {
  const panel = document.getElementById('inquiry-list');
  paintSurface(panel, 'loading', 'Loading assistance inquiries…');
  const listed = await authorizedJson('/api/app/catholic-charities/inquiries');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Assistance inquiries could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No assistance inquiries are listed. Aid is not promised.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => item.status).join('; ')
      + '. Aid is not promised.'
  );
  if (items[0]?.inquiry_id) await showInquiry(items[0].inquiry_id);
}

async function loadCatholicCharities() {
  renderJourneyState('loading', 'Loading Catholic charities…');
  const listed = await authorizedJson('/api/app/catholic-charities');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Catholic charities could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published Catholic charities yet. Aid is not promised. Live payment is off.'
      : 'Catholic charities loaded. Aid is not promised. Live payment is off.'
  );
  await loadCharities();
  await loadPrograms();
  await loadComparisons();
  await loadInquiries();
  const query = new URLSearchParams(location.search);
  if (query.get('charity_id')) await showCharity(query.get('charity_id'));
  if (query.get('program_id')) await showProgram(query.get('program_id'));
  if (query.get('comparison_id')) await showComparison(query.get('comparison_id'));
  if (query.get('inquiry_id')) await showInquiry(query.get('inquiry_id'));
}

document.getElementById('charity-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('charity-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && ['POVERTY', 'HOUSING', 'HEALTH', 'EDUCATION', 'REFUGEE', 'DISASTER', 'FAMILY', 'OTHER'].includes(item?.focus_area) && item?.aid_promised === false && item?.eligibility_guaranteed === false && item?.donation_processed === false && item?.payments_enabled === false && item?.dispatch_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible charities keep the name hidden.'
        : (payload?.error || 'Visible charities could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('charity-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored Catholic charity read. The charity, slug, name, and mission stay hidden. Aid is not promised. Eligibility is not guaranteed. No file is uploaded.'
        : (payload?.error || 'The stored Catholic charity could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('charity-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Charity command read. The charity, slug, name, mission, and account stay hidden. Aid is not promised. Eligibility is not guaranteed. Live payment is off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The charity command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-charity-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('charity-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing Catholic charity…');
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('chn-charity'),
        public_slug: form.elements.public_slug.value,
        display_name: form.elements.display_name.value,
        mission_summary: form.elements.mission_summary.value,
        focus_area: form.elements.focus_area.value,
        region_code: form.elements.region_code.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The Catholic charity could not be published.');
      return;
    }
    await loadCatholicCharities();
    if (payload.charity_id) await showCharity(payload.charity_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-program-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('charity-program-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities/programs/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && ['ASSISTANCE', 'GIVING', 'VOLUNTEER', 'OTHER'].includes(item?.program_kind) && item?.aid_promised === false && item?.eligibility_guaranteed === false && item?.donation_processed === false && item?.payments_enabled === false && item?.dispatch_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible programs keep the title hidden.'
        : (payload?.error || 'Visible programs could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-program-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/programs/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored charity program read. The program, charity, slug, title, and summary stay hidden. Eligibility is not guaranteed. Aid is not promised. No file is uploaded.'
        : (payload?.error || 'The stored charity program could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/programs/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('program-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Program command read. The program, charity, slug, title, summary, and account stay hidden. Eligibility is not guaranteed. Aid is not promised. Live payment is off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The program command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-program-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('program-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing charity program…');
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities/programs', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('chn-program'),
        charity_id: form.elements.charity_id.value,
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        program_kind: form.elements.program_kind.value,
        summary: form.elements.summary.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The charity program could not be published.');
      return;
    }
    await loadPrograms();
    if (payload.program_id) await showProgram(payload.program_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-comparison-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('charity-comparison-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities/comparisons/open');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => Number.isInteger(item?.charity_count) && item.charity_count >= 2 && item?.aid_promised === false && item?.eligibility_guaranteed === false && item?.donation_processed === false && item?.payments_enabled === false && item?.dispatch_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible comparisons keep the charity names hidden.'
        : (payload?.error || 'Visible comparisons could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-comparison-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/comparisons/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('comparison-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored charity comparison read. The comparison, the charities, and their names stay hidden. Aid is not promised. Eligibility is not guaranteed. No file is uploaded.'
        : (payload?.error || 'The stored charity comparison could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('comparison-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/comparisons/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('comparison-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Comparison command read. The comparison, requester, charities, and account stay hidden. Aid is not promised. Eligibility is not guaranteed. Live payment is off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The comparison command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('compare-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('comparison-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Comparing Catholic charities…');
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities/comparisons', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('chn-compare'),
        charity_ids: [form.elements.charity_id_a.value, form.elements.charity_id_b.value]
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The charity comparison could not be saved.');
      return;
    }
    await loadComparisons();
    if (payload.comparison_id) await showComparison(payload.comparison_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-inquiry-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('charity-inquiry-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities/inquiries/open?status=SUBMITTED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['SUBMITTED', 'ROUTED', 'CLOSED'].includes(item?.status) && item?.status === 'SUBMITTED' && item?.aid_promised === false && item?.eligibility_guaranteed === false && item?.donation_processed === false && item?.payments_enabled === false && item?.dispatch_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible inquiries keep the need hidden.'
        : (payload?.error || 'Visible inquiries could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('charity-inquiry-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/inquiries/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inquiry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored charity inquiry read. The inquiry, the need, and the requester stay hidden. Aid is not promised. Eligibility is not guaranteed. No donation is processed. No file is uploaded.'
        : (payload?.error || 'The stored charity inquiry could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/catholic-charities/inquiries/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('inquiry-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Inquiry command read. The inquiry, charity, program, need, requester, and account stay hidden. Aid is not promised. Eligibility is not guaranteed. No donation is processed. Faith was not inferred and no email was sent.'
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
  paintSurface(panel, 'loading', 'Submitting assistance inquiry…');
  try {
    const {response, payload} = await authorizedJson('/api/app/catholic-charities/inquiries', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('chn-inquiry'),
        charity_id: form.elements.charity_id.value || undefined,
        program_id: form.elements.program_id.value || undefined,
        need_summary: form.elements.need_summary.value,
        preferred_contact: 'IN_APP'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The assistance inquiry could not be submitted.');
      return;
    }
    form.elements.need_summary.value = '';
    await loadInquiries();
    if (payload.inquiry_id) await showInquiry(payload.inquiry_id);
  } finally {
    button.disabled = false;
  }
});

loadCatholicCharities();
