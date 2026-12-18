import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('intention-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('intention-open-status');
  button.disabled = true;
  try {
    const moderationState = form.elements.moderation_state.value;
    const query = moderationState ? `?moderation_state=${encodeURIComponent(moderationState)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/intentions/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored private intentions listed. The words stay hidden. Nothing is dispatched.'
        : (payload?.error || 'Stored private intentions could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('intention-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('intention-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/intentions/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Intention command read. The words stay hidden. Nothing is dispatched.'
        : (payload?.error || 'The intention command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
