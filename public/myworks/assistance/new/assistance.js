import {authorizedJson, requireSession} from '../../../app/journey.js';

document.getElementById('cancel-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('cancel-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/request/cancel/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Cancellation command read. The summary stays hidden. Nothing was dispatched.'
        : (payload?.error || 'The cancellation command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('pastoral-request-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('pastoral-request-open-status');
  button.disabled = true;
  try {
    const requestStatus = form.elements.status.value;
    const query = requestStatus ? `?status=${encodeURIComponent(requestStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/requests/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored pastoral requests listed. The summary stays hidden. Nothing was dispatched.'
        : (payload?.error || 'Stored pastoral requests could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('request-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('request-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/requests/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Request command read. The summary stays hidden. Nothing was dispatched.'
        : (payload?.error || 'The request command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
