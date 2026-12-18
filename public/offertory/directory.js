import {authorizedJson, requireSession} from '../app/journey.js';

document.getElementById('parish-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const parishForm = event.currentTarget;
  const button = parishForm.querySelector('button[type="submit"]');
  const parishStatus = document.getElementById('parish-open-status');
  button.disabled = true;
  try {
    const selected = parishForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/parishes/open${query}`);
    if (!requireSession(response, payload)) return;
    if (parishStatus) {
      parishStatus.textContent = response.ok
        ? 'Stored directory parishes listed. The name and the city stay hidden. Nothing was charged.'
        : (payload?.error || 'Stored directory parishes could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('policy-record-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const policyForm = event.currentTarget;
  const button = policyForm.querySelector('button[type="submit"]');
  const policyStatus = document.getElementById('policy-record-open-status');
  button.disabled = true;
  try {
    const selected = policyForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/policy-records/open${query}`);
    if (!requireSession(response, payload)) return;
    if (policyStatus) {
      policyStatus.textContent = response.ok
        ? 'Stored policy records listed. The title and the summary stay hidden. Nothing was approved from this list.'
        : (payload?.error || 'Stored policy records could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('recurring-plan-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const planForm = event.currentTarget;
  const button = planForm.querySelector('button[type="submit"]');
  const planStatus = document.getElementById('recurring-plan-open-status');
  button.disabled = true;
  try {
    const selected = planForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/recurring-plans/open${query}`);
    if (!requireSession(response, payload)) return;
    if (planStatus) {
      planStatus.textContent = response.ok
        ? 'Stored recurring plans listed. The parish and the donor stay hidden. Nothing was charged.'
        : (payload?.error || 'Stored recurring plans could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('memorial-gift-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const giftForm = event.currentTarget;
  const button = giftForm.querySelector('button[type="submit"]');
  const giftStatus = document.getElementById('memorial-gift-open-status');
  button.disabled = true;
  try {
    const selected = giftForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/memorial-gifts/open${query}`);
    if (!requireSession(response, payload)) return;
    if (giftStatus) {
      giftStatus.textContent = response.ok
        ? 'Stored memorial gifts listed. The name and the parish stay hidden. Nothing was charged.'
        : (payload?.error || 'Stored memorial gifts could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('provider-event-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const eventForm = event.currentTarget;
  const button = eventForm.querySelector('button[type="submit"]');
  const eventStatus = document.getElementById('provider-event-open-status');
  button.disabled = true;
  try {
    const selected = eventForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/provider-events/open${query}`);
    if (!requireSession(response, payload)) return;
    if (eventStatus) {
      eventStatus.textContent = response.ok
        ? 'Stored provider events listed. The parish and the amount stay hidden. Nothing was applied.'
        : (payload?.error || 'Stored provider events could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('settlement-run-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const runForm = event.currentTarget;
  const button = runForm.querySelector('button[type="submit"]');
  const runStatus = document.getElementById('settlement-run-open-status');
  button.disabled = true;
  try {
    const selected = runForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/settlement-runs/open${query}`);
    if (!requireSession(response, payload)) return;
    if (runStatus) {
      runStatus.textContent = response.ok
        ? 'Stored settlement runs listed. The parish and the amounts stay hidden. Nothing was settled.'
        : (payload?.error || 'Stored settlement runs could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('donation-refund-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const refundForm = event.currentTarget;
  const button = refundForm.querySelector('button[type="submit"]');
  const refundStatus = document.getElementById('donation-refund-open-status');
  button.disabled = true;
  try {
    const selected = refundForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/donation-refunds/open${query}`);
    if (!requireSession(response, payload)) return;
    if (refundStatus) {
      refundStatus.textContent = response.ok
        ? 'Stored donation refunds listed. The reason and the amount stay hidden. Nothing was refunded.'
        : (payload?.error || 'Stored donation refunds could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('parish-post-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const postForm = event.currentTarget;
  const button = postForm.querySelector('button[type="submit"]');
  const postStatus = document.getElementById('parish-post-open-status');
  button.disabled = true;
  try {
    const selected = postForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/parish-posts/open${query}`);
    if (!requireSession(response, payload)) return;
    if (postStatus) {
      postStatus.textContent = response.ok
        ? 'Stored parish posts listed. The parish and the text stay hidden.'
        : (payload?.error || 'Stored parish posts could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('service-time-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const timeForm = event.currentTarget;
  const button = timeForm.querySelector('button[type="submit"]');
  const timeStatus = document.getElementById('service-time-open-status');
  button.disabled = true;
  try {
    const selected = timeForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/service-times/open${query}`);
    if (!requireSession(response, payload)) return;
    if (timeStatus) {
      timeStatus.textContent = response.ok
        ? 'Stored service times listed. The parish and the place stay hidden.'
        : (payload?.error || 'Stored service times could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('annual-statement-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const statementForm = event.currentTarget;
  const button = statementForm.querySelector('button[type="submit"]');
  const statementStatus = document.getElementById('annual-statement-open-status');
  button.disabled = true;
  try {
    const selected = statementForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/annual-statements/open${query}`);
    if (!requireSession(response, payload)) return;
    if (statementStatus) {
      statementStatus.textContent = response.ok
        ? 'Stored annual statements listed. The donor reference and the disclaimer stay hidden. Nothing was charged.'
        : (payload?.error || 'Stored annual statements could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('donation-intent-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const intentForm = event.currentTarget;
  const button = intentForm.querySelector('button[type="submit"]');
  const intentStatus = document.getElementById('donation-intent-open-status');
  button.disabled = true;
  try {
    const selected = intentForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/donation-intents/open${query}`);
    if (!requireSession(response, payload)) return;
    if (intentStatus) {
      intentStatus.textContent = response.ok
        ? 'Stored donation intents listed. The parish and the donor stay hidden. Nothing was charged.'
        : (payload?.error || 'Stored donation intents could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('publisher-grant-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const grantForm = event.currentTarget;
  const button = grantForm.querySelector('button[type="submit"]');
  const grantStatus = document.getElementById('publisher-grant-open-status');
  button.disabled = true;
  try {
    const selected = grantForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/publisher-grants/open${query}`);
    if (!requireSession(response, payload)) return;
    if (grantStatus) {
      grantStatus.textContent = response.ok
        ? 'Stored publisher grants listed. The role and the parish stay hidden.'
        : (payload?.error || 'Stored publisher grants could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('pastoral-role-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const grantStatus = document.getElementById('pastoral-role-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/pastoral-role-grants/open${query}`);
    if (!requireSession(response, payload)) return;
    if (grantStatus) {
      grantStatus.textContent = response.ok
        ? 'Stored pastoral role grants listed. The role and the parish stay hidden. Live email stays off.'
        : (payload?.error || 'Stored pastoral role grants could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('support-case-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const caseStatus = document.getElementById('support-case-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/support-cases/open${query}`);
    if (!requireSession(response, payload)) return;
    if (caseStatus) {
      caseStatus.textContent = response.ok
        ? 'Stored support cases listed. The subject and the details stay hidden. Financial records stay in place.'
        : (payload?.error || 'Stored support cases could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('travel-visit-event-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const visitEventForm = event.currentTarget;
  const button = visitEventForm.querySelector('button[type="submit"]');
  const visitEventStatus = document.getElementById('travel-visit-event-open-status');
  button.disabled = true;
  try {
    const selected = visitEventForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/travel-visit-events/open${query}`);
    if (!requireSession(response, payload)) return;
    if (visitEventStatus) {
      visitEventStatus.textContent = response.ok
        ? 'Stored travel visit events listed. The parish and the note stay hidden.'
        : (payload?.error || 'Stored travel visit events could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('travel-visit-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const visitForm = event.currentTarget;
  const button = visitForm.querySelector('button[type="submit"]');
  const visitStatus = document.getElementById('travel-visit-open-status');
  button.disabled = true;
  try {
    const selected = visitForm.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/offertory/travel-visits/open${query}`);
    if (!requireSession(response, payload)) return;
    if (visitStatus) {
      visitStatus.textContent = response.ok
        ? 'Stored travel visits listed. The parish and the note stay hidden.'
        : (payload?.error || 'Stored travel visits could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

const params = new URLSearchParams(location.search);
const form = document.querySelector('#parish-search');
const status = document.querySelector('#parish-status');
const results = document.querySelector('#parish-results');
form.q.value = params.get('q') || '';
form.country.value = (params.get('country') || '').toUpperCase();
const query = new URLSearchParams();
if (form.q.value.trim()) query.set('q', form.q.value.trim());
if (/^[A-Z]{2}$/.test(form.country.value.trim())) query.set('country', form.country.value.trim());
try {
  const response = await fetch(`/api/offertory/parishes${query.toString() ? `?${query}` : ''}`, {headers: {Accept: 'application/json'}});
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Directory unavailable');
  const items = Array.isArray(payload.items) ? payload.items : [];
  results.replaceChildren();
  if (!items.length) {
    status.textContent = 'No verified Catholic parish matches this search yet.';
  } else {
    status.textContent = `Showing ${items.length} Catholic parish${items.length === 1 ? '' : 'es'}.`;
    for (const parish of items) {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = parish.display_name || 'Parish';
      const meta = document.createElement('p');
      meta.textContent = [
        [parish.city, parish.region, parish.country_code].filter(Boolean).join(', '),
        `Status: ${parish.directory_status}`,
        parish.giving_eligible ? 'Giving eligible' : 'Not giving-eligible',
        parish.source_label ? `Source: ${parish.source_label}` : null
      ].filter(Boolean).join(' · ');
      const links = document.createElement('p');
      const slug = parish.public_slug || '';
      if (slug) {
        const pages = [
          ['Give anonymously', `/offertory/give/?parish=${encodeURIComponent(slug)}`],
          ['Announcements', `/offertory/announcements/?parish=${encodeURIComponent(slug)}`],
          ['Calendar', `/offertory/calendar/?parish=${encodeURIComponent(slug)}`],
          ['Mass and confession', `/offertory/schedules/?parish=${encodeURIComponent(slug)}`]
        ];
        links.append(...pages.flatMap(([label, href], index) => {
          const a = document.createElement('a');
          a.href = href;
          a.textContent = label;
          return index ? [document.createTextNode(' · '), a] : [a];
        }));
      }
      item.append(title, meta, links);
      results.append(item);
    }
  }
} catch {
  status.textContent = 'The parish directory could not be loaded right now.';
}

document.getElementById('home-clear-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('home-clear-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/home-parish/clear/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Home clear command read. The member stays hidden.'
        : (payload?.error || 'The home clear command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('home-parish-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('home-parish-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/home-parish/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Home parish command read. The parish stays hidden.'
        : (payload?.error || 'The home parish command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('privacy-revoke-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('privacy-revoke-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/privacy-preferences/revoke/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Privacy revocation command read. The member stays hidden. Live email stays off.'
        : (payload?.error || 'The privacy revocation command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('privacy-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('privacy-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/privacy-preferences/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Privacy command read. The member stays hidden. Live email stays off.'
        : (payload?.error || 'The privacy command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('parish-remove-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('parish-remove-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/saved-parishes/remove/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Parish removal command read. The parish stays hidden.'
        : (payload?.error || 'The parish removal command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('saved-parish-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const commandForm = event.currentTarget;
  const button = commandForm.querySelector('button[type="submit"]');
  const commandStatus = document.getElementById('saved-parish-command-status');
  button.disabled = true;
  try {
    const request = commandForm.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/offertory/saved-parishes/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (commandStatus) {
      commandStatus.textContent = response.ok
        ? 'Saved parish command read. The parish stays hidden.'
        : (payload?.error || 'The saved parish command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});
