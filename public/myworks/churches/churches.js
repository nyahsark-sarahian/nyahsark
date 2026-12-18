import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('church-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('church-open-status');
  button.disabled = true;
  try {
    const directoryStatus = form.elements.directory_status.value;
    const query = directoryStatus ? `?directory_status=${encodeURIComponent(directoryStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/churches/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored verified churches listed. The name, the city, and the source stay hidden.'
        : (payload?.error || 'Stored verified churches could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('participating-church-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('participating-church-open-status');
  button.disabled = true;
  try {
    const directoryStatus = form.elements.status.value;
    const query = directoryStatus ? `?status=${encodeURIComponent(directoryStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/participating-churches/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored participating churches listed. The name, the city, and the source stay hidden.'
        : (payload?.error || 'Stored participating churches could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('church-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('church-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/participating-churches/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded church read. The name and the city stay hidden. The public directory stays off this row.'
        : (payload?.error || 'The participating church could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
