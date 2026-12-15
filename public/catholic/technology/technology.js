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
