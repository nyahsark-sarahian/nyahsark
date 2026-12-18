import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {createSandboxVerifiedReviewClient} from './sandbox-verified-review.js';

const REVIEW_RECOVERY_MESSAGE = 'The impersonation review could not be confirmed. Choose Open review again with the same details on this open page to recover the original review safely.';
const REVIEW_REFRESH_MESSAGE = 'The impersonation review was confirmed, but the review list could not be refreshed. The confirmed receipt is preserved below.';
const sandboxVerifiedReviewClient = createSandboxVerifiedReviewClient({request: authorizedJson});

async function showCheck(checkId) {
  const panel = document.getElementById('check-result');
  paintSurface(panel, 'loading', 'Loading verification check…');
  const {response, payload} = await authorizedJson(
    `/api/app/verified/check?check_id=${encodeURIComponent(checkId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That verification check could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.submitted_code} · ${payload.result}. ${payload.evidence_summary} Faith is never inferred. Live email is off.`
  );
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    reviewForm.hidden = false;
    reviewForm.elements.check_id.value = payload.check_id;
  }
}

async function showReview(reviewId) {
  const panel = document.getElementById('review-result');
  if (!panel) return false;
  paintSurface(panel, 'loading', 'Loading impersonation review…');
  const {response, payload} = await authorizedJson(
    `/api/app/verified/review?review_id=${encodeURIComponent(reviewId)}`
  );
  if (!requireSession(response, payload)) return false;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That impersonation review could not be loaded.');
    return false;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.suspicion_class} · ${payload.status}. ${payload.note} Faith is never inferred. Live email is off.`
  );
  return true;
}

async function showAnnouncement(announcementId) {
  const panel = document.getElementById('announcement-result');
  paintSurface(panel, 'loading', 'Loading authenticated announcement…');
  const {response, payload} = await authorizedJson(
    `/api/app/verified/announcement?announcement_id=${encodeURIComponent(announcementId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That authenticated announcement could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.public_code} · ${payload.title} on ${payload.channel_label}. Faith is never inferred. Live email is off.`
  );
}

async function loadAnnouncements() {
  const panel = document.getElementById('announcement-list');
  paintSurface(panel, 'loading', 'Loading authenticated announcements…');
  const listed = await authorizedJson('/api/app/verified/announcements');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Authenticated announcements could not be loaded.');
    return;
  }
  const registerForm = document.getElementById('register-form');
  if (registerForm) registerForm.hidden = !listed.payload.can_register;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No authenticated Catholic announcements are listed. Faith is never inferred.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.public_code} · ${item.title}`).join('; ')
      + '. Faith is never inferred. Live email is off.'
  );
  if (items[0]?.announcement_id) await showAnnouncement(items[0].announcement_id);
}

async function loadChecks() {
  const panel = document.getElementById('check-list');
  paintSurface(panel, 'loading', 'Loading verification checks…');
  const listed = await authorizedJson('/api/app/verified/checks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Verification checks could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No verification checks are listed. Faith is never inferred.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.submitted_code} · ${item.result}`).join('; ')
      + '. Faith is never inferred. Live email is off.'
  );
  if (items[0]?.check_id) await showCheck(items[0].check_id);
}

async function loadReviews() {
  const panel = document.getElementById('review-list');
  paintSurface(panel, 'loading', 'Loading impersonation reviews…');
  const listed = await authorizedJson('/api/app/verified/reviews');
  if (!requireSession(listed.response, listed.payload)) return false;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Impersonation reviews could not be loaded.');
    return false;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No impersonation reviews are listed.');
    return true;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.suspicion_class} · ${item.status}`).join('; ')
      + '. Faith is never inferred. Live email is off.'
  );
  if (items[0]?.review_id) await showReview(items[0].review_id);
  return true;
}

async function loadVerified() {
  renderJourneyState('loading', 'Loading verification checks…');
  const listed = await authorizedJson('/api/app/verified/checks');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Verification checks could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No verification checks yet. Faith is never inferred. Live email is off.'
      : 'Verification checks loaded. Faith is never inferred. Live email is off.'
  );
  await loadAnnouncements();
  await loadChecks();
  await loadReviews();
  const query = new URLSearchParams(location.search);
  if (query.get('announcement_id')) await showAnnouncement(query.get('announcement_id'));
  if (query.get('check_id')) await showCheck(query.get('check_id'));
  if (query.get('review_id')) await showReview(query.get('review_id'));
}

document.getElementById('announcement-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('announcement-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/verified/announcements/open?status=ACTIVE');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['ACTIVE', 'REVOKED'].includes(item?.status) && item?.status === 'ACTIVE' && item?.live === false && item?.payments_enabled === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible announcements keep the title hidden.'
        : (payload?.error || 'Visible announcements could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('announcement-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/verified/announcements/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('announcement-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored announcement read. The announcement, public code, title, body, and channel stay hidden. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The stored announcement could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('announcement-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/verified/announcements/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('announcement-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Announcement command read. The announcement, public code, title, body, channel, issuer, body hash, and content hash stay hidden. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The announcement command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('register-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('announcement-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Registering authenticated announcement…');
  try {
    const {response, payload} = await authorizedJson('/api/app/verified/announcements', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('verified-reg'),
        public_code: form.elements.public_code.value,
        title: form.elements.title.value,
        body_text: form.elements.body_text.value,
        channel_label: form.elements.channel_label.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The authenticated announcement could not be registered.');
      return;
    }
    form.reset();
    await loadVerified();
    if (payload.announcement_id) await showAnnouncement(payload.announcement_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('check-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('check-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/verified/checks/open?result=UNKNOWN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const results = new Set(['AUTHENTIC', 'UNKNOWN', 'MISMATCH']);
    const safe = items?.every((item) => results.has(item?.result) && item?.announcement_matched === (item?.result === 'AUTHENTIC') && item?.faith_scope === 'CATHOLIC' && item?.live === false && item?.kyc_live === false && item?.payments_enabled === false && item?.public === false && item?.file_uploaded === false && item?.faith_inferred === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.kyc_live === false && payload.payments_enabled === false && payload.identity_verification?.enabled === false
        ? 'Visible checks keep the submitted code hidden.'
        : (payload?.error || 'Visible checks could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('check-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/verified/checks/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('check-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored verification check read. The submitted code and evidence stay hidden. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The stored verification check could not be read.')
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
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/verified/checks/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('check-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Verification check read. The check, announcement, submitted code, evidence, content hash, and account stay hidden. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The verification check could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('check-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('check-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Checking public code…');
  try {
    const {response, payload} = await authorizedJson('/api/app/verified/checks', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('verified-check'),
        submitted_code: form.elements.submitted_code.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The public code could not be checked.');
      return;
    }
    form.reset();
    await loadVerified();
    if (payload.check_id) await showCheck(payload.check_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('review-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/verified/reviews/open?status=OPEN');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['OPEN', 'CLOSED'].includes(item?.status) && item?.status === 'OPEN' && ['IMPERSONATION', 'DEEPFAKE', 'UNCLEAR', 'CLEARED'].includes(item?.suspicion_class) && item?.live === false && item?.payments_enabled === false && item?.kyc_live === false && item?.public === false && item?.emergency_dispatch === false && item?.live_email === false && item?.live_payment === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible reviews keep the note hidden.'
        : (payload?.error || 'Visible reviews could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/verified/reviews/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored review read. The note and the check stay hidden. Live KYC stays off. Payments stay off.'
        : (payload?.error || 'The stored review could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/verified/reviews/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('review-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Impersonation review command read. The review, check, account, and note stay hidden. Live KYC stays off. Payments stay off. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The impersonation review could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('review-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('review-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Opening impersonation review…');
  try {
    const outcome = await sandboxVerifiedReviewClient.submit(
      form.elements.check_id.value,
      form.elements.suspicion_class.value,
      form.elements.note.value
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      paintSurface(panel, 'error', 'Choose a valid verification check and suspicion class, then enter a review note of 400 characters or fewer.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      paintSurface(panel, 'error', outcome.payload?.error || 'The impersonation review could not be opened.');
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(panel, 'error', REVIEW_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.suspicion_class} review ${outcome.receipt.status}. Faith is never inferred and no live email is sent.`;
    paintSurface(panel, 'ready', confirmed);
    form.elements.note.value = '';
    try {
      let refreshed = await loadReviews();
      if (refreshed) refreshed = await showReview(outcome.receipt.review_id);
      paintSurface(panel, 'ready', confirmed);
      if (!refreshed) renderJourneyState('error', REVIEW_REFRESH_MESSAGE);
    } catch {
      paintSurface(panel, 'ready', confirmed);
      renderJourneyState('error', REVIEW_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(panel, 'error', REVIEW_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

loadVerified();
