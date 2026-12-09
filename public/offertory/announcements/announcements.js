const parish = (new URLSearchParams(location.search).get('parish') || '').trim();
const status = document.querySelector('#post-status');
const results = document.querySelector('#post-results');
if (!parish) {
  status.textContent = 'Choose a Catholic parish from the directory to read announcements.';
} else {
  try {
    const response = await fetch(`/api/offertory/parishes/${encodeURIComponent(parish)}/posts`, {headers: {Accept: 'application/json'}});
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Announcements unavailable');
    const items = (payload.items || []).filter((item) => item.post_type === 'ANNOUNCEMENT');
    results.replaceChildren();
    if (!items.length) {
      status.textContent = `No published announcements for ${payload.parish_name || parish} yet.`;
    } else {
      status.textContent = `Showing ${items.length} announcement${items.length === 1 ? '' : 's'} for ${payload.parish_name || parish}.`;
      for (const item of items) {
        const li = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = item.title || 'Announcement';
        const body = document.createElement('p');
        body.textContent = item.body || '';
        li.append(title, body);
        results.append(li);
      }
    }
  } catch {
    status.textContent = 'Announcements could not be loaded right now.';
  }
}
