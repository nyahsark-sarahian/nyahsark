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
