import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('rosary-reminder-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const reminderStatus = document.getElementById('rosary-reminder-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/rosary/reminders/open${query}`);
    if (!requireSession(response, payload)) return;
    if (reminderStatus) {
      reminderStatus.textContent = response.ok
        ? 'Stored reminder jobs listed. The channel and the time stay hidden. Live email stays off.'
        : (payload?.error || 'Stored reminder jobs could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rosary-capability-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const capabilityStatus = document.getElementById('rosary-capability-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/rosary/capabilities/open${query}`);
    if (!requireSession(response, payload)) return;
    if (capabilityStatus) {
      capabilityStatus.textContent = response.ok
        ? 'Stored Rosary capabilities listed. The model name stays hidden. Pairing stays off.'
        : (payload?.error || 'Stored Rosary capabilities could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rosary-account-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const accountStatus = document.getElementById('rosary-account-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/rosary/accounts/open${query}`);
    if (!requireSession(response, payload)) return;
    if (accountStatus) {
      accountStatus.textContent = response.ok
        ? 'Stored Rosary accounts listed. The name and the person stay hidden. Reminder delivery stays off.'
        : (payload?.error || 'Stored Rosary accounts could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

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
