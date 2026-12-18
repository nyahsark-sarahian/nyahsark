import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';
import {createSandboxCyberCheckClient} from './sandbox-cyber-check.js';

const CHECK_RECOVERY_MESSAGE = 'The cyber check could not be confirmed. Choose Assess excerpt again with the same details on this open page to recover the original check safely.';
const CHECK_REFRESH_MESSAGE = 'The cyber check was confirmed, but the check list could not be refreshed. The confirmed receipt is preserved below.';
const sandboxCyberCheckClient = createSandboxCyberCheckClient({request: authorizedJson});

async function showModule(moduleId) {
  const panel = document.getElementById('module-result');
  paintSurface(panel, 'loading', 'Loading cyber learning module…');
  const {response, payload} = await authorizedJson(
    `/api/app/cyber-coach/module?module_id=${encodeURIComponent(moduleId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That cyber learning module could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.topic}. This does not guarantee a message is safe.`
  );
}

async function showGuidance(guidanceId) {
  const panel = document.getElementById('guidance-result');
  paintSurface(panel, 'loading', 'Loading cyber guidance…');
  const {response, payload} = await authorizedJson(
    `/api/app/cyber-coach/guide?guidance_id=${encodeURIComponent(guidanceId)}`
  );
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That cyber guidance could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.title} · ${payload.risk_level}. Automated account action is off.`
  );
}

async function showCheck(checkId) {
  const panel = document.getElementById('check-result');
  if (!panel) return false;
  paintSurface(panel, 'loading', 'Loading cyber check…');
  const {response, payload} = await authorizedJson(
    `/api/app/cyber-coach/check?check_id=${encodeURIComponent(checkId)}`
  );
  if (!requireSession(response, payload)) return false;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'That cyber check could not be loaded.');
    return false;
  }
  paintSurface(
    panel,
    'ready',
    `${payload.status} · ${payload.assessed_risk}. This does not guarantee a message is safe. Live email is off.`
  );
  return true;
}

async function loadModules() {
  const panel = document.getElementById('module-list');
  paintSurface(panel, 'loading', 'Loading cyber learning modules…');
  const listed = await authorizedJson('/api/app/cyber-coach/modules');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Cyber learning modules could not be loaded.');
    return;
  }
  const publishForm = document.getElementById('publish-module-form');
  const guidanceForm = document.getElementById('publish-guidance-form');
  if (publishForm) publishForm.hidden = !listed.payload.can_publish;
  if (guidanceForm) guidanceForm.hidden = !listed.payload.can_publish;
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published learning modules are listed. This does not guarantee a message is safe.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.topic}`).join('; ')
      + '. This does not guarantee a message is safe.'
  );
  if (items[0]?.module_id) await showModule(items[0].module_id);
}

async function loadGuidance() {
  const panel = document.getElementById('guidance-list');
  paintSurface(panel, 'loading', 'Loading cyber guidance…');
  const listed = await authorizedJson('/api/app/cyber-coach/guidance');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Cyber guidance could not be loaded.');
    return;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No published guidance is listed. This does not guarantee a message is safe.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.title} · ${item.risk_level}`).join('; ')
      + '. Automated account action is off.'
  );
  if (items[0]?.guidance_id) await showGuidance(items[0].guidance_id);
}

async function loadChecks() {
  const panel = document.getElementById('check-list');
  paintSurface(panel, 'loading', 'Loading cyber checks…');
  const listed = await authorizedJson('/api/app/cyber-coach/checks');
  if (!requireSession(listed.response, listed.payload)) return false;
  if (!listed.response.ok) {
    paintSurface(panel, 'error', listed.payload?.error || 'Cyber checks could not be loaded.');
    return false;
  }
  const items = listed.payload.items || [];
  if (!items.length) {
    paintSurface(panel, 'empty', 'No message checks are listed. This does not guarantee a message is safe.');
    return true;
  }
  paintSurface(
    panel,
    'ready',
    items.map((item) => `${item.status} · ${item.assessed_risk}`).join('; ')
      + '. Live email is off.'
  );
  if (items[0]?.check_id) await showCheck(items[0].check_id);
  return true;
}

async function loadCyberCoach() {
  renderJourneyState('loading', 'Loading cyber coach…');
  const listed = await authorizedJson('/api/app/cyber-coach/modules');
  if (!requireSession(listed.response, listed.payload)) return;
  if (!listed.response.ok) {
    renderJourneyState('error', listed.payload?.error || 'Cyber coach could not be loaded.');
    return;
  }
  const kind = listed.payload.state === 'empty' ? 'empty' : 'ready';
  renderJourneyState(
    kind,
    kind === 'empty'
      ? 'No published learning modules yet. This does not guarantee a message is safe. Live email is off.'
      : 'Cyber coach loaded. This does not guarantee a message is safe. Live email is off.'
  );
  await loadModules();
  await loadGuidance();
  await loadChecks();
  const query = new URLSearchParams(location.search);
  if (query.get('module_id')) await showModule(query.get('module_id'));
  if (query.get('guidance_id')) await showGuidance(query.get('guidance_id'));
  if (query.get('check_id')) await showCheck(query.get('check_id'));
}

document.getElementById('cyber-module-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('cyber-module-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/modules/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && ['PHISHING', 'PASSWORDS', 'DEVICES', 'PRIVACY', 'REPORTING', 'OTHER'].includes(item?.topic) && item?.safety_guaranteed === false && item?.automated_account_action === false && item?.exploit_payload === false && item?.dispatch_promised === false && item?.can_publish === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible modules keep the title hidden.'
        : (payload?.error || 'Visible modules could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cyber-module-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cyber-coach/modules/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('module-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored cyber module read. The module, slug, title, and summary stay hidden. Safety is not guaranteed. No file is uploaded.'
        : (payload?.error || 'The stored cyber module could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('module-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cyber-coach/modules/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('module-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Module command read. The module, slug, title, summary, and account stay hidden. Safety is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The module command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-module-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('module-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing cyber learning module…');
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/modules', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cyc-module'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        summary: form.elements.summary.value,
        topic: form.elements.topic.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The cyber learning module could not be published.');
      return;
    }
    await loadCyberCoach();
    if (payload.module_id) await showModule(payload.module_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cyber-guidance-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('cyber-guidance-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/guidance/open?status=PUBLISHED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(item?.status) && item?.status === 'PUBLISHED' && ['LOW', 'MEDIUM', 'HIGH', 'UNKNOWN'].includes(item?.risk_level) && item?.safety_guaranteed === false && item?.automated_account_action === false && item?.exploit_payload === false && item?.dispatch_promised === false && item?.can_publish === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible guidance keeps the text hidden.'
        : (payload?.error || 'Visible guidance could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cyber-guidance-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cyber-coach/guidance/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('guidance-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored cyber guidance read. The guidance, slug, title, and body stay hidden. Safety is not guaranteed. No file is uploaded.'
        : (payload?.error || 'The stored cyber guidance could not be read.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('guidance-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cyber-coach/guidance/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('guidance-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Guidance command read. The guidance, slug, title, body, and account stay hidden. Safety is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The guidance command could not be opened.')
    );
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publish-guidance-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const panel = document.getElementById('guidance-result');
  button.disabled = true;
  paintSurface(panel, 'loading', 'Publishing cyber guidance…');
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/guidance', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('cyc-guidance'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        risk_level: form.elements.risk_level.value,
        guidance_body: form.elements.guidance_body.value
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paintSurface(panel, 'error', payload?.error || 'The cyber guidance could not be published.');
      return;
    }
    await loadGuidance();
    if (payload.guidance_id) await showGuidance(payload.guidance_id);
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cyber-check-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('cyber-check-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/cyber-coach/checks/open?status=ASSESSED');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => ['ASSESSED', 'ESCALATED', 'CLOSED'].includes(item?.status) && item?.status === 'ASSESSED' && ['EMAIL', 'SMS', 'CHAT', 'SOCIAL', 'OTHER'].includes(item?.channel) && ['LOW', 'MEDIUM', 'HIGH', 'UNKNOWN'].includes(item?.assessed_risk) && item?.automated_account_action === false && item?.exploit_payload === false && item?.safety_guaranteed === false && item?.dispatch_promised === false && item?.public === false && item?.emergency_dispatch === false && item?.kyc_live === false && item?.live_email === false);
    if (status) {
      status.textContent = response.ok && safe && payload.payment_executed === false && payload.live_email_sent === false && payload.identity_verification?.enabled === false
        ? 'Visible checks keep the message hidden.'
        : (payload?.error || 'Visible checks could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('cyber-check-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload} = await authorizedJson(`/api/app/cyber-coach/checks/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('check-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Stored message check read. The check, requester, excerpt, and guidance stay hidden. Safety is not guaranteed. No account action is taken. No file is uploaded.'
        : (payload?.error || 'The stored message check could not be read.')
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
    const {response, payload} = await authorizedJson(`/api/app/cyber-coach/checks/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    paintSurface(
      document.getElementById('check-list'),
      response.ok ? 'ready' : 'error',
      response.ok
        ? 'Check command read. The check, requester, guidance, excerpt, and account stay hidden. Safety is not guaranteed. Faith was not inferred and no email was sent.'
        : (payload?.error || 'The check command could not be opened.')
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
  paintSurface(panel, 'loading', 'Assessing redacted excerpt…');
  try {
    const outcome = await sandboxCyberCheckClient.submit(
      form.elements.channel.value,
      form.elements.redacted_excerpt.value
    );
    if (outcome.state === 'stale') return;
    if (outcome.state === 'correction') {
      paintSurface(panel, 'error', 'Choose a valid channel and enter a redacted excerpt of 800 characters or fewer.');
      return;
    }
    if (outcome.state === 'rejected') {
      if (!requireSession(outcome.response, outcome.payload)) return;
      paintSurface(panel, 'error', outcome.payload?.error || 'The cyber check could not be submitted.');
      return;
    }
    if (outcome.state !== 'confirmed') {
      paintSurface(panel, 'error', CHECK_RECOVERY_MESSAGE);
      return;
    }
    const confirmed = `${outcome.receipt.status} · ${outcome.receipt.assessed_risk}. This does not guarantee the message is safe. Live email and automated account action remain off.`;
    paintSurface(panel, 'ready', confirmed);
    form.elements.redacted_excerpt.value = '';
    try {
      let refreshed = await loadChecks();
      if (refreshed) refreshed = await showCheck(outcome.receipt.check_id);
      paintSurface(panel, 'ready', confirmed);
      if (!refreshed) renderJourneyState('error', CHECK_REFRESH_MESSAGE);
    } catch {
      paintSurface(panel, 'ready', confirmed);
      renderJourneyState('error', CHECK_REFRESH_MESSAGE);
    }
  } catch {
    paintSurface(panel, 'error', CHECK_RECOVERY_MESSAGE);
  } finally {
    button.disabled = false;
  }
});

loadCyberCoach();
