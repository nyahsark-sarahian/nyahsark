import {authorizedJson, requireSession} from '../../app/journey.js';

document.getElementById('rosary-live-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('rosary-live-open-status');
  button.disabled = true;
  try {
    const {response, payload} = await authorizedJson('/api/app/rosary/coordinated-sessions/live?mystery_set=JOYFUL');
    if (!requireSession(response, payload)) return;
    const items = Array.isArray(payload?.items) ? payload.items : null;
    const safe = items?.every((item) => item?.mystery_set === 'JOYFUL' && item.individual_enumeration === false && item.faith_scope === 'CATHOLIC' && item.participant_count >= 0);
    if (status) {
      status.textContent = response.ok && safe && payload.individual_enumeration === false && payload.payment_executed === false
        ? 'Live Rosary sessions do not enumerate individuals.'
        : (payload?.error || 'Live Rosary sessions could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('rosary-live-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('rosary-live-recorded-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/rosary/coordinated-sessions/recorded?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Recorded live session read. The session and the title stay hidden. Individuals are not enumerated.'
        : (payload?.error || 'The live Rosary session could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
