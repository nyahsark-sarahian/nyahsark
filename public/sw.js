// Nyah's Ark service worker. Deliberately minimal: it only supplies an offline page when a
// page navigation fails. It never caches or answers API, catalog, cart, price, or storefront
// responses, so nothing stale can be shown as current.
const CACHE = 'nyahsark-offline-v1';
// The site serves offline.html at the extensionless path (html_handling: auto-trailing-slash).
const OFFLINE_URL = '/offline';
const PRECACHE = [OFFLINE_URL, '/site.css', '/nyahs-ark-logo.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const url of PRECACHE) {
      const response = await fetch(url, {cache: 'reload'});
      // A redirected response may not be used to answer a navigation, so never store one.
      if (!response.ok || response.redirected) throw new Error(`Cannot precache ${url}`);
      await cache.put(url, response);
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith('nyahsark-offline-') && name !== CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith(fetch(request).catch(async () => {
    const cached = await caches.match(OFFLINE_URL);
    return cached || new Response('Offline', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
  }));
});
