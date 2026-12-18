import {authorizedJson, requestId, requireSession} from '../../app/journey.js';

const status = document.getElementById('technology-status');
const list = document.getElementById('technology-list');

function blockedHref(href) {
  return typeof href !== 'string'
    || !href.startsWith('/')
    || href.startsWith('//')
    || href.includes('..')
    || href.startsWith('/offertory')
    || href.startsWith('/rosary')
    || href.startsWith('/parish-assistance')
    || href.startsWith('/myworks');
}

function showUnavailable() {
  status.textContent = 'Catholic technology offerings are unavailable. Unreleased native apps were not listed.';
}

void (async () => {
  const response = await fetch('/api/catholic/technology-offerings', {
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  }).catch(() => null);
  if (!response) {
    showUnavailable();
    return;
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || payload.faith_scope !== 'CATHOLIC' || payload.native_apps_listed === true) {
    showUnavailable();
    return;
  }
  const items = Array.isArray(payload.items) ? payload.items.filter((item) => (
    item && item.live_presented === true && item.availability === 'LIVE_LOCAL' && !blockedHref(item.href)
  )) : [];
  if (!items.length) {
    status.textContent = 'No live Catholic technology offerings are recorded yet. Native apps stay off this list.';
    return;
  }
  status.textContent = `${items.length} live Catholic technology offering${items.length === 1 ? '' : 's'}. Native apps not listed. Live email no.`;
  for (const item of items) {
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.title || item.slug;
    const copy = document.createElement('p');
    copy.className = 'help';
    copy.textContent = item.summary || '';
    row.append(link, copy);
    list.append(row);
  }
})();

document.getElementById('technology-publish-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  const publishStatus = document.getElementById('technology-publish-status');
  submit.disabled = true;
  try {
    const {response, payload: result} = await authorizedJson('/api/app/technology-offerings', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('tech-offer'),
        slug: form.elements.namedItem('slug').value,
        title: form.elements.namedItem('title').value,
        summary: form.elements.namedItem('summary').value,
        href: form.elements.namedItem('href').value,
        concept_code: '05',
        availability: 'LIVE_LOCAL'
      })
    });
    if (!requireSession(response, result)) return;
    if (publishStatus) {
      publishStatus.textContent = response.ok
        ? 'Offering recorded. Native apps stay off this list. No payment was taken and no email was sent.'
        : (result?.error || 'Offering could not be recorded.');
    }
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('technology-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const availability = form.elements.namedItem('availability').value;
    const {response, payload} = await authorizedJson(`/api/app/technology-offerings/open?availability=${encodeURIComponent(availability)}`);
    if (!requireSession(response, payload)) return;
    status.textContent = response.ok
      ? 'Visible offerings read. The title and the path stay hidden. Native apps stay off this list.'
      : (payload?.error || 'The visible offerings could not be read.');
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('technology-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  const readStatus = document.getElementById('technology-read-status');
  submit.disabled = true;
  try {
    const request = form.elements.namedItem('request_id').value.trim();
    const {response, payload: result} = await authorizedJson(`/api/app/technology-offerings?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, result)) return;
    if (readStatus) {
      readStatus.textContent = response.ok
        ? 'Offering read. The title stays hidden. No payment was taken and no email was sent.'
        : (result?.error || 'The offering could not be opened.');
    }
  } finally {
    submit.disabled = false;
  }
});
