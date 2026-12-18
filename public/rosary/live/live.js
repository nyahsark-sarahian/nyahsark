import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('rosary-live-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('rosary-live-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/rosary/coordinated-sessions/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded live session read. The session and the title stay hidden. Individuals are not enumerated.'
        : (payload?.error || 'The live Rosary session could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
