const parish = (new URLSearchParams(location.search).get('parish') || '').trim();
const status = document.querySelector('#post-status');
const results = document.querySelector('#post-results');
if (!parish) {
  status.textContent = 'Choose a Catholic parish from the directory to read the calendar.';
} else {
  try {
    const response = await fetch(`/api/offertory/parishes/${encodeURIComponent(parish)}/posts`, {headers: {Accept: 'application/json'}});
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Calendar unavailable');
    const items = (payload.items || []).filter((item) => item.post_type === 'EVENT');
    results.replaceChildren();
    if (!items.length) {
      status.textContent = `No published calendar events for ${payload.parish_name || parish} yet.`;
    } else {
      status.textContent = `Showing ${items.length} event${items.length === 1 ? '' : 's'} for ${payload.parish_name || parish}.`;
      for (const item of items) {
        const li = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = item.title || 'Event';
        const meta = document.createElement('p');
        meta.textContent = [item.event_date, item.body].filter(Boolean).join(' · ');
        li.append(title, meta);
        results.append(li);
      }
    }
  } catch {
    status.textContent = 'The parish calendar could not be loaded right now.';
  }
}
