import {authorizedJson, requireSession} from './journey.js';

document.getElementById('member-create-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('member-create-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/members/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Member command read. The handle and the password stay hidden.'
        : (payload?.error || 'The member command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
