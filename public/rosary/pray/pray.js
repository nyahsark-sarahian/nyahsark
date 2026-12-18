import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('prayer-session-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('prayer-session-open-status');
  button.disabled = true;
  try {
    const sessionStatus = form.elements.status.value;
    const query = sessionStatus ? `?status=${encodeURIComponent(sessionStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/rosary/prayer-sessions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored prayer sessions listed. The session id and the clock stay hidden. Illuminated progress stays off.'
        : (payload?.error || 'Stored prayer sessions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('prayer-start-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('prayer-start-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/rosary/prayer-sessions/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Prayer start command read. The session stays hidden. Illuminated progress stays off.'
        : (payload?.error || 'The prayer start command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
