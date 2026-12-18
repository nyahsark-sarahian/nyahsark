import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('rosary-role-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('rosary-role-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/rosary/organizations/grants/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded role read. The account and the organization stay hidden. Payments stay off.'
        : (payload?.error || 'The organization role could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
