import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('parish-request-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('parish-request-open-status');
  button.disabled = true;
  try {
    const requestStatus = form.elements.status.value;
    const query = requestStatus ? `?status=${encodeURIComponent(requestStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/requests/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored assistance requests listed. The request, the category, the requester, and the summary stay hidden. This is not an assignment.'
        : (payload?.error || 'Stored assistance requests could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('parish-request-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('parish-request-recorded-status');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/requests/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored assistance request read. The request, the category, the requester, and the summary stay hidden. This is not an assignment.'
        : (payload?.error || 'The stored assistance request could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assistance-request-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('assistance-request-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/requests/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Assistance request command read. The request stays hidden. This is not an assignment.'
        : (payload?.error || 'The assistance request command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assistance-cancel-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('assistance-cancel-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/request/cancel/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Assistance cancellation command read. The request stays hidden. This is not an assignment.'
        : (payload?.error || 'The assistance cancellation command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('assistance-cancel-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('assistance-cancel-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/parish-assistance/request/cancel/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Assistance cancellation event read. The request stays hidden. This is not an assignment.'
        : (payload?.error || 'The assistance cancellation event could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
