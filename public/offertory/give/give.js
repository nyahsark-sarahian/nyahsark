import {authorizedJson, requireSession} from '../../app/journey.js';

const params = new URLSearchParams(location.search);
const parish = (params.get('parish') || '').trim();
const status = document.querySelector('#give-status');
const form = document.querySelector('#give-form');
const fundSelect = form.fund_id;
if (!parish) {
  status.textContent = 'Choose a giving-eligible Catholic parish from the directory first.';
} else {
  try {
    const response = await fetch(`/api/offertory/parishes/${encodeURIComponent(parish)}/funds`, {headers: {Accept: 'application/json'}});
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Funds unavailable');
    const items = Array.isArray(payload.items) ? payload.items : [];
    fundSelect.replaceChildren();
    if (!items.length) {
      status.textContent = 'This parish has no active Offertory funds yet.';
    } else {
      for (const fund of items) {
        const option = document.createElement('option');
        option.value = fund.fund_id;
        option.textContent = fund.display_name || fund.public_code;
        fundSelect.append(option);
      }
      form.hidden = false;
      status.textContent = `Record an uncharged intent for ${payload.parish_name || parish}.`;
    }
  } catch {
    status.textContent = 'Parish funds could not be loaded right now.';
  }
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const dollars = Number(form.amount.value);
  const amountCents = Number.isFinite(dollars) ? Math.round(dollars * 100) : NaN;
  if (!Number.isSafeInteger(amountCents) || amountCents < 100) {
    status.textContent = 'Enter a gift of at least $1.00.';
    return;
  }
  status.textContent = 'Recording anonymous intent…';
  try {
    const response = await fetch('/api/offertory/donation-intents', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      body: JSON.stringify({
        request_id: `off-anon-${crypto.randomUUID()}`,
        fund_id: form.fund_id.value,
        amount_cents: amountCents
      })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Intent refused');
    location.assign(`/offertory/confirmation/?ref=${encodeURIComponent(payload.donor_reference)}`);
  } catch {
    status.textContent = 'The Offertory intent could not be recorded. No payment was attempted.';
  }
});

document.getElementById('donation-intent-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('donation-intent-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/donation-intents/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Donation intent command read. The donor reference stays hidden. No payment was attempted.'
        : (payload?.error || 'The donation intent command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('memorial-gift-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('memorial-gift-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/memorial-gifts/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Memorial gift command read. The name stays hidden. No payment was attempted.'
        : (payload?.error || 'The memorial gift command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('travel-visit-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('travel-visit-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/travel-visits/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Travel visit command read. The parish and note stay hidden.'
        : (payload?.error || 'The travel visit command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('travel-remove-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('travel-remove-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/travel-visits/remove/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Travel removal command read. The parish and note stay hidden.'
        : (payload?.error || 'The travel removal command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-case-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('support-case-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/support/cases/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Support case command read. The subject and details stay hidden. No email was sent.'
        : (payload?.error || 'The support case command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-message-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('support-message-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/support/cases/messages/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Support message command read. The message stays hidden. No email was sent.'
        : (payload?.error || 'The support message command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('pastoral-resource-event-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('pastoral-resource-event-open-status');
  button.disabled = true;
  try {
    const eventStatus = form.elements.status.value;
    const query = eventStatus ? `?status=${encodeURIComponent(eventStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-resource-events/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored pastoral resource events listed. The title and summary stay hidden.'
        : (payload?.error || 'Stored pastoral resource events could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('pastoral-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('pastoral-resource-open-status');
  button.disabled = true;
  try {
    const resourceStatus = form.elements.status.value;
    const query = resourceStatus ? `?status=${encodeURIComponent(resourceStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-resources/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored pastoral resources listed. The title and summary stay hidden.'
        : (payload?.error || 'Stored pastoral resources could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offertory-pastoral-escalation-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('offertory-pastoral-escalation-open-status');
  button.disabled = true;
  try {
    const escalationStatus = form.elements.status.value;
    const query = escalationStatus ? `?status=${encodeURIComponent(escalationStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-escalations/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored pastoral escalations listed. The route stays hidden.'
        : (payload?.error || 'Stored pastoral escalations could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offertory-pastoral-request-event-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('offertory-pastoral-request-event-open-status');
  button.disabled = true;
  try {
    const eventStatus = form.elements.status.value;
    const query = eventStatus ? `?status=${encodeURIComponent(eventStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-request-events/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored pastoral request events listed. The summary stays hidden.'
        : (payload?.error || 'Stored pastoral request events could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('offertory-pastoral-request-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const note = document.getElementById('offertory-pastoral-request-open-status');
  button.disabled = true;
  try {
    const requestStatus = form.elements.status.value;
    const query = requestStatus ? `?status=${encodeURIComponent(requestStatus)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-requests/open${query}`);
    if (!requireSession(response, payload)) return;
    if (note) {
      note.textContent = response.ok
        ? 'Stored pastoral requests listed. The summary stays hidden.'
        : (payload?.error || 'Stored pastoral requests could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('pastoral-request-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('pastoral-request-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-requests/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Pastoral request command read. The summary stays hidden. No one is dispatched.'
        : (payload?.error || 'The pastoral request command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('pastoral-cancel-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('pastoral-cancel-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-request/cancel/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Pastoral cancellation command read. The summary stays hidden. No one is dispatched.'
        : (payload?.error || 'The pastoral cancellation command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
