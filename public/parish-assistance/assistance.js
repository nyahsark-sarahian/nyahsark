import {authorizedJson, requireSession} from '../app/journey.js';

document.getElementById('delegation-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('delegation-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/delegations/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded delegation read. The people and the subject stay hidden. Live routing stays off.'
        : (payload?.error || 'The assistance delegation could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
