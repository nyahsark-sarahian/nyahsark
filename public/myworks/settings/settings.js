import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('profile-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('profile-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/profile/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Profile command read. The display name stays hidden. Storefront choice is not inferred.'
        : (payload?.error || 'The profile command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
