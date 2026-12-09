const STRICT_TRANSPORT_SECURITY = 'max-age=31536000; includeSubDomains';
const RETRY_AFTER_SECONDS = '300';

const STOREFRONTS = Object.freeze({
  'catholic-christian': Object.freeze({
    modeKey: 'CATHOLIC_STOREFRONT_MODE',
    scopeKey: 'CATHOLIC_CHRISTIAN',
    label: 'Catholic/Christian'
  }),
  'hebrew-jewish': Object.freeze({
    modeKey: 'HEBREW_JEWISH_STOREFRONT_MODE',
    scopeKey: 'HEBREW_JEWISH',
    label: 'Hebrew/Jewish'
  })
});

const LEGACY_CATHOLIC_IMAGE = /^\/art-00[1-9]-[1-4]\.jpg$/;
const LEGACY_CATALOG_MEDIA = /^\/catalog-media\/[^/]+\/(?:display|thumb)$/;

function ownValue(record, key) {
  if (!record || (typeof record !== 'object' && typeof record !== 'function')) return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  return descriptor && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
}

export function storefrontMode(env, storefrontSlug) {
  const storefront = ownValue(STOREFRONTS, storefrontSlug);
  if (!storefront) return 'maintenance';
  const configured = ownValue(env, storefront.modeKey);
  return configured === 'active' || configured === 'maintenance' ? configured : 'maintenance';
}

function fixedRoute(storefrontSlug, kind) {
  const storefront = ownValue(STOREFRONTS, storefrontSlug);
  return storefront ? Object.freeze({storefrontSlug, kind, ...storefront}) : null;
}

export function storefrontRoute(pathname) {
  if (typeof pathname !== 'string') return null;

  if (pathname === '/catholic/feed.json') return fixedRoute('catholic-christian', 'feed');
  if (pathname === '/catholic/sitemap.xml') return fixedRoute('catholic-christian', 'xml');
  if (pathname === '/jewish/feed.json') return fixedRoute('hebrew-jewish', 'feed');
  if (pathname === '/jewish/sitemap.xml') return fixedRoute('hebrew-jewish', 'xml');

  if (pathname === '/api/storefronts/catholic-christian/catalog'
    || pathname.startsWith('/api/storefronts/catholic-christian/catalog/')) {
    return fixedRoute('catholic-christian', 'json');
  }
  if (pathname === '/api/storefronts/hebrew-jewish/catalog'
    || pathname.startsWith('/api/storefronts/hebrew-jewish/catalog/')) {
    return fixedRoute('hebrew-jewish', 'json');
  }
  if (pathname.startsWith('/catalog-media/catholic-christian/')) {
    return fixedRoute('catholic-christian', 'media');
  }
  if (pathname.startsWith('/catalog-media/hebrew-jewish/')) {
    return fixedRoute('hebrew-jewish', 'media');
  }

  if (pathname === '/api/catalog' || pathname.startsWith('/api/catalog/')) {
    return fixedRoute('catholic-christian', 'json');
  }
  if (LEGACY_CATALOG_MEDIA.test(pathname)) return fixedRoute('catholic-christian', 'media');
  if (pathname === '/api/cart/quote' || pathname === '/api/checkout') {
    return fixedRoute('catholic-christian', 'json');
  }
  if (LEGACY_CATHOLIC_IMAGE.test(pathname)) return fixedRoute('catholic-christian', 'media');
  if (pathname === '/artwork' || pathname === '/artwork.html'
    || pathname === '/cart' || pathname === '/cart.html') {
    return fixedRoute('catholic-christian', 'html');
  }
  if (pathname === '/catholic' || pathname.startsWith('/catholic/')) {
    return fixedRoute('catholic-christian', 'html');
  }
  if (pathname === '/jewish' || pathname.startsWith('/jewish/')) {
    return fixedRoute('hebrew-jewish', 'html');
  }
  return null;
}

function hardenedHeaders(contentType, scopeKey = '') {
  const headers = new Headers({
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY
  });
  if (scopeKey) headers.set('X-Storefront-Scope', scopeKey);
  return headers;
}

function maintenanceBody(route) {
  const message = `${route.label} storefront temporarily unavailable`;
  if (route.kind === 'feed') {
    return {contentType: 'application/feed+json; charset=utf-8', body: JSON.stringify({error: message})};
  }
  if (route.kind === 'xml') {
    return {contentType: 'application/xml; charset=utf-8', body: `<?xml version="1.0" encoding="UTF-8"?>\n<error>${message}</error>\n`};
  }
  if (route.kind === 'media') {
    return {contentType: 'text/plain; charset=utf-8', body: `${message}.\n`};
  }
  if (route.kind === 'json') {
    return {contentType: 'application/json; charset=utf-8', body: JSON.stringify({error: message})};
  }
  const body = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${message} | Nyah's Ark</title>
<style>html{font-family:system-ui,sans-serif;color:#201b16;background:#faf7f1}body{margin:0}main{box-sizing:border-box;max-width:48rem;min-height:100vh;margin:auto;padding:clamp(2rem,8vw,6rem) 1.25rem}h1{line-height:1.2}p{line-height:1.6}a{display:inline-flex;min-height:44px;align-items:center;padding:0 .9rem;border:2px solid currentColor;border-radius:.4rem;color:inherit;font-weight:700}</style>
</head><body><main><h1>${message}</h1><p>This storefront is temporarily unavailable. No catalog or checkout request was sent.</p><p><a href="/">Return to both storefront choices</a></p></main></body></html>`;
  return {contentType: 'text/html; charset=utf-8', body};
}

export function storefrontMaintenanceResponse(request, env) {
  let url;
  try { url = new URL(request.url); }
  catch { return null; }
  const route = storefrontRoute(url.pathname);
  if (!route || storefrontMode(env, route.storefrontSlug) === 'active') return null;
  const {contentType, body} = maintenanceBody(route);
  const headers = hardenedHeaders(contentType, route.scopeKey);
  headers.set('Retry-After', RETRY_AFTER_SECONDS);
  if (route.kind === 'html') {
    headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  } else if (route.kind === 'media') {
    headers.set('Content-Security-Policy', "default-src 'none'; sandbox");
  }
  return new Response(request.method === 'HEAD' ? null : body, {status: 503, headers});
}

const ROOT_FALLBACK = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Choose the Catholic/Christian or Hebrew/Jewish storefront.">
<title>Choose a storefront | Nyah's Ark</title>
<style>html{font-family:system-ui,sans-serif;color:#201b16;background:#faf7f1}body{margin:0}main{box-sizing:border-box;max-width:56rem;min-height:100vh;margin:auto;padding:clamp(2rem,8vw,6rem) 1.25rem;text-align:center}h1{line-height:1.2}.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin-top:2rem}.choice{box-sizing:border-box;display:flex;min-height:8rem;align-items:center;justify-content:center;padding:1rem;border:2px solid currentColor;border-radius:.5rem;color:inherit;font-size:clamp(1rem,3vw,1.35rem);font-weight:700;text-decoration:none}@media(max-width:34rem){.choices{grid-template-columns:1fr}}</style>
</head><body><main><h1>Choose a storefront</h1><p>Choose either destination directly. This choice does not record or infer a religious identity.</p><nav class="choices" aria-label="Storefront choices"><a class="choice" data-storefront-choice="catholic-christian" href="/catholic">Catholic/Christian</a><a class="choice" data-storefront-choice="hebrew-jewish" href="/jewish">Hebrew/Jewish</a></nav></main></body></html>`;

export function rootFallbackResponse(request) {
  const headers = hardenedHeaders('text/html; charset=utf-8');
  headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  return new Response(request.method === 'HEAD' ? null : ROOT_FALLBACK, {status: 200, headers});
}
