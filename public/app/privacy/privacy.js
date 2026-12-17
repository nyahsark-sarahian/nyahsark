import {authorizedJson, paintSurface, renderJourneyState, requestId, requireSession} from '../journey.js';

function applyReducedMotion(enabled) {
  document.documentElement.dataset.reducedMotion = enabled ? 'true' : 'false';
}

async function openPreferences() {
  const panel = document.getElementById('preference-result');
  paintSurface(panel, 'loading', 'Loading saved preferences…');
  const {response, payload} = await authorizedJson('/api/app/privacy/preferences');
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Privacy preferences could not be loaded.');
    return;
  }
  applyReducedMotion(payload.reduced_motion_pref === true);
  const last = payload.last_storefront_preference || 'none';
  paintSurface(
    panel,
    payload.state === 'empty' ? 'empty' : 'ready',
    `Marketing ${payload.marketing_opt_in ? 'on' : 'off'}. Last store ${last}. Never skips /. Faith inferred ${payload.faith_inferred}.`
  );
  const form = document.getElementById('preference-form');
  if (form) {
    form.hidden = false;
    form.marketing_opt_in.checked = payload.marketing_opt_in === true;
    form.directory_opt_in.checked = payload.directory_opt_in === true;
    form.reduced_motion_pref.checked = payload.reduced_motion_pref === true;
    form.last_storefront_preference.value = payload.last_storefront_preference || '';
  }
  const revoke = document.getElementById('revoke-form');
  if (revoke) revoke.hidden = false;
}

async function openAccessibility() {
  const panel = document.getElementById('accessibility-contract');
  paintSurface(panel, 'loading', 'Loading accessibility contract…');
  const {response, payload} = await authorizedJson('/api/app/privacy/accessibility');
  if (!requireSession(response, payload)) return;
  if (!response.ok) {
    paintSurface(panel, 'error', payload?.error || 'Accessibility contract could not be loaded.');
    return;
  }
  paintSurface(
    panel,
    'ready',
    `Skip link ${payload.skip_link}. Keyboard ${payload.keyboard_available}. Reduced motion ${payload.reduced_motion_honored}. Never skips /. RTL/bidi isolated. Religious profiling ${payload.religious_profiling}.`
  );
}

async function loadWorkspace() {
  renderJourneyState('loading', 'Loading privacy preferences…');
  await openAccessibility();
  await openPreferences();
  renderJourneyState('ready', 'Privacy preferences are ready. Faith is never inferred.');
}

const preferenceCommandForm = document.getElementById('preference-command-read-form');
if (preferenceCommandForm) {
  preferenceCommandForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = preferenceCommandForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const preferenceRequestId = preferenceCommandForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/privacy/preferences/command?request_id=${encodeURIComponent(preferenceRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('preference-result'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Preference command read. The account subject stays hidden. The recorded review command stays recorded.'
          : (payload?.error || 'The preference command could not be opened.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const preferenceForm = document.getElementById('preference-form');
if (preferenceForm) {
  preferenceForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const {response, payload} = await authorizedJson('/api/app/privacy/preferences', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('privacy-set'),
        marketing_opt_in: preferenceForm.marketing_opt_in.checked,
        directory_opt_in: preferenceForm.directory_opt_in.checked,
        reduced_motion_pref: preferenceForm.reduced_motion_pref.checked,
        last_storefront_preference: preferenceForm.last_storefront_preference.value || null
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'Preferences could not be saved.');
      return;
    }
    await loadWorkspace();
  });
}

const revokeCommandForm = document.getElementById('revoke-command-read-form');
if (revokeCommandForm) {
  revokeCommandForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = revokeCommandForm.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const revokeRequestId = revokeCommandForm.elements.namedItem('request_id').value.trim();
      const {response, payload} = await authorizedJson(`/api/app/privacy/preferences/revoke/command?request_id=${encodeURIComponent(revokeRequestId)}`);
      if (!requireSession(response, payload)) return;
      paintSurface(
        document.getElementById('preference-result'),
        response.ok ? 'ready' : 'error',
        response.ok
          ? 'Revoke command read. The account subject stays hidden. The ready preference command stays ready.'
          : (payload?.error || 'The revoke command could not be opened.')
      );
    } finally {
      button.disabled = false;
    }
  });
}

const revokeForm = document.getElementById('revoke-form');
if (revokeForm) {
  revokeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const {response, payload} = await authorizedJson('/api/app/privacy/preferences/revoke', {
      method: 'POST',
      body: JSON.stringify({request_id: requestId('privacy-revoke')})
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      renderJourneyState('error', payload?.error || 'Preferences could not be revoked.');
      return;
    }
    await loadWorkspace();
  });
}

loadWorkspace();
