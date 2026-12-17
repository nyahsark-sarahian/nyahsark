import {authorizedJson, requireSession} from '../../app/journey.js';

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
