const parish = (new URLSearchParams(location.search).get('parish') || '').trim();
const status = document.querySelector('#schedule-status');
const results = document.querySelector('#schedule-results');
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function clock(minute) {
  const value = Number(minute);
  if (!Number.isInteger(value) || value < 0) return '';
  const hour = Math.floor(value / 60);
  const min = String(value % 60).padStart(2, '0');
  const suffix = hour >= 12 ? 'p.m.' : 'a.m.';
  const twelve = ((hour + 11) % 12) + 1;
  return `${twelve}:${min} ${suffix}`;
}
if (!parish) {
  status.textContent = 'Choose a Catholic parish from the directory to read Mass and confession times.';
} else {
  try {
    const response = await fetch(`/api/offertory/parishes/${encodeURIComponent(parish)}/schedule`, {headers: {Accept: 'application/json'}});
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Schedule unavailable');
    const items = Array.isArray(payload.items) ? payload.items : [];
    results.replaceChildren();
    if (!items.length) {
      status.textContent = `No Mass or confession times are published for ${payload.parish_name || parish} yet.`;
    } else {
      status.textContent = payload.notice || `Showing times for ${payload.parish_name || parish}.`;
      for (const item of items) {
        const li = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = item.kind === 'CONFESSION' ? 'Confession' : 'Mass';
        const meta = document.createElement('p');
        meta.textContent = [
          weekdays[item.weekday] || 'Day',
          clock(item.start_minute),
          item.language_code,
          item.location_note
        ].filter(Boolean).join(' · ');
        li.append(title, meta);
        results.append(li);
      }
    }
  } catch {
    status.textContent = 'Mass and confession times could not be loaded right now.';
  }
}
