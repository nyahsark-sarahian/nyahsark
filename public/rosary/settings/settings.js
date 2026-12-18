import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('rosary-account-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('rosary-account-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/rosary/accounts/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded account read. The name and the person stay hidden. Reminder delivery stays off.'
        : (payload?.error || 'The Rosary account could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
