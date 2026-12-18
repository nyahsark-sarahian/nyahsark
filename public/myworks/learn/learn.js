import {authorizedJson, requestId, requireSession} from '../../app/journey.js';

document.getElementById('testimony-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const testimonyStatus = document.getElementById('testimony-open-status');
  button.disabled = true;
  try {
    const selected = form.elements.status.value;
    const query = selected ? `?status=${encodeURIComponent(selected)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/testimonies/open${query}`);
    if (!requireSession(response, payload)) return;
    if (testimonyStatus) {
      testimonyStatus.textContent = response.ok
        ? 'Stored testimonies listed. The title stays hidden.'
        : (payload?.error || 'Stored testimonies could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('learn-resource-open-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('learn-resource-open-status');
  button.disabled = true;
  try {
    const kind = form.elements.resource_kind.value;
    const query = kind ? `?resource_kind=${encodeURIComponent(kind)}` : '';
    const {response, payload} = await authorizedJson(`/api/app/myworks/resources/open${query}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored guides listed. The title, the summary, and the slug stay hidden. No media is attached and no doctrine is answered.'
        : (payload?.error || 'Stored guides could not be listed.');
    }
  } finally {
    button.disabled = false;
  }
});

function paint(message) {
  const status = document.getElementById('resource-status');
  if (status) status.textContent = message;
}

function paintList(items) {
  const list = document.getElementById('resource-list');
  const root = document.getElementById('resource-items');
  if (!list || !root) return;
  root.replaceChildren();
  for (const item of items) {
    const line = document.createElement('li');
    line.textContent = `${item.title} (${item.resource_kind})`;
    root.append(line);
  }
  list.hidden = items.length === 0;
}

document.getElementById('learn-resource-recorded-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('learn-resource-recorded-status');
  button.disabled = true;
  try {
    const recordedRequestId = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/resources/recorded?request_id=${encodeURIComponent(recordedRequestId)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Stored guide read. The title, the summary, and the slug stay hidden. No media is attached and no doctrine is answered.'
        : (payload?.error || 'The stored guide could not be read.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-command-read-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('resource-command-status');
  button.disabled = true;
  try {
    const request = form.elements.request_id.value.trim();
    const {response, payload} = await authorizedJson(`/api/app/myworks/resources/command?request_id=${encodeURIComponent(request)}`);
    if (!requireSession(response, payload)) return;
    if (status) {
      status.textContent = response.ok
        ? 'Guide command read. The title stays hidden. No media was attached and no doctrine was answered.'
        : (payload?.error || 'The guide command could not be opened.');
    }
  } finally {
    button.disabled = false;
  }
});

document.getElementById('resource-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  paint('Publishing guide…');
  try {
    const {response, payload} = await authorizedJson('/api/app/myworks/resources', {
      method: 'POST',
      body: JSON.stringify({
        request_id: requestId('myworks-guide'),
        public_slug: form.elements.public_slug.value,
        title: form.elements.title.value,
        summary: form.elements.summary.value,
        resource_kind: 'ARTICLE'
      })
    });
    if (!requireSession(response, payload)) return;
    if (!response.ok) {
      paint(payload?.error || 'The guide could not be published.');
      return;
    }
    paint(`${payload.title} recorded as a Catholic article. No media was attached and no doctrine was answered.`);
    const listed = await authorizedJson('/api/app/myworks/resources');
    if (listed.response.ok) paintList(listed.payload.items || []);
  } finally {
    button.disabled = false;
  }
});
