import {catholicCatalogSearch, CATHOLIC_PUBLIC_SCOPE, publicCatalogScope} from '../admin/src/catalog-scope.js';
import {
  STATIC_CATALOG_FALLBACK_MODE,
  staticCatalogFallbackEnabled,
  staticCatalogFallbackResponse
} from './catalog-fallback.js';
import {rootFallbackResponse, storefrontMaintenanceResponse} from './storefront-availability.js';
import {normalizeOffertoryFundsPayload} from '../public/offertory/funds-projection.js';
import {normalizeOffertoryPostsPayload} from '../public/offertory/posts-projection.js';
import {normalizeOffertorySchedulePayload} from '../public/offertory/schedules/schedule-projection.js';
import {
  canonicalOffertoryResourceCategory,
  normalizeOffertoryResourcesPayload
} from '../public/offertory/resources/resource-projection.js';
import {
  normalizeOffertoryPastoralPayload,
  normalizeOffertoryPastoralRequest
} from '../public/offertory/pastoral/pastoral-projection.js';
import {
  normalizeOffertoryParishListPayload,
  normalizeOffertoryTravelPayload
} from '../public/offertory/parish-projection.js';
import {normalizeLegacyCartQuoteRequest} from '../public/cart-quote-projection.js';
import {normalizeServerCartRequest} from '../public/server-cart-projection.js';

const JSON_TYPE = 'application/json; charset=utf-8';
const MAX_PUBLIC_BODY = 64 * 1024;
const MAX_SERVER_CART_RESPONSE_BODY = 256 * 1024;
const MAX_DISTRIBUTION_BODY = 256 * 1024;
const MAX_DISTRIBUTION_OUTPUT = 512 * 1024;
const MAX_SEO_DETAIL_BODY = 256 * 1024;
const MAX_SEO_TEMPLATE_BODY = 128 * 1024;
const MAX_SEO_OUTPUT_BODY = 160 * 1024;
const MAX_CATALOG_TEMPLATE_BODY = 192 * 1024;
const MAX_CATALOG_OUTPUT_BODY = 384 * 1024;
const MAX_DISTRIBUTION_PAGES = 5;
const DISTRIBUTION_PAGE_SIZE = 48;
const MAX_DISTRIBUTION_ITEMS = MAX_DISTRIBUTION_PAGES * DISTRIBUTION_PAGE_SIZE;
const STRICT_TRANSPORT_SECURITY = 'max-age=31536000; includeSubDomains';
const HTML_ASSET_CSP = "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'";
const PUBLIC_NOT_FOUND_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="The requested Nyah's Ark page could not be found.">
  <meta name="robots" content="noindex,nofollow">
  <meta name="referrer" content="no-referrer">
  <title>Page not found | Nyah's Ark</title>
  <link rel="icon" href="/nyahs-ark-logo.svg" type="image/svg+xml" sizes="any">
  <link rel="stylesheet" href="/site.css?v=20261121-letter-gradient">
</head>
<body data-page="not-found">
  <a class="skip" href="#main">Skip to content</a>
  <div class="topline">Two storefronts · one shared home</div>
  <header class="header">
    <nav class="wrap nav" aria-label="Main navigation">
      <a class="wordmark" href="/" aria-label="Nyah's Ark home"><span class="brand-name">Nyah’s Ark</span></a>
      <div class="navlinks">
        <a href="/">Home</a>
        <a href="/catholic">Catholic/Christian</a>
        <a href="/jewish">Hebrew/Jewish</a>
      </div>
    </nav>
  </header>
  <main id="main" class="wrap prose" aria-labelledby="not-found-title">
    <p class="eyebrow">404 · Page not found</p>
    <h1 id="not-found-title">That page is not here.</h1>
    <p>Choose either storefront or return to the shared home page. Your choice is navigation, not an identity.</p>
    <nav class="actions" aria-label="Storefront choices">
      <a class="button" data-storefront-choice="catholic-christian" data-min-target="44" href="/catholic">Catholic/Christian</a>
      <a class="button light" data-storefront-choice="hebrew-jewish" data-min-target="44" href="/jewish">Hebrew/Jewish</a>
      <a class="button light" data-min-target="44" href="/">Return home</a>
    </nav>
  </main>
  <footer class="footer">
    <div class="wrap">
      <span>&copy; 2026 <span class="brand-name">Nyah’s Ark</span>. nyahsark.com</span>
      <div><a href="/">Home</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Site terms</a></div>
    </div>
  </footer>
</body>
</html>`;
const PUBLIC_CANONICAL_ORIGIN = 'https://nyahsark.com';
const CATALOG_QUERY_LIMIT = 2 * 1024;
const PUBLIC_SERVICE_QUERY_LIMIT = 2 * 1024;
const PUBLIC_SERVICE_MAX_BODY = 8 * 1024;
const MAX_ROOT_ASSET_BODY = 128 * 1024;
const MAX_LIST_SHELL_BODY = 8 * 1024;
const MAX_OPPORTUNITY_BODY = 256 * 1024;
const MAX_OFFERTORY_STATEMENT_BODY = 256 * 1024;
const MAX_OFFERTORY_GIVING_BODY = 16 * 1024;
const MAX_OFFERTORY_FUNDS_BODY = 64 * 1024;
const MAX_OFFERTORY_SCHEDULE_BODY = 64 * 1024;
const MAX_OFFERTORY_POSTS_BODY = 256 * 1024;
const MAX_OFFERTORY_RESOURCES_BODY = 256 * 1024;
const MAX_OFFERTORY_PASTORAL_BODY = 16 * 1024;
const MAX_OFFERTORY_PARISH_BODY = 128 * 1024;
const MAX_MEDIA_PATH_SEGMENT = 160 * 3;
const OPAQUE_MEDIA_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,159}$/;
const PUBLIC_SERVICE_SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const OFFERTORY_DONOR_REFERENCE = /^NA-DON-[0-9a-f]{24}$/;
const CATALOG_SORTS = new Set(['store', 'price_asc', 'price_desc']);
const CATALOG_AVAILABILITY = new Set(['all', 'in_stock', 'sold_out', 'display_only']);
const PUBLIC_ARTWORK_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const SEO_ROOT_START = '<!--NYAHSARK_SEO_ROOT_START-->';
const SEO_ROOT_END = '<!--NYAHSARK_SEO_ROOT_END-->';
const SEO_HEAD_START = '<!--NYAHSARK_SEO_HEAD_START-->';
const SEO_HEAD_END = '<!--NYAHSARK_SEO_HEAD_END-->';
const DETAIL_BODY_START = '<!--NYAHSARK_DETAIL_BODY_START-->';
const DETAIL_BODY_END = '<!--NYAHSARK_DETAIL_BODY_END-->';
const CATALOG_BODY_START = '<!--NYAHSARK_CATALOG_BODY_START-->';
const CATALOG_BODY_END = '<!--NYAHSARK_CATALOG_BODY_END-->';
const DETAIL_ROUTES = Object.freeze({
  // Static Assets uses auto-trailing-slash HTML handling. Its binding redirects
  // explicit .html requests, so server rendering must fetch the canonical
  // extensionless asset path directly and never follow a redirect.
  '/catholic/artwork': Object.freeze({slug: 'catholic-christian', templatePath: '/catholic/artwork'}),
  '/catholic/artwork.html': Object.freeze({slug: 'catholic-christian', templatePath: '/catholic/artwork'}),
  '/jewish/artwork': Object.freeze({slug: 'hebrew-jewish', templatePath: '/jewish/artwork'}),
  '/jewish/artwork.html': Object.freeze({slug: 'hebrew-jewish', templatePath: '/jewish/artwork'}),
  '/artwork': Object.freeze({slug: 'catholic-christian', templatePath: '/artwork', legacy: true}),
  '/artwork.html': Object.freeze({slug: 'catholic-christian', templatePath: '/artwork', legacy: true})
});
const DISTRIBUTION_ROUTES = Object.freeze({
  '/catholic/feed.json': Object.freeze({kind: 'feed', slug: 'catholic-christian'}),
  '/jewish/feed.json': Object.freeze({kind: 'feed', slug: 'hebrew-jewish'}),
  '/catholic/sitemap.xml': Object.freeze({kind: 'sitemap', slug: 'catholic-christian'}),
  '/jewish/sitemap.xml': Object.freeze({kind: 'sitemap', slug: 'hebrew-jewish'}),
  '/sitemap.xml': Object.freeze({kind: 'sitemap-index'})
});
const DISTRIBUTION_LABELS = Object.freeze({
  'catholic-christian': 'Catholic/Christian',
  'hebrew-jewish': 'Hebrew/Jewish'
});
const PUBLIC_SERVICE_ROUTES = Object.freeze({
  'GET /api/storefronts/catholic-christian/list-shell': Object.freeze({
    queryKeys: Object.freeze([]),
    expectedScope: 'CATHOLIC_CHRISTIAN',
    contract: 'list-shell'
  }),
  'GET /api/storefronts/hebrew-jewish/list-shell': Object.freeze({
    queryKeys: Object.freeze([]),
    expectedScope: 'HEBREW_JEWISH',
    contract: 'list-shell'
  }),
  'GET /api/catholic/technology-offerings': Object.freeze({
    queryKeys: Object.freeze([]),
    expectedScope: 'CATHOLIC_CHRISTIAN',
    contract: 'technology-offerings'
  }),
  'GET /api/myworks/opportunities': Object.freeze({
    queryKeys: Object.freeze(['work_category', 'limit']),
    contract: 'opportunity-list'
  }),
  'GET /api/offertory/parishes': Object.freeze({
    queryKeys: Object.freeze(['q', 'country']),
    contract: 'offertory-parish-list'
  }),
  'GET /api/offertory/travel': Object.freeze({
    queryKeys: Object.freeze(['country', 'q']),
    requiredQueryKeys: Object.freeze(['country']),
    contract: 'offertory-travel'
  }),
  'GET /api/offertory/resources': Object.freeze({
    queryKeys: Object.freeze(['category']),
    contract: 'offertory-resources'
  }),
  'POST /api/offertory/pastoral-requests': Object.freeze({
    queryKeys: Object.freeze([]),
    maximumBody: PUBLIC_SERVICE_MAX_BODY,
    contract: 'offertory-pastoral-intake'
  }),
  'POST /api/offertory/donation-intents': Object.freeze({
    queryKeys: Object.freeze([]),
    maximumBody: PUBLIC_SERVICE_MAX_BODY,
    contract: 'offertory-intent'
  }),
  'GET /api/orders/tracking': Object.freeze({
    queryKeys: Object.freeze(['order_ref', 'tracking_reference']),
    expectedScope: CATHOLIC_PUBLIC_SCOPE,
    contract: 'shipment-status'
  }),
  'POST /api/orders/tracking': Object.freeze({
    queryKeys: Object.freeze([]),
    maximumBody: 4 * 1024,
    expectedScope: CATHOLIC_PUBLIC_SCOPE,
    contract: 'shipment-status'
  }),
  'POST /api/orders/support-cases': Object.freeze({
    queryKeys: Object.freeze([]),
    maximumBody: 4 * 1024,
    expectedScope: CATHOLIC_PUBLIC_SCOPE,
    contract: 'support-intake'
  })
});

const json = (value, status = 200, extraHeaders = {}) => new Response(JSON.stringify(value), {
  status,
  headers: {
    'Content-Type': JSON_TYPE,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
    ...extraHeaders
  }
});

function bodyBoundaryError(code, message) {
  return Object.assign(new Error(message), {code});
}

async function cancelBody(body, reason) {
  try { await body?.cancel?.(reason); }
  catch { /* cancellation is best-effort after the response is already rejected */ }
}

function declaredBodyExceedsLimit(value, maximumBytes) {
  if (!/^\d+$/.test(value)) return null;
  const canonical = value.replace(/^0+(?=\d)/, '');
  const maximum = String(maximumBytes);
  return canonical.length > maximum.length
    || (canonical.length === maximum.length && canonical > maximum);
}

/**
 * Read a Fetch request/response body without ever buffering beyond its contract.
 * A body without a byte stream is rejected rather than falling back to whole-body
 * helpers, which would make the size check happen after allocation.
 */
export async function boundedWorkerBodyBytes(source, maximumBytes, {allowEmpty = false} = {}) {
  if (!Number.isSafeInteger(maximumBytes) || maximumBytes < 1) {
    throw new TypeError('maximumBytes must be a positive safe integer');
  }
  const body = source?.body;
  const declared = source?.headers?.get?.('content-length');
  if (declared != null) {
    const exceeds = declaredBodyExceedsLimit(declared, maximumBytes);
    if (exceeds == null) {
      const error = bodyBoundaryError('BODY_INVALID', 'Body length is invalid');
      await cancelBody(body, error);
      throw error;
    }
    if (exceeds) {
      const error = bodyBoundaryError('BODY_TOO_LARGE', 'Body is too large');
      await cancelBody(body, error);
      throw error;
    }
  }
  if (!body || typeof body.getReader !== 'function') {
    const error = bodyBoundaryError('BODY_INVALID', 'Body byte stream is unavailable');
    await cancelBody(body, error);
    throw error;
  }

  let reader;
  try { reader = body.getReader(); }
  catch {
    throw bodyBoundaryError('BODY_INVALID', 'Body byte stream is unavailable');
  }
  const chunks = [];
  let total = 0;
  let terminalError = null;
  try {
    while (true) {
      let result;
      try { result = await reader.read(); }
      catch { throw bodyBoundaryError('BODY_INVALID', 'Body stream failed'); }
      if (!result || typeof result.done !== 'boolean') {
        throw bodyBoundaryError('BODY_INVALID', 'Body stream is invalid');
      }
      if (result.done) break;
      if (!(result.value instanceof Uint8Array)) {
        throw bodyBoundaryError('BODY_INVALID', 'Body stream is not a byte stream');
      }
      if (!result.value.byteLength) continue;
      if (result.value.byteLength > maximumBytes - total) {
        throw bodyBoundaryError('BODY_TOO_LARGE', 'Body is too large');
      }
      total += result.value.byteLength;
      chunks.push(result.value);
    }
    if (!total && !allowEmpty) throw bodyBoundaryError('BODY_EMPTY', 'Body is empty');
  } catch (error) {
    terminalError = error?.code ? error : bodyBoundaryError('BODY_INVALID', 'Body stream failed');
    try { await reader.cancel(terminalError); }
    catch { /* the stream may already have failed or closed */ }
  } finally {
    try { reader.releaseLock(); }
    catch { /* the stream may already have released its lock */ }
  }
  if (terminalError) throw terminalError;

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export async function boundedWorkerBodyText(source, maximumBytes, options) {
  const bytes = await boundedWorkerBodyBytes(source, maximumBytes, options);
  try { return new TextDecoder('utf-8', {fatal: true}).decode(bytes); }
  catch { throw bodyBoundaryError('BODY_INVALID', 'Body is not valid UTF-8'); }
}

function publicHealthResponse(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== '/health') return null;
  if (request.url.includes('?') || request.url.includes('#') || !['GET', 'HEAD'].includes(request.method)) {
    return json({error: 'Not found'}, 404);
  }
  let canonicalOrigin;
  try { canonicalOrigin = exactHttpsOrigin(env?.GALLERY_ORIGIN); }
  catch { return json({error: 'Not found'}, 404); }
  if (url.origin !== canonicalOrigin) return json({error: 'Not found'}, 404);

  const body = JSON.stringify({
    ok: true,
    service: 'nyahsark-public',
    catalog_mode: staticCatalogFallbackEnabled(env)
      ? STATIC_CATALOG_FALLBACK_MODE
      : 'authoritative'
  });
  return new Response(request.method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'Content-Type': JSON_TYPE,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
      'X-Robots-Tag': 'noindex, nofollow'
    }
  });
}

function exactHttpsOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.origin !== value || url.username || url.password) {
    throw new Error('Invalid storefront origin');
  }
  return url.origin;
}

function decodedMediaId(segment) {
  if (typeof segment !== 'string' || !segment.length || segment.length > MAX_MEDIA_PATH_SEGMENT) return null;
  let decoded;
  try { decoded = decodeURIComponent(segment); }
  catch { return null; }
  if (decoded.includes('%') || !OPAQUE_MEDIA_ID.test(decoded)) return null;
  return decoded;
}

function canonicalMediaPath(slug, segment, role) {
  const assetId = decodedMediaId(segment);
  if (!assetId) return null;
  const scopePath = slug ? `${slug}/` : '';
  return `/catalog-media/${scopePath}${encodeURIComponent(assetId)}/${role}`;
}

function canonicalPublicServiceSegment(segment, grammar) {
  if (typeof segment !== 'string' || !segment.length || segment.length > MAX_MEDIA_PATH_SEGMENT) return null;
  let decoded;
  try { decoded = decodeURIComponent(segment); }
  catch { return null; }
  if (decoded.includes('%') || !grammar.test(decoded)) return null;
  return encodeURIComponent(decoded);
}

function publicServiceRoute(pathname, method) {
  const fixed = PUBLIC_SERVICE_ROUTES[`${method} ${pathname}`];
  if (fixed) return {kind: 'public-service', ...fixed};

  const offertoryParish = /^\/api\/offertory\/parishes\/([^/]+)\/(posts|schedule|funds)$/.exec(pathname);
  if (method === 'GET' && offertoryParish) {
    const slug = canonicalPublicServiceSegment(offertoryParish[1], PUBLIC_SERVICE_SLUG);
    if (!slug) return null;
    const resource = offertoryParish[2];
    return {
      kind: 'public-service',
      upstreamPath: `/api/offertory/parishes/${slug}/${resource}`,
      queryKeys: resource === 'posts' ? ['from'] : [],
      ...(resource === 'posts' ? {
        contract: 'offertory-posts',
        expectedParishSlug: decodeURIComponent(slug)
      } : resource === 'funds' ? {
        contract: 'offertory-funds',
        expectedParishSlug: decodeURIComponent(slug)
      } : resource === 'schedule' ? {
        contract: 'offertory-schedule',
        expectedParishSlug: decodeURIComponent(slug)
      } : {})
    };
  }

  const offertoryReference = /^\/api\/offertory\/(confirmations|statements)\/([^/]+)$/.exec(pathname);
  if (method === 'GET' && offertoryReference) {
    const statement = offertoryReference[1] === 'statements';
    const reference = canonicalPublicServiceSegment(offertoryReference[2], OFFERTORY_DONOR_REFERENCE);
    if (!reference) return null;
    return {
      kind: 'public-service',
      upstreamPath: `/api/offertory/${offertoryReference[1]}/${reference}`,
      queryKeys: statement ? ['year'] : [],
      ...(statement ? {
        requiredQueryKeys: ['year'],
        contract: 'offertory-statement',
        expectedReference: decodeURIComponent(reference)
      } : {
        contract: 'offertory-confirmation',
        expectedReference: decodeURIComponent(reference)
      })
    };
  }

  const myWorksOpportunity = /^\/api\/myworks\/opportunities\/([^/]+)$/.exec(pathname);
  if (method === 'GET' && myWorksOpportunity) {
    const slug = canonicalPublicServiceSegment(myWorksOpportunity[1], PUBLIC_SERVICE_SLUG);
    if (!slug) return null;
    return {
      kind: 'public-service',
      upstreamPath: `/api/myworks/opportunities/${slug}`,
      queryKeys: [],
      contract: 'opportunity-detail',
      expectedSlug: slug
    };
  }
  return null;
}

function publicRoute(pathname, method) {
  if ((method === 'GET' || method === 'HEAD') && Object.hasOwn(DISTRIBUTION_ROUTES, pathname)) {
    const distribution = DISTRIBUTION_ROUTES[pathname];
    if (distribution.kind === 'sitemap-index') return distribution;
    const scope = publicCatalogScope(distribution.slug);
    if (!scope) return null;
    return {...distribution, scope, expectedScope: scope.storefront_key};
  }
  if (method === 'GET' && /^\/api\/catalog(?:\/[a-z0-9][a-z0-9-]{0,79})?$/.test(pathname)) {
    return {kind: 'catalog', expectedScope: CATHOLIC_PUBLIC_SCOPE, legacy: true, detail: pathname !== '/api/catalog'};
  }
  if (method === 'GET') {
    const legacyMedia = /^\/catalog-media\/([^/]+)\/(display|thumb)$/.exec(pathname);
    if (legacyMedia) {
      const upstreamPath = canonicalMediaPath('', legacyMedia[1], legacyMedia[2]);
      if (!upstreamPath) return null;
      return {kind: 'media', expectedScope: CATHOLIC_PUBLIC_SCOPE, legacy: true, upstreamPath};
    }
  }
  if (method === 'GET') {
    const catalog = /^\/api\/storefronts\/([a-z0-9-]+)\/catalog(?:\/([a-z0-9][a-z0-9-]{0,79}))?$/.exec(pathname);
    if (catalog) {
      const scope = publicCatalogScope(catalog[1]);
      if (!scope) return null;
      return {kind: 'catalog', expectedScope: scope.storefront_key, legacy: false, detail: Boolean(catalog[2])};
    }
    const media = /^\/catalog-media\/([a-z0-9-]+)\/([^/]+)\/(display|thumb)$/.exec(pathname);
    if (media) {
      const scope = publicCatalogScope(media[1]);
      if (!scope) return null;
      const upstreamPath = canonicalMediaPath(scope.slug, media[2], media[3]);
      if (!upstreamPath) return null;
      return {kind: 'media', expectedScope: scope.storefront_key, legacy: false, upstreamPath};
    }
  }
  if (method === 'POST' && pathname === '/api/cart/quote') {
    return {kind: 'quote', contract: 'legacy-cart-quote', maximumBody: 32 * 1024};
  }
  if (method === 'POST' && pathname === '/api/checkout') {
    return {kind: 'checkout', expectedScope: CATHOLIC_PUBLIC_SCOPE, maximumBody: 8 * 1024};
  }
  if (method === 'POST' && pathname === '/api/checkout/status') {
    return {kind: 'checkout-status', expectedScope: CATHOLIC_PUBLIC_SCOPE, maximumBody: 8 * 1024};
  }
  if (method === 'POST' && pathname === '/api/artisans/applications') {
    return {kind: 'artisan-application', contract: 'artisan-intake', maximumBody: 16 * 1024};
  }
  const publicService = publicServiceRoute(pathname, method);
  if (publicService) return publicService;
  if (pathname.startsWith('/api/app/')) {
    const memberMethods = {
      '/api/app/session': ['GET', 'POST', 'DELETE'],
      '/api/app/session/command': ['GET'],
      '/api/app/session/denied/command': ['GET'],
      '/api/app/session/sign-in/audit': ['GET'],
      '/api/app/session/sign-out/command': ['GET'],
      '/api/app/session/sign-out/audit': ['GET'],
      '/api/app/session/auth-readiness': ['GET'],
      '/api/app/home': ['GET'],
      '/api/app/bootstrap': ['POST'],
      '/api/app/bootstrap/command': ['GET'],
      '/api/app/bootstrap/audit': ['GET'],
      '/api/app/members': ['POST'],
      '/api/app/members/command': ['GET'],
      '/api/app/members/audit': ['GET'],
      '/api/app/password-change': ['POST'],
      '/api/app/password-change/command': ['GET'],
      '/api/app/password-change/audit': ['GET'],
      '/api/app/cart': ['GET'],
      '/api/app/cart/lines': ['GET', 'POST'],
      '/api/app/cart/lines/quantity': ['POST'],
      '/api/app/cart/lines/quantity/command': ['GET'],
      '/api/app/cart/open/command': ['GET'],
      '/api/app/cart/lines/add/command': ['GET'],
      '/api/app/cart/lines/set-quantity/command': ['GET'],
      '/api/app/cart/lines/remove/command': ['GET'],
      '/api/app/cart/lines/recorded': ['GET'],
      '/api/app/cart/lines/remove': ['POST'],
      '/api/app/cart/quote': ['GET', 'POST'],
      '/api/app/cart/switch': ['GET'],
      '/api/app/cart/controls': ['GET', 'POST'],
      '/api/app/cart/controls/command': ['GET'],
      '/api/app/cart/controls/recorded': ['GET'],
      '/api/app/cart/controls/item': ['GET'],
      '/api/app/cart/controls/reserve': ['POST'],
      '/api/app/cart/controls/reserve/command': ['GET'],
      '/api/app/cart/controls/reserve/recorded': ['GET'],
      '/api/app/cart/controls/quote': ['POST'],
      '/api/app/cart/controls/quotes/open': ['GET'],
      '/api/app/cart/controls/quote/command': ['GET'],
      '/api/app/cart/controls/event': ['POST'],
      '/api/app/cart/controls/event/command': ['GET'],
      '/api/app/cart/controls/event/recorded': ['GET'],
      '/api/app/cart/controls/recovery': ['POST'],
      '/api/app/cart/controls/recovery/command': ['GET'],
      '/api/app/cart/controls/recovery/recorded': ['GET'],
      '/api/app/cart/controls/reconcile': ['POST'],
      '/api/app/cart/controls/reconcile/command': ['GET'],
      '/api/app/cart/controls/reconcile/recorded': ['GET'],
      '/api/app/cart/retention': ['GET', 'POST'],
      '/api/app/cart/retention/recorded': ['GET'],
      '/api/app/cart/retention/mark/recorded': ['GET'],
      '/api/app/cart/retention/run': ['GET'],
      '/api/app/cart/switch/checks': ['GET', 'POST'],
      '/api/app/cart/switch/checks/open': ['GET'],
      '/api/app/privacy/preferences': ['GET', 'POST'],
      '/api/app/privacy/preferences/command': ['GET'],
      '/api/app/privacy/preferences/revoke': ['POST'],
      '/api/app/privacy/preferences/revoke/command': ['GET'],
      '/api/app/privacy/accessibility': ['GET'],
      '/api/app/ops-health/status': ['GET'],
      '/api/app/ops-health/status/flags': ['GET'],
      '/api/app/ops-health/calibration': ['GET'],
      '/api/app/ops-health/snapshots': ['POST'],
      '/api/app/ops-health/snapshots/command': ['GET'],
      '/api/app/ops-health/snapshots/recorded': ['GET'],
      '/api/app/ops-health/alerts': ['GET', 'POST'],
      '/api/app/ops-health/alerts/command': ['GET'],
      '/api/app/ops-health/alerts/recorded': ['GET'],
      '/api/app/ops-health/snapshots/open': ['GET'],
      '/api/app/ops-health/alerts/open': ['GET'],
      '/api/app/ops-health/alert': ['GET'],
      '/api/app/ops-health/rollback-smoke': ['GET', 'POST'],
      '/api/app/ops-health/rollback-smoke/command': ['GET'],
      '/api/app/ops-health/rollback-smoke/recorded': ['GET'],
      '/api/app/ops-health/rollback-smoke/open': ['GET'],
      '/api/app/ops-health/rollback-smoke/latest': ['GET'],
      '/api/app/catalog': ['GET'],
      '/api/app/catalog/legacy-count': ['GET'],
      '/api/app/catalog/legacy-item': ['GET'],
      '/api/app/catalog/public-scope': ['GET'],
      '/api/app/catalog/membership-count': ['GET'],
      '/api/app/catalog/search-scope': ['GET'],
      '/api/app/catalog/item': ['GET'],
      '/api/app/catalog/tags': ['GET', 'POST'],
      '/api/app/catalog/uploads/open': ['GET'],
      '/api/app/catalog/review-decisions/open': ['GET'],
      '/api/app/catalog/compliance-assessments/open': ['GET'],
      '/api/app/catalog/suggestions/open': ['GET'],
      '/api/app/catalog/observations/open': ['GET'],
      '/api/app/catalog/list-shell': ['GET', 'POST'],
      '/api/app/catalog/list-shell/command': ['GET'],
      '/api/app/catalog/list-shell/withdraw': ['GET', 'POST'],
      '/api/app/catalog/order': ['GET', 'POST'],
      '/api/app/catalog/lifecycle': ['GET', 'POST'],
      '/api/app/catalog/seo': ['GET', 'POST'],
      '/api/app/catalog/seo/recorded': ['GET'],
      '/api/app/checkouts': ['GET'],
      '/api/app/checkouts/open': ['GET'],
      '/api/app/checkout': ['GET', 'POST'],
      '/api/app/checkout/command': ['GET'],
      '/api/app/orders/item': ['GET'],
      '/api/app/orders/return-reviews/open': ['GET'],
      '/api/app/orders/return-reviews': ['GET', 'POST'],
      '/api/app/orders/return-reviews/command': ['GET'],
      '/api/app/orders/return-reviews/decision': ['GET', 'POST'],
      '/api/app/orders/operation': ['GET'],
      '/api/app/orders/support-case': ['GET'],
      '/api/app/orders/support-cases': ['GET', 'POST'],
      '/api/app/orders/support-cases/item': ['GET'],
      '/api/app/orders/support-cases/messages': ['POST'],
      '/api/app/orders/support-cases/messages/open': ['GET'],
      '/api/app/orders/support-cases/messages/command': ['GET'],
      '/api/app/orders/support-cases/staff-notes': ['GET', 'POST'],
      '/api/app/orders/support-cases/open': ['GET', 'POST'],
      '/api/app/orders/support-cases/records/open': ['GET'],
      '/api/app/orders/refunds/open': ['GET'],
      '/api/app/orders/support-cases/shipment-messages': ['GET', 'POST'],
      '/api/app/orders/support-cases/shipment-cases': ['GET', 'POST'],
      '/api/app/orders/support-cases/shipment-intake': ['GET', 'POST'],
      '/api/app/orders/support-cases/shipment-lookup': ['POST'],
      '/api/app/orders/support-cases/resolve': ['GET', 'POST'],
      '/api/app/orders/staff': ['GET'],
      '/api/app/orders/staff/item': ['GET'],
      '/api/app/orders/staff/audit': ['GET'],
      '/api/app/orders/staff/audit/open': ['GET'],
      '/api/app/orders/staff/fulfillment': ['POST'],
      '/api/app/orders/staff/fulfillment/command': ['GET'],
      '/api/app/orders/staff/fulfillment/recorded': ['GET'],
      '/api/app/orders/staff/export': ['POST'],
      '/api/app/orders/staff/export/command': ['GET'],
      '/api/app/orders/staff/export/recorded': ['GET'],
      '/api/app/orders/confirmation': ['GET'],
      '/api/app/orders/confirmations': ['GET', 'POST'],
      '/api/app/orders/confirmations/open': ['GET'],
      '/api/app/orders/confirmations/retry': ['GET', 'POST'],
      '/api/app/orders/shipment': ['GET'],
      '/api/app/orders/shipments/open': ['GET'],
      '/api/app/orders/shipments': ['GET', 'POST'],
      '/api/app/orders/shipments/command': ['GET'],
      '/api/app/orders/shipment-records': ['GET', 'POST'],
      '/api/app/orders/shipment-status': ['POST'],
      '/api/app/orders/snapshots': ['GET', 'POST'],
      '/api/app/orders/snapshots/open': ['GET'],
      '/api/app/orders/engraving': ['GET', 'POST'],
      '/api/app/orders/engraving/profile': ['GET'],
      '/api/app/orders/engraving/preview': ['POST'],
      '/api/app/orders/engraving/validate': ['POST'],
      '/api/app/orders/engraving/validate/command': ['GET'],
      '/api/app/orders/review-escalations/open': ['GET'],
      '/api/app/orders/review-escalations': ['GET', 'POST'],
      '/api/app/orders/assessments': ['GET'],
      '/api/app/orders/assessments/active': ['GET'],
      '/api/app/orders/disclosures': ['GET'],
      '/api/app/orders/archive': ['GET', 'POST'],
      '/api/app/orders/archive/recorded': ['GET'],
      '/api/app/orders/archive/restore': ['GET', 'POST'],
      '/api/app/orders/archive/restore/recorded': ['GET'],
      '/api/app/orders/archive/preview': ['GET'],
      '/api/app/orders/archive/list': ['GET'],
      '/api/app/orders/archive/draft': ['GET', 'POST'],
      '/api/app/orders/reconciliation': ['GET'],
      '/api/app/orders/store-order': ['GET', 'POST'],
      '/api/app/orders/store-order/recorded': ['GET'],
      '/api/app/orders/draft-check': ['GET', 'POST'],
      '/api/app/orders/ai-budget': ['GET'],
      '/api/app/orders/ai-budget/policy': ['GET'],
      '/api/app/orders/ai-budget/month': ['GET'],
      '/api/app/orders/ai-assist/capabilities': ['GET'],
      '/api/app/orders/ai-budget/fail': ['GET', 'POST'],
      '/api/app/orders/assessments/review': ['GET', 'POST'],
      '/api/app/orders/apparel': ['GET', 'POST'],
      '/api/app/orders/apparel/option': ['GET'],
      '/api/app/orders/apparel/check': ['POST'],
      '/api/app/orders/lead-times': ['GET', 'POST'],
      '/api/app/orders/lead-time': ['GET'],
      '/api/app/orders/product-kinds': ['GET', 'POST'],
      '/api/app/orders/product-kinds/command': ['GET'],
      '/api/app/orders/product-kind': ['GET'],
      '/api/app/orders/variants': ['GET', 'POST'],
      '/api/app/orders/variants/command': ['GET'],
      '/api/app/orders/variant': ['GET'],
      '/api/app/orders/boundaries': ['GET'],
      '/api/app/orders/commerce-storefront': ['GET'],
      '/api/app/orders/boundary': ['GET'],
      '/api/app/orders/boundaries/catholic-only': ['POST'],
      '/api/app/orders/boundaries/marketplace': ['GET', 'POST'],
      '/api/app/orders/boundaries/publication-targets': ['GET'],
      '/api/app/orders/boundaries/publication-targets/open': ['GET'],
      '/api/app/orders/boundaries/publication-target': ['GET', 'POST'],
      '/api/app/orders/delays': ['GET', 'POST'],
      '/api/app/orders/delays/open': ['GET'],
      '/api/app/orders/delay': ['GET'],
      '/api/app/orders/delays/acknowledge': ['GET', 'POST'],
      '/api/app/orders/proofs': ['GET', 'POST'],
      '/api/app/orders/proofs/open': ['GET'],
      '/api/app/orders/proofs/price': ['GET', 'POST'],
      '/api/app/orders/proofs/approve': ['GET', 'POST'],
      '/api/app/orders/proofs/bind': ['GET', 'POST'],
      '/api/app/orders/shipping-options': ['GET', 'POST'],
      '/api/app/orders/tax-profiles': ['GET', 'POST'],
      '/api/app/orders/checkout-contexts': ['GET', 'POST'],
      '/api/app/orders/checkout-contexts/open': ['GET'],
      '/api/app/orders/proof': ['GET'],
      '/api/app/orders/queue': ['GET'],
      '/api/app/orders/queue/item': ['GET'],
      '/api/app/orders/queue/release': ['GET', 'POST'],
      '/api/app/orders/queue/expire': ['POST'],
      '/api/app/orders/materials': ['GET', 'POST'],
      '/api/app/orders/material': ['GET'],
      '/api/app/orders/work-dates': ['GET', 'POST'],
      '/api/app/orders/holds': ['GET', 'POST'],
      '/api/app/orders/stock-policies': ['GET', 'POST'],
      '/api/app/orders/work-date': ['GET'],
      '/api/app/technology-offerings/open': ['GET'],
      '/api/app/technology-offerings': ['GET', 'POST'],
      '/api/app/offertory/saved-parishes': ['GET', 'POST'],
      '/api/app/offertory/saved-parishes/command': ['GET'],
      '/api/app/offertory/saved-parish': ['GET'],
      '/api/app/offertory/saved-parishes/remove': ['POST'],
      '/api/app/offertory/saved-parishes/remove/command': ['GET'],
      '/api/app/offertory/home-parish': ['GET', 'POST'],
      '/api/app/offertory/home-parish/command': ['GET'],
      '/api/app/offertory/provider-events/open': ['GET'],
      '/api/app/offertory/settlement-runs/open': ['GET'],
      '/api/app/offertory/donation-refunds/open': ['GET'],
      '/api/app/offertory/parish-posts/open': ['GET'],
      '/api/app/offertory/service-times/open': ['GET'],
      '/api/app/offertory/annual-statements/open': ['GET'],
      '/api/app/offertory/donation-intents/open': ['GET'],
      '/api/app/offertory/donation-intents/command': ['GET'],
      '/api/app/offertory/parishes/open': ['GET'],
      '/api/app/offertory/policy-records/open': ['GET'],
      '/api/app/offertory/recurring-plans/open': ['GET'],
      '/api/app/offertory/memorial-gifts/open': ['GET'],
      '/api/app/offertory/memorial-gifts/command': ['GET'],
      '/api/app/offertory/travel-visit-events/open': ['GET'],
      '/api/app/offertory/travel-visits/open': ['GET'],
      '/api/app/offertory/support-cases/open': ['GET'],
      '/api/app/offertory/publisher-grants/open': ['GET'],
      '/api/app/offertory/pastoral-role-grants/open': ['GET'],
      '/api/app/offertory/travel-visits/command': ['GET'],
      '/api/app/offertory/travel-visits/remove/command': ['GET'],
      '/api/app/offertory/support/cases/command': ['GET'],
      '/api/app/offertory/support/cases/messages/command': ['GET'],
      '/api/app/offertory/pastoral-requests/command': ['GET'],
      '/api/app/offertory/pastoral-resource-events/open': ['GET'],
      '/api/app/offertory/pastoral-resources/open': ['GET'],
      '/api/app/offertory/pastoral-escalations/open': ['GET'],
      '/api/app/offertory/pastoral-request-events/open': ['GET'],
      '/api/app/offertory/pastoral-requests/open': ['GET'],
      '/api/app/offertory/pastoral-request/cancel/command': ['GET'],
      '/api/app/offertory/home-parish/clear': ['POST'],
      '/api/app/offertory/home-parish/clear/command': ['GET'],
      '/api/app/offertory/pastoral-requests': ['GET', 'POST'],
      '/api/app/offertory/pastoral-request': ['GET'],
      '/api/app/offertory/pastoral-request/cancel': ['POST'],
      '/api/app/offertory/privacy-preferences': ['GET', 'POST'],
      '/api/app/offertory/privacy-preferences/command': ['GET'],
      '/api/app/offertory/privacy-preferences/revoke': ['POST'],
      '/api/app/offertory/privacy-preferences/revoke/command': ['GET'],
      '/api/app/rosary/account': ['GET'],
      '/api/app/rosary/accounts': ['POST'],
      '/api/app/rosary/accounts/open': ['GET'],
      '/api/app/rosary/memorial-campaigns/open': ['GET'],
      '/api/app/rosary/groups/memberships/open': ['GET'],
      '/api/app/rosary/capabilities/open': ['GET'],
      '/api/app/rosary/reminders/open': ['GET'],
      '/api/app/rosary/accounts/recorded': ['GET'],
      '/api/app/rosary/accounts/command': ['GET'],
      '/api/app/rosary/organizations/grants': ['POST'],
      '/api/app/rosary/organizations/grants/open': ['GET'],
      '/api/app/rosary/organizations/grants/recorded': ['GET'],
      '/api/app/rosary/organizations/grants/command': ['GET'],
      '/api/app/rosary/prayer-sessions/open': ['GET'],
      '/api/app/rosary/prayer-sessions': ['GET', 'POST'],
      '/api/app/rosary/prayer-sessions/command': ['GET'],
      '/api/app/rosary/prayer-session': ['GET'],
      '/api/app/rosary/coordinated-sessions': ['POST'],
      '/api/app/rosary/coordinated-sessions/recorded': ['GET'],
      '/api/app/rosary/coordinated-sessions/live': ['GET'],
      '/api/app/rosary/coordinated-sessions/command': ['GET'],
      '/api/app/rosary/coordinated-sessions/open': ['GET'],
      '/api/app/rosary/coordinated-sessions/participations/open': ['GET'],
      '/api/app/parish-assistance/taxonomy/categories/open': ['GET'],
      '/api/app/parish-assistance/taxonomy/open': ['GET'],
      '/api/app/parish-assistance/assignments/open': ['GET'],
      '/api/app/parish-assistance/appointments/open': ['GET'],
      '/api/app/parish-assistance/categories/open': ['GET'],
      '/api/app/parish-assistance/categories': ['GET'],
      '/api/app/parish-assistance/requests/open': ['GET'],
      '/api/app/parish-assistance/requests': ['GET', 'POST'],
      '/api/app/parish-assistance/requests/command': ['GET'],
      '/api/app/parish-assistance/requests/recorded': ['GET'],
      '/api/app/parish-assistance/delegations': ['POST'],
      '/api/app/parish-assistance/delegations/open': ['GET'],
      '/api/app/parish-assistance/notifications/open': ['GET'],
      '/api/app/parish-assistance/credentials/open': ['GET'],
      '/api/app/parish-assistance/dispositions/open': ['GET'],
      '/api/app/parish-assistance/routing-proposals/open': ['GET'],
      '/api/app/parish-assistance/verified-responders/open': ['GET'],
      '/api/app/parish-assistance/delegations/recorded': ['GET'],
      '/api/app/parish-assistance/delegations/command': ['GET'],
      '/api/app/parish-assistance/request': ['GET'],
      '/api/app/parish-assistance/request/status-events': ['GET'],
      '/api/app/parish-assistance/request/cancel': ['POST'],
      '/api/app/parish-assistance/request/cancel/command': ['GET'],
      '/api/app/parish-assistance/request/cancel/recorded': ['GET'],
      '/api/app/family': ['GET'],
      '/api/app/family/spaces/open': ['GET'],
      '/api/app/family/invitations': ['GET', 'POST'],
      '/api/app/family/invitations/recorded': ['GET'],
      '/api/app/family/invitations/open': ['GET'],
      '/api/app/family/invitations/accept': ['GET', 'POST'],
      '/api/app/family/memberships/open': ['GET'],
      '/api/app/family/invitations/decline': ['GET', 'POST'],
      '/api/app/family/tree': ['GET'],
      '/api/app/family/tree/open': ['GET'],
      '/api/app/family/calendar': ['GET', 'POST'],
      '/api/app/family/calendar/recorded': ['GET'],
      '/api/app/family/calendar/open': ['GET'],
      '/api/app/family/households': ['GET'],
      '/api/app/family/households/open': ['GET'],
      '/api/app/family/household': ['GET'],
      '/api/app/family/household/open': ['GET'],
      '/api/app/family/household/calendar': ['GET', 'POST'],
      '/api/app/family/household/calendar/recorded': ['GET'],
      '/api/app/family/household/calendar/open': ['GET'],
      '/api/app/family/household/members': ['GET'],
      '/api/app/family/household/members/open': ['GET'],
      '/api/app/family/household/memories': ['GET', 'POST'],
      '/api/app/family/household/memories/open': ['GET'],
      '/api/app/family/household/memories/recorded': ['GET'],
      '/api/app/family/invitation': ['GET'],
      '/api/app/family/person': ['GET'],
      '/api/app/family/event': ['GET'],
      '/api/app/family/post': ['GET'],
      '/api/app/family/space': ['GET', 'POST'],
      '/api/app/family/space/recorded': ['GET'],
      '/api/app/family/space/membership/recorded': ['GET'],
      '/api/app/family/tv/rooms': ['GET', 'POST'],
      '/api/app/family/tv/rooms/recorded': ['GET'],
      '/api/app/family/tv/rooms/membership/recorded': ['GET'],
      '/api/app/family/tv/rooms/snapshot': ['GET'],
      '/api/app/family/tv/rooms/invite': ['GET', 'POST'],
      '/api/app/family/tv/rooms/join': ['GET', 'POST'],
      '/api/app/family/tv/rooms/admit': ['GET', 'POST'],
      '/api/app/family/tv/rooms/lock': ['GET', 'POST'],
      '/api/app/family/tv/rooms/close': ['GET', 'POST'],
      '/api/app/family/tv/rooms/remove': ['GET', 'POST'],
      '/api/app/family/tv/rooms/privacy': ['GET', 'POST'],
      '/api/app/family/tv/rooms/privacy/recorded': ['GET'],
      '/api/app/family/tv/rooms/captions/open': ['GET'],
      '/api/app/family/tv/rooms/captions': ['GET', 'POST'],
      '/api/app/family/tv/rooms/captions/recorded': ['GET'],
      '/api/app/family/tv/rooms/recording-preview': ['GET', 'POST'],
      '/api/app/family/tv/rooms/recording-preview/recorded': ['GET'],
      '/api/app/family/tv/rooms/recording-preview/open': ['GET'],
      '/api/app/family/tv/pairing': ['GET', 'POST'],
      '/api/app/family/tv/pairing/approve': ['GET', 'POST'],
      '/api/app/family/tv/pairing/revoke': ['GET', 'POST'],
      '/api/app/family/tv/pairing/status': ['GET'],
      '/api/app/family/tv/media/grants': ['GET', 'POST'],
      '/api/app/family/tv/media/grants/recorded': ['GET'],
      '/api/app/family/tv/media/grants/open': ['GET'],
      '/api/app/family/tv/media/audio-route': ['GET', 'POST'],
      '/api/app/family/tv/media/revoke': ['GET', 'POST'],
      '/api/app/family/relationship': ['GET'],
      '/api/app/family/comment': ['GET'],
      '/api/app/family/people': ['GET', 'POST'],
      '/api/app/family/people/open': ['GET'],
      '/api/app/family/people/recorded': ['GET'],
      '/api/app/family/relationships': ['GET', 'POST'],
      '/api/app/family/relationships/open': ['GET'],
      '/api/app/family/relationships/recorded': ['GET'],
      '/api/app/family/forum': ['GET', 'POST'],
      '/api/app/family/forum/recorded': ['GET'],
      '/api/app/family/forum/open': ['GET'],
      '/api/app/family/comments': ['GET', 'POST'],
      '/api/app/family/comments/recorded': ['GET'],
      '/api/app/family/comments/open': ['GET'],
      '/api/app/family/rsvp/open': ['GET'],
      '/api/app/family/rsvp': ['GET', 'POST'],
      '/api/app/family/rsvp/recorded': ['GET'],
      '/api/app/family/reunions': ['GET', 'POST'],
      '/api/app/family/reunions/recorded': ['GET'],
      '/api/app/family/reunions/open': ['GET'],
      '/api/app/family/reunion': ['GET'],
      '/api/app/family/reunions/locations/open': ['GET'],
      '/api/app/family/reunions/locations': ['GET', 'POST'],
      '/api/app/family/reunions/locations/recorded': ['GET'],
      '/api/app/family/reunions/location': ['GET'],
      '/api/app/family/reunions/votes/open': ['GET'],
      '/api/app/family/reunions/votes': ['GET', 'POST'],
      '/api/app/family/reunions/votes/recorded': ['GET'],
      '/api/app/family/reunions/vote': ['GET'],
      '/api/app/family/reunions/rsvp': ['GET', 'POST'],
      '/api/app/family/reunions/rsvps/open': ['GET'],
      '/api/app/family/reunions/rsvp/recorded': ['GET'],
      '/api/app/family/reunions/expenses': ['GET', 'POST'],
      '/api/app/family/reunions/expenses/open': ['GET'],
      '/api/app/family/reunions/expenses/recorded': ['GET'],
      '/api/app/family/reunions/expenses/ledger': ['GET'],
      '/api/app/family/reunions/expense': ['GET'],
      '/api/app/family/reunions/expenses/distribute': ['GET', 'POST'],
      '/api/app/family/reunions/expenses/shares/recorded': ['GET'],
      '/api/app/family/proposals': ['GET', 'POST'],
      '/api/app/family/proposals/recorded': ['GET'],
      '/api/app/family/proposals/open': ['GET'],
      '/api/app/family/proposal': ['GET'],
      '/api/app/family/archive': ['GET', 'POST'],
      '/api/app/family/archive/recorded': ['GET'],
      '/api/app/family/archive/open': ['GET'],
      '/api/app/family/archive/by-type': ['GET'],
      '/api/app/family/archive/record': ['GET'],
      '/api/app/family/media': ['GET', 'POST'],
      '/api/app/family/media/recorded': ['GET'],
      '/api/app/family/media/open': ['GET'],
      '/api/app/family/media/item': ['GET'],
      '/api/app/family/occasions': ['GET', 'POST'],
      '/api/app/family/occasions/recorded': ['GET'],
      '/api/app/family/occasions/open': ['GET'],
      '/api/app/family/occasions/item': ['GET'],
      '/api/app/family/memorials': ['GET'],
      '/api/app/family/memorials/open': ['GET'],
      '/api/app/family/memorial': ['GET'],
      '/api/app/family/timelines': ['GET'],
      '/api/app/family/timelines/open': ['GET'],
      '/api/app/family/timeline': ['GET', 'POST'],
      '/api/app/family/timeline/recorded': ['GET'],
      '/api/app/family/ballots': ['GET', 'POST'],
      '/api/app/family/ballots/recorded': ['GET'],
      '/api/app/family/ballots/open': ['GET'],
      '/api/app/family/ballots/links/recorded': ['GET'],
      '/api/app/family/ballot': ['GET'],
      '/api/app/family/ballots/votes': ['GET', 'POST'],
      '/api/app/family/ballots/votes/recorded': ['GET'],
      '/api/app/family/ballots/vote': ['GET'],
      '/api/app/myworks/profile': ['GET', 'POST'],
      '/api/app/myworks/profile/open': ['GET'],
      '/api/app/myworks/profile/command': ['GET'],
      '/api/app/myworks/profile/detail': ['GET'],
      '/api/app/myworks/requests/open': ['GET'],
      '/api/app/myworks/requests': ['GET', 'POST'],
      '/api/app/myworks/requests/command': ['GET'],
      '/api/app/myworks/request': ['GET'],
      '/api/app/myworks/request/cancel': ['POST'],
      '/api/app/myworks/request/cancel/command': ['GET'],
      '/api/app/myworks/intentions/open': ['GET'],
      '/api/app/myworks/intentions': ['GET', 'POST'],
      '/api/app/myworks/intentions/command': ['GET'],
      '/api/app/myworks/testimonies/open': ['GET'],
      '/api/app/myworks/resources/open': ['GET'],
      '/api/app/myworks/resources': ['GET', 'POST'],
      '/api/app/myworks/resources/command': ['GET'],
      '/api/app/myworks/resources/recorded': ['GET'],
      '/api/app/myworks/intention': ['GET'],
      '/api/app/myworks/churches/open': ['GET'],
      '/api/app/myworks/churches': ['GET'],
      '/api/app/myworks/participating-churches': ['POST'],
      '/api/app/myworks/participating-churches/open': ['GET'],
      '/api/app/myworks/participating-churches/recorded': ['GET'],
      '/api/app/myworks/participating-churches/command': ['GET'],
      '/api/app/myworks/church': ['GET'],
      '/api/app/myworks/opportunities': ['GET'],
      '/api/app/myworks/mercy-opportunities': ['POST'],
      '/api/app/myworks/mercy-opportunities/open': ['GET'],
      '/api/app/myworks/mercy-opportunities/recorded': ['GET'],
      '/api/app/myworks/mercy-opportunities/command': ['GET'],
      '/api/app/myworks/opportunity': ['GET'],
      '/api/app/myworks/volunteer-signups': ['GET', 'POST'],
      '/api/app/myworks/volunteer-signups/open': ['GET'],
      '/api/app/myworks/volunteer-reviews': ['POST'],
      '/api/app/myworks/volunteer-reviews/recorded': ['GET'],
      '/api/app/myworks/volunteer-reviews/open': ['GET'],
      '/api/app/myworks/charity-gifts/open': ['GET'],
      '/api/app/myworks/volunteer-reviews/command': ['GET'],
      '/api/app/myworks/volunteer-signups/command': ['GET'],
      '/api/app/myworks/volunteer-signup': ['GET'],
      '/api/app/myworks/volunteer-signup/cancel': ['POST'],
      '/api/app/myworks/volunteer-signup/cancel/command': ['GET'],
      '/api/app/artisan/workspace': ['GET'],
      '/api/app/artisan/workspace/open': ['GET'],
      '/api/app/artisan/assignments': ['GET', 'POST'],
      '/api/app/artisan/assignments/open': ['GET'],
      '/api/app/artisan/assignments/recorded': ['GET'],
      '/api/app/artisan/assignments/respond': ['GET', 'POST'],
      '/api/app/artisan/assignments/decline/command': ['GET'],
      '/api/app/artisan/assignments/help/command': ['GET'],
      '/api/app/artisan/assignments/owner-decline/command': ['GET'],
      '/api/app/artisan/assignments/owner-help/command': ['GET'],
      '/api/app/artisan/assignments/owner-decision': ['GET', 'POST'],
      '/api/app/artisan/times': ['GET', 'POST'],
      '/api/app/artisan/times/open': ['GET'],
      '/api/app/artisan/times/recorded': ['GET'],
      '/api/app/artisan/submissions': ['GET', 'POST'],
      '/api/app/artisan/submissions/open': ['GET'],
      '/api/app/artisan/submissions/queue': ['GET'],
      '/api/app/artisan/submission': ['GET'],
      '/api/app/artisan/reviews': ['GET', 'POST'],
      '/api/app/artisan/reviews/open': ['GET'],
      '/api/app/artisan/reviews/recorded': ['GET'],
      '/api/app/artisan/artifacts': ['GET', 'POST'],
      '/api/app/artisan/artifacts/recorded': ['GET'],
      '/api/app/artisan/artifacts/open': ['GET'],
      '/api/app/artisan/artifacts/publications': ['GET', 'POST'],
      '/api/app/artisan/artifacts/publications/open': ['GET'],
      '/api/app/artisan/artifacts/sandbox-orders/open': ['GET'],
      '/api/app/artisan/privacy-incidents/open': ['GET'],
      '/api/app/artisan/independent-arrangements/open': ['GET'],
      '/api/app/artisan/artifacts/publications/content-review': ['GET', 'POST'],
      '/api/app/artisan/artifacts/publications/approve': ['GET', 'POST'],
      '/api/app/artisan/artifacts/publications/catalog-approve': ['GET', 'POST'],
      '/api/app/artisan/artifacts/rights-clear': ['POST'],
      '/api/app/artisan/artifacts/rights-clear/command': ['GET'],
      '/api/app/artisan/review': ['GET'],
      '/api/app/artisan/assignment': ['GET'],
      '/api/app/artisan/time': ['GET'],
      '/api/app/artisan/helps': ['GET', 'POST'],
      '/api/app/artisan/helps/open': ['GET'],
      '/api/app/artisan/helps/recorded': ['GET'],
      '/api/app/artisan/helps/acknowledge': ['POST'],
      '/api/app/artisan/helps/acknowledge/command': ['GET'],
      '/api/app/artisan/help': ['GET'],
      '/api/app/artisan/schedules': ['GET', 'POST'],
      '/api/app/artisan/schedules/open': ['GET'],
      '/api/app/artisan/schedules/recorded': ['GET'],
      '/api/app/artisan/schedule': ['GET'],
      '/api/app/artisan/schedules/changes': ['GET', 'POST'],
      '/api/app/artisan/schedules/changes/open': ['GET'],
      '/api/app/artisan/schedules/changes/command': ['GET'],
      '/api/app/artisan/schedules/changes/recorded': ['GET'],
      '/api/app/artisan/schedules/change': ['GET'],
      '/api/app/artisan/profile': ['GET', 'POST'],
      '/api/app/artisan/profile/open': ['GET'],
      '/api/app/artisan/profile/recorded': ['GET'],
      '/api/app/artisan/assessments': ['GET', 'POST'],
      '/api/app/artisan/assessments/open': ['GET'],
      '/api/app/artisan/assessments/recorded': ['GET'],
      '/api/app/artisan/assessment': ['GET'],
      '/api/app/artisan/abilities': ['GET', 'POST'],
      '/api/app/artisan/abilities/open': ['GET'],
      '/api/app/artisan/abilities/recorded': ['GET'],
      '/api/app/artisan/ability': ['GET'],
      '/api/app/artisan/instructions': ['GET', 'POST'],
      '/api/app/artisan/instructions/steps/open': ['GET'],
      '/api/app/artisan/instructions/open': ['GET'],
      '/api/app/artisan/instructions/recorded': ['GET'],
      '/api/app/artisan/instructions/steps/recorded': ['GET'],
      '/api/app/artisan/instruction': ['GET'],
      '/api/app/artisan/assessments/submit': ['POST'],
      '/api/app/artisan/assessments/submit/command': ['GET'],
      '/api/app/artisan/instructions/publish': ['POST'],
      '/api/app/artisan/instructions/publish/command': ['GET'],
      '/api/app/artisan/skills/programs': ['GET', 'POST'],
      '/api/app/artisan/skills/programs/open': ['GET'],
      '/api/app/artisan/skills/programs/recorded': ['GET'],
      '/api/app/artisan/skills/program': ['GET'],
      '/api/app/artisan/skills/enrollments': ['GET', 'POST'],
      '/api/app/artisan/skills/enrollments/open': ['GET'],
      '/api/app/artisan/skills/enrollments/recorded': ['GET'],
      '/api/app/artisan/skills/enrollment': ['GET'],
      '/api/app/artisan/skills/modules': ['GET', 'POST'],
      '/api/app/artisan/skills/modules/open': ['GET'],
      '/api/app/artisan/skills/modules/recorded': ['GET'],
      '/api/app/artisan/skills/module': ['GET'],
      '/api/app/artisan/skills/progress': ['GET', 'POST'],
      '/api/app/artisan/skills/progress/open': ['GET'],
      '/api/app/artisan/skills/progress/recorded': ['GET'],
      '/api/app/artisan/skills/progress/item': ['GET'],
      '/api/app/artisan/independent-agreements': ['GET', 'POST'],
      '/api/app/artisan/independent-agreements/open': ['GET'],
      '/api/app/artisan/independent-agreements/recorded': ['GET'],
      '/api/app/artisan/independent-agreement': ['GET'],
      '/api/app/artisan/independent-agreements/catalog': ['GET', 'POST'],
      '/api/app/artisan/recognitions': ['GET', 'POST'],
      '/api/app/artisan/recognitions/open': ['GET'],
      '/api/app/artisan/recognitions/recorded': ['GET'],
      '/api/app/artisan/recognition': ['GET'],
      '/api/app/artisan/recognitions/consent': ['GET', 'POST'],
      '/api/app/artisan/portfolio': ['GET', 'POST'],
      '/api/app/artisan/portfolio/open': ['GET'],
      '/api/app/artisan/portfolio/recorded': ['GET'],
      '/api/app/artisan/portfolio/item': ['GET'],
      '/api/app/artisan/portfolio/consent': ['GET', 'POST'],
      '/api/app/artisan/benefits': ['GET', 'POST'],
      '/api/app/artisan/benefits/open': ['GET'],
      '/api/app/artisan/benefits/recorded': ['GET'],
      '/api/app/artisan/videos': ['POST'],
      '/api/app/artisan/videos/open': ['GET'],
      '/api/app/artisan/videos/recorded': ['GET'],
      '/api/app/artisan/videos/command': ['GET'],
      '/api/app/artisan/videos/grants': ['POST'],
      '/api/app/artisan/videos/grants/open': ['GET'],
      '/api/app/artisan/participants/open': ['GET'],
      '/api/app/artisan/videos/grants/recorded': ['GET'],
      '/api/app/artisan/videos/grants/command': ['GET'],
      '/api/app/artisan/benefit': ['GET'],
      '/api/app/artisan/benefits/referrals': ['GET', 'POST'],
      '/api/app/artisan/benefits/referrals/open': ['GET'],
      '/api/app/artisan/benefits/referrals/recorded': ['GET'],
      '/api/app/artisan/benefits/referral': ['GET'],
      '/api/app/artisan/support-grants': ['GET', 'POST'],
      '/api/app/artisan/support-grants/open': ['GET'],
      '/api/app/artisan/support-grants/recorded': ['GET'],
      '/api/app/artisan/support-grants/revoke': ['POST'],
      '/api/app/artisan/support-grants/revoke/command': ['GET'],
      '/api/app/artisan/support-grant': ['GET'],
      '/api/app/artisan/support-messages': ['GET', 'POST'],
      '/api/app/artisan/support-messages/open': ['GET'],
      '/api/app/artisan/support-messages/recorded': ['GET'],
      '/api/app/artisan/support-message': ['GET'],
      '/api/app/artisan/agreements': ['GET', 'POST'],
      '/api/app/artisan/agreements/open': ['GET'],
      '/api/app/artisan/agreements/recorded': ['GET'],
      '/api/app/artisan/earnings': ['GET', 'POST'],
      '/api/app/artisan/earnings/open': ['GET'],
      '/api/app/artisan/earnings/recorded': ['GET'],
      '/api/app/artisan/earnings/approve': ['GET', 'POST'],
      '/api/app/artisan/earnings/item': ['GET'],
      '/api/app/artisan/earnings/ledger': ['GET'],
      '/api/app/artisan/templates': ['GET', 'POST'],
      '/api/app/artisan/templates/open': ['GET'],
      '/api/app/artisan/templates/recorded': ['GET'],
      '/api/app/artisan/template': ['GET'],
      '/api/app/artisan/materials': ['GET', 'POST'],
      '/api/app/artisan/materials/open': ['GET'],
      '/api/app/artisan/materials/recorded': ['GET'],
      '/api/app/artisan/material': ['GET'],
      '/api/app/artisan/incidents': ['GET', 'POST'],
      '/api/app/artisan/incidents/open': ['GET'],
      '/api/app/artisan/incidents/recorded': ['GET'],
      '/api/app/artisan/incident': ['GET'],
      '/api/app/artisan/applications': ['GET', 'POST'],
      '/api/app/artisan/application': ['GET'],
      '/api/app/artisan/inquiry': ['GET', 'POST'],
      '/api/app/artisan/settlements': ['GET', 'POST'],
      '/api/app/artisan/settlements/open': ['GET'],
      '/api/app/artisan/settlements/recorded': ['GET'],
      '/api/app/artisan/settlement': ['GET'],
      '/api/app/artisan/progress': ['GET', 'POST'],
      '/api/app/artisan/progress/open': ['GET'],
      '/api/app/artisan/progress/recorded': ['GET'],
      '/api/app/artisan/progress/item': ['GET'],
      '/api/app/contractor/applications': ['GET', 'POST'],
      '/api/app/contractor/applications/open': ['GET'],
      '/api/app/contractor/applications/command': ['GET'],
      '/api/app/contractor/applications/recorded': ['GET'],
      '/api/app/contractor/application': ['GET'],
      '/api/app/contractor/storefronts': ['GET', 'POST'],
      '/api/app/contractor/storefronts/open': ['GET'],
      '/api/app/contractor/storefronts/command': ['GET'],
      '/api/app/contractor/storefronts/recorded': ['GET'],
      '/api/app/contractor/storefront': ['GET'],
      '/api/app/contractor/listings': ['GET', 'POST'],
      '/api/app/contractor/listings/open': ['GET'],
      '/api/app/contractor/listings/command': ['GET'],
      '/api/app/contractor/listings/recorded': ['GET'],
      '/api/app/contractor/listing': ['GET'],
      '/api/app/contractor/customizations': ['GET', 'POST'],
      '/api/app/contractor/customizations/open': ['GET'],
      '/api/app/contractor/customizations/command': ['GET'],
      '/api/app/contractor/customizations/recorded': ['GET'],
      '/api/app/contractor/customization': ['GET'],
      '/api/app/contractor/availabilities': ['GET', 'POST'],
      '/api/app/contractor/availabilities/open': ['GET'],
      '/api/app/contractor/availabilities/command': ['GET'],
      '/api/app/contractor/availabilities/recorded': ['GET'],
      '/api/app/contractor/availability': ['GET'],
      '/api/app/contractor/catalog': ['GET'],
      '/api/app/contractor/catalog/item': ['GET'],
      '/api/app/contractor/community-merchandise': ['GET'],
      '/api/app/contractor/community-merchandise/item': ['GET'],
      '/api/app/contractor/artists': ['GET'],
      '/api/app/contractor/seller': ['GET'],
      '/api/app/contractor/protections': ['GET'],
      '/api/app/verified/checks': ['GET', 'POST'],
      '/api/app/verified/checks/open': ['GET'],
      '/api/app/verified/checks/command': ['GET'],
      '/api/app/verified/checks/recorded': ['GET'],
      '/api/app/verified/check': ['GET'],
      '/api/app/verified/reviews': ['GET', 'POST'],
      '/api/app/verified/reviews/open': ['GET'],
      '/api/app/verified/reviews/command': ['GET'],
      '/api/app/verified/reviews/recorded': ['GET'],
      '/api/app/verified/review': ['GET'],
      '/api/app/verified/announcements': ['GET', 'POST'],
      '/api/app/verified/announcements/open': ['GET'],
      '/api/app/verified/announcements/command': ['GET'],
      '/api/app/verified/announcements/recorded': ['GET'],
      '/api/app/verified/announcement': ['GET'],
      '/api/app/accessibility/parish': ['GET'],
      '/api/app/accessibility/facts': ['POST'],
      '/api/app/accessibility/facts/command': ['GET'],
      '/api/app/accessibility/facts/recorded': ['GET'],
      '/api/app/accessibility/facts/open': ['GET'],
      '/api/app/accessibility/fact': ['GET'],
      '/api/app/accessibility/media': ['GET', 'POST'],
      '/api/app/accessibility/media/open': ['GET'],
      '/api/app/accessibility/media/command': ['GET'],
      '/api/app/accessibility/media/recorded': ['GET'],
      '/api/app/accessibility/requests': ['GET', 'POST'],
      '/api/app/accessibility/requests/open': ['GET'],
      '/api/app/accessibility/requests/command': ['GET'],
      '/api/app/accessibility/requests/recorded': ['GET'],
      '/api/app/accessibility/request': ['GET'],
      '/api/app/accessibility/parishes': ['GET'],
      '/api/app/accessibility/captions': ['GET'],
      '/api/app/accessibility/captions/open': ['GET'],
      '/api/app/safeguarding/reports': ['GET', 'POST'],
      '/api/app/safeguarding/reports/open': ['GET'],
      '/api/app/safeguarding/reports/command': ['GET'],
      '/api/app/safeguarding/reports/recorded': ['GET'],
      '/api/app/safeguarding/report': ['GET'],
      '/api/app/safeguarding/resources': ['GET', 'POST'],
      '/api/app/safeguarding/resources/open': ['GET'],
      '/api/app/safeguarding/resources/command': ['GET'],
      '/api/app/safeguarding/resources/recorded': ['GET'],
      '/api/app/safeguarding/resource': ['GET'],
      '/api/app/safeguarding/referrals': ['GET', 'POST'],
      '/api/app/safeguarding/referrals/open': ['GET'],
      '/api/app/safeguarding/referrals/command': ['GET'],
      '/api/app/safeguarding/referral': ['GET'],
      '/api/app/sacramental-records/custodians': ['GET', 'POST'],
      '/api/app/sacramental-records/custodians/open': ['GET'],
      '/api/app/sacramental-records/custodians/command': ['GET'],
      '/api/app/sacramental-records/custodians/recorded': ['GET'],
      '/api/app/sacramental-records/custodian': ['GET'],
      '/api/app/sacramental-records/requests': ['GET', 'POST'],
      '/api/app/sacramental-records/requests/open': ['GET'],
      '/api/app/sacramental-records/requests/command': ['GET'],
      '/api/app/sacramental-records/requests/recorded': ['GET'],
      '/api/app/sacramental-records/request': ['GET'],
      '/api/app/catholic-charities': ['GET', 'POST'],
      '/api/app/catholic-charities/open': ['GET'],
      '/api/app/catholic-charities/command': ['GET'],
      '/api/app/catholic-charities/recorded': ['GET'],
      '/api/app/catholic-charities/charity': ['GET'],
      '/api/app/catholic-charities/programs': ['GET', 'POST'],
      '/api/app/catholic-charities/programs/open': ['GET'],
      '/api/app/catholic-charities/programs/command': ['GET'],
      '/api/app/catholic-charities/programs/recorded': ['GET'],
      '/api/app/catholic-charities/program': ['GET'],
      '/api/app/catholic-charities/comparisons': ['GET', 'POST'],
      '/api/app/catholic-charities/comparisons/open': ['GET'],
      '/api/app/catholic-charities/comparisons/command': ['GET'],
      '/api/app/catholic-charities/comparisons/recorded': ['GET'],
      '/api/app/catholic-charities/comparison': ['GET'],
      '/api/app/catholic-charities/inquiries': ['GET', 'POST'],
      '/api/app/catholic-charities/inquiries/open': ['GET'],
      '/api/app/catholic-charities/inquiries/command': ['GET'],
      '/api/app/catholic-charities/inquiries/recorded': ['GET'],
      '/api/app/catholic-charities/inquiry': ['GET'],
      '/api/app/cyber-coach/modules': ['GET', 'POST'],
      '/api/app/cyber-coach/modules/open': ['GET'],
      '/api/app/cyber-coach/modules/command': ['GET'],
      '/api/app/cyber-coach/modules/recorded': ['GET'],
      '/api/app/cyber-coach/module': ['GET'],
      '/api/app/cyber-coach/guidance': ['GET', 'POST'],
      '/api/app/cyber-coach/guidance/open': ['GET'],
      '/api/app/cyber-coach/guidance/command': ['GET'],
      '/api/app/cyber-coach/guidance/recorded': ['GET'],
      '/api/app/cyber-coach/guide': ['GET'],
      '/api/app/cyber-coach/checks': ['GET', 'POST'],
      '/api/app/cyber-coach/checks/open': ['GET'],
      '/api/app/cyber-coach/checks/command': ['GET'],
      '/api/app/cyber-coach/checks/recorded': ['GET'],
      '/api/app/cyber-coach/check': ['GET'],
      '/api/app/support-toolkit/resources': ['GET', 'POST'],
      '/api/app/support-toolkit/resources/open': ['GET'],
      '/api/app/support-toolkit/resources/command': ['GET'],
      '/api/app/support-toolkit/resources/recorded': ['GET'],
      '/api/app/support-toolkit/resource': ['GET'],
      '/api/app/support-toolkit/guides': ['GET', 'POST'],
      '/api/app/support-toolkit/guides/open': ['GET'],
      '/api/app/support-toolkit/guides/command': ['GET'],
      '/api/app/support-toolkit/guides/recorded': ['GET'],
      '/api/app/support-toolkit/guide': ['GET'],
      '/api/app/support-toolkit/requests': ['GET', 'POST'],
      '/api/app/support-toolkit/requests/open': ['GET'],
      '/api/app/support-toolkit/requests/command': ['GET'],
      '/api/app/support-toolkit/requests/recorded': ['GET'],
      '/api/app/support-toolkit/request': ['GET'],
      '/api/app/volunteer/applications': ['GET', 'POST'],
      '/api/app/volunteer/applications/open': ['GET'],
      '/api/app/volunteer/applications/command': ['GET'],
      '/api/app/volunteer/applications/recorded': ['GET'],
      '/api/app/volunteer/application': ['GET'],
      '/api/app/volunteer/training': ['GET', 'POST'],
      '/api/app/volunteer/training/open': ['GET'],
      '/api/app/volunteer/training/command': ['GET'],
      '/api/app/volunteer/training/recorded': ['GET'],
      '/api/app/volunteer/module': ['GET'],
      '/api/app/volunteer/completions': ['GET', 'POST'],
      '/api/app/volunteer/completions/open': ['GET'],
      '/api/app/volunteer/completions/command': ['GET'],
      '/api/app/volunteer/completion': ['GET'],
      '/api/app/volunteer/notifications': ['GET', 'POST'],
      '/api/app/volunteer/notifications/open': ['GET'],
      '/api/app/volunteer/notifications/command': ['GET'],
      '/api/app/volunteer/notifications/recorded': ['GET'],
      '/api/app/volunteer/notification': ['GET'],
      '/api/app/fact-checker/claims': ['GET', 'POST'],
      '/api/app/fact-checker/claims/open': ['GET'],
      '/api/app/fact-checker/claims/command': ['GET'],
      '/api/app/fact-checker/claims/recorded': ['GET'],
      '/api/app/fact-checker/claim': ['GET'],
      '/api/app/fact-checker/sources': ['GET', 'POST'],
      '/api/app/fact-checker/sources/open': ['GET'],
      '/api/app/fact-checker/sources/command': ['GET'],
      '/api/app/fact-checker/sources/recorded': ['GET'],
      '/api/app/fact-checker/source': ['GET'],
      '/api/app/fact-checker/reviews': ['GET', 'POST'],
      '/api/app/fact-checker/reviews/open': ['GET'],
      '/api/app/fact-checker/reviews/command': ['GET'],
      '/api/app/fact-checker/review': ['GET'],
      '/api/app/ethics/projects': ['GET', 'POST'],
      '/api/app/ethics/projects/open': ['GET'],
      '/api/app/ethics/projects/command': ['GET'],
      '/api/app/ethics/projects/recorded': ['GET'],
      '/api/app/ethics/project': ['GET'],
      '/api/app/ethics/documents': ['GET', 'POST'],
      '/api/app/ethics/documents/open': ['GET'],
      '/api/app/ethics/documents/command': ['GET'],
      '/api/app/ethics/documents/recorded': ['GET'],
      '/api/app/ethics/document': ['GET'],
      '/api/app/ethics/comparisons': ['GET', 'POST'],
      '/api/app/ethics/comparisons/open': ['GET'],
      '/api/app/ethics/comparisons/command': ['GET'],
      '/api/app/ethics/comparisons/recorded': ['GET'],
      '/api/app/ethics/comparison': ['GET'],
      '/api/app/sacramental-scheduling/requests': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/requests/command': ['GET'],
      '/api/app/sacramental-scheduling/requests/recorded': ['GET'],
      '/api/app/sacramental-scheduling/appointment-requests/recorded': ['GET'],
      '/api/app/sacramental-scheduling/request': ['GET'],
      '/api/app/sacramental-scheduling/offerings': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/offerings/open': ['GET'],
      '/api/app/sacramental-scheduling/offerings/command': ['GET'],
      '/api/app/sacramental-scheduling/offerings/recorded': ['GET'],
      '/api/app/sacramental-scheduling/offering': ['GET'],
      '/api/app/sacramental-scheduling/preparation': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/preparation/command': ['GET'],
      '/api/app/sacramental-scheduling/item': ['GET'],
      '/api/app/sacramental-scheduling/offers': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/offers/open': ['GET'],
      '/api/app/sacramental-scheduling/offers/command': ['GET'],
      '/api/app/sacramental-scheduling/offers/recorded': ['GET'],
      '/api/app/sacramental-scheduling/offer': ['GET'],
      '/api/app/sacramental-scheduling/accept': ['POST'],
      '/api/app/sacramental-scheduling/accept/command': ['GET'],
      '/api/app/tribunal/cases': ['GET', 'POST'],
      '/api/app/tribunal/cases/open': ['GET'],
      '/api/app/tribunal/cases/command': ['GET'],
      '/api/app/tribunal/cases/recorded': ['GET'],
      '/api/app/tribunal/case': ['GET'],
      '/api/app/tribunal/grants': ['GET', 'POST'],
      '/api/app/tribunal/grants/open': ['GET'],
      '/api/app/tribunal/grants/command': ['GET'],
      '/api/app/tribunal/grants/recorded': ['GET'],
      '/api/app/tribunal/grant': ['GET'],
      '/api/app/tribunal/documents': ['GET', 'POST'],
      '/api/app/tribunal/documents/open': ['GET'],
      '/api/app/tribunal/documents/command': ['GET'],
      '/api/app/tribunal/documents/recorded': ['GET'],
      '/api/app/tribunal/document': ['GET'],
      '/api/app/tribunal/events': ['GET', 'POST'],
      '/api/app/tribunal/events/command': ['GET'],
      '/api/app/tribunal/events/recorded': ['GET'],
      '/api/app/tribunal/event': ['GET'],
      '/api/app/translation/sources': ['GET', 'POST'],
      '/api/app/translation/sources/open': ['GET'],
      '/api/app/translation/sources/command': ['GET'],
      '/api/app/translation/sources/recorded': ['GET'],
      '/api/app/translation/source': ['GET'],
      '/api/app/translation/projects': ['GET', 'POST'],
      '/api/app/translation/segments/open': ['GET'],
      '/api/app/translation/projects/open': ['GET'],
      '/api/app/translation/projects/command': ['GET'],
      '/api/app/translation/project': ['GET'],
      '/api/app/translation/segment': ['GET'],
      '/api/app/translation/terms': ['GET', 'POST'],
      '/api/app/translation/terms/open': ['GET'],
      '/api/app/translation/terms/command': ['GET'],
      '/api/app/translation/terms/recorded': ['GET'],
      '/api/app/translation/term': ['GET'],
      '/api/app/translation/issues': ['GET', 'POST'],
      '/api/app/translation/issues/command': ['GET'],
      '/api/app/translation/issue': ['GET'],
      '/api/app/translation/resolve': ['POST'],
      '/api/app/translation/resolve/command': ['GET'],
      '/api/app/healthcare-ethics/projects': ['GET', 'POST'],
      '/api/app/healthcare-ethics/projects/open': ['GET'],
      '/api/app/healthcare-ethics/projects/command': ['GET'],
      '/api/app/healthcare-ethics/projects/recorded': ['GET'],
      '/api/app/healthcare-ethics/project': ['GET'],
      '/api/app/healthcare-ethics/directives': ['GET', 'POST'],
      '/api/app/healthcare-ethics/directives/open': ['GET'],
      '/api/app/healthcare-ethics/directives/command': ['GET'],
      '/api/app/healthcare-ethics/directives/recorded': ['GET'],
      '/api/app/healthcare-ethics/directive': ['GET'],
      '/api/app/healthcare-ethics/findings': ['GET', 'POST'],
      '/api/app/healthcare-ethics/findings/open': ['GET'],
      '/api/app/healthcare-ethics/findings/command': ['GET'],
      '/api/app/healthcare-ethics/finding': ['GET'],
      '/api/app/ocia/topics': ['GET', 'POST'],
      '/api/app/ocia/topics/open': ['GET'],
      '/api/app/ocia/topics/command': ['GET'],
      '/api/app/ocia/topics/recorded': ['GET'],
      '/api/app/ocia/topic': ['GET'],
      '/api/app/ocia/programs': ['GET', 'POST'],
      '/api/app/ocia/programs/open': ['GET'],
      '/api/app/ocia/programs/command': ['GET'],
      '/api/app/ocia/programs/recorded': ['GET'],
      '/api/app/ocia/program': ['GET'],
      '/api/app/ocia/plans': ['GET', 'POST'],
      '/api/app/ocia/plans/open': ['GET'],
      '/api/app/ocia/plans/command': ['GET'],
      '/api/app/ocia/plans/recorded': ['GET'],
      '/api/app/ocia/plan': ['GET'],
      '/api/app/ocia/plans/clear': ['POST'],
      '/api/app/ocia/plans/clear/command': ['GET'],
      '/api/app/ocia/inquiries': ['GET', 'POST'],
      '/api/app/ocia/inquiries/open': ['GET'],
      '/api/app/ocia/inquiries/command': ['GET'],
      '/api/app/ocia/inquiries/recorded': ['GET'],
      '/api/app/ocia/inquiry': ['GET'],
      '/api/app/assistance-triage/requests': ['GET', 'POST'],
      '/api/app/assistance-triage/requests/open': ['GET'],
      '/api/app/assistance-triage/requests/command': ['GET'],
      '/api/app/assistance-triage/requests/recorded': ['GET'],
      '/api/app/assistance-triage/request': ['GET'],
      '/api/app/assistance-triage/ministries': ['GET', 'POST'],
      '/api/app/assistance-triage/ministries/open': ['GET'],
      '/api/app/assistance-triage/ministries/command': ['GET'],
      '/api/app/assistance-triage/ministries/recorded': ['GET'],
      '/api/app/assistance-triage/ministry': ['GET'],
      '/api/app/assistance-triage/decisions': ['GET', 'POST'],
      '/api/app/assistance-triage/decisions/open': ['GET'],
      '/api/app/assistance-triage/decisions/command': ['GET'],
      '/api/app/assistance-triage/decisions/recorded': ['GET'],
      '/api/app/assistance-triage/decision': ['GET'],
      '/api/app/assistance-triage/referrals': ['GET', 'POST'],
      '/api/app/assistance-triage/referrals/open': ['GET'],
      '/api/app/assistance-triage/referrals/command': ['GET'],
      '/api/app/assistance-triage/referrals/recorded': ['GET'],
      '/api/app/assistance-triage/referral': ['GET'],
      '/api/app/assistance-triage/referrals/decide': ['POST'],
      '/api/app/assistance-triage/referrals/decide/command': ['GET'],
      '/api/app/disability-accommodation/profiles': ['GET', 'POST'],
      '/api/app/disability-accommodation/profiles/open': ['GET'],
      '/api/app/disability-accommodation/profiles/command': ['GET'],
      '/api/app/disability-accommodation/profiles/recorded': ['GET'],
      '/api/app/disability-accommodation/profile': ['GET'],
      '/api/app/disability-accommodation/requests': ['GET', 'POST'],
      '/api/app/disability-accommodation/requests/open': ['GET'],
      '/api/app/disability-accommodation/requests/command': ['GET'],
      '/api/app/disability-accommodation/requests/recorded': ['GET'],
      '/api/app/disability-accommodation/request': ['GET'],
      '/api/app/disability-accommodation/plans': ['GET', 'POST'],
      '/api/app/disability-accommodation/plans/open': ['GET'],
      '/api/app/disability-accommodation/plans/command': ['GET'],
      '/api/app/disability-accommodation/plans/recorded': ['GET'],
      '/api/app/disability-accommodation/plan': ['GET'],
      '/api/app/disability-accommodation/appeals': ['POST'],
      '/api/app/disability-accommodation/appeals/command': ['GET'],
      '/api/app/disability-accommodation/resources': ['GET', 'POST'],
      '/api/app/disability-accommodation/resources/open': ['GET'],
      '/api/app/disability-accommodation/resources/command': ['GET'],
      '/api/app/disability-accommodation/resources/recorded': ['GET'],
      '/api/app/disability-accommodation/resource': ['GET'],
      '/api/app/financial-integrity/batches': ['GET', 'POST'],
      '/api/app/financial-integrity/batches/command': ['GET'],
      '/api/app/financial-integrity/batch': ['GET'],
      '/api/app/financial-integrity/reports': ['GET', 'POST'],
      '/api/app/financial-integrity/reports/command': ['GET'],
      '/api/app/financial-integrity/report': ['GET'],
      '/api/app/financial-integrity/anomalies': ['GET', 'POST'],
      '/api/app/financial-integrity/anomalies/open': ['GET'],
      '/api/app/financial-integrity/anomalies/command': ['GET'],
      '/api/app/financial-integrity/anomalies/recorded': ['GET'],
      '/api/app/financial-integrity/anomaly': ['GET'],
      '/api/app/financial-integrity/anomalies/resolve': ['POST'],
      '/api/app/financial-integrity/anomalies/resolve/command': ['GET'],
      '/api/app/financial-integrity/funds': ['GET', 'POST'],
      '/api/app/financial-integrity/funds/open': ['GET'],
      '/api/app/financial-integrity/funds/command': ['GET'],
      '/api/app/financial-integrity/funds/recorded': ['GET'],
      '/api/app/financial-integrity/fund': ['GET'],
      '/api/app/financial-integrity/fund/activity': ['GET'],
      '/api/app/ecumenical-research/projects': ['GET', 'POST'],
      '/api/app/ecumenical-research/projects/open': ['GET'],
      '/api/app/ecumenical-research/projects/command': ['GET'],
      '/api/app/ecumenical-research/projects/recorded': ['GET'],
      '/api/app/ecumenical-research/project': ['GET'],
      '/api/app/ecumenical-research/sources': ['GET', 'POST'],
      '/api/app/ecumenical-research/sources/open': ['GET'],
      '/api/app/ecumenical-research/sources/command': ['GET'],
      '/api/app/ecumenical-research/sources/recorded': ['GET'],
      '/api/app/ecumenical-research/source': ['GET'],
      '/api/app/ecumenical-research/reviews': ['GET', 'POST'],
      '/api/app/ecumenical-research/reviews/open': ['GET'],
      '/api/app/ecumenical-research/reviews/command': ['GET'],
      '/api/app/ecumenical-research/review': ['GET'],
      '/api/app/ai-literacy/courses': ['GET', 'POST'],
      '/api/app/ai-literacy/courses/open': ['GET'],
      '/api/app/ai-literacy/courses/command': ['GET'],
      '/api/app/ai-literacy/courses/recorded': ['GET'],
      '/api/app/ai-literacy/course': ['GET'],
      '/api/app/ai-literacy/lessons': ['GET', 'POST'],
      '/api/app/ai-literacy/lessons/open': ['GET'],
      '/api/app/ai-literacy/lessons/command': ['GET'],
      '/api/app/ai-literacy/lessons/recorded': ['GET'],
      '/api/app/ai-literacy/lesson': ['GET'],
      '/api/app/ai-literacy/exercises': ['GET', 'POST'],
      '/api/app/ai-literacy/exercises/open': ['GET'],
      '/api/app/ai-literacy/exercises/command': ['GET'],
      '/api/app/ai-literacy/exercises/recorded': ['GET'],
      '/api/app/ai-literacy/exercise': ['GET'],
      '/api/app/ai-literacy/attempts': ['GET', 'POST'],
      '/api/app/ai-literacy/attempts/open': ['GET'],
      '/api/app/ai-literacy/attempts/command': ['GET'],
      '/api/app/ai-literacy/attempts/recorded': ['GET'],
      '/api/app/ai-literacy/attempt': ['GET'],
      '/api/app/institute-knowledge/institutes': ['GET', 'POST'],
      '/api/app/institute-knowledge/institutes/open': ['GET'],
      '/api/app/institute-knowledge/institutes/command': ['GET'],
      '/api/app/institute-knowledge/institutes/recorded': ['GET'],
      '/api/app/institute-knowledge/institute': ['GET'],
      '/api/app/institute-knowledge/collections': ['GET', 'POST'],
      '/api/app/institute-knowledge/collections/open': ['GET'],
      '/api/app/institute-knowledge/collections/command': ['GET'],
      '/api/app/institute-knowledge/collections/recorded': ['GET'],
      '/api/app/institute-knowledge/collection': ['GET'],
      '/api/app/institute-knowledge/records': ['GET', 'POST'],
      '/api/app/institute-knowledge/records/open': ['GET'],
      '/api/app/institute-knowledge/records/command': ['GET'],
      '/api/app/institute-knowledge/records/recorded': ['GET'],
      '/api/app/institute-knowledge/records/restricted/command': ['GET'],
      '/api/app/institute-knowledge/record': ['GET'],
      '/api/app/institute-knowledge/contributions': ['GET', 'POST'],
      '/api/app/institute-knowledge/contributions/open': ['GET'],
      '/api/app/institute-knowledge/contributions/command': ['GET'],
      '/api/app/institute-knowledge/contributions/recorded': ['GET'],
      '/api/app/institute-knowledge/contribution': ['GET'],
      '/api/app/institute-knowledge/preservation': ['GET', 'POST'],
      '/api/app/institute-knowledge/preservation/command': ['GET'],
      '/api/app/institute-knowledge/preservation/recorded': ['GET'],
      '/api/app/institute-knowledge/event': ['GET'],
      '/api/app/crisis-coordination/reports': ['GET', 'POST'],
      '/api/app/crisis-coordination/reports/open': ['GET'],
      '/api/app/crisis-coordination/reports/command': ['GET'],
      '/api/app/crisis-coordination/reports/recorded': ['GET'],
      '/api/app/crisis-coordination/report': ['GET'],
      '/api/app/crisis-coordination/incidents': ['GET', 'POST'],
      '/api/app/crisis-coordination/incidents/command': ['GET'],
      '/api/app/crisis-coordination/incident': ['GET'],
      '/api/app/crisis-coordination/alerts': ['GET', 'POST'],
      '/api/app/crisis-coordination/alerts/open': ['GET'],
      '/api/app/crisis-coordination/alerts/command': ['GET'],
      '/api/app/crisis-coordination/alert': ['GET'],
      '/api/app/crisis-coordination/tasks': ['GET', 'POST'],
      '/api/app/crisis-coordination/tasks/open': ['GET'],
      '/api/app/crisis-coordination/tasks/command': ['GET'],
      '/api/app/crisis-coordination/task': ['GET'],
      '/api/app/clergy-office/offices': ['GET', 'POST'],
      '/api/app/clergy-office/offices/open': ['GET'],
      '/api/app/clergy-office/offices/command': ['GET'],
      '/api/app/clergy-office/offices/recorded': ['GET'],
      '/api/app/clergy-office/office': ['GET'],
      '/api/app/clergy-office/appointments': ['GET', 'POST'],
      '/api/app/clergy-office/appointments/open': ['GET'],
      '/api/app/clergy-office/appointments/command': ['GET'],
      '/api/app/clergy-office/appointments/recorded': ['GET'],
      '/api/app/clergy-office/appointment': ['GET'],
      '/api/app/clergy-office/offers': ['GET', 'POST'],
      '/api/app/clergy-office/offers/open': ['GET'],
      '/api/app/clergy-office/offers/command': ['GET'],
      '/api/app/clergy-office/offers/recorded': ['GET'],
      '/api/app/clergy-office/offer': ['GET'],
      '/api/app/clergy-office/accept': ['POST'],
      '/api/app/clergy-office/accept/command': ['GET'],
      '/api/app/clergy-office/correspondence': ['GET', 'POST'],
      '/api/app/clergy-office/correspondence/open': ['GET'],
      '/api/app/clergy-office/correspondence/command': ['GET'],
      '/api/app/clergy-office/correspondence/recorded': ['GET'],
      '/api/app/clergy-office/item': ['GET'],
      '/api/app/clergy-office/drafts': ['GET', 'POST'],
      '/api/app/clergy-office/drafts/open': ['GET'],
      '/api/app/clergy-office/drafts/command': ['GET'],
      '/api/app/clergy-office/draft': ['GET'],
      '/api/app/clergy-office/tasks': ['GET', 'POST'],
      '/api/app/clergy-office/tasks/open': ['GET'],
      '/api/app/clergy-office/tasks/command': ['GET'],
      '/api/app/clergy-office/tasks/recorded': ['GET'],
      '/api/app/clergy-office/task': ['GET'],
      '/api/app/seminary-formation/programs': ['GET', 'POST'],
      '/api/app/seminary-formation/programs/open': ['GET'],
      '/api/app/seminary-formation/programs/command': ['GET'],
      '/api/app/seminary-formation/programs/recorded': ['GET'],
      '/api/app/seminary-formation/program': ['GET'],
      '/api/app/seminary-formation/enrollments': ['GET', 'POST'],
      '/api/app/seminary-formation/enrollments/open': ['GET'],
      '/api/app/seminary-formation/enrollments/command': ['GET'],
      '/api/app/seminary-formation/enrollments/recorded': ['GET'],
      '/api/app/seminary-formation/enrollment': ['GET'],
      '/api/app/seminary-formation/modules': ['GET', 'POST'],
      '/api/app/seminary-formation/modules/open': ['GET'],
      '/api/app/seminary-formation/modules/command': ['GET'],
      '/api/app/seminary-formation/modules/recorded': ['GET'],
      '/api/app/seminary-formation/module': ['GET'],
      '/api/app/seminary-formation/assignments': ['GET', 'POST'],
      '/api/app/seminary-formation/assignments/open': ['GET'],
      '/api/app/seminary-formation/assignments/command': ['GET'],
      '/api/app/seminary-formation/assignments/recorded': ['GET'],
      '/api/app/seminary-formation/assignment': ['GET'],
      '/api/app/seminary-formation/submissions': ['GET', 'POST'],
      '/api/app/seminary-formation/submissions/open': ['GET'],
      '/api/app/seminary-formation/submissions/command': ['GET'],
      '/api/app/seminary-formation/submission': ['GET'],
      '/api/app/seminary-formation/reviews': ['GET', 'POST'],
      '/api/app/seminary-formation/reviews/open': ['GET'],
      '/api/app/seminary-formation/reviews/command': ['GET'],
      '/api/app/seminary-formation/review': ['GET'],
      '/api/app/seminary-formation/resources': ['GET', 'POST'],
      '/api/app/seminary-formation/resources/open': ['GET'],
      '/api/app/seminary-formation/resources/command': ['GET'],
      '/api/app/seminary-formation/resources/recorded': ['GET'],
      '/api/app/seminary-formation/resource': ['GET'],
      '/api/app/archive-verification/archives': ['GET', 'POST'],
      '/api/app/archive-verification/archives/open': ['GET'],
      '/api/app/archive-verification/archives/command': ['GET'],
      '/api/app/archive-verification/archives/recorded': ['GET'],
      '/api/app/archive-verification/archive': ['GET'],
      '/api/app/archive-verification/documents': ['GET', 'POST'],
      '/api/app/archive-verification/documents/open': ['GET'],
      '/api/app/archive-verification/documents/command': ['GET'],
      '/api/app/archive-verification/documents/recorded': ['GET'],
      '/api/app/archive-verification/document': ['GET'],
      '/api/app/archive-verification/segments': ['GET', 'POST'],
      '/api/app/archive-verification/segments/open': ['GET'],
      '/api/app/archive-verification/segments/command': ['GET'],
      '/api/app/archive-verification/segments/recorded': ['GET'],
      '/api/app/archive-verification/segment': ['GET'],
      '/api/app/archive-verification/verify': ['POST'],
      '/api/app/archive-verification/reviews/open': ['GET'],
      '/api/app/archive-verification/verify/command': ['GET'],
      '/api/app/archive-verification/review': ['GET'],
      '/api/app/archive-verification/inconsistencies': ['GET', 'POST'],
      '/api/app/archive-verification/inconsistencies/open': ['GET'],
      '/api/app/archive-verification/inconsistencies/command': ['GET'],
      '/api/app/archive-verification/inconsistency': ['GET'],
      '/api/app/archive-verification/classify': ['POST'],
      '/api/app/archive-verification/classify/command': ['GET'],
      '/api/app/heritage-preservation/sites': ['GET', 'POST'],
      '/api/app/heritage-preservation/sites/command': ['GET'],
      '/api/app/heritage-preservation/sites/recorded': ['GET'],
      '/api/app/heritage-preservation/sites/open': ['GET'],
      '/api/app/heritage-preservation/site': ['GET'],
      '/api/app/heritage-preservation/artifacts': ['GET', 'POST'],
      '/api/app/heritage-preservation/artifacts/command': ['GET'],
      '/api/app/heritage-preservation/artifacts/recorded': ['GET'],
      '/api/app/heritage-preservation/artifacts/open': ['GET'],
      '/api/app/heritage-preservation/artifact': ['GET'],
      '/api/app/heritage-preservation/needs': ['GET', 'POST'],
      '/api/app/heritage-preservation/needs/command': ['GET'],
      '/api/app/heritage-preservation/needs/recorded': ['GET'],
      '/api/app/heritage-preservation/needs/open': ['GET'],
      '/api/app/heritage-preservation/need': ['GET'],
      '/api/app/heritage-preservation/transition': ['GET', 'POST'],
      '/api/app/heritage-preservation/transitions/open': ['GET'],
      '/api/app/heritage-preservation/transition/command': ['GET'],
      '/api/app/heritage-preservation/inventories': ['GET', 'POST'],
      '/api/app/heritage-preservation/inventories/command': ['GET'],
      '/api/app/heritage-preservation/inventories/recorded': ['GET'],
      '/api/app/heritage-preservation/inventories/open': ['GET'],
      '/api/app/heritage-preservation/inventory': ['GET'],
      '/api/app/heritage-preservation/entries': ['GET', 'POST'],
      '/api/app/heritage-preservation/entries/command': ['GET'],
      '/api/app/heritage-preservation/entries/recorded': ['GET'],
      '/api/app/heritage-preservation/entries/open': ['GET'],
      '/api/app/heritage-preservation/entry': ['GET'],
      '/api/app/curial-drafting/matters': ['GET', 'POST'],
      '/api/app/curial-drafting/matters/command': ['GET'],
      '/api/app/curial-drafting/matters/recorded': ['GET'],
      '/api/app/curial-drafting/matters/open': ['GET'],
      '/api/app/curial-drafting/matter': ['GET'],
      '/api/app/curial-drafting/drafts': ['GET', 'POST'],
      '/api/app/curial-drafting/drafts/command': ['GET'],
      '/api/app/curial-drafting/drafts/open': ['GET'],
      '/api/app/curial-drafting/draft': ['GET'],
      '/api/app/curial-drafting/revisions': ['GET', 'POST'],
      '/api/app/curial-drafting/revisions/command': ['GET'],
      '/api/app/curial-drafting/revisions/recorded': ['GET'],
      '/api/app/curial-drafting/revisions/open': ['GET'],
      '/api/app/curial-drafting/revision': ['GET'],
      '/api/app/curial-drafting/precedents': ['GET', 'POST'],
      '/api/app/curial-drafting/precedents/command': ['GET'],
      '/api/app/curial-drafting/precedents/recorded': ['GET'],
      '/api/app/curial-drafting/precedents/open': ['GET'],
      '/api/app/curial-drafting/precedent': ['GET'],
      '/api/app/curial-drafting/findings': ['GET', 'POST'],
      '/api/app/curial-drafting/findings/command': ['GET'],
      '/api/app/curial-drafting/findings/recorded': ['GET'],
      '/api/app/curial-drafting/findings/open': ['GET'],
      '/api/app/curial-drafting/finding': ['GET'],
      '/api/app/curial-drafting/resolve': ['POST'],
      '/api/app/curial-drafting/resolve/command': ['GET'],
      '/api/app/archive-rights/works': ['GET', 'POST'],
      '/api/app/archive-rights/works/command': ['GET'],
      '/api/app/archive-rights/works/recorded': ['GET'],
      '/api/app/archive-rights/works/open': ['GET'],
      '/api/app/archive-rights/work': ['GET'],
      '/api/app/archive-rights/assertions': ['GET', 'POST'],
      '/api/app/archive-rights/assertions/command': ['GET'],
      '/api/app/archive-rights/assertion': ['GET'],
      '/api/app/archive-rights/evidence': ['GET', 'POST'],
      '/api/app/archive-rights/evidence/command': ['GET'],
      '/api/app/archive-rights/evidence/recorded': ['GET'],
      '/api/app/archive-rights/evidence/open': ['GET'],
      '/api/app/archive-rights/record': ['GET'],
      '/api/app/archive-rights/review': ['POST'],
      '/api/app/archive-rights/review/command': ['GET'],
      '/api/app/archive-rights/permissions': ['GET', 'POST'],
      '/api/app/archive-rights/permissions/command': ['GET'],
      '/api/app/archive-rights/permissions/recorded': ['GET'],
      '/api/app/archive-rights/permissions/open': ['GET'],
      '/api/app/archive-rights/permission': ['GET'],
      '/api/app/archive-rights/messages': ['GET', 'POST'],
      '/api/app/archive-rights/messages/command': ['GET'],
      '/api/app/archive-rights/messages/recorded': ['GET'],
      '/api/app/archive-rights/message': ['GET'],
      '/api/app/archive-rights/decide': ['POST'],
      '/api/app/archive-rights/decide/command': ['GET'],
      '/api/app/archive-rights/licenses': ['GET', 'POST'],
      '/api/app/archive-rights/licenses/command': ['GET'],
      '/api/app/archive-rights/licenses/recorded': ['GET'],
      '/api/app/archive-rights/licenses/open': ['GET'],
      '/api/app/archive-rights/license': ['GET'],
      '/api/app/archive-rights/terms': ['GET', 'POST'],
      '/api/app/archive-rights/terms/command': ['GET'],
      '/api/app/archive-rights/terms/recorded': ['GET'],
      '/api/app/archive-rights/terms/open': ['GET'],
      '/api/app/archive-rights/term': ['GET'],
      '/api/app/archive-rights/checks': ['GET', 'POST'],
      '/api/app/archive-rights/checks/command': ['GET'],
      '/api/app/archive-rights/checks/recorded': ['GET'],
      '/api/app/archive-rights/checks/open': ['GET'],
      '/api/app/archive-rights/check': ['GET'],
      '/api/app/appointment-dossiers/dossiers/open': ['GET'],
      '/api/app/appointment-dossiers/dossiers': ['GET', 'POST'],
      '/api/app/appointment-dossiers/dossiers/command': ['GET'],
      '/api/app/appointment-dossiers/dossiers/recorded': ['GET'],
      '/api/app/appointment-dossiers/dossier': ['GET'],
      '/api/app/appointment-dossiers/documents': ['GET', 'POST'],
      '/api/app/appointment-dossiers/documents/open': ['GET'],
      '/api/app/appointment-dossiers/documents/command': ['GET'],
      '/api/app/appointment-dossiers/document': ['GET'],
      '/api/app/appointment-dossiers/grants/open': ['GET'],
      '/api/app/appointment-dossiers/grants': ['GET', 'POST'],
      '/api/app/appointment-dossiers/grants/command': ['GET'],
      '/api/app/appointment-dossiers/grants/recorded': ['GET'],
      '/api/app/appointment-dossiers/grant': ['GET'],
      '/api/app/appointment-dossiers/requirement-sets': ['GET', 'POST'],
      '/api/app/appointment-dossiers/requirement-sets/command': ['GET'],
      '/api/app/appointment-dossiers/requirement-sets/recorded': ['GET'],
      '/api/app/appointment-dossiers/requirement-sets/open': ['GET'],
      '/api/app/appointment-dossiers/requirement-set': ['GET'],
      '/api/app/appointment-dossiers/findings': ['GET', 'POST'],
      '/api/app/appointment-dossiers/findings/command': ['GET'],
      '/api/app/appointment-dossiers/findings/open': ['GET'],
      '/api/app/appointment-dossiers/finding': ['GET'],
      '/api/app/appointment-dossiers/stages': ['GET', 'POST'],
      '/api/app/appointment-dossiers/stages/command': ['GET'],
      '/api/app/appointment-dossiers/stages/open': ['GET'],
      '/api/app/appointment-dossiers/stage': ['GET'],
      '/api/app/appointment-dossiers/transitions': ['GET', 'POST'],
      '/api/app/appointment-dossiers/transitions/command': ['GET'],
      '/api/app/appointment-dossiers/transition': ['GET'],
      '/api/app/appointment-dossiers/queue': ['GET'],
      '/api/app/synodal-consultation/consultations': ['GET', 'POST'],
      '/api/app/synodal-consultation/consultations/command': ['GET'],
      '/api/app/synodal-consultation/consultations/recorded': ['GET'],
      '/api/app/synodal-consultation/consultations/open': ['GET'],
      '/api/app/synodal-consultation/consultation': ['GET'],
      '/api/app/synodal-consultation/grants': ['GET', 'POST'],
      '/api/app/synodal-consultation/grants/command': ['GET'],
      '/api/app/synodal-consultation/grants/recorded': ['GET'],
      '/api/app/synodal-consultation/grants/open': ['GET'],
      '/api/app/synodal-consultation/grant': ['GET'],
      '/api/app/synodal-consultation/responses': ['GET', 'POST'],
      '/api/app/synodal-consultation/responses/command': ['GET'],
      '/api/app/synodal-consultation/responses/recorded': ['GET'],
      '/api/app/synodal-consultation/responses/open': ['GET'],
      '/api/app/synodal-consultation/response': ['GET'],
      '/api/app/synodal-consultation/withdraw': ['POST'],
      '/api/app/synodal-consultation/withdraw/command': ['GET'],
      '/api/app/synodal-consultation/materials': ['GET', 'POST'],
      '/api/app/synodal-consultation/materials/command': ['GET'],
      '/api/app/synodal-consultation/materials/recorded': ['GET'],
      '/api/app/synodal-consultation/materials/open': ['GET'],
      '/api/app/synodal-consultation/material': ['GET'],
      '/api/app/synodal-consultation/progress': ['GET', 'POST'],
      '/api/app/synodal-consultation/progress/command': ['GET'],
      '/api/app/synodal-consultation/progress/open': ['GET'],
      '/api/app/synodal-consultation/progress-record': ['GET'],
      '/api/app/synodal-consultation/synthesis': ['GET', 'POST'],
      '/api/app/synodal-consultation/synthesis/command': ['GET'],
      '/api/app/synodal-consultation/themes/open': ['GET'],
      '/api/app/synodal-consultation/synthesis/open': ['GET'],
      '/api/app/synodal-consultation/synthesis-run': ['GET'],
      '/api/app/synodal-consultation/approve': ['POST'],
      '/api/app/synodal-consultation/approve/command': ['GET'],
      '/api/app/canon-law/sources': ['GET', 'POST'],
      '/api/app/canon-law/sources/command': ['GET'],
      '/api/app/canon-law/sources/recorded': ['GET'],
      '/api/app/canon-law/sources/open': ['GET'],
      '/api/app/canon-law/source': ['GET'],
      '/api/app/canon-law/provisions': ['GET', 'POST'],
      '/api/app/canon-law/provisions/command': ['GET'],
      '/api/app/canon-law/provisions/recorded': ['GET'],
      '/api/app/canon-law/provisions/open': ['GET'],
      '/api/app/canon-law/provision': ['GET'],
      '/api/app/canon-law/search': ['GET', 'POST'],
      '/api/app/canon-law/search/command': ['GET'],
      '/api/app/canon-law/search/recorded': ['GET'],
      '/api/app/canon-law/search/open': ['GET'],
      '/api/app/canon-law/search-run': ['GET'],
      '/api/app/canon-law/jurisprudence': ['GET', 'POST'],
      '/api/app/canon-law/jurisprudence/command': ['GET'],
      '/api/app/canon-law/jurisprudence/recorded': ['GET'],
      '/api/app/canon-law/jurisprudence/open': ['GET'],
      '/api/app/canon-law/decision': ['GET'],
      '/api/app/canon-law/matters': ['GET', 'POST'],
      '/api/app/canon-law/matters/command': ['GET'],
      '/api/app/canon-law/matters/recorded': ['GET'],
      '/api/app/canon-law/matters/open': ['GET'],
      '/api/app/canon-law/matter': ['GET'],
      '/api/app/canon-law/flags': ['GET', 'POST'],
      '/api/app/canon-law/flags/command': ['GET'],
      '/api/app/canon-law/flags/recorded': ['GET'],
      '/api/app/canon-law/flags/open': ['GET'],
      '/api/app/canon-law/flag': ['GET'],
      '/api/app/canon-law/dispose': ['POST'],
      '/api/app/canon-law/dispose/command': ['GET'],
      '/api/app/homily-research/editions': ['GET', 'POST'],
      '/api/app/homily-research/editions/command': ['GET'],
      '/api/app/homily-research/editions/recorded': ['GET'],
      '/api/app/homily-research/editions/open': ['GET'],
      '/api/app/homily-research/edition': ['GET'],
      '/api/app/homily-research/passages': ['GET', 'POST'],
      '/api/app/homily-research/passages/command': ['GET'],
      '/api/app/homily-research/passages/recorded': ['GET'],
      '/api/app/homily-research/passages/open': ['GET'],
      '/api/app/homily-research/passage': ['GET'],
      '/api/app/homily-research/scripture-search': ['GET'],
      '/api/app/homily-research/works': ['GET', 'POST'],
      '/api/app/homily-research/works/command': ['GET'],
      '/api/app/homily-research/works/recorded': ['GET'],
      '/api/app/homily-research/works/open': ['GET'],
      '/api/app/homily-research/work': ['GET'],
      '/api/app/homily-research/patristic-passages': ['GET', 'POST'],
      '/api/app/homily-research/patristic-passages/command': ['GET'],
      '/api/app/homily-research/patristic-passages/recorded': ['GET'],
      '/api/app/homily-research/patristic-passages/open': ['GET'],
      '/api/app/homily-research/patristic-passage': ['GET'],
      '/api/app/homily-research/patristics-search': ['GET'],
      '/api/app/homily-research/context': ['GET', 'POST'],
      '/api/app/homily-research/context/command': ['GET'],
      '/api/app/homily-research/context/recorded': ['GET'],
      '/api/app/homily-research/context/open': ['GET'],
      '/api/app/homily-research/context-entry': ['GET'],
      '/api/app/homily-research/packets': ['GET', 'POST'],
      '/api/app/homily-research/packets/command': ['GET'],
      '/api/app/homily-research/packets/recorded': ['GET'],
      '/api/app/homily-research/packets/open': ['GET'],
      '/api/app/homily-research/packet': ['GET'],
      '/api/app/liturgical-rubrics/norms': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/norms/command': ['GET'],
      '/api/app/liturgical-rubrics/norms/recorded': ['GET'],
      '/api/app/liturgical-rubrics/norms/open': ['GET'],
      '/api/app/liturgical-rubrics/norm': ['GET'],
      '/api/app/liturgical-rubrics/passages': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/passages/command': ['GET'],
      '/api/app/liturgical-rubrics/passages/recorded': ['GET'],
      '/api/app/liturgical-rubrics/passages/open': ['GET'],
      '/api/app/liturgical-rubrics/passage': ['GET'],
      '/api/app/liturgical-rubrics/search': ['GET'],
      '/api/app/liturgical-rubrics/applicability': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/applicability/command': ['GET'],
      '/api/app/liturgical-rubrics/applicability/recorded': ['GET'],
      '/api/app/liturgical-rubrics/applicability/open': ['GET'],
      '/api/app/liturgical-rubrics/run': ['GET'],
      '/api/app/liturgical-rubrics/confirm': ['POST'],
      '/api/app/liturgical-rubrics/confirm/command': ['GET'],
      '/api/app/liturgical-rubrics/plans': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/plans/command': ['GET'],
      '/api/app/liturgical-rubrics/plans/recorded': ['GET'],
      '/api/app/liturgical-rubrics/plans/open': ['GET'],
      '/api/app/liturgical-rubrics/plan': ['GET'],
      '/api/app/liturgical-rubrics/items': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/items/command': ['GET'],
      '/api/app/liturgical-rubrics/items/recorded': ['GET'],
      '/api/app/liturgical-rubrics/items/open': ['GET'],
      '/api/app/liturgical-rubrics/item': ['GET'],
      '/api/app/liturgical-rubrics/approve': ['POST'],
      '/api/app/liturgical-rubrics/approve/command': ['GET'],
      '/api/app/sacred-music/works': ['GET', 'POST'],
      '/api/app/sacred-music/works/command': ['GET'],
      '/api/app/sacred-music/works/recorded': ['GET'],
      '/api/app/sacred-music/works/open': ['GET'],
      '/api/app/sacred-music/work': ['GET'],
      '/api/app/sacred-music/plans': ['GET', 'POST'],
      '/api/app/sacred-music/plans/command': ['GET'],
      '/api/app/sacred-music/plans/recorded': ['GET'],
      '/api/app/sacred-music/plans/open': ['GET'],
      '/api/app/sacred-music/plan': ['GET'],
      '/api/app/sacred-music/resources': ['GET', 'POST'],
      '/api/app/sacred-music/resources/command': ['GET'],
      '/api/app/sacred-music/resources/recorded': ['GET'],
      '/api/app/sacred-music/resources/open': ['GET'],
      '/api/app/sacred-music/resource': ['GET'],
      '/api/app/sacred-music/ensembles': ['GET', 'POST'],
      '/api/app/sacred-music/ensembles/command': ['GET'],
      '/api/app/sacred-music/ensembles/recorded': ['GET'],
      '/api/app/sacred-music/ensembles/open': ['GET'],
      '/api/app/sacred-music/ensemble': ['GET'],
      '/api/app/sacred-music/rehearsals': ['GET', 'POST'],
      '/api/app/sacred-music/rehearsals/command': ['GET'],
      '/api/app/sacred-music/rehearsals/recorded': ['GET'],
      '/api/app/sacred-music/rehearsals/open': ['GET'],
      '/api/app/sacred-music/rehearsal': ['GET'],
      '/api/app/formation-journal/entries': ['GET', 'POST'],
      '/api/app/formation-journal/entries/command': ['GET'],
      '/api/app/formation-journal/entries/recorded': ['GET'],
      '/api/app/formation-journal/entries/open': ['GET'],
      '/api/app/formation-journal/entry': ['GET'],
      '/api/app/formation-journal/seal': ['POST'],
      '/api/app/formation-journal/seal/command': ['GET'],
      '/api/app/formation-journal/reading': ['GET', 'POST'],
      '/api/app/formation-journal/reading/command': ['GET'],
      '/api/app/formation-journal/reading/recorded': ['GET'],
      '/api/app/formation-journal/reading/open': ['GET'],
      '/api/app/formation-journal/reading-item': ['GET'],
      '/api/app/formation-journal/progress': ['GET', 'POST'],
      '/api/app/formation-journal/progress/command': ['GET'],
      '/api/app/formation-journal/progress/open': ['GET'],
      '/api/app/formation-journal/progress-record': ['GET'],
      '/api/app/formation-journal/goals': ['GET', 'POST'],
      '/api/app/formation-journal/goals/command': ['GET'],
      '/api/app/formation-journal/goals/recorded': ['GET'],
      '/api/app/formation-journal/goals/open': ['GET'],
      '/api/app/formation-journal/goal': ['GET'],
      '/api/app/formation-journal/checkins': ['GET', 'POST'],
      '/api/app/formation-journal/checkins/command': ['GET'],
      '/api/app/formation-journal/checkins/recorded': ['GET'],
      '/api/app/formation-journal/checkins/open': ['GET'],
      '/api/app/formation-journal/checkin': ['GET'],
      '/api/app/formation-journal/status': ['POST'],
      '/api/app/formation-journal/status/command': ['GET'],
      '/api/app/evangelization/resources': ['GET', 'POST'],
      '/api/app/evangelization/resources/command': ['GET'],
      '/api/app/evangelization/resources/recorded': ['GET'],
      '/api/app/evangelization/resources/open': ['GET'],
      '/api/app/evangelization/resource': ['GET'],
      '/api/app/evangelization/questions': ['GET', 'POST'],
      '/api/app/evangelization/questions/command': ['GET'],
      '/api/app/evangelization/questions/recorded': ['GET'],
      '/api/app/evangelization/questions/open': ['GET'],
      '/api/app/evangelization/question': ['GET'],
      '/api/app/evangelization/packets': ['GET', 'POST'],
      '/api/app/evangelization/packets/open': ['GET'],
      '/api/app/evangelization/packets/command': ['GET'],
      '/api/app/evangelization/packet': ['GET'],
      '/api/app/evangelization/publish': ['POST'],
      '/api/app/evangelization/publish/command': ['GET'],
      '/api/app/evangelization/contacts/open': ['GET'],
      '/api/app/evangelization/contacts': ['GET', 'POST'],
      '/api/app/evangelization/contacts/command': ['GET'],
      '/api/app/evangelization/contacts/recorded': ['GET'],
      '/api/app/evangelization/contact': ['GET'],
      '/api/app/evangelization/referrals/open': ['GET'],
      '/api/app/evangelization/referrals': ['GET', 'POST'],
      '/api/app/evangelization/referrals/command': ['GET'],
      '/api/app/evangelization/referrals/recorded': ['GET'],
      '/api/app/evangelization/referral': ['GET'],
      '/api/app/vocation-resources/paths': ['GET', 'POST'],
      '/api/app/vocation-resources/paths/command': ['GET'],
      '/api/app/vocation-resources/paths/recorded': ['GET'],
      '/api/app/vocation-resources/paths/open': ['GET'],
      '/api/app/vocation-resources/path': ['GET'],
      '/api/app/vocation-resources/communities': ['GET', 'POST'],
      '/api/app/vocation-resources/communities/command': ['GET'],
      '/api/app/vocation-resources/communities/recorded': ['GET'],
      '/api/app/vocation-resources/communities/open': ['GET'],
      '/api/app/vocation-resources/community': ['GET'],
      '/api/app/vocation-resources/directors/open': ['GET'],
      '/api/app/vocation-resources/directors': ['GET', 'POST'],
      '/api/app/vocation-resources/directors/command': ['GET'],
      '/api/app/vocation-resources/directors/recorded': ['GET'],
      '/api/app/vocation-resources/director': ['GET'],
      '/api/app/vocation-resources/inquiries': ['GET', 'POST'],
      '/api/app/vocation-resources/inquiries/command': ['GET'],
      '/api/app/vocation-resources/inquiries/recorded': ['GET'],
      '/api/app/vocation-resources/inquiries/open': ['GET'],
      '/api/app/vocation-resources/inquiry': ['GET'],
      '/api/app/vocation-resources/acknowledge': ['POST'],
      '/api/app/vocation-resources/acknowledge/command': ['GET'],
      '/api/app/adoration-scheduler/schedules': ['GET', 'POST'],
      '/api/app/adoration-scheduler/schedules/command': ['GET'],
      '/api/app/adoration-scheduler/schedules/recorded': ['GET'],
      '/api/app/adoration-scheduler/schedules/open': ['GET'],
      '/api/app/adoration-scheduler/schedule': ['GET'],
      '/api/app/adoration-scheduler/commitments': ['GET', 'POST'],
      '/api/app/adoration-scheduler/commitments/command': ['GET'],
      '/api/app/adoration-scheduler/commitments/recorded': ['GET'],
      '/api/app/adoration-scheduler/commitments/open': ['GET'],
      '/api/app/adoration-scheduler/commitment': ['GET'],
      '/api/app/adoration-scheduler/preferences': ['GET', 'POST'],
      '/api/app/adoration-scheduler/preferences/command': ['GET'],
      '/api/app/adoration-scheduler/preferences/recorded': ['GET'],
      '/api/app/adoration-scheduler/preferences/open': ['GET'],
      '/api/app/adoration-scheduler/preference': ['GET'],
      '/api/app/adoration-scheduler/reminders/open': ['GET'],
      '/api/app/adoration-scheduler/reminders': ['GET', 'POST'],
      '/api/app/adoration-scheduler/reminders/command': ['GET'],
      '/api/app/adoration-scheduler/reminders/recorded': ['GET'],
      '/api/app/adoration-scheduler/reminder': ['GET'],
      '/api/app/adoration-scheduler/substitutes': ['GET', 'POST'],
      '/api/app/adoration-scheduler/substitutes/command': ['GET'],
      '/api/app/adoration-scheduler/substitutes/recorded': ['GET'],
      '/api/app/adoration-scheduler/substitutes/open': ['GET'],
      '/api/app/adoration-scheduler/substitute': ['GET'],
      '/api/app/adoration-scheduler/offers': ['GET', 'POST'],
      '/api/app/adoration-scheduler/offers/command': ['GET'],
      '/api/app/adoration-scheduler/offers/recorded': ['GET'],
      '/api/app/adoration-scheduler/offer': ['GET'],
      '/api/app/facilities-management/reports': ['GET', 'POST'],
      '/api/app/facilities-management/reports/command': ['GET'],
      '/api/app/facilities-management/reports/recorded': ['GET'],
      '/api/app/facilities-management/reports/open': ['GET'],
      '/api/app/facilities-management/report': ['GET'],
      '/api/app/facilities-management/work-orders': ['GET', 'POST'],
      '/api/app/facilities-management/work-orders/open': ['GET'],
      '/api/app/facilities-management/work-orders/command': ['GET'],
      '/api/app/facilities-management/work-order': ['GET'],
      '/api/app/facilities-management/transitions': ['GET', 'POST'],
      '/api/app/facilities-management/transitions/open': ['GET'],
      '/api/app/facilities-management/transitions/command': ['GET'],
      '/api/app/facilities-management/transition': ['GET'],
      '/api/app/facilities-management/meters': ['GET', 'POST'],
      '/api/app/facilities-management/meters/command': ['GET'],
      '/api/app/facilities-management/meters/recorded': ['GET'],
      '/api/app/facilities-management/meters/open': ['GET'],
      '/api/app/facilities-management/meter': ['GET'],
      '/api/app/facilities-management/readings': ['GET', 'POST'],
      '/api/app/facilities-management/readings/command': ['GET'],
      '/api/app/facilities-management/readings/recorded': ['GET'],
      '/api/app/facilities-management/readings/open': ['GET'],
      '/api/app/facilities-management/reading': ['GET'],
      '/api/app/manuscript-transcription/works': ['GET', 'POST'],
      '/api/app/manuscript-transcription/works/command': ['GET'],
      '/api/app/manuscript-transcription/works/recorded': ['GET'],
      '/api/app/manuscript-transcription/works/open': ['GET'],
      '/api/app/manuscript-transcription/work': ['GET'],
      '/api/app/manuscript-transcription/pages': ['GET', 'POST'],
      '/api/app/manuscript-transcription/pages/command': ['GET'],
      '/api/app/manuscript-transcription/pages/open': ['GET'],
      '/api/app/manuscript-transcription/page': ['GET'],
      '/api/app/manuscript-transcription/transcriptions': ['GET', 'POST'],
      '/api/app/manuscript-transcription/transcriptions/command': ['GET'],
      '/api/app/manuscript-transcription/transcriptions/recorded': ['GET'],
      '/api/app/manuscript-transcription/transcriptions/open': ['GET'],
      '/api/app/manuscript-transcription/transcription': ['GET'],
      '/api/app/manuscript-transcription/verify': ['POST'],
      '/api/app/manuscript-transcription/verify/command': ['GET'],
      '/api/app/manuscript-transcription/translations': ['GET', 'POST'],
      '/api/app/manuscript-transcription/translations/command': ['GET'],
      '/api/app/manuscript-transcription/translations/recorded': ['GET'],
      '/api/app/manuscript-transcription/translations/open': ['GET'],
      '/api/app/manuscript-transcription/translation': ['GET'],
      '/api/app/language-preservation/resources': ['GET', 'POST'],
      '/api/app/language-preservation/resources/command': ['GET'],
      '/api/app/language-preservation/resources/recorded': ['GET'],
      '/api/app/language-preservation/resources/open': ['GET'],
      '/api/app/language-preservation/resource': ['GET'],
      '/api/app/language-preservation/publications': ['GET', 'POST'],
      '/api/app/language-preservation/publications/command': ['GET'],
      '/api/app/language-preservation/publications/open': ['GET'],
      '/api/app/language-preservation/publication': ['GET'],
      '/api/app/language-preservation/contributions': ['GET', 'POST'],
      '/api/app/language-preservation/contributions/command': ['GET'],
      '/api/app/language-preservation/contributions/recorded': ['GET'],
      '/api/app/language-preservation/contributions/open': ['GET'],
      '/api/app/language-preservation/contribution': ['GET'],
      '/api/app/language-preservation/reviews': ['GET', 'POST'],
      '/api/app/language-preservation/reviews/command': ['GET'],
      '/api/app/language-preservation/reviews/open': ['GET'],
      '/api/app/language-preservation/review': ['GET'],
      '/api/app/marketplace': ['GET'],
      '/api/app/marketplace/listings': ['GET', 'POST'],
      '/api/app/marketplace/listings/open': ['GET'],
      '/api/app/marketplace/listing': ['GET'],
      '/api/app/marketplace/interest': ['GET', 'POST'],
      '/api/app/marketplace/interests/open': ['GET'],
      '/api/app/marketplace/interest/command': ['GET'],
      '/api/app/vault': ['GET'],
      '/api/app/vault/folders': ['GET', 'POST'],
      '/api/app/vault/folders/open': ['GET'],
      '/api/app/vault/folders/command': ['GET'],
      '/api/app/vault/folders/recorded': ['GET'],
      '/api/app/vault/documents': ['GET', 'POST'],
      '/api/app/vault/versions/open': ['GET'],
      '/api/app/vault/documents/open': ['GET'],
      '/api/app/vault/documents/command': ['GET'],
      '/api/app/vault/folder': ['GET'],
      '/api/app/vault/document': ['GET'],
      '/api/app/vault/document/versions': ['GET'],
      '/api/app/vault/document/version': ['GET'],
      '/api/app/vault/document/submit': ['GET', 'POST'],
      '/api/app/vault/document/archive': ['GET', 'POST'],
      '/api/app/vault/document/restore': ['GET', 'POST'],
      '/api/app/vault/archives': ['GET'],
      '/api/app/vault/archives/open': ['GET'],
      '/api/app/vault/archive': ['GET'],
      '/api/app/vault/backups': ['GET', 'POST'],
      '/api/app/vault/backups/open': ['GET'],
      '/api/app/vault/backups/command': ['GET'],
      '/api/app/vault/backups/recorded': ['GET'],
      '/api/app/vault/backup': ['GET'],
      '/api/app/vault/backups/verify': ['GET', 'POST'],
      '/api/app/vault/approvals': ['GET', 'POST'],
      '/api/app/vault/approvals/open': ['GET'],
      '/api/app/vault/approvals/command': ['GET'],
      '/api/app/vault/approval': ['GET'],
      '/api/app/vault/approvals/decide': ['GET', 'POST'],
      '/api/app/vault/search': ['GET'],
      '/api/app/vault/search/index': ['GET', 'POST'],
      '/api/app/vault/search/hit': ['GET'],
      '/api/app/vault/ip': ['GET'],
      '/api/app/vault/ip/records': ['GET', 'POST'],
      '/api/app/vault/ip/records/recorded': ['GET'],
      '/api/app/vault/ip/records/open': ['GET'],
      '/api/app/vault/ip/record': ['GET'],
      '/api/app/vault/memberships/open': ['GET'],
      '/api/app/vault/project': ['GET']
    };
    if (!memberMethods[pathname]?.includes(method)) return null;
    return {
      kind: 'member-app',
      ...(pathname === '/api/app/ocia/plans/clear' && method === 'POST'
        ? {maximumBody: 512, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/contractor/applications' && method === 'POST'
          ? {maximumBody: 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/contractor/storefronts' && method === 'POST'
          ? {maximumBody: 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/contractor/listings' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/contractor/customizations' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/contractor/availabilities' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/marketplace/listings' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/marketplace/interest' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/safeguarding/reports' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/accessibility/requests' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/sacramental-records/requests' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/verified/reviews' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/cyber-coach/checks' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/support-toolkit/requests' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/volunteer/applications' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/fact-checker/claims' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/fact-checker/reviews' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/ethics/projects' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/ethics/comparisons' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/healthcare-ethics/projects' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/ecumenical-research/projects' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/ai-literacy/attempts' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/formation-journal/seal' && method === 'POST'
          ? {maximumBody: 512, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/formation-journal/progress' && method === 'POST'
          ? {maximumBody: 512, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/formation-journal/status' && method === 'POST'
          ? {maximumBody: 512, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/formation-journal/checkins' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/formation-journal/reading' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/cart/lines' && method === 'POST'
          ? {maximumBody: 256, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/cart/lines/quantity' && method === 'POST'
          ? {maximumBody: 256, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/cart/lines/remove' && method === 'POST'
          ? {maximumBody: 256, expectedScope: 'CATHOLIC_CHRISTIAN'}
        : ((pathname === '/api/app/cart/controls'
          || pathname === '/api/app/cart/controls/reserve'
          || pathname === '/api/app/cart/controls/quote'
          || pathname === '/api/app/cart/controls/event'
          || pathname === '/api/app/cart/controls/recovery'
          || pathname === '/api/app/cart/controls/reconcile'
          || pathname === '/api/app/cart/retention'
          || pathname === '/api/app/cart/switch/checks'
          || pathname === '/api/app/orders/delays'
          || pathname === '/api/app/orders/delays/acknowledge'
          || pathname === '/api/app/orders/proofs'
          || pathname === '/api/app/orders/proofs/price'
          || pathname === '/api/app/orders/proofs/approve'
          || pathname === '/api/app/orders/proofs/bind'
          || pathname === '/api/app/orders/shipping-options'
          || pathname === '/api/app/orders/tax-profiles'
          || pathname === '/api/app/orders/checkout-contexts'
          || pathname === '/api/app/orders/checkout-contexts/open'
          || pathname === '/api/app/orders/queue/release'
          || pathname === '/api/app/orders/queue/expire'
          || pathname === '/api/app/orders/materials'
          || pathname === '/api/app/orders/work-dates'
          || pathname === '/api/app/orders/holds'
          || pathname === '/api/app/orders/stock-policies'
          || pathname === '/api/app/catalog/tags'
          || pathname === '/api/app/catalog/list-shell'
          || pathname === '/api/app/catalog/list-shell/withdraw'
          || pathname === '/api/app/orders/boundaries/publication-target'
          || pathname === '/api/app/privacy/preferences'
          || pathname === '/api/app/privacy/preferences/revoke'
          || pathname === '/api/app/ops-health/snapshots'
          || pathname === '/api/app/ops-health/alerts'
          || pathname === '/api/app/ops-health/rollback-smoke') && method === 'POST')
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/checkout' && method === 'POST'
          ? {maximumBody: 256, successScope: 'CATHOLIC_CHRISTIAN'}
        : (pathname === '/api/app/orders/return-reviews' || pathname === '/api/app/orders/return-reviews/decision') && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/messages' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/staff-notes' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/open' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/shipment-messages' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/shipment-cases' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/shipment-intake' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/shipment-lookup' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/support-cases/resolve' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/staff/fulfillment' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/staff/export' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/shipments' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/shipment-records' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/shipment-status' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/snapshots' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : (pathname === '/api/app/orders/confirmations' || pathname === '/api/app/orders/confirmations/retry') && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/catalog/order' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/catalog/lifecycle' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/space' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/invite' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/join' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/admit' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/lock' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/close' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/remove' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/privacy' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/captions' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/rooms/recording-preview' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/pairing' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/pairing/approve' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/pairing/revoke' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/media/grants' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/media/audio-route' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/family/tv/media/revoke' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/myworks/resources' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/assignments' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/assignments/owner-decision' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/artifacts' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/artifacts/publications' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/artifacts/publications/content-review' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/artifacts/publications/approve' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/artifacts/publications/catalog-approve' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/artifacts/rights-clear' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/helps/acknowledge' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/catalog/seo' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/technology-offerings' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/review-escalations' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/assessments/review' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/archive' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/archive/restore' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/archive/draft' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/store-order' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/draft-check' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/orders/ai-budget/fail' && method === 'POST'
          ? {maximumBody: 4 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : pathname === '/api/app/artisan/inquiry' && method === 'POST'
          ? {maximumBody: 8 * 1024, successScope: 'CATHOLIC_CHRISTIAN'}
        : {}),
      ...((pathname.startsWith('/api/app/parish-assistance/')
        || pathname.startsWith('/api/app/myworks/')
        || pathname.startsWith('/api/app/offertory/pastoral-')
        || pathname.startsWith('/api/app/offertory/privacy-')
        || pathname === '/api/app/rosary/prayer-sessions'
        || pathname === '/api/app/family/household/calendar'
        || pathname === '/api/app/family/household/memories') && method === 'POST'
        ? {maximumBody: 8 * 1024}
        : {})
    };
  }
  const cartOpen = /^\/api\/storefronts\/([a-z0-9-]+)\/cart$/.exec(pathname);
  if (method === 'POST' && cartOpen) {
    const scope = publicCatalogScope(cartOpen[1]);
    return scope ? {
      kind: 'cart', contract: 'server-cart', cartAction: 'open', maximumBody: 8 * 1024,
      expectedScope: scope.storefront_key, legacy: false
    } : null;
  }
  const cartRead = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})$/.exec(pathname);
  if (method === 'GET' && cartRead) {
    const scope = publicCatalogScope(cartRead[1]);
    return scope ? {kind: 'cart', expectedScope: scope.storefront_key, legacy: false} : null;
  }
  const cartLines = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/lines$/.exec(pathname);
  if (method === 'POST' && cartLines) {
    const scope = publicCatalogScope(cartLines[1]);
    return scope ? {
      kind: 'cart', contract: 'server-cart', cartAction: 'add', maximumBody: 16 * 1024,
      expectedScope: scope.storefront_key, legacy: false
    } : null;
  }
  const cartLineAction = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/lines\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/(quantity|remove)$/.exec(pathname);
  if (method === 'POST' && cartLineAction) {
    const scope = publicCatalogScope(cartLineAction[1]);
    return scope ? {
      kind: 'cart', contract: 'server-cart', cartAction: cartLineAction[4], maximumBody: 8 * 1024,
      expectedScope: scope.storefront_key, legacy: false
    } : null;
  }
  const cartQuote = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/quote$/.exec(pathname);
  if (method === 'POST' && cartQuote) {
    const scope = publicCatalogScope(cartQuote[1]);
    return scope ? {
      kind: 'cart', contract: 'server-cart', cartAction: 'quote', maximumBody: 16 * 1024,
      expectedScope: scope.storefront_key, legacy: false
    } : null;
  }
  return null;
}

export function escapeXmlText(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function htmlText(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function unicodeText(value, {minimum = 0, maximum, maximumBytes}) {
  if (typeof value !== 'string' || value.normalize('NFKC') !== value) return null;
  let count = 0;
  for (const character of value) {
    const point = character.codePointAt(0);
    count += 1;
    if ((point >= 0 && point <= 0x1f) || (point >= 0x7f && point <= 0x9f)
      || point === 0x061c || point === 0x200e || point === 0x200f
      || (point >= 0x202a && point <= 0x202e)
      || (point >= 0x2066 && point <= 0x2069)
      || (point >= 0xd800 && point <= 0xdfff)) return null;
  }
  if (count < minimum || count > maximum || new TextEncoder().encode(value).byteLength > maximumBytes) return null;
  return value;
}

function exactMarkerReplacement(template, start, end, replacement) {
  const startAt = template.indexOf(start);
  const endAt = template.indexOf(end);
  if (startAt < 0 || endAt < startAt
    || template.indexOf(start, startAt + start.length) >= 0
    || template.indexOf(end, endAt + end.length) >= 0) return null;
  return template.slice(0, startAt) + replacement + template.slice(endAt + end.length);
}

function seoDetailHeaders(scopeKey) {
  return new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
    'Content-Security-Policy': "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'",
    'X-Storefront-Scope': scopeKey
  });
}

function noindexDetailResponse(route, status, method) {
  const label = route.slug === 'hebrew-jewish' ? 'Hebrew/Jewish' : 'Catholic/Christian';
  const message = status === 404 ? 'Artwork not found.' : 'Artwork is temporarily unavailable.';
  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${htmlText(message)} | Nyah&#39;s Ark</title></head><body><main><h1>${htmlText(label)} storefront</h1><p>${htmlText(message)}</p></main></body></html>`;
  return new Response(method === 'HEAD' ? null : body, {status, headers: seoDetailHeaders(route.scope.storefront_key)});
}

function shouldUseStaticCatalogFallback(response, expectedScope) {
  if (!response || expectedScope !== CATHOLIC_PUBLIC_SCOPE) return false;
  if (response.status >= 500) return true;
  // The legacy admin Worker predates scoped catalog routes and returns a bare
  // 404 for the route itself. A current scoped route always owns its 404 by
  // attaching X-Storefront-Scope, so missing artwork remains authoritative.
  return response.status === 404 && !response.headers.get('X-Storefront-Scope');
}

function exactSeoItem(payload, route, requestedId, publicOrigin) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const raw = payload.item || payload.artwork || payload.product || payload;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)
    || raw.storefront_key !== route.scope.storefront_key
    || !PUBLIC_ARTWORK_ID.test(raw.id || '')
    || !PUBLIC_ARTWORK_ID.test(raw.storefront_slug || '')
    || (requestedId !== raw.id && requestedId !== raw.storefront_slug)) return null;
  const keys = raw.seo && typeof raw.seo === 'object' && !Array.isArray(raw.seo) ? Object.keys(raw.seo) : [];
  if (!keys.every(key => key === 'title' || key === 'meta_description') || !keys.includes('title')) return null;
  const title = unicodeText(raw.seo.title, {minimum: 1, maximum: 160, maximumBytes: 512});
  const description = unicodeText(raw.seo.meta_description ?? '', {minimum: 0, maximum: 320, maximumBytes: 2048});
  const locale = typeof raw.locale === 'string' && raw.locale.length <= 16
    && /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(raw.locale) ? raw.locale : '';
  const direction = raw.direction === 'ltr' || raw.direction === 'rtl' ? raw.direction : '';
  if (title == null || description == null || !title.trim() || !locale || !direction) return null;
  const canonical = new URL(`${route.slug === 'hebrew-jewish' ? '/jewish' : '/catholic'}/artwork.html`, publicOrigin);
  canonical.searchParams.set('id', raw.storefront_slug);
  const photos = Array.isArray(raw.photos) ? raw.photos : [];
  const primaries = photos.filter(photo => photo && typeof photo === 'object' && (photo.is_main === true || photo.main === true));
  if (primaries.length > 1) return null;
  const image = primaries.length === 1 ? safeDistributionMedia(primaries[0].url, route.scope, publicOrigin) : '';
  return {
    title,
    description,
    locale,
    direction,
    canonical: canonical.href,
    image,
    displayOnly: payload.degraded_mode === 'display_only_static_baseline'
  };
}

function seoHead(item) {
  const description = item.description
    ? `<meta name="description" content="${htmlText(item.description)}"><meta property="og:description" content="${htmlText(item.description)}"><meta name="twitter:description" content="${htmlText(item.description)}">`
    : '';
  const image = item.image
    ? `<meta property="og:image" content="${htmlText(item.image)}"><meta name="twitter:image" content="${htmlText(item.image)}">`
    : '';
  return `<meta name="robots" content="index,follow"><title>${htmlText(item.title)} | Nyah&#39;s Ark</title><link id="canonical-url" rel="canonical" href="${htmlText(item.canonical)}"><meta property="og:type" content="product"><meta property="og:title" content="${htmlText(item.title)}"><meta property="og:url" content="${htmlText(item.canonical)}"><meta property="og:locale" content="${htmlText(item.locale)}">${description}${image}<meta name="twitter:card" content="${item.image ? 'summary_large_image' : 'summary'}"><meta name="twitter:title" content="${htmlText(item.title)}">`;
}

function seoDetailBody(item) {
  const contentAttributes = ` lang="${htmlText(item.locale)}" dir="${item.direction}"`;
  const notice = item.displayOnly
    ? '<p id="catalog-mode-notice" class="catalog-mode-notice" data-catalog-mode-notice="display-only">Display-only artwork. Prices, cart, ordering, and checkout remain unavailable until verified sale-ready information is returned.</p>'
    : '';
  const media = item.image
    ? `<img class="item-primary-image" src="${htmlText(item.image)}" alt="${htmlText(item.title)}">`
    : '<p class="item-fact" dir="ltr">Photographs are not yet available for this artwork.</p>';
  const description = item.description
    ? `<p${contentAttributes}>${htmlText(item.description)}</p>`
    : '<p dir="ltr">A public description has not been published for this artwork.</p>';
  return `<h1 id="item-heading"${contentAttributes}>${htmlText(item.title)}</h1>${notice}<p id="item-status" class="catalog-status" role="status" aria-live="polite" dir="ltr">Artwork details loaded.</p><article id="item-detail" data-server-rendered="true"><div class="item-layout"><div class="item-media">${media}</div><div class="item-copy"${contentAttributes}>${description}</div></div></article>`;
}

async function boundedSeoJson(response, expectedScope) {
  if (!response || response.status !== 200 || response.headers.get('X-Storefront-Scope') !== expectedScope
    || response.headers.get('location')) throw new Error('Unexpected catalog response');
  let text;
  try { text = await boundedWorkerBodyText(response, MAX_SEO_DETAIL_BODY); }
  catch { throw new Error('Catalog response is invalid'); }
  try { return JSON.parse(text); }
  catch { throw new Error('Catalog response is invalid'); }
}

async function storefrontSeoDetailResponse(request, env, baseRoute, origin) {
  const route = {...baseRoute, scope: publicCatalogScope(baseRoute.slug)};
  if (!route.scope || !['GET', 'HEAD'].includes(request.method)) return noindexDetailResponse(route, 404, request.method);
  const url = new URL(request.url);
  if (url.hash || url.search.length > CATALOG_QUERY_LIMIT || [...url.searchParams.keys()].some(key => key !== 'id')
    || url.searchParams.getAll('id').length !== 1) return noindexDetailResponse(route, 404, request.method);
  const requestedId = url.searchParams.get('id') || '';
  if (!PUBLIC_ARTWORK_ID.test(requestedId) || !env?.ASSETS?.fetch) {
    return noindexDetailResponse(route, PUBLIC_ARTWORK_ID.test(requestedId) ? 503 : 404, request.method);
  }
  const target = new URL(`/api/storefronts/${route.slug}/catalog/${encodeURIComponent(requestedId)}`, origin);
  let upstream = staticCatalogFallbackResponse(target, env, route.scope.storefront_key);
  if (!upstream) {
    if (!env?.PUBLISHED_CATALOG?.fetch) return noindexDetailResponse(route, 503, request.method);
    try {
      upstream = await env.PUBLISHED_CATALOG.fetch(new Request(target, {method: 'GET', headers: {Accept: 'application/json'}, redirect: 'manual'}));
    } catch {
      return noindexDetailResponse(route, 503, request.method);
    }
  }
  if (shouldUseStaticCatalogFallback(upstream, route.scope.storefront_key)) {
    upstream = staticCatalogFallbackResponse(target, env, route.scope.storefront_key) || upstream;
  }
  if (upstream.status === 404) return noindexDetailResponse(route, 404, request.method);
  let payload;
  try { payload = await boundedSeoJson(upstream, route.scope.storefront_key); }
  catch { return noindexDetailResponse(route, 503, request.method); }
  const item = exactSeoItem(payload, route, requestedId, PUBLIC_CANONICAL_ORIGIN);
  if (!item) return noindexDetailResponse(route, 503, request.method);
  let asset;
  try {
    const assetUrl = new URL(route.templatePath, url.origin);
    asset = await env.ASSETS.fetch(new Request(assetUrl, {method: 'GET', headers: {Accept: 'text/html'}, redirect: 'manual'}));
  } catch {
    return noindexDetailResponse(route, 503, request.method);
  }
  if (!asset || asset.status !== 200 || asset.headers.get('location')) return noindexDetailResponse(route, 503, request.method);
  let template;
  try { template = await boundedWorkerBodyText(asset, MAX_SEO_TEMPLATE_BODY); }
  catch { return noindexDetailResponse(route, 503, request.method); }
  const rooted = exactMarkerReplacement(template, SEO_ROOT_START, SEO_ROOT_END, `<html lang="${htmlText(item.locale)}" dir="${item.direction}">`);
  const headed = rooted == null ? null : exactMarkerReplacement(rooted, SEO_HEAD_START, SEO_HEAD_END, seoHead(item));
  const rendered = headed == null ? null : exactMarkerReplacement(headed, DETAIL_BODY_START, DETAIL_BODY_END, seoDetailBody(item));
  if (rendered == null || new TextEncoder().encode(rendered).byteLength > MAX_SEO_OUTPUT_BODY) {
    return noindexDetailResponse(route, 503, request.method);
  }
  return new Response(request.method === 'HEAD' ? null : rendered, {status: 200, headers: seoDetailHeaders(route.scope.storefront_key)});
}

function distributionHeaders(contentType, expectedScope = '') {
  const headers = new Headers({
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY
  });
  if (expectedScope) headers.set('X-Storefront-Scope', expectedScope);
  return headers;
}

function distributionResponse(body, contentType, route, method = 'GET', status = 200) {
  return new Response(method === 'HEAD' ? null : body, {
    status,
    headers: distributionHeaders(contentType, route.expectedScope)
  });
}

function safeDistributionMedia(value, scope, publicOrigin) {
  if (typeof value !== 'string') return '';
  let canonicalPath = '';
  const managed = new RegExp(`^/catalog-media/${scope.slug.replaceAll('-', '\\-')}/([^/]+)/display$`).exec(value);
  if (managed) {
    const assetId = decodedMediaId(managed[1]);
    if (!assetId) return '';
    canonicalPath = `/catalog-media/${scope.slug}/${encodeURIComponent(assetId)}/display`;
  } else if (/^\/art-00[1-9]-[1-4]\.jpg$/.test(value)) {
    canonicalPath = value;
  } else return '';
  let resolved;
  try { resolved = new URL(canonicalPath, publicOrigin); } catch { return ''; }
  return resolved.origin === publicOrigin ? resolved.href : '';
}

function distributionItem(raw, scope, publicOrigin) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)
    || raw.storefront_key !== scope.storefront_key
    || !PUBLIC_ARTWORK_ID.test(raw.id || '')
    || !PUBLIC_ARTWORK_ID.test(raw.storefront_slug || '')) return null;
  const title = typeof raw.title === 'string' && raw.title.length <= 160 && raw.title.trim() ? raw.title : '';
  if (!title) return null;
  const description = typeof raw.description === 'string' && raw.description.length <= 10_000 ? raw.description : '';
  if (typeof raw.description !== 'string' || raw.description.length > 10_000) return null;
  const locale = typeof raw.locale === 'string' && /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(raw.locale) && raw.locale.length <= 16
    ? raw.locale
    : undefined;
  const canonical = new URL(`${scope.slug === 'hebrew-jewish' ? '/jewish' : '/catholic'}/artwork.html`, publicOrigin);
  canonical.searchParams.set('id', raw.storefront_slug);
  const photos = Array.isArray(raw.photos) ? raw.photos : [];
  const image = photos.map(photo => safeDistributionMedia(photo?.url, scope, publicOrigin)).find(Boolean);
  return {
    id: canonical.href,
    url: canonical.href,
    title,
    content_text: description,
    ...(locale ? {language: locale} : {}),
    ...(image ? {image} : {})
  };
}

async function boundedCatalogPayload(response, expectedScope) {
  if (response.status !== 200 || response.headers.get('X-Storefront-Scope') !== expectedScope) {
    throw new Error('Unexpected catalog response');
  }
  let text;
  try { text = await boundedWorkerBodyText(response, MAX_DISTRIBUTION_BODY); }
  catch { throw new Error('Catalog response is invalid'); }
  let payload;
  try { payload = JSON.parse(text); }
  catch { throw new Error('Catalog response is invalid'); }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Array.isArray(payload.items)) {
    throw new Error('Catalog response is invalid');
  }
  return payload;
}

async function distributionItems(env, origin, scope, publicOrigin) {
  const items = [];
  const seen = new Set();
  let expectedPages = 1;
  let orderVersion = null;
  for (let page = 1; page <= expectedPages; page += 1) {
    if (page > MAX_DISTRIBUTION_PAGES) throw new Error('Catalog is too large for distribution output');
    const versionPin = page === 1 ? '' : `&order_version=${orderVersion}`;
    const path = `/api/storefronts/${scope.slug}/catalog?page=${page}&page_size=${DISTRIBUTION_PAGE_SIZE}&availability=all&sort=store${versionPin}`;
    const target = new URL(path, origin);
    const request = new Request(target, {
      method: 'GET',
      headers: {Accept: 'application/json'},
      redirect: 'manual'
    });
    let response = staticCatalogFallbackResponse(target, env, scope.storefront_key);
    if (!response) {
      if (!env?.PUBLISHED_CATALOG?.fetch) throw new Error('Catalog service binding is unavailable');
      response = await env.PUBLISHED_CATALOG.fetch(request);
    }
    if (shouldUseStaticCatalogFallback(response, scope.storefront_key)) {
      response = staticCatalogFallbackResponse(target, env, scope.storefront_key) || response;
    }
    if (response.status >= 300 && response.status < 400) throw new Error('Unexpected catalog redirect');
    const payload = await boundedCatalogPayload(response, scope.storefront_key);
    if (typeof payload.order_version !== 'number' || !Number.isSafeInteger(payload.order_version) || payload.order_version < 0) {
      throw new Error('Catalog order version is invalid');
    }
    if (page === 1) orderVersion = payload.order_version;
    else if (payload.order_version !== orderVersion) throw new Error('Catalog order changed');
    if (payload.items.length > DISTRIBUTION_PAGE_SIZE) throw new Error('Catalog page is too large');
    const pagination = payload.pagination && typeof payload.pagination === 'object' ? payload.pagination : payload;
    const pages = Number(pagination.pages ?? payload.total_pages ?? 1);
    if (!Number.isSafeInteger(pages) || pages < 1 || pages > MAX_DISTRIBUTION_PAGES) {
      throw new Error('Catalog pagination is invalid');
    }
    if (page === 1) expectedPages = pages;
    else if (pages !== expectedPages) throw new Error('Catalog pagination changed');
    for (const raw of payload.items) {
      const item = distributionItem(raw, scope, publicOrigin);
      if (!item || seen.has(item.id)) throw new Error('Catalog item is invalid');
      seen.add(item.id);
      items.push(item);
      if (items.length > MAX_DISTRIBUTION_ITEMS) throw new Error('Catalog is too large for distribution output');
    }
  }
  return items;
}

function jsonFeed(scope, items, publicOrigin) {
  const path = scope.slug === 'hebrew-jewish' ? '/jewish' : '/catholic';
  const label = DISTRIBUTION_LABELS[scope.slug];
  return JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1',
    title: `Nyah's Ark ${label} catalog`,
    home_page_url: new URL(path, publicOrigin).href,
    feed_url: new URL(`${path}/feed.json`, publicOrigin).href,
    items
  });
}

function storefrontSitemap(scope, items, publicOrigin) {
  const path = scope.slug === 'hebrew-jewish' ? '/jewish' : '/catholic';
  const locations = [new URL(path, publicOrigin).href, ...items.map(item => item.url)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations.map(location => `\n  <url><loc>${escapeXmlText(location)}</loc></url>`).join('')}\n</urlset>\n`;
}

function sitemapIndex(publicOrigin) {
  const locations = ['/catholic/sitemap.xml', '/jewish/sitemap.xml'].map(path => new URL(path, publicOrigin).href);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations.map(location => `\n  <sitemap><loc>${escapeXmlText(location)}</loc></sitemap>`).join('')}\n</sitemapindex>\n`;
}

async function distributionOutput(request, env, route, origin, publicOrigin) {
  if (route.kind === 'sitemap-index') {
    return distributionResponse(sitemapIndex(publicOrigin), 'application/xml; charset=utf-8', route, request.method);
  }
  let items;
  try { items = await distributionItems(env, origin, route.scope, publicOrigin); }
  catch {
    const body = route.kind === 'feed'
      ? JSON.stringify({error: 'Distribution output temporarily unavailable'})
      : '<?xml version="1.0" encoding="UTF-8"?>\n<error>Distribution output temporarily unavailable</error>\n';
    const type = route.kind === 'feed' ? JSON_TYPE : 'application/xml; charset=utf-8';
    return distributionResponse(body, type, route, request.method, 503);
  }
  let body;
  let type;
  if (route.kind === 'feed') {
    body = jsonFeed(route.scope, items, publicOrigin);
    type = 'application/feed+json; charset=utf-8';
  } else {
    body = storefrontSitemap(route.scope, items, publicOrigin);
    type = 'application/xml; charset=utf-8';
  }
  if (new TextEncoder().encode(body).byteLength > MAX_DISTRIBUTION_OUTPUT) {
    const unavailable = route.kind === 'feed'
      ? JSON.stringify({error: 'Distribution output temporarily unavailable'})
      : '<?xml version="1.0" encoding="UTF-8"?>\n<error>Distribution output temporarily unavailable</error>\n';
    return distributionResponse(unavailable, type, route, request.method, 503);
  }
  return distributionResponse(body, type, route, request.method);
}

function validUnsigned(value, minimum, maximum) {
  if (!/^\d+$/.test(value)) return false;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= minimum && number <= maximum;
}

function sanitizedStorefrontQuery(params) {
  const allowed = new Set(['storefront_key', 'storefront']);
  for (const key of params.keys()) {
    if (!allowed.has(key)) return null;
  }
  const storefrontKey = params.get('storefront_key') || params.get('storefront');
  if (!storefrontKey) return null;
  if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
    || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
  if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
  return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
}

function sanitizedMyWorksMemberSearch(pathname, params) {
  if (!pathname.startsWith('/api/app/myworks/')) return undefined;

  const entries = [...params];
  const singleValues = (allowed) => {
    const output = new Map();
    for (const [name, value] of entries) {
      if (!allowed.has(name) || output.has(name)) return null;
      output.set(name, value);
    }
    return output;
  };
  const identifier = (value) => (
    typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(value)
      ? value
      : null
  );
  const slug = (value) => (
    typeof value === 'string' && value.length >= 2 && value.length <= 80
      && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
      ? value
      : null
  );

  if (pathname === '/api/app/myworks/profile/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'SUSPENDED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/myworks/profile/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/profile') {
    return entries.length === 0 ? '' : null;
  }
  if (pathname === '/api/app/myworks/profile/detail') {
    const values = singleValues(new Set(['profile_id']));
    const profileId = values?.size === 1 ? identifier(values.get('profile_id')) : null;
    return profileId ? `?profile_id=${encodeURIComponent(profileId)}` : null;
  }
  if (pathname === '/api/app/myworks/request/cancel/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/requests/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/myworks/requests/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/testimonies/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/myworks/resources/open') {
    const kind = params.get('resource_kind');
    if (params.getAll('resource_kind').length > 1) return null;
    if (kind && !['ARTICLE', 'VIDEO', 'AUDIO', 'GUIDE'].includes(kind)) return null;
    if ([...params.keys()].some((key) => key !== 'resource_kind')) return null;
    if (!kind) return '';
    return `?resource_kind=${encodeURIComponent(kind)}`;
  }
  if (pathname === '/api/app/myworks/resources/recorded') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/resources/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/charity-gifts/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PREVIEW', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/myworks/volunteer-reviews/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['INTEREST_ONLY', 'ELIGIBLE', 'INELIGIBLE', 'ASSIGNED', 'WITHDRAWN'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/myworks/volunteer-reviews/recorded' || pathname === '/api/app/myworks/volunteer-reviews/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/volunteer-signups/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['REQUESTED', 'CONFIRMED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/myworks/volunteer-signups/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/volunteer-signup/cancel/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/intentions/open') {
    const moderationState = params.get('moderation_state');
    if (params.getAll('moderation_state').length > 1) return null;
    if (moderationState && !['PRIVATE_ONLY', 'PENDING_REVIEW', 'APPROVED', 'REJECTED'].includes(moderationState)) return null;
    if ([...params.keys()].some((key) => key !== 'moderation_state')) return null;
    if (!moderationState) return '';
    return `?moderation_state=${encodeURIComponent(moderationState)}`;
  }
  if (pathname === '/api/app/myworks/intentions/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/requests'
    || pathname === '/api/app/myworks/request/cancel'
    || pathname === '/api/app/myworks/intentions'
    || pathname === '/api/app/myworks/resources'
    || pathname === '/api/app/myworks/volunteer-signups'
    || pathname === '/api/app/myworks/volunteer-reviews'
    || pathname === '/api/app/myworks/volunteer-signup/cancel') {
    return entries.length === 0 ? '' : null;
  }
  if (pathname === '/api/app/myworks/request') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/intention') {
    const values = singleValues(new Set(['intention_id']));
    const intentionId = values?.size === 1 ? identifier(values.get('intention_id')) : null;
    return intentionId ? `?intention_id=${encodeURIComponent(intentionId)}` : null;
  }
  if (pathname === '/api/app/myworks/participating-churches') {
    return entries.length === 0 ? '' : null;
  }
  if (pathname === '/api/app/myworks/participating-churches/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['UNVERIFIED', 'DIRECTORY_VERIFIED', 'SUSPENDED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/myworks/participating-churches/recorded' || pathname === '/api/app/myworks/participating-churches/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/churches/open') {
    const directoryStatus = params.get('directory_status');
    if (params.getAll('directory_status').length > 1) return null;
    if (directoryStatus && !['UNVERIFIED', 'DIRECTORY_VERIFIED', 'SUSPENDED'].includes(directoryStatus)) return null;
    if ([...params.keys()].some((key) => key !== 'directory_status')) return null;
    if (!directoryStatus) return '';
    return `?directory_status=${encodeURIComponent(directoryStatus)}`;
  }
  if (pathname === '/api/app/myworks/churches') {
    const values = singleValues(new Set(['city', 'region', 'country']));
    if (!values) return null;
    const output = new URLSearchParams();
    for (const name of ['city', 'region']) {
      if (!values.has(name)) continue;
      const value = unicodeText(values.get(name), {minimum: 1, maximum: 120, maximumBytes: 480});
      if (value == null) return null;
      output.set(name, value);
    }
    if (values.has('country')) {
      const country = values.get('country');
      if (!/^[A-Za-z]{2}$/.test(country)) return null;
      output.set('country', country.toUpperCase());
    }
    const search = output.toString();
    return search ? `?${search}` : '';
  }
  if (pathname === '/api/app/myworks/church') {
    const values = singleValues(new Set(['slug']));
    const publicSlug = values?.size === 1 ? slug(values.get('slug')) : null;
    return publicSlug ? `?slug=${encodeURIComponent(publicSlug)}` : null;
  }
  if (pathname === '/api/app/myworks/mercy-opportunities/open') {
    const values = singleValues(new Set(['work_category', 'limit']));
    if (!values) return null;
    const output = new URLSearchParams();
    if (values.has('work_category')) {
      const category = values.get('work_category');
      if (category !== 'CORPORAL' && category !== 'SPIRITUAL') return null;
      output.set('work_category', category);
    }
    if (values.has('limit')) {
      const limit = values.get('limit');
      if (!validUnsigned(limit, 1, 100)) return null;
      output.set('limit', limit);
    }
    const search = output.toString();
    return search ? `?${search}` : '';
  }
  if (pathname === '/api/app/myworks/mercy-opportunities') {
    return entries.length === 0 ? '' : null;
  }
  if (pathname === '/api/app/myworks/mercy-opportunities/recorded' || pathname === '/api/app/myworks/mercy-opportunities/command') {
    const values = singleValues(new Set(['request_id']));
    const requestId = values?.size === 1 ? identifier(values.get('request_id')) : null;
    return requestId ? `?request_id=${encodeURIComponent(requestId)}` : null;
  }
  if (pathname === '/api/app/myworks/opportunities') {
    const values = singleValues(new Set(['work_category', 'limit']));
    if (!values) return null;
    const output = new URLSearchParams();
    if (values.has('work_category')) {
      const category = values.get('work_category');
      if (category !== 'CORPORAL' && category !== 'SPIRITUAL') return null;
      output.set('work_category', category);
    }
    if (values.has('limit')) {
      const limit = values.get('limit');
      if (!validUnsigned(limit, 1, 100)) return null;
      output.set('limit', limit);
    }
    const search = output.toString();
    return search ? `?${search}` : '';
  }
  if (pathname === '/api/app/myworks/opportunity') {
    const values = singleValues(new Set(['opportunity_id', 'public_slug']));
    if (!values || values.size !== 1) return null;
    if (values.has('opportunity_id')) {
      const opportunityId = identifier(values.get('opportunity_id'));
      return opportunityId ? `?opportunity_id=${encodeURIComponent(opportunityId)}` : null;
    }
    const publicSlug = slug(values.get('public_slug'));
    return publicSlug ? `?public_slug=${encodeURIComponent(publicSlug)}` : null;
  }
  if (pathname === '/api/app/myworks/volunteer-signup') {
    const values = singleValues(new Set(['signup_id']));
    const signupId = values?.size === 1 ? identifier(values.get('signup_id')) : null;
    return signupId ? `?signup_id=${encodeURIComponent(signupId)}` : null;
  }
  return null;
}

function sanitizedParishAssistanceMemberSearch(pathname, params) {
  if (!pathname.startsWith('/api/app/parish-assistance/')) return undefined;
  const entries = [...params];
  if (pathname === '/api/app/parish-assistance/request/cancel/command') {
    if (entries.length !== 1 || entries[0][0] !== 'request_id') return null;
    const requestId = entries[0][1];
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)
      ? `?request_id=${encodeURIComponent(requestId)}`
      : null;
  }
  if (pathname === '/api/app/parish-assistance/request/cancel/recorded') {
    if (entries.length !== 1 || entries[0][0] !== 'request_id') return null;
    const requestId = entries[0][1];
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)
      ? `?request_id=${encodeURIComponent(requestId)}`
      : null;
  }
  if (pathname === '/api/app/parish-assistance/verified-responders/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/routing-proposals/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PROPOSED', 'CONFIRMED', 'SUPERSEDED', 'DECLINED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/dispositions/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACCEPTED', 'DECLINED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/credentials/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'EXPIRED', 'REVOKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/notifications/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'QUEUED', 'FAILED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/delegations/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED', 'EXPIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/delegations') {
    return entries.length === 0 ? '' : null;
  }
  if (pathname === '/api/app/parish-assistance/delegations/recorded' || pathname === '/api/app/parish-assistance/delegations/command') {
    if (entries.length !== 1 || entries[0][0] !== 'request_id') return null;
    const requestId = entries[0][1];
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)
      ? `?request_id=${encodeURIComponent(requestId)}`
      : null;
  }
  if (pathname === '/api/app/parish-assistance/requests/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/requests/recorded') {
    if (entries.length !== 1 || entries[0][0] !== 'request_id') return null;
    const requestId = entries[0][1];
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)
      ? `?request_id=${encodeURIComponent(requestId)}`
      : null;
  }
  if (pathname === '/api/app/parish-assistance/requests/command') {
    if (entries.length !== 1 || entries[0][0] !== 'request_id') return null;
    const requestId = entries[0][1];
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)
      ? `?request_id=${encodeURIComponent(requestId)}`
      : null;
  }
  if (pathname === '/api/app/parish-assistance/taxonomy/categories/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/taxonomy/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/assignments/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PROPOSED', 'ACCEPTED', 'REJECTED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/appointments/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PROPOSED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/categories/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (pathname === '/api/app/parish-assistance/categories'
    || pathname === '/api/app/parish-assistance/requests'
    || pathname === '/api/app/parish-assistance/request/cancel') {
    return entries.length === 0 ? '' : null;
  }
  if ((pathname !== '/api/app/parish-assistance/request'
      && pathname !== '/api/app/parish-assistance/request/status-events')
    || entries.length !== 1
    || entries[0][0] !== 'request_id') {
    return null;
  }
  const requestId = entries[0][1];
  return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)
    ? `?request_id=${encodeURIComponent(requestId)}`
    : null;
}

function sanitizedMemberAppSearch(url, method = 'GET') {
  if (url.search.length > 256) return null;
  const params = new URLSearchParams(url.search);
  if (url.pathname === '/api/app/family') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/family/household/memories/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/household/calendar/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if ((url.pathname === '/api/app/family/household/calendar'
      || url.pathname === '/api/app/family/household/memories')
    && method === 'POST') {
    return [...params].length === 0 ? '' : null;
  }
  const parishAssistanceSearch = sanitizedParishAssistanceMemberSearch(url.pathname, params);
  if (parishAssistanceSearch !== undefined) return parishAssistanceSearch;
  const myWorksSearch = sanitizedMyWorksMemberSearch(url.pathname, params);
  if (myWorksSearch !== undefined) return myWorksSearch;
  if (url.pathname === '/api/app/rosary/prayer-session') {
    if ([...params].length !== 1
      || !params.has('session_id')
      || params.getAll('session_id').length !== 1) return null;
    const sessionId = params.get('session_id');
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(sessionId)
      ? `?session_id=${encodeURIComponent(sessionId)}`
      : null;
  }
  if (url.pathname === '/api/app/offertory/saved-parish') {
    if ([...params].length !== 1 || !params.has('parish_id') || params.getAll('parish_id').length !== 1) return null;
    const parishId = params.get('parish_id');
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(parishId)
      ? `?parish_id=${encodeURIComponent(parishId)}`
      : null;
  }
  if (url.pathname === '/api/app/offertory/pastoral-request') {
    if ([...params].length !== 1
      || !params.has('pastoral_request_id')
      || params.getAll('pastoral_request_id').length !== 1) return null;
    const pastoralRequestId = params.get('pastoral_request_id');
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(pastoralRequestId)
      ? `?pastoral_request_id=${encodeURIComponent(pastoralRequestId)}`
      : null;
  }
  if (url.pathname === '/api/app/session/sign-out/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/session/sign-out/audit') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/password-change/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/password-change/audit') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/bootstrap/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/bootstrap/audit') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/session/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/session/denied/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/session/sign-in/audit') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/members/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/members/audit') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/home-parish/clear/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/home-parish/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/provider-events/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACCEPTED', 'REJECTED_DUPLICATE', 'REJECTED_CURRENCY', 'REJECTED_ORDER', 'EXCEPTION'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/settlement-runs/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['MATCHED', 'MISMATCH', 'EXCEPTION'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/donation-refunds/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['REQUESTED', 'APPROVED', 'BLOCKED_LIVE', 'REJECTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/parish-posts/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'WITHDRAWN'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/service-times/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/annual-statements/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'RECEIPT'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/donation-intents/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['INTENT_RECORDED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/donation-intents/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/parishes/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['UNVERIFIED', 'DIRECTORY_VERIFIED', 'GIVING_PENDING', 'GIVING_ELIGIBLE', 'SUSPENDED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/policy-records/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/recurring-plans/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'PAUSED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/memorial-gifts/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && status !== 'UNCHARGED_QUEUED') return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/memorial-gifts/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/publisher-grants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-role-grants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/support-cases/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/travel-visit-events/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['CREATE', 'REMOVE'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/travel-visits/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REMOVED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/travel-visits/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/travel-visits/remove/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/support/cases/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/support/cases/messages/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-resource-events/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['CREATE', 'PUBLISH', 'WITHDRAW'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-resources/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'WITHDRAWN'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-escalations/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['STANDARD', 'URGENT'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-request-events/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SUBMIT', 'ACKNOWLEDGE', 'CLOSE'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-requests/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'ACKNOWLEDGED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-requests/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/pastoral-request/cancel/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/privacy-preferences/revoke/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/privacy-preferences/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/saved-parishes/remove/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/saved-parishes/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/offertory/saved-parishes'
    || url.pathname === '/api/app/offertory/saved-parishes/remove'
    || url.pathname === '/api/app/offertory/home-parish'
    || url.pathname === '/api/app/offertory/home-parish/clear'
    || url.pathname === '/api/app/offertory/pastoral-requests'
    || url.pathname === '/api/app/offertory/pastoral-request/cancel'
    || url.pathname === '/api/app/offertory/privacy-preferences'
    || url.pathname === '/api/app/offertory/privacy-preferences/revoke'
    || url.pathname === '/api/app/rosary/account'
    || url.pathname === '/api/app/rosary/prayer-sessions') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/rosary/reminders/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'SUPPRESSED_QUIET_HOURS', 'BLOCKED_LIVE', 'FAILED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/capabilities/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SUPPORTED', 'DEPRECATED', 'UNSUPPORTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/memorial-campaigns/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'REVIEW', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/groups/memberships/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'LEFT', 'REMOVED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/accounts/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'SUSPENDED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/accounts') {
    if (method !== 'POST' || [...params].length !== 0) return null;
    return '';
  }
  if (url.pathname === '/api/app/rosary/organizations/grants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED', 'OWNER', 'STEWARD', 'COORDINATOR', 'FINANCE'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/organizations/grants') {
    if (method !== 'POST' || [...params].length !== 0) return null;
    return '';
  }
  if (url.pathname === '/api/app/rosary/organizations/grants/recorded' || url.pathname === '/api/app/rosary/organizations/grants/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/rosary/accounts/recorded' || url.pathname === '/api/app/rosary/accounts/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/rosary/coordinated-sessions') {
    if (method !== 'POST' || [...params].length !== 0) return null;
    return '';
  }
  if (url.pathname === '/api/app/rosary/coordinated-sessions/live') {
    if (method !== 'GET') return null;
    const mysterySet = params.get('mystery_set');
    if (params.getAll('mystery_set').length > 1) return null;
    if (mysterySet && !['JOYFUL', 'SORROWFUL', 'GLORIOUS', 'LUMINOUS'].includes(mysterySet)) return null;
    if ([...params.keys()].some((key) => key !== 'mystery_set')) return null;
    return mysterySet ? `?mystery_set=${encodeURIComponent(mysterySet)}` : '';
  }
  if (url.pathname === '/api/app/rosary/coordinated-sessions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SCHEDULED', 'LIVE', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/coordinated-sessions/participations/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['JOINED', 'LEFT'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/coordinated-sessions/recorded' || url.pathname === '/api/app/rosary/coordinated-sessions/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/rosary/prayer-sessions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'PAUSED', 'COMPLETED', 'ABANDONED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/rosary/prayer-sessions/command') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/workspace/open') {
    if (method !== 'GET') return null;
    const privacyLevel = params.get('privacy_level');
    if (params.getAll('privacy_level').length > 1) return null;
    if (privacyLevel && !['PRIVATE', 'CONSENT_REQUIRED'].includes(privacyLevel)) return null;
    if ([...params.keys()].some((key) => key !== 'privacy_level')) return null;
    if (!privacyLevel) return '';
    return `?privacy_level=${encodeURIComponent(privacyLevel)}`;
  }
  if (url.pathname === '/api/app/artisan/profile/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PRIVATE', 'CONSENT_REQUIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/profile/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/profile') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments/help/command') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments/decline/command') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments/respond') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['OFFERED', 'ACCEPTED', 'DECLINED', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments' && method !== 'POST') {
    if (!params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments' && method === 'POST') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/artisan/assignments/owner-help/command') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments/owner-decline/command') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignments/owner-decision') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/inquiry') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/remove' && method !== 'POST') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/close' && method !== 'POST') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/lock' && method !== 'POST') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/admit' && method !== 'POST') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/join' && method !== 'POST') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/invite' && method !== 'POST') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/membership/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms' && method !== 'POST') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/pairing' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/pairing/approve' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/pairing/revoke' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/media/grants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED', 'EXPIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/tv/media/grants/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/media/grants' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/media/audio-route' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/media/revoke' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if ((url.pathname === '/api/app/family/tv/rooms' || url.pathname === '/api/app/family/tv/rooms/invite' || url.pathname === '/api/app/family/tv/rooms/join' || url.pathname === '/api/app/family/tv/rooms/admit' || url.pathname === '/api/app/family/tv/rooms/lock' || url.pathname === '/api/app/family/tv/rooms/close' || url.pathname === '/api/app/family/tv/rooms/remove' || url.pathname === '/api/app/family/tv/rooms/privacy' || url.pathname === '/api/app/family/tv/rooms/captions' || url.pathname === '/api/app/family/tv/rooms/recording-preview' || url.pathname === '/api/app/family/tv/pairing' || url.pathname === '/api/app/family/tv/pairing/approve' || url.pathname === '/api/app/family/tv/pairing/revoke' || url.pathname === '/api/app/family/tv/media/grants' || url.pathname === '/api/app/family/tv/media/audio-route' || url.pathname === '/api/app/family/tv/media/revoke') && method === 'POST') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/family/tv/pairing/status') {
    const challengeId = params.get('challenge_id');
    if (!challengeId || params.getAll('challenge_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(challengeId)) return null;
    const allowed = new Set(['challenge_id', 'storefront', 'storefront_key']);
    for (const key of params.keys()) {
      if (!allowed.has(key) || params.getAll(key).length !== 1) return null;
    }
    if (params.has('storefront') && params.has('storefront_key')) return null;
    const storefront = params.get('storefront') || params.get('storefront_key');
    if (storefront && storefront !== 'CATHOLIC_CHRISTIAN' && storefront !== 'catholic-christian' && storefront !== 'HEBREW_JEWISH' && storefront !== 'hebrew-jewish') {
      return null;
    }
    const output = [`challenge_id=${encodeURIComponent(challengeId)}`];
    if (params.has('storefront')) output.push(`storefront=${encodeURIComponent(storefront)}`);
    if (params.has('storefront_key')) output.push(`storefront_key=${encodeURIComponent(storefront)}`);
    return `?${output.join('&')}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/snapshot') {
    const roomId = params.get('room_id');
    if (!roomId || params.getAll('room_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(roomId)) return null;
    const allowed = new Set(['room_id', 'storefront', 'storefront_key']);
    for (const key of params.keys()) {
      if (!allowed.has(key) || params.getAll(key).length !== 1) return null;
    }
    if (params.has('storefront') && params.has('storefront_key')) return null;
    const storefront = params.get('storefront') || params.get('storefront_key');
    if (storefront && storefront !== 'CATHOLIC_CHRISTIAN' && storefront !== 'catholic-christian' && storefront !== 'HEBREW_JEWISH' && storefront !== 'hebrew-jewish') {
      return null;
    }
    const output = [`room_id=${encodeURIComponent(roomId)}`];
    if (params.has('storefront')) output.push(`storefront=${encodeURIComponent(storefront)}`);
    if (params.has('storefront_key')) output.push(`storefront_key=${encodeURIComponent(storefront)}`);
    return `?${output.join('&')}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/privacy/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/privacy' && method === 'GET') {
    if (params.has('request_id')) {
      const requestId = params.get('request_id');
      if (!requestId || params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    const roomId = params.get('room_id');
    if (!roomId || params.getAll('room_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(roomId)) return null;
    const allowed = new Set(['room_id', 'storefront', 'storefront_key']);
    for (const key of params.keys()) {
      if (!allowed.has(key) || params.getAll(key).length !== 1) return null;
    }
    if (params.has('storefront') && params.has('storefront_key')) return null;
    const storefront = params.get('storefront') || params.get('storefront_key');
    if (storefront && storefront !== 'CATHOLIC_CHRISTIAN' && storefront !== 'catholic-christian' && storefront !== 'HEBREW_JEWISH' && storefront !== 'hebrew-jewish') {
      return null;
    }
    const output = [`room_id=${encodeURIComponent(roomId)}`];
    if (params.has('storefront')) output.push(`storefront=${encodeURIComponent(storefront)}`);
    if (params.has('storefront_key')) output.push(`storefront_key=${encodeURIComponent(storefront)}`);
    return `?${output.join('&')}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/captions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'WITHDRAWN'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/captions/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/captions' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/recording-preview/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PREVIEW_ONLY', 'DECLINED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/recording-preview/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tv/rooms/recording-preview' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/rights-clear/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/publications/catalog-approve') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/publications/approve') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/publications/content-review') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/independent-arrangements/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED_SANDBOX'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/privacy-incidents/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['REPORTED', 'ROUTED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/sandbox-orders/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SANDBOX_PREPARED', 'SANDBOX_COMPLETE'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/publications/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && ![
      'DRAFT', 'CONTENT_REVIEW', 'APPROVED', 'CHANGES_REQUIRED', 'REJECTED',
      'CATALOG_APPROVED', 'PUBLISHED', 'UNPUBLISHED'
    ].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/publications') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PENDING', 'CLEARED', 'BLOCKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/artifacts') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/reviews/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/reviews/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['RECEIVED', 'IN_REVIEW', 'CHANGES_REQUIRED', 'APPROVED', 'REJECTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/reviews') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/submissions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['RECEIVED', 'IN_REVIEW', 'CHANGES_REQUIRED', 'APPROVED', 'REJECTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/submissions') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/document/restore') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/document/archive') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/approvals/decide') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/memberships/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vault/approvals/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'DECIDED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vault/approvals/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/document/submit') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/documents/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ops-health/status/flags') {
    if (method !== 'GET') return null;
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/ops-health/rollback-smoke/open') {
    if (method !== 'GET') return null;
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/ops-health/rollback-smoke/latest') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/ops-health/rollback-smoke/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ops-health/rollback-smoke/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ops-health/snapshots/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['HEALTHY', 'DEGRADED', 'ROLLBACK_READY'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ops-health/alerts/open') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/ops-health/alerts/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ops-health/alerts/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ops-health/snapshots/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ops-health/snapshots/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/privacy/preferences/revoke/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/privacy/preferences/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/language-preservation/reviews/open') {
    if (method !== 'GET') return null;
    const decision = url.searchParams.get('decision');
    if (url.searchParams.getAll('decision').length > 1) return null;
    if (decision && !['APPROVE', 'REJECT', 'REQUEST_CHANGES'].includes(decision)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'decision')) return null;
    if (!decision) return '';
    return `?decision=${encodeURIComponent(decision)}`;
  }
  if (url.pathname === '/api/app/language-preservation/reviews/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/language-preservation/contributions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'REJECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/language-preservation/contributions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/language-preservation/contributions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/language-preservation/publications/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['APPROVED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/language-preservation/publications/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/language-preservation/resources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['PRESERVED', 'RESTRICTED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/language-preservation/resources/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/language-preservation/resources/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/translations/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'REVIEWED', 'REJECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/translations/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/translations/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/verify/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/transcriptions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'VERIFIED', 'REJECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/transcriptions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/transcriptions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/pages/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['CAPTURED', 'QC_PASSED', 'QC_FAILED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/pages/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/works/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['INGESTING', 'QC', 'READY', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/works/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/manuscript-transcription/works/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/readings/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'REVIEW_REQUIRED', 'ACCEPTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/facilities-management/readings/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/readings/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/meters/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'INACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/facilities-management/meters/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/meters/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/transitions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_PROGRESS', 'INSPECTING', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/facilities-management/transitions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/work-orders/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_PROGRESS', 'INSPECTING', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/facilities-management/work-orders/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/reports/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'TRIAGED', 'REJECTED', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/facilities-management/reports/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/facilities-management/reports/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/offers/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (url.searchParams.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/offers/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/substitutes/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'FILLED', 'CANCELLED', 'COORDINATOR_RESOLVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/substitutes/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/substitutes/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/reminders/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'RETRY_QUEUED', 'SENT_QUEUED', 'OPTED_OUT'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/reminders/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/reminders/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/preferences/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'OPTED_OUT'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/preferences/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/preferences/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/commitments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RESERVED', 'CANCELLED', 'COVERED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/commitments/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/commitments/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/schedules/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'CLOSED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/schedules/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/adoration-scheduler/schedules/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/acknowledge/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/inquiries/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'ACKNOWLEDGED', 'ASSIGNED', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/inquiries/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/inquiries/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/directors/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'INACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/directors/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/directors/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/communities/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'INACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/communities/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/communities/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/paths/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/paths/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vocation-resources/paths/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/referrals/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'ASSIGNED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/evangelization/referrals/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/referrals/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/contacts/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'INACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/evangelization/contacts/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/contacts/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/publish/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/packets/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'READY_FOR_REVIEW', 'PUBLISHED', 'REJECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/evangelization/packets/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/questions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'PACKED', 'REVIEWING', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/evangelization/questions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/questions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/resources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/evangelization/resources/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/evangelization/resources/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/status/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/checkins/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/formation-journal/checkins/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/checkins/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/goals/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'PAUSED', 'COMPLETED', 'REVISED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/formation-journal/goals/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/goals/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/progress/open') {
    if (method !== 'GET') return null;
    const readingStatus = url.searchParams.get('reading_status');
    if (url.searchParams.getAll('reading_status').length > 1) return null;
    if (readingStatus && !['QUEUED', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'].includes(readingStatus)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'reading_status')) return null;
    if (!readingStatus) return '';
    return `?reading_status=${encodeURIComponent(readingStatus)}`;
  }
  if (url.pathname === '/api/app/formation-journal/progress/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/reading/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/formation-journal/reading/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/reading/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/seal/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/entries/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'SEALED', 'REVOKED', 'EXPORTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/formation-journal/entries/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/formation-journal/entries/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/rehearsals/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'CLOSED', 'CANCELLED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacred-music/rehearsals/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/rehearsals/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/ensembles/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacred-music/ensembles/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/ensembles/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/resources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'READY', 'EXPIRED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacred-music/resources/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/resources/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/plans/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacred-music/plans/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/plans/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/works/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['CATALOGED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacred-music/works/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacred-music/works/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/approve/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/items/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['PENDING', 'ASSIGNED', 'DONE'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/items/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/items/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/plans/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'IN_REVIEW', 'APPROVED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/plans/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/plans/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/confirm/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/applicability/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['CANDIDATE', 'CONFIRMED', 'REJECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/applicability/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/applicability/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/passages/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/passages/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/passages/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/norms/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['VERIFIED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/norms/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/norms/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/packets/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'REVIEWED', 'PUBLISHED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/homily-research/packets/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/packets/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/context/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'REVIEWED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/homily-research/context/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/context/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/patristic-passages/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/homily-research/patristic-passages/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/patristic-passages/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/works/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['PUBLISHED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/homily-research/works/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/works/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/passages/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/homily-research/passages/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/passages/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/editions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['AUTHORIZED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/homily-research/editions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/homily-research/editions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/dispose/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/flags/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'ACCEPTED', 'EDITED', 'DISMISSED', 'ESCALATED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/canon-law/flags/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/flags/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/matters/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_REVIEW', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/canon-law/matters/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/matters/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/jurisprudence/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['PUBLISHED', 'COMPARTMENTED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/canon-law/jurisprudence/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/jurisprudence/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/search/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/canon-law/search/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/search/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/provisions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'SUPERSEDED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/canon-law/provisions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/provisions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/sources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['VERIFIED', 'SUPERSEDED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/canon-law/sources/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/canon-law/sources/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/approve/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/themes/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/synthesis/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/synthesis/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/progress/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/progress/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/materials/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/materials/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/materials/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/withdraw/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/responses/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'SUBMITTED', 'AMENDED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/responses/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/responses/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/grants/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED', 'EXPIRED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/grants/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/grants/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/consultations/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/consultations/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/synodal-consultation/consultations/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/transitions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/stages/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['PENDING', 'ASSIGNED', 'IN_REVIEW', 'COMPLETED', 'RETURNED', 'BLOCKED', 'SKIPPED_WITH_AUTHORITY'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/stages/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/findings/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/findings/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/requirement-sets/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/requirement-sets/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/requirement-sets/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/grants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED', 'EXPIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/grants/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/grants/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/documents/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['REQUESTED', 'RECEIVED', 'INVALID', 'EXPIRED', 'SUPERSEDED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/documents/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/dossiers/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && ![
      'DRAFT', 'INTAKE', 'INCOMPLETE', 'READY_FOR_REVIEW', 'UNDER_REVIEW', 'REVIEW_COMPLETE',
      'DECISION_RECORDED', 'SEALED', 'ARCHIVED', 'NEEDS_INFORMATION', 'RETURNED', 'ON_HOLD', 'WITHDRAWN', 'CANCELLED'
    ].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/dossiers/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/appointment-dossiers/dossiers/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/checks/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-rights/checks/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/checks/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/terms/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-rights/terms/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/terms/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/licenses/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'REVIEW', 'EXECUTED', 'ACTIVE', 'EXPIRED', 'TERMINATED', 'SUPERSEDED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-rights/licenses/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/licenses/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/decide/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/messages/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (url.searchParams.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/messages/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/permissions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'SUBMITTED', 'AUTHORITY_VERIFICATION', 'ACKNOWLEDGED', 'NEGOTIATION', 'GRANTED', 'DENIED', 'NEEDS_INFORMATION', 'WITHDRAWN', 'EXPIRED', 'CANCELLED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-rights/permissions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/permissions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/review/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/evidence/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-rights/evidence/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/evidence/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/assertions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/works/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['REGISTERED', 'RESEARCHING', 'RESTRICTED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-rights/works/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-rights/works/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/resolve/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/findings/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'ACCEPTED', 'EDITED', 'DISMISSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/findings/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/findings/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/precedents/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/precedents/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/precedents/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/revisions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/revisions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/revisions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/drafts/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'IN_REVIEW', 'APPROVED', 'EXPORTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/drafts/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/matters/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_REVIEW', 'APPROVED', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/matters/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/matters/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/entries/open') {
    if (method !== 'GET') return null;
    const custodyState = url.searchParams.get('custody_state');
    if (url.searchParams.getAll('custody_state').length > 1) return null;
    if (custodyState && !['PRESENT', 'MOVED', 'MISSING', 'ADDED'].includes(custodyState)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'custody_state')) return null;
    if (!custodyState) return '';
    return `?custody_state=${encodeURIComponent(custodyState)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/entries/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/entries/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/inventories/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'ATTESTED', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/inventories/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/inventories/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/transitions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['TRIAGED', 'ASSESSED', 'PLANNED', 'APPROVED', 'IN_PROGRESS', 'CLOSED', 'BLOCKED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/transition/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/needs/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['REPORTED', 'TRIAGED', 'ASSESSED', 'PLANNED', 'APPROVED', 'IN_PROGRESS', 'CLOSED', 'BLOCKED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/needs/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/needs/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/artifacts/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'VERIFIED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/artifacts/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/artifacts/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/sites/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'VERIFIED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/sites/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/sites/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/classify/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/inconsistencies/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['CANDIDATE', 'CLASSIFIED', 'RESOLVED', 'DISMISSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-verification/inconsistencies/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/reviews/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-verification/verify/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/segments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'HUMAN_VERIFIED', 'PUBLISHED', 'CORRECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-verification/segments/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/segments/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/documents/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'VERIFIED_PUBLIC', 'RESTRICTED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-verification/documents/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/documents/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/archives/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'INACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/archive-verification/archives/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/archives/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/resources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/resources/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/resources/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/reviews/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'APPEALED', 'CORRECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/reviews/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/submissions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'RETURNED', 'ACCEPTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/submissions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/assignments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ASSIGNED', 'ACKNOWLEDGED', 'SUBMITTED', 'REVIEWED', 'APPEALED', 'CORRECTED', 'CANCELED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/assignments/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/assignments/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/modules/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/modules/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/modules/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/enrollments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'COMPLETED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/enrollments/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/enrollments/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/programs/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'ACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/programs/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/programs/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/tasks/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'CANCELED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/clergy-office/tasks/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/tasks/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/drafts/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'REVIEW_REQUIRED', 'APPROVED', 'REJECTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/clergy-office/drafts/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/correspondence/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECEIVED', 'CLASSIFIED', 'ASSIGNED', 'DRAFTED', 'REVIEW_REQUIRED', 'APPROVED', 'SENT_QUEUED', 'ARCHIVED', 'RETURNED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/clergy-office/correspondence/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/correspondence/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/accept/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/offers/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (url.searchParams.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/offers/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OFFERED', 'ACCEPTED', 'EXPIRED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/clergy-office/offers/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/appointments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['REQUESTED', 'SCREENING', 'TIME_OFFERED', 'CONFIRMED', 'COMPLETED', 'NEEDS_INFO', 'DECLINED', 'CANCELED', 'RESCHEDULED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/clergy-office/appointments/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/appointments/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/offices/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'INACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/clergy-office/offices/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/offices/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/tasks/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ASSIGNED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'COMPLETED', 'ESCALATED', 'CANCELED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/tasks/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/alerts/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVAL_REQUIRED', 'APPROVED', 'QUEUED', 'CORRECTED', 'RETRACTED', 'EXPIRED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/alerts/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/incidents/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/reports/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECEIVED', 'TRIAGE', 'VERIFIED', 'UNVERIFIED', 'DUPLICATE', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/reports/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/reports/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/preservation/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/preservation/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/contributions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['QUARANTINED', 'APPRAISED', 'REJECTED', 'PRESERVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/contributions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/contributions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/records/restricted/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/records/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED_PUBLIC', 'RESTRICTED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/records/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/records/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/collections/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'ACTIVE', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/collections/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/collections/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/institutes/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'INACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/institutes/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/institutes/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/attempts/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'REVIEWED', 'APPEALED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/attempts/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/attempts/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/exercises/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/exercises/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/exercises/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/lessons/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/lessons/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/lessons/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/courses/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/courses/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/courses/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/reviews/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'RECORDED') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/reviews/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/sources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/sources/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/sources/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/projects/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_REVIEW', 'BLOCKED', 'PUBLISHED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/projects/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/projects/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/anomalies/resolve/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/anomalies/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'EXPLAINED', 'DISMISSED', 'ESCALATED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/anomalies/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/anomalies/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/reports/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/batches/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/funds/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/funds/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/funds/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/resources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/resources/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/resources/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/appeals/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/plans/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (url.searchParams.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/plans/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'SUPERSEDED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/plans/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/requests/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'IN_REVIEW', 'APPROVED', 'DENIED', 'APPEALED', 'FULFILLED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/requests/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/requests/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/profiles/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'CLEARED', 'DELETED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/profiles/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/profiles/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/referrals/decide/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/referrals/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['PENDING_CONSENT', 'APPROVED', 'DECLINED', 'WITHDRAWN', 'ACCEPTED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/referrals/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (url.searchParams.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/referrals/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/decisions/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (url.searchParams.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/decisions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'SUPERSEDED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/decisions/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/ministries/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/ministries/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/ministries/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/requests/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'TRIAGED', 'REFERRED', 'DECLINED', 'WITHDRAWN', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/requests/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/requests/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/inquiries/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'ACKNOWLEDGED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ocia/inquiries/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/inquiries/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/plans/clear/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/plans/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'CLEARED', 'DELETED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ocia/plans/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/plans/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/programs/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'STALE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ocia/programs/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/programs/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/topics/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ocia/topics/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ocia/topics/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/findings/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'RECORDED', 'BLOCKED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/findings/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/directives/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'SUPERSEDED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/directives/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/directives/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/projects/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_REVIEW', 'BLOCKED', 'CLOSED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/projects/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/projects/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/translation/resolve/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/translation/issues/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/translation/terms/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/translation/terms/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/translation/terms/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/translation/segments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'FLAGGED', 'RESOLVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/translation/projects/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_REVIEW', 'BLOCKED', 'APPROVED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/translation/projects/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/translation/sources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'READY', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/translation/sources/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/translation/sources/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/events/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/events/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/documents/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECEIVED', 'REJECTED', 'SUPERSEDED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/tribunal/documents/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/documents/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/grants/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/tribunal/grants/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/grants/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/cases/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'CLOSED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/tribunal/cases/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/tribunal/cases/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/accept/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offers/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offers/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OFFERED', 'ACCEPTED', 'EXPIRED', 'CANCELLED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offers/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/preparation/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/requests/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/appointment-requests/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/requests/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offerings/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offerings/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offerings/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ethics/comparisons/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'RECORDED', 'BLOCKED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ethics/comparisons/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ethics/comparisons/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ethics/documents/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'SUPERSEDED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ethics/documents/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ethics/documents/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ethics/projects/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'IN_REVIEW', 'CLOSED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/ethics/projects/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/ethics/projects/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/reviews/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'RECORDED', 'PUBLISHED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/fact-checker/reviews/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/sources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/fact-checker/sources/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/sources/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/claims/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'IN_REVIEW', 'RESOLVED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/fact-checker/claims/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/claims/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/notifications/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'RECORDED', 'CANCELLED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/volunteer/notifications/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/notifications/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/completions/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['COMPLETE', 'EXPIRED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/volunteer/completions/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/training/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/volunteer/training/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/training/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/applications/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'DECLINED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/volunteer/applications/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/applications/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/requests/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'REVIEWING', 'ROUTED', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/requests/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/requests/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/guides/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/guides/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/guides/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/resources/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/resources/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/resources/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/checks/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ASSESSED', 'ESCALATED', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/checks/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/checks/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/guidance/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/guidance/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/guidance/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/modules/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/modules/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/modules/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/inquiries/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'ROUTED', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/inquiries/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/inquiries/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/comparisons/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/comparisons/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/comparisons/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/programs/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/programs/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/programs/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/requests/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'NEEDS_INFO', 'IN_REVIEW', 'FULFILLED', 'DECLINED', 'CANCELLED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/requests/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/requests/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/custodians/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/custodians/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/safeguarding/referrals/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'SENT_QUEUED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/safeguarding/referrals/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/safeguarding/resources/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/safeguarding/resources/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/safeguarding/reports/open') {
    if (method !== 'GET') return null;
    const category = params.get('concern_category');
    if (params.getAll('concern_category').length > 1) return null;
    if (category && !['CHILD', 'VULNERABLE_ADULT', 'CLERGY', 'VOLUNTEER', 'OTHER'].includes(category)) return null;
    if ([...params.keys()].some((key) => key !== 'concern_category')) return null;
    if (!category) return '';
    return `?concern_category=${encodeURIComponent(category)}`;
  }
  if (url.pathname === '/api/app/safeguarding/reports/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/safeguarding/reports/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/accessibility/requests/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SUBMITTED', 'IN_REVIEW', 'CONFIRMED', 'ALTERNATIVE_OFFERED', 'DECLINED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/accessibility/requests/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/accessibility/requests/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/accessibility/media/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/accessibility/media/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/accessibility/media/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/accessibility/facts/open') {
    if (method !== 'GET') return null;
    const parishPublicId = params.get('parish_public_id');
    const featureCategory = params.get('feature_category');
    if (params.getAll('parish_public_id').length !== 1) return null;
    if (!parishPublicId || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(parishPublicId)) return null;
    if (params.getAll('feature_category').length > 1) return null;
    if (featureCategory && !['ENTRANCE', 'SEATING', 'RESTROOM', 'SENSORY', 'COMMUNICATION', 'CONTACT', 'PARKING', 'OTHER'].includes(featureCategory)) return null;
    if ([...params.keys()].some((key) => key !== 'parish_public_id' && key !== 'feature_category')) return null;
    if (!featureCategory) return `?parish_public_id=${encodeURIComponent(parishPublicId)}`;
    return `?parish_public_id=${encodeURIComponent(parishPublicId)}&feature_category=${encodeURIComponent(featureCategory)}`;
  }
  if (url.pathname === '/api/app/accessibility/facts/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/accessibility/facts/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/verified/announcements/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/verified/announcements/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/verified/announcements/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/verified/reviews/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'CLOSED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/verified/reviews/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/verified/reviews/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/verified/checks/open') {
    if (method !== 'GET') return null;
    const result = params.get('result');
    if (params.getAll('result').length > 1) return null;
    if (result && !['AUTHENTIC', 'UNKNOWN', 'MISMATCH'].includes(result)) return null;
    if ([...params.keys()].some((key) => key !== 'result')) return null;
    if (!result) return '';
    return `?result=${encodeURIComponent(result)}`;
  }
  if (url.pathname === '/api/app/verified/checks/recorded') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/verified/checks/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/availabilities/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/availabilities/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'DRAFT') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return '?status=DRAFT';
  }
  if (url.pathname === '/api/app/contractor/availabilities/recorded') {
    if (method !== 'GET') return null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/customizations/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/customizations/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'DRAFT') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return '?status=DRAFT';
  }
  if (url.pathname === '/api/app/contractor/customizations/recorded') {
    if (method !== 'GET') return null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/listings/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/listings/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'DRAFT') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return '?status=DRAFT';
  }
  if (url.pathname === '/api/app/contractor/listings/recorded') {
    if (method !== 'GET') return null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/storefronts/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/storefronts/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'DRAFT') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return '?status=DRAFT';
  }
  if (url.pathname === '/api/app/contractor/storefronts/recorded') {
    if (method !== 'GET') return null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/applications/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && status !== 'APPLIED') return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/contractor/applications/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/contractor/applications/recorded') {
    if (method !== 'GET') return null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/ip/records/open') {
    if (method !== 'GET') return null;
    const projectId = params.get('project_id');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    const ipType = params.get('ip_type');
    if (params.getAll('ip_type').length > 1) return null;
    if (ipType && !['ENGINEERING_DESIGN', 'FIRMWARE', 'TECHNICAL_DOC', 'OTHER_IP'].includes(ipType)) return null;
    const allowed = new Set(['project_id', ...(ipType ? ['ip_type'] : [])]);
    if ([...params.keys()].some((key) => !allowed.has(key))) return null;
    const search = new URLSearchParams();
    search.set('project_id', projectId);
    if (ipType) search.set('ip_type', ipType);
    return `?${search.toString()}`;
  }
  if (url.pathname === '/api/app/vault/ip/records/recorded') {
    if (method !== 'GET') return null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/ip/records') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/search/index') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/backups/verify') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/backups/open') {
    if (method !== 'GET') return null;
    const state = url.searchParams.get('verification_state');
    if (url.searchParams.getAll('verification_state').length > 1) return null;
    if (state && !['RECORDED', 'VERIFIED', 'FAILED'].includes(state)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'verification_state')) return null;
    if (!state) return '';
    return `?verification_state=${encodeURIComponent(state)}`;
  }
  if (url.pathname === '/api/app/vault/backups/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/backups/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/folders/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vault/folders/recorded') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/folders/command') {
    if (!params.has('request_id')) return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (!url.search) return '';
  if (url.pathname === '/api/app/session/auth-readiness') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/home' || url.pathname === '/api/app/session') return '';
  if (params.has('role')) return null;
  if ((params.has('storefront') || params.has('storefront_key'))
    && ![
      '/api/app/marketplace/listing',
      '/api/app/marketplace/interest',
      '/api/app/marketplace/listings',
      '/api/app/marketplace',
      '/api/app/cart/lines',
      '/api/app/cart',
      '/api/app/cart/quote',
      '/api/app/catalog',
      '/api/app/catalog/legacy-count',
      '/api/app/catalog/legacy-item',
      '/api/app/catalog/membership-count',
      '/api/app/catalog/search-scope',
      '/api/app/orders/commerce-storefront',
      '/api/app/orders/ai-budget/policy',
      '/api/app/catalog/item',
      '/api/app/catalog/tags',
      '/api/app/contractor/application',
      '/api/app/contractor/storefront',
      '/api/app/contractor/listing',
      '/api/app/contractor/customization',
      '/api/app/contractor/availability',
      '/api/app/contractor/catalog',
      '/api/app/contractor/catalog/item',
      '/api/app/contractor/community-merchandise',
      '/api/app/contractor/community-merchandise/item',
      '/api/app/contractor/artists',
      '/api/app/contractor/seller',
      '/api/app/contractor/protections',
      '/api/app/verified/check',
      '/api/app/verified/review',
      '/api/app/verified/announcement',
      '/api/app/accessibility/parish',
      '/api/app/accessibility/fact',
      '/api/app/accessibility/media',
      '/api/app/accessibility/request',
      '/api/app/accessibility/parishes',
      '/api/app/accessibility/captions',
      '/api/app/safeguarding/report',
      '/api/app/safeguarding/resources',
      '/api/app/safeguarding/resource',
      '/api/app/safeguarding/referral',
      '/api/app/sacramental-records/custodians',
      '/api/app/sacramental-records/custodian',
      '/api/app/sacramental-records/request',
      '/api/app/catholic-charities',
      '/api/app/catholic-charities/charity',
      '/api/app/catholic-charities/programs',
      '/api/app/catholic-charities/program',
      '/api/app/catholic-charities/comparison',
      '/api/app/catholic-charities/inquiry',
      '/api/app/cyber-coach/modules',
      '/api/app/cyber-coach/module',
      '/api/app/cyber-coach/guidance',
      '/api/app/cyber-coach/guide',
      '/api/app/cyber-coach/check',
      '/api/app/support-toolkit/resources',
      '/api/app/support-toolkit/resource',
      '/api/app/support-toolkit/guides',
      '/api/app/support-toolkit/guide',
      '/api/app/support-toolkit/request',
      '/api/app/volunteer/application',
      '/api/app/volunteer/training',
      '/api/app/volunteer/module',
      '/api/app/volunteer/completion',
      '/api/app/volunteer/notification',
      '/api/app/fact-checker/claim',
      '/api/app/fact-checker/sources',
      '/api/app/fact-checker/source',
      '/api/app/fact-checker/review',
      '/api/app/ethics/project',
      '/api/app/ethics/documents',
      '/api/app/ethics/document',
      '/api/app/ethics/comparison',
      '/api/app/sacramental-scheduling/request',
      '/api/app/sacramental-scheduling/offerings',
      '/api/app/sacramental-scheduling/offering',
      '/api/app/sacramental-scheduling/item',
      '/api/app/sacramental-scheduling/offer',
      '/api/app/tribunal/case',
      '/api/app/tribunal/grant',
      '/api/app/tribunal/document',
      '/api/app/tribunal/event',
      '/api/app/translation/source',
      '/api/app/translation/sources',
      '/api/app/translation/project',
      '/api/app/translation/segment',
      '/api/app/translation/term',
      '/api/app/translation/terms',
      '/api/app/translation/issue',
      '/api/app/healthcare-ethics/project',
      '/api/app/healthcare-ethics/directive',
      '/api/app/healthcare-ethics/directives',
      '/api/app/healthcare-ethics/finding',
      '/api/app/ocia/topic',
      '/api/app/ocia/topics',
      '/api/app/ocia/program',
      '/api/app/ocia/programs',
      '/api/app/ocia/plan',
      '/api/app/ocia/inquiry',
      '/api/app/assistance-triage/request',
      '/api/app/assistance-triage/ministry',
      '/api/app/assistance-triage/ministries',
      '/api/app/assistance-triage/decision',
      '/api/app/assistance-triage/referral',
      '/api/app/disability-accommodation/profile',
      '/api/app/disability-accommodation/request',
      '/api/app/disability-accommodation/plan',
      '/api/app/disability-accommodation/resource',
      '/api/app/disability-accommodation/resources',
      '/api/app/financial-integrity/batch',
      '/api/app/financial-integrity/report',
      '/api/app/financial-integrity/anomaly',
      '/api/app/financial-integrity/fund',
      '/api/app/financial-integrity/funds',
      '/api/app/ecumenical-research/project',
      '/api/app/ecumenical-research/source',
      '/api/app/ecumenical-research/sources',
      '/api/app/ecumenical-research/review',
      '/api/app/ai-literacy/course',
      '/api/app/ai-literacy/lesson',
      '/api/app/ai-literacy/exercise',
      '/api/app/ai-literacy/attempt',
      '/api/app/institute-knowledge/institute',
      '/api/app/institute-knowledge/collection',
      '/api/app/institute-knowledge/records',
      '/api/app/institute-knowledge/record',
      '/api/app/institute-knowledge/contribution',
      '/api/app/institute-knowledge/event',
      '/api/app/crisis-coordination/report',
      '/api/app/crisis-coordination/incident',
      '/api/app/crisis-coordination/alert',
      '/api/app/crisis-coordination/task',
      '/api/app/clergy-office/office',
      '/api/app/clergy-office/appointment',
      '/api/app/clergy-office/offer',
      '/api/app/clergy-office/item',
      '/api/app/clergy-office/draft',
      '/api/app/clergy-office/task',
      '/api/app/seminary-formation/program',
      '/api/app/seminary-formation/enrollment',
      '/api/app/seminary-formation/module',
      '/api/app/seminary-formation/assignment',
      '/api/app/seminary-formation/submission',
      '/api/app/seminary-formation/review',
      '/api/app/seminary-formation/resources',
      '/api/app/seminary-formation/resource',
      '/api/app/archive-verification/archive',
      '/api/app/archive-verification/documents',
      '/api/app/archive-verification/document',
      '/api/app/archive-verification/segment',
      '/api/app/archive-verification/review',
      '/api/app/archive-verification/inconsistency',
      '/api/app/heritage-preservation/site',
      '/api/app/heritage-preservation/artifact',
      '/api/app/heritage-preservation/need',
      '/api/app/heritage-preservation/transition',
      '/api/app/heritage-preservation/inventory',
      '/api/app/heritage-preservation/entry',
      '/api/app/curial-drafting/matter',
      '/api/app/curial-drafting/draft',
      '/api/app/curial-drafting/revision',
      '/api/app/curial-drafting/precedents',
      '/api/app/curial-drafting/precedent',
      '/api/app/curial-drafting/finding',
      '/api/app/archive-rights/work',
      '/api/app/archive-rights/assertion',
      '/api/app/archive-rights/record',
      '/api/app/archive-rights/permission',
      '/api/app/archive-rights/message',
      '/api/app/archive-rights/license',
      '/api/app/archive-rights/term',
      '/api/app/archive-rights/check',
      '/api/app/appointment-dossiers/dossier',
      '/api/app/appointment-dossiers/document',
      '/api/app/appointment-dossiers/grant',
      '/api/app/appointment-dossiers/requirement-set',
      '/api/app/appointment-dossiers/finding',
      '/api/app/appointment-dossiers/stage',
      '/api/app/appointment-dossiers/transition',
      '/api/app/synodal-consultation/consultation',
      '/api/app/synodal-consultation/grant',
      '/api/app/synodal-consultation/response',
      '/api/app/synodal-consultation/material',
      '/api/app/synodal-consultation/progress-record',
      '/api/app/synodal-consultation/synthesis-run',
      '/api/app/canon-law/source',
      '/api/app/canon-law/provision',
      '/api/app/canon-law/search-run',
      '/api/app/canon-law/decision',
      '/api/app/canon-law/matter',
      '/api/app/canon-law/flag',
      '/api/app/homily-research/edition',
      '/api/app/homily-research/passage',
      '/api/app/homily-research/scripture-search',
      '/api/app/homily-research/work',
      '/api/app/homily-research/patristic-passage',
      '/api/app/homily-research/patristics-search',
      '/api/app/homily-research/context-entry',
      '/api/app/homily-research/packet',
      '/api/app/liturgical-rubrics/norm',
      '/api/app/liturgical-rubrics/passage',
      '/api/app/liturgical-rubrics/search',
      '/api/app/liturgical-rubrics/run',
      '/api/app/liturgical-rubrics/plan',
      '/api/app/liturgical-rubrics/item',
      '/api/app/sacred-music/work',
      '/api/app/sacred-music/plan',
      '/api/app/sacred-music/resource',
      '/api/app/sacred-music/ensemble',
      '/api/app/sacred-music/rehearsal',
      '/api/app/formation-journal/entry',
      '/api/app/formation-journal/reading-item',
      '/api/app/formation-journal/progress-record',
      '/api/app/formation-journal/goal',
      '/api/app/formation-journal/checkin',
      '/api/app/evangelization/resource',
      '/api/app/evangelization/question',
      '/api/app/evangelization/packet',
      '/api/app/evangelization/contact',
      '/api/app/evangelization/referral',
      '/api/app/vocation-resources/path',
      '/api/app/vocation-resources/community',
      '/api/app/vocation-resources/director',
      '/api/app/vocation-resources/inquiry',
      '/api/app/adoration-scheduler/schedule',
      '/api/app/adoration-scheduler/commitment',
      '/api/app/adoration-scheduler/preference',
      '/api/app/adoration-scheduler/reminder',
      '/api/app/adoration-scheduler/substitute',
      '/api/app/adoration-scheduler/offer',
      '/api/app/facilities-management/report',
      '/api/app/facilities-management/work-order',
      '/api/app/facilities-management/transition',
      '/api/app/facilities-management/meter',
      '/api/app/facilities-management/reading',
      '/api/app/manuscript-transcription/work',
      '/api/app/manuscript-transcription/page',
      '/api/app/manuscript-transcription/transcription',
      '/api/app/manuscript-transcription/translation',
      '/api/app/language-preservation/resource',
      '/api/app/language-preservation/publication',
      '/api/app/language-preservation/contribution',
      '/api/app/language-preservation/review'
    ].includes(url.pathname)) {
    return null;
  }
  if (url.pathname === '/api/app/family/comments/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const moderationState = params.get('moderation_state');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('moderation_state').length > 1) return null;
    if (moderationState && !['VISIBLE', 'HIDDEN'].includes(moderationState)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'moderation_state')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (moderationState) query.set('moderation_state', moderationState);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/comments/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/comments') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/votes/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/votes/open') {
    if (method !== 'GET') return null;
    const voteValue = params.get('vote_value');
    if (params.getAll('vote_value').length > 1) return null;
    if (voteValue && !['FOR', 'AGAINST', 'ABSTAIN'].includes(voteValue)) return null;
    if ([...params.keys()].some((key) => key !== 'vote_value')) return null;
    if (!voteValue) return '';
    return `?vote_value=${encodeURIComponent(voteValue)}`;
  }
  if (url.pathname === '/api/app/family/reunions/votes') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/locations/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'SELECTED', 'WITHDRAWN'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/reunions/locations/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/locations') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const status = params.get('status');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('status').length > 1) return null;
    if (status && !['PLANNING', 'SCHEDULED', 'CANCELLED', 'COMPLETED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'status')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (status) query.set('status', status);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/reunions/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/forum/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const postKind = params.get('post_kind');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('post_kind').length > 1) return null;
    if (postKind && !['DISCUSSION', 'ANNOUNCEMENT'].includes(postKind)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'post_kind')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (postKind) query.set('post_kind', postKind);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/forum/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/forum' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/calendar/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const timezone = params.get('timezone');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('timezone').length > 1) return null;
    if (timezone && timezone !== 'America/New_York' && timezone !== 'Europe/London') return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'timezone')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (timezone) query.set('timezone', timezone);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/calendar/recorded') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/calendar' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/ballots/links/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/ballots/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const status = params.get('status');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('status').length > 1) return null;
    if (status && !['SCHEDULED', 'OPEN', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'status')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (status) query.set('status', status);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/ballots/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/ballots' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/proposals/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const status = params.get('status');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'BALLOTED', 'WITHDRAWN', 'ADOPTED', 'REJECTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'status')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (status) query.set('status', status);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/proposals/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/proposals' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/occasions/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const occasionKind = params.get('occasion_kind');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('occasion_kind').length > 1) return null;
    if (occasionKind && !['BIRTHDAY', 'ANNIVERSARY'].includes(occasionKind)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'occasion_kind')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (occasionKind) query.set('occasion_kind', occasionKind);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/occasions/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/occasions' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/media/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const mediaKind = params.get('media_kind');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('media_kind').length > 1) return null;
    if (mediaKind && !['PHOTO', 'VIDEO', 'YOUTUBE_UNLISTED', 'YOUTUBE_PRIVATE'].includes(mediaKind)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'media_kind')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (mediaKind) query.set('media_kind', mediaKind);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/media/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/media' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/archive/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const recordType = params.get('record_type');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('record_type').length > 1) return null;
    if (recordType && !['BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT', 'PHOTO', 'VIDEO', 'OTHER'].includes(recordType)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'record_type')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (recordType) query.set('record_type', recordType);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/archive/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/archive' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/tree/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const livingStatus = params.get('living_status');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('living_status').length > 1) return null;
    if (livingStatus && !['LIVING', 'DECEASED', 'UNKNOWN'].includes(livingStatus)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'living_status')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (livingStatus) query.set('living_status', livingStatus);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/memorials/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const privacyLevel = params.get('privacy_level');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('privacy_level').length > 1) return null;
    if (privacyLevel && !['FAMILY_ONLY', 'STEWARDS_ONLY'].includes(privacyLevel)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'privacy_level')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (privacyLevel) query.set('privacy_level', privacyLevel);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/timelines/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const livingStatus = params.get('living_status');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('living_status').length > 1) return null;
    if (livingStatus && !['LIVING', 'DECEASED', 'UNKNOWN'].includes(livingStatus)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'living_status')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (livingStatus) query.set('living_status', livingStatus);
    return `?${query}`;
  }
  if (['/api/app/family/tree', '/api/app/family/calendar', '/api/app/family/forum', '/api/app/family/reunions', '/api/app/family/proposals', '/api/app/family/archive', '/api/app/family/media', '/api/app/family/occasions', '/api/app/family/memorials', '/api/app/family/timelines', '/api/app/family/ballots'].includes(url.pathname)) {
    const familyId = params.get('family_id');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    return `?family_id=${encodeURIComponent(familyId)}`;
  }
  if (url.pathname === '/api/app/family/archive/by-type') {
    const familyId = params.get('family_id');
    const recordType = params.get('record_type');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!recordType || params.getAll('record_type').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (!['BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT'].includes(recordType)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'record_type' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({family_id: familyId, record_type: recordType});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/marketplace/listings/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'TEST_ONLY') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/marketplace/interests/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && status !== 'TEST_ONLY') return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/marketplace/listing') {
    const listingId = params.get('listing_id');
    if (!listingId || params.getAll('listing_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(listingId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?listing_id=${encodeURIComponent(listingId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?listing_id=${encodeURIComponent(listingId)}`;
  }
  if (url.pathname === '/api/app/marketplace/interest/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/marketplace/interest') {
    const interestId = params.get('interest_id');
    if (!interestId || params.getAll('interest_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(interestId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?interest_id=${encodeURIComponent(interestId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?interest_id=${encodeURIComponent(interestId)}`;
  }
  if (url.pathname === '/api/app/catalog/uploads/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['allocated', 'processing', 'ready', 'committed', 'failed', 'expired'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catalog/review-decisions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['approve', 'block', 'request_information'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catalog/compliance-assessments/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['pending', 'allow', 'review', 'block', 'error'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catalog/suggestions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['completed', 'error'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catalog/observations/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['pending', 'completed', 'error'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/catalog/list-shell') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/catalog/list-shell/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catalog/list-shell/withdraw') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catalog/legacy-count') {
    if ([...params].length === 0) return '';
    const storefrontKey = params.get('storefront_key');
    if (!storefrontKey || params.getAll('storefront_key').length !== 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'storefront_key')) return null;
    if (!/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
  }
  if (url.pathname === '/api/app/catalog/legacy-item') {
    const stableId = params.get('stable_id');
    if (!stableId || params.getAll('stable_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/.test(stableId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'stable_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({stable_id: stableId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/catalog/public-scope') {
    const slug = params.get('slug');
    if (!slug || params.getAll('slug').length !== 1) return null;
    if ([...params.keys()].some((key) => key !== 'slug')) return null;
    if (!/^[a-z][a-z-]{2,40}$/.test(slug)) return null;
    return `?slug=${encodeURIComponent(slug)}`;
  }
  if (url.pathname === '/api/app/catalog/membership-count') {
    if (params.has('storefront') && params.has('storefront_key')) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (!storefrontKey || params.getAll(params.has('storefront_key') ? 'storefront_key' : 'storefront').length !== 1) return null;
    if ([...params.keys()].some((key) => key !== 'storefront_key' && key !== 'storefront')) return null;
    if (!/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
  }
  if (url.pathname === '/api/app/catalog/search-scope') {
    if (params.has('storefront') && params.has('storefront_key')) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (!storefrontKey || params.getAll(params.has('storefront_key') ? 'storefront_key' : 'storefront').length !== 1) return null;
    if (!/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams();
    query.set('storefront_key', storefrontKey);
    for (const name of ['faith', 'religion']) {
      if (params.getAll(name).length > 1) return null;
      const value = params.get(name);
      if (value === null) continue;
      if (!/^[A-Za-z][A-Za-z-]{0,40}$/.test(value)) return null;
      query.set(name, value);
    }
    if ([...params.keys()].some((key) => key !== 'storefront_key' && key !== 'storefront' && key !== 'faith' && key !== 'religion')) return null;
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/commerce-storefront') {
    if (params.has('storefront') && params.has('storefront_key')) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (!storefrontKey || params.getAll(params.has('storefront_key') ? 'storefront_key' : 'storefront').length !== 1) return null;
    if ([...params.keys()].some((key) => key !== 'storefront_key' && key !== 'storefront')) return null;
    if (!/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
  }
  if (url.pathname === '/api/app/catalog/tags') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (params.has('request_id')) {
      const requestId = params.get('request_id');
      if (!requestId || params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    const membershipId = params.get('membership_id');
    if (!membershipId || params.getAll('membership_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(membershipId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if ([...params].length !== 2) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?membership_id=${encodeURIComponent(membershipId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    if ([...params].length !== 1) return null;
    return `?membership_id=${encodeURIComponent(membershipId)}`;
  }
  if (url.pathname === '/api/app/catalog/seo/recorded') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catalog/seo') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catalog/lifecycle') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/catalog/order') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (params.has('request_id')) {
      const requestId = params.get('request_id');
      if (!requestId || params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    if (params.has('storefront_key') && params.has('storefront')) return null;
    const keys = [...params.keys()];
    const allowed = new Set(['page', 'storefront_key', 'storefront']);
    if (keys.some((key) => !allowed.has(key) || params.getAll(key).length !== 1)) return null;
    const page = params.get('page');
    if (page != null && !/^[1-9][0-9]{0,5}$/.test(page)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH' && storefrontKey !== 'catholic-christian') {
      return null;
    }
    if (keys.length === 0) return '';
    const parts = [];
    if (page) parts.push(`page=${encodeURIComponent(page)}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/catalog/item') {
    const membershipId = params.get('membership_id');
    if (!membershipId || params.getAll('membership_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(membershipId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?membership_id=${encodeURIComponent(membershipId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?membership_id=${encodeURIComponent(membershipId)}`;
  }
  if (url.pathname === '/api/app/checkout/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/checkouts/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && status !== 'SANDBOX_RECORDED') return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/checkout') {
    const checkoutId = params.get('checkout_id');
    if (!checkoutId || params.getAll('checkout_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(checkoutId)) return null;
    return `?checkout_id=${encodeURIComponent(checkoutId)}`;
  }
  if (url.pathname === '/api/app/orders/item') {
    if ([...params].length !== 1 || !params.has('order_ref') || params.getAll('order_ref').length !== 1) return null;
    const orderRef = params.get('order_ref');
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/.test(orderRef)
      ? `?order_ref=${encodeURIComponent(orderRef)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/operation') {
    if ([...params].length !== 1
      || !params.has('operation_reference')
      || params.getAll('operation_reference').length !== 1) return null;
    const operationReference = params.get('operation_reference');
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/.test(operationReference)
      ? `?operation_reference=${encodeURIComponent(operationReference)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/return-reviews/open') {
    if (method !== 'GET') return null;
    const state = params.get('state');
    if (params.getAll('state').length > 1) return null;
    if (state && !['REQUESTED', 'UNDER_REVIEW', 'NEEDS_INFORMATION', 'APPROVED', 'DECLINED', 'CANCELLED'].includes(state)) return null;
    if ([...params.keys()].some((key) => key !== 'state')) return null;
    if (!state) return '';
    return `?state=${encodeURIComponent(state)}`;
  }
  if (url.pathname === '/api/app/orders/return-reviews/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/return-reviews/decision') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/return-reviews') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/support-case' || url.pathname === '/api/app/orders/confirmation' || url.pathname === '/api/app/orders/shipment') {
    if ([...params].length !== 1 || !params.has('order_ref') || params.getAll('order_ref').length !== 1) return null;
    const orderRef = params.get('order_ref');
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/.test(orderRef)
      ? `?order_ref=${encodeURIComponent(orderRef)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/work-dates') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/work-date') {
    const workDate = params.get('work_date');
    if (!workDate || params.getAll('work_date').length !== 1 || [...params].length !== 1) return null;
    return /^\d{4}-\d{2}-\d{2}$/.test(workDate)
      ? `?work_date=${encodeURIComponent(workDate)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/holds') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/stock-policies') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/materials') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/material') {
    const materialCode = params.get('material_code');
    if (!materialCode || params.getAll('material_code').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/.test(materialCode)
      ? `?material_code=${encodeURIComponent(materialCode)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/queue/release') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/queue' || url.pathname === '/api/app/orders/queue/expire') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/queue/item') {
    const reservationId = params.get('reservation_id');
    if (!reservationId || params.getAll('reservation_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reservationId)
      ? `?reservation_id=${encodeURIComponent(reservationId)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/proofs/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'SUBMITTED', 'PRICED', 'APPROVED', 'REJECTED', 'EXPIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/proofs') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/proofs/price') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/proofs/approve') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/proofs/bind') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/shipping-options') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/tax-profiles') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/checkout-contexts/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'EXPIRED', 'CONSUMED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/checkout-contexts') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/proof') {
    const proofId = params.get('proof_id');
    if (!proofId || params.getAll('proof_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(proofId)
      ? `?proof_id=${encodeURIComponent(proofId)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/delays/open') {
    if (method !== 'GET') return null;
    const status = params.get('staff_task_status');
    if (params.getAll('staff_task_status').length > 1) return null;
    if (status && !['OPEN', 'ACKNOWLEDGED', 'RESOLVED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'staff_task_status')) return null;
    if (!status) return '';
    return `?staff_task_status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/delays') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/delays/acknowledge') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/delay') {
    const noticeId = params.get('notice_id');
    if (!noticeId || params.getAll('notice_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(noticeId)
      ? `?notice_id=${encodeURIComponent(noticeId)}`
      : null;
  }
  if (url.pathname === '/api/app/cart/switch/checks/open') {
    if (method !== 'GET') return null;
    const toStorefront = params.get('to_storefront_key');
    if (params.getAll('to_storefront_key').length > 1) return null;
    if (toStorefront && !['CATHOLIC_CHRISTIAN', 'HEBREW_JEWISH'].includes(toStorefront)) return null;
    if ([...params.keys()].some((key) => key !== 'to_storefront_key')) return null;
    if (!toStorefront) return '';
    return `?to_storefront_key=${encodeURIComponent(toStorefront)}`;
  }
  if (url.pathname === '/api/app/cart/switch/checks') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/retention/mark/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/retention/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/retention') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/retention/run') {
    const runId = params.get('run_id');
    if (!runId || params.getAll('run_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(runId)
      ? `?run_id=${encodeURIComponent(runId)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/boundaries/publication-targets/open') {
    if (method !== 'GET') return null;
    const status = params.get('catholic_approval_state');
    if (params.getAll('catholic_approval_state').length > 1) return null;
    if (status && !['NONE', 'PENDING', 'APPROVED', 'REJECTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'catholic_approval_state')) return null;
    if (!status) return '';
    return `?catholic_approval_state=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/boundaries/publication-targets') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/boundaries/publication-target') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (requestId) {
      if (params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    const artifactId = params.get('artifact_id');
    if (!artifactId || params.getAll('artifact_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(artifactId)
      ? `?artifact_id=${encodeURIComponent(artifactId)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/boundaries/marketplace') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/apparel') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/engraving') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/engraving/validate/command') {
    if ([...url.searchParams.keys()].some((key) => key !== 'request_id')) return null;
    const requestId = url.searchParams.get('request_id') || '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/engraving/preview' || url.pathname === '/api/app/orders/engraving/validate' || url.pathname === '/api/app/orders/apparel/check' || url.pathname === '/api/app/orders/lead-times' || url.pathname === '/api/app/orders/product-kinds' || url.pathname === '/api/app/orders/boundaries' || url.pathname === '/api/app/orders/boundaries/catholic-only') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/boundary') {
    const boundaryCode = params.get('boundary_code');
    if (!boundaryCode || params.getAll('boundary_code').length !== 1 || [...params].length !== 1) return null;
    return ['ARTISAN_CATALOG_BRIDGE', 'CATHOLIC_MARKETPLACE_NO7', 'OFFERTORY_NO1'].includes(boundaryCode)
      ? `?boundary_code=${encodeURIComponent(boundaryCode)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/variants/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/variants') {
    const kindCode = params.get('kind_code');
    if (!kindCode || params.getAll('kind_code').length !== 1 || [...params].length !== 1) return null;
    return ['REPRODUCTION_PRINT', 'STATUE_DEVOTIONAL', 'ROSARY', 'JEWELRY'].includes(kindCode)
      ? `?kind_code=${encodeURIComponent(kindCode)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/variant') {
    const variantId = params.get('variant_id');
    if (!variantId || params.getAll('variant_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(variantId)
      ? `?variant_id=${encodeURIComponent(variantId)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/product-kinds/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/product-kind') {
    const membershipId = params.get('membership_id');
    if (!membershipId || params.getAll('membership_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(membershipId)
      ? `?membership_id=${encodeURIComponent(membershipId)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/lead-time') {
    const membershipId = params.get('membership_id');
    if (!membershipId || params.getAll('membership_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(membershipId)
      ? `?membership_id=${encodeURIComponent(membershipId)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/apparel/option') {
    const optionCode = params.get('option_code');
    if (!optionCode || params.getAll('option_code').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9_-]{1,63}$/.test(optionCode)
      ? `?option_code=${encodeURIComponent(optionCode)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/review-escalations/open') {
    if (method !== 'GET') return null;
    const stage = params.get('stage');
    if (params.getAll('stage').length > 1) return null;
    if (stage && !['seller_clarification', 'local_priest', 'diocesan_chancery'].includes(stage)) return null;
    if ([...params.keys()].some((key) => key !== 'stage')) return null;
    if (!stage) return '';
    return `?stage=${encodeURIComponent(stage)}`;
  }
  if (url.pathname === '/api/app/orders/review-escalations') {
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (requestId) {
      if (params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    const assessmentId = params.get('assessment_id');
    if (!assessmentId || params.getAll('assessment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assessmentId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'assessment_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({assessment_id: assessmentId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/assessments/review') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/assessments') {
    if ([...params].length === 0) return null;
    const revisionId = params.get('revision_id');
    if (!revisionId || params.getAll('revision_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(revisionId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'revision_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({revision_id: revisionId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/assessments/active') {
    if ([...params].length === 0) return null;
    const revisionId = params.get('revision_id');
    if (!revisionId || params.getAll('revision_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(revisionId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'revision_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({revision_id: revisionId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/disclosures') {
    if ([...params].length === 0) return null;
    const revisionId = params.get('revision_id');
    if (!revisionId || params.getAll('revision_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(revisionId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'revision_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({revision_id: revisionId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/archive/recorded') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/archive') {
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (requestId) {
      if (params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    const artworkId = params.get('artwork_id');
    if (!artworkId || params.getAll('artwork_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(artworkId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'artwork_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({artwork_id: artworkId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/archive/restore/recorded') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/archive/restore') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/archive/draft') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/reconciliation') {
    if ([...params].length === 0) return '';
    const storefrontKey = params.get('storefront_key');
    if (!storefrontKey || params.getAll('storefront_key').length !== 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'storefront_key')) return null;
    if (!/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
  }
  if (url.pathname === '/api/app/orders/store-order/recorded') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/store-order') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/draft-check') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/ai-budget') {
    if ([...params].length === 0) return '';
    const storefrontKey = params.get('storefront_key');
    if (!storefrontKey || params.getAll('storefront_key').length !== 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'storefront_key')) return null;
    if (!/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
  }
  if (url.pathname === '/api/app/orders/ai-budget/policy') {
    if ([...params].length === 0) return '';
    const storefrontKey = params.get('storefront_key');
    if (!storefrontKey || params.getAll('storefront_key').length !== 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'storefront_key')) return null;
    if (!/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
  }
  if (url.pathname === '/api/app/orders/ai-budget/month') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/ai-assist/capabilities') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/ai-budget/fail') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/archive/preview') {
    if ([...params].length === 0) return null;
    const artworkId = params.get('artwork_id');
    if (!artworkId || params.getAll('artwork_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(artworkId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'artwork_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({artwork_id: artworkId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/archive/list') {
    if ([...params].length === 0) return null;
    const status = params.get('status');
    if (!status || params.getAll('status').length !== 1 || !['draft', 'archived'].includes(status)) return null;
    const q = params.get('q');
    if (params.getAll('q').length > 1) return null;
    if (q !== null && !/^[A-Za-z0-9][A-Za-z0-9 .'_-]{0,159}$/.test(q)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'status' && key !== 'q' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({status});
    if (q) query.set('q', q);
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/orders/engraving/profile') {
    const profileCode = params.get('profile_code');
    if (!profileCode || params.getAll('profile_code').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9_-]{1,63}$/.test(profileCode)
      ? `?profile_code=${encodeURIComponent(profileCode)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/confirmations/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'RETRY_QUEUED', 'FAILED_DEAD_LETTER'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/confirmations') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/confirmations/retry') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/snapshots/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PENDING', 'AUTHORIZED', 'PAID', 'PAYMENT_FAILED', 'REFUND_PENDING', 'PARTIALLY_REFUNDED', 'REFUNDED', 'DISPUTED', 'UNKNOWN'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/snapshots') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/shipment-records') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/shipment-status') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/shipments/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['CREATED', 'IN_TRANSIT', 'DELIVERED', 'EXCEPTION'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/shipments/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/shipments') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (params.has('storefront_key') && params.has('storefront')) return null;
    const keys = [...params.keys()];
    const allowed = new Set(['order_ref', 'storefront_key', 'storefront']);
    if (keys.some((key) => !allowed.has(key) || params.getAll(key).length !== 1)) return null;
    const orderRef = params.get('order_ref');
    if (!orderRef || !/^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/.test(orderRef)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey && storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH' && storefrontKey !== 'catholic-christian') {
      return null;
    }
    const parts = [`order_ref=${encodeURIComponent(orderRef)}`];
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/orders/staff/export/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/staff/export/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/staff/fulfillment/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/staff/fulfillment/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/staff' || url.pathname === '/api/app/orders/staff/fulfillment' || url.pathname === '/api/app/orders/staff/export') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/staff/audit/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['EXPORT_STAFF_ORDERS', 'UPDATE_FULFILLMENT'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/staff/item' || url.pathname === '/api/app/orders/staff/audit') {
    const orderRef = params.get('order_ref');
    if (!orderRef || params.getAll('order_ref').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/.test(orderRef)
      ? `?order_ref=${encodeURIComponent(orderRef)}`
      : null;
  }
  if (url.pathname === '/api/app/orders/support-cases') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/resolve') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/staff-notes') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/refunds/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['REQUESTED', 'APPROVED', 'DENIED', 'PROVIDER_PENDING', 'CONFIRMED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/records/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['OPEN', 'ASSIGNED', 'AWAITING_CUSTOMER', 'RESOLVED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/open') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/shipment-messages') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/shipment-cases') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/shipment-intake') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/messages/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['CUSTOMER', 'STAFF'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/messages/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/orders/support-cases/messages' || url.pathname === '/api/app/orders/support-cases/shipment-lookup') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/orders/support-cases/item') {
    const caseId = params.get('case_id');
    if (!caseId || params.getAll('case_id').length !== 1 || [...params].length !== 1) return null;
    return /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(caseId)
      ? `?case_id=${encodeURIComponent(caseId)}`
      : null;
  }
  if (url.pathname === '/api/app/technology-offerings/open') {
    if (method !== 'GET') return null;
    const availability = params.get('availability');
    if (params.getAll('availability').length > 1) return null;
    if (availability && !['LIVE_LOCAL', 'DEPENDENCY_GATED'].includes(availability)) return null;
    if ([...params.keys()].some((key) => key !== 'availability')) return null;
    if (!availability) return '';
    return `?availability=${encodeURIComponent(availability)}`;
  }
  if (url.pathname === '/api/app/technology-offerings') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if ([...params].length === 0) return '';
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/vault/document') {
    const documentId = params.get('document_id');
    if (!documentId || params.getAll('document_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(documentId)) return null;
    return `?document_id=${encodeURIComponent(documentId)}`;
  }
  if (url.pathname === '/api/app/vault/folder') {
    const folderId = params.get('folder_id');
    if (!folderId || params.getAll('folder_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(folderId)) return null;
    return `?folder_id=${encodeURIComponent(folderId)}`;
  }
  if (url.pathname === '/api/app/artisan/submission') {
    const submissionId = params.get('submission_id');
    if (!submissionId || params.getAll('submission_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(submissionId)) return null;
    return `?submission_id=${encodeURIComponent(submissionId)}`;
  }
  if (url.pathname === '/api/app/artisan/review') {
    const reviewId = params.get('review_id');
    if (!reviewId || params.getAll('review_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reviewId)) return null;
    return `?review_id=${encodeURIComponent(reviewId)}`;
  }
  if (url.pathname === '/api/app/artisan/assignment') {
    const assignmentId = params.get('assignment_id');
    if (!assignmentId || params.getAll('assignment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assignmentId)) return null;
    return `?assignment_id=${encodeURIComponent(assignmentId)}`;
  }
  if (url.pathname === '/api/app/artisan/times/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/times/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'SUBMITTED', 'APPROVED', 'CORRECTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/times') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/time') {
    const timeEntryId = params.get('time_entry_id');
    if (!timeEntryId || params.getAll('time_entry_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(timeEntryId)) return null;
    return `?time_entry_id=${encodeURIComponent(timeEntryId)}`;
  }
  if (url.pathname === '/api/app/artisan/helps/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['REQUESTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/helps/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/helps') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/helps/acknowledge/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/helps/acknowledge') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/artisan/help') {
    const helpId = params.get('help_id');
    if (!helpId || params.getAll('help_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(helpId)) return null;
    return `?help_id=${encodeURIComponent(helpId)}`;
  }
  if (url.pathname === '/api/app/artisan/schedules/changes/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/schedules/changes/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['REQUESTED', 'APPROVED', 'DECLINED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/schedules/changes/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/schedules/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['SCHEDULED', 'CHANGE_REQUESTED', 'APPROVED_CHANGE', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/schedules/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/schedules') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/schedule') {
    const scheduleId = params.get('schedule_id');
    if (!scheduleId || params.getAll('schedule_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(scheduleId)) return null;
    return `?schedule_id=${encodeURIComponent(scheduleId)}`;
  }
  if (url.pathname === '/api/app/artisan/schedules/change') {
    const changeId = params.get('change_id');
    if (!changeId || params.getAll('change_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(changeId)) return null;
    return `?change_id=${encodeURIComponent(changeId)}`;
  }
  if (url.pathname === '/api/app/artisan/abilities/open') {
    if (method !== 'GET') return null;
    const motor = params.get('motor_requirement');
    if (params.getAll('motor_requirement').length > 1) return null;
    if (motor && !['UNKNOWN', 'SUPPORT', 'GUIDED', 'INDEPENDENT'].includes(motor)) return null;
    if ([...params.keys()].some((key) => key !== 'motor_requirement')) return null;
    if (!motor) return '';
    return `?motor_requirement=${encodeURIComponent(motor)}`;
  }
  if (url.pathname === '/api/app/artisan/abilities/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/abilities') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/ability') {
    const assignmentId = params.get('assignment_id');
    if (!assignmentId || params.getAll('assignment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assignmentId)) return null;
    return `?assignment_id=${encodeURIComponent(assignmentId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/programs/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/programs/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/programs') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/program') {
    const programId = params.get('program_id');
    if (!programId || params.getAll('program_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(programId)) return null;
    return `?program_id=${encodeURIComponent(programId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/enrollments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['ENROLLED', 'PAUSED', 'COMPLETED', 'WITHDRAWN'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/enrollments/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/enrollments') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/enrollment') {
    const enrollmentId = params.get('enrollment_id');
    if (!enrollmentId || params.getAll('enrollment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(enrollmentId)) return null;
    return `?enrollment_id=${encodeURIComponent(enrollmentId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/modules/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/modules/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/modules') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/module') {
    const moduleId = params.get('module_id');
    if (!moduleId || params.getAll('module_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(moduleId)) return null;
    return `?module_id=${encodeURIComponent(moduleId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/progress/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['STARTED', 'COMPLETED', 'NEEDS_REVIEW'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/progress/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/progress') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/progress/item') {
    const progressId = params.get('progress_id');
    if (!progressId || params.getAll('progress_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(progressId)) return null;
    return `?progress_id=${encodeURIComponent(progressId)}`;
  }
  if (url.pathname === '/api/app/artisan/independent-agreements/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/independent-agreements/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED_SANDBOX'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/independent-agreements') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/independent-agreements/catalog') {
    if (method !== 'GET' || !params.has('request_id')) return [...params].length === 0 && method === 'POST' ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/independent-agreement') {
    const arrangementId = params.get('arrangement_id');
    if (!arrangementId || params.getAll('arrangement_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(arrangementId)) return null;
    return `?arrangement_id=${encodeURIComponent(arrangementId)}`;
  }
  if (url.pathname === '/api/app/artisan/recognitions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['OFFERED', 'ACCEPTED', 'DECLINED_PUBLIC'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/recognitions/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/recognitions') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/recognitions/consent') {
    if (method !== 'GET' || !params.has('request_id')) return [...params].length === 0 && method === 'POST' ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/recognition') {
    const recognitionId = params.get('recognition_id');
    if (!recognitionId || params.getAll('recognition_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(recognitionId)) return null;
    return `?recognition_id=${encodeURIComponent(recognitionId)}`;
  }
  if (url.pathname === '/api/app/artisan/portfolio/open') {
    if (method !== 'GET') return null;
    const visibility = params.get('visibility');
    if (params.getAll('visibility').length > 1) return null;
    if (visibility && !['PRIVATE', 'CONSENT_REQUIRED'].includes(visibility)) return null;
    if ([...params.keys()].some((key) => key !== 'visibility')) return null;
    if (!visibility) return '';
    return `?visibility=${encodeURIComponent(visibility)}`;
  }
  if (url.pathname === '/api/app/artisan/portfolio/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/portfolio') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/portfolio/consent') {
    if (method !== 'GET' || !params.has('request_id')) return [...params].length === 0 && method === 'POST' ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/portfolio/item') {
    const itemId = params.get('item_id');
    if (!itemId || params.getAll('item_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(itemId)) return null;
    return `?item_id=${encodeURIComponent(itemId)}`;
  }
  if (url.pathname === '/api/app/artisan/participants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PRIVATE', 'CONSENT_REQUIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/videos/grants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['GRANTED', 'REVOKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/videos/grants') {
    if (method !== 'POST' || [...params].length !== 0) return null;
    return '';
  }
  if (url.pathname === '/api/app/artisan/videos/grants/recorded' || url.pathname === '/api/app/artisan/videos/grants/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/videos/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/videos') {
    if (method !== 'POST' || [...params].length !== 0) return null;
    return '';
  }
  if (url.pathname === '/api/app/artisan/videos/recorded' || url.pathname === '/api/app/artisan/videos/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/benefits/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/benefits/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/benefits') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/benefit') {
    const resourceId = params.get('resource_id');
    if (!resourceId || params.getAll('resource_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(resourceId)) return null;
    return `?resource_id=${encodeURIComponent(resourceId)}`;
  }
  if (url.pathname === '/api/app/artisan/benefits/referrals/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'ACKNOWLEDGED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/benefits/referrals/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/benefits/referrals') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/benefits/referral') {
    const referralId = params.get('referral_id');
    if (!referralId || params.getAll('referral_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(referralId)) return null;
    return `?referral_id=${encodeURIComponent(referralId)}`;
  }
  if (url.pathname === '/api/app/artisan/support-grants/revoke/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/support-grants/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['INVITED', 'ACTIVE', 'REVOKED', 'EXPIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/support-grants/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/support-grants') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/support-grant') {
    const grantId = params.get('grant_id');
    if (!grantId || params.getAll('grant_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(grantId)) return null;
    return `?grant_id=${encodeURIComponent(grantId)}`;
  }
  if (url.pathname === '/api/app/artisan/support-messages/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['QUEUED', 'SENT_QUEUED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/support-messages/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/support-messages') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/support-message') {
    const messageId = params.get('message_id');
    if (!messageId || params.getAll('message_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(messageId)) return null;
    return `?message_id=${encodeURIComponent(messageId)}`;
  }
  if (url.pathname === '/api/app/artisan/agreements/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['EMPLOYMENT', 'INDEPENDENT_PURCHASE', 'CONSIGNMENT', 'LICENSE'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/agreements/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/agreements') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/earnings/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PENDING', 'APPROVED', 'PAID', 'VOID'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/earnings/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/earnings') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/earnings/approve') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/earnings/item') {
    const earningsId = params.get('earnings_id');
    if (!earningsId || params.getAll('earnings_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(earningsId)) return null;
    return `?earnings_id=${encodeURIComponent(earningsId)}`;
  }
  if (url.pathname === '/api/app/artisan/earnings/ledger') {
    const participantId = params.get('participant_id');
    if (!participantId || params.getAll('participant_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(participantId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'participant_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({participant_id: participantId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/artisan/submissions/queue') {
    const status = params.get('status');
    if (!status || params.getAll('status').length !== 1) return null;
    if (!['RECEIVED', 'IN_REVIEW', 'CHANGES_REQUIRED', 'APPROVED', 'REJECTED'].includes(status)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'status' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({status});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/artisan/templates/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'APPROVED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/templates/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/templates') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/template') {
    const templateId = params.get('template_id');
    if (!templateId || params.getAll('template_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(templateId)) return null;
    return `?template_id=${encodeURIComponent(templateId)}`;
  }
  if (url.pathname === '/api/app/artisan/materials/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['RESERVED', 'CONSUMED', 'RETURNED', 'RELEASED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/materials/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/materials') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/material') {
    const reservationId = params.get('reservation_id');
    if (!reservationId || params.getAll('reservation_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reservationId)) return null;
    return `?reservation_id=${encodeURIComponent(reservationId)}`;
  }
  if (url.pathname === '/api/app/artisan/incidents/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['REPORTED', 'ROUTED', 'CLOSED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/incidents/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/incidents') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/incident') {
    const incidentId = params.get('incident_id');
    if (!incidentId || params.getAll('incident_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(incidentId)) return null;
    return `?incident_id=${encodeURIComponent(incidentId)}`;
  }
  if (url.pathname === '/api/app/artisan/applications') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/application') {
    const applicationId = params.get('application_id');
    if (!applicationId || params.getAll('application_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(applicationId)) return null;
    return `?application_id=${encodeURIComponent(applicationId)}`;
  }
  if (url.pathname === '/api/app/artisan/settlements/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'EXPORTED', 'RECONCILED', 'DISPUTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/settlements/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/settlements') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/settlement') {
    const reconciliationId = params.get('reconciliation_id');
    if (!reconciliationId || params.getAll('reconciliation_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reconciliationId)) return null;
    return `?reconciliation_id=${encodeURIComponent(reconciliationId)}`;
  }
  if (url.pathname === '/api/app/artisan/progress/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['IN_PROGRESS', 'PAUSED', 'COMPLETED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/progress/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/progress') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/progress/item') {
    const progressId = params.get('progress_id');
    if (!progressId || params.getAll('progress_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(progressId)) return null;
    return `?progress_id=${encodeURIComponent(progressId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/reconcile/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/reconcile/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/recovery/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/recovery/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/event/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/event/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/quotes/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['UNPAID', 'PAID'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/cart/controls/quote/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/reserve/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/reserve/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/controls/item') {
    const controlId = params.get('control_id');
    if (!controlId || params.getAll('control_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(controlId)) return null;
    return `?control_id=${encodeURIComponent(controlId)}`;
  }
  if (url.pathname === '/api/app/ops-health/calibration') {
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/ops-health/alert') {
    const alertId = params.get('alert_id');
    if (!alertId || params.getAll('alert_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(alertId)) return null;
    return `?alert_id=${encodeURIComponent(alertId)}`;
  }
  if (url.pathname === '/api/app/contractor/application') {
    const applicationId = params.get('application_id');
    if (!applicationId || params.getAll('application_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(applicationId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?application_id=${encodeURIComponent(applicationId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?application_id=${encodeURIComponent(applicationId)}`;
  }
  if (url.pathname === '/api/app/contractor/storefront') {
    const storefrontId = params.get('storefront_id');
    if (!storefrontId || params.getAll('storefront_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(storefrontId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?storefront_id=${encodeURIComponent(storefrontId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?storefront_id=${encodeURIComponent(storefrontId)}`;
  }
  if (url.pathname === '/api/app/contractor/listing') {
    const listingId = params.get('listing_id');
    if (!listingId || params.getAll('listing_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(listingId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?listing_id=${encodeURIComponent(listingId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?listing_id=${encodeURIComponent(listingId)}`;
  }
  if (url.pathname === '/api/app/contractor/customization') {
    const customizationId = params.get('customization_id');
    if (!customizationId || params.getAll('customization_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(customizationId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?customization_id=${encodeURIComponent(customizationId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?customization_id=${encodeURIComponent(customizationId)}`;
  }
  if (url.pathname === '/api/app/contractor/availability') {
    const availabilityId = params.get('availability_id');
    if (!availabilityId || params.getAll('availability_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(availabilityId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?availability_id=${encodeURIComponent(availabilityId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?availability_id=${encodeURIComponent(availabilityId)}`;
  }
  if (url.pathname === '/api/app/contractor/catalog' || url.pathname === '/api/app/contractor/community-merchandise') {
    return sanitizedStorefrontQuery(params);
  }
  if (url.pathname === '/api/app/contractor/catalog/item' || url.pathname === '/api/app/contractor/community-merchandise/item') {
    const listingId = params.get('listing_id');
    if (!listingId || params.getAll('listing_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(listingId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?listing_id=${encodeURIComponent(listingId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?listing_id=${encodeURIComponent(listingId)}`;
  }
  if (url.pathname === '/api/app/contractor/artists') {
    const query = params.get('q');
    if (!query || params.getAll('q').length !== 1) return null;
    if (query.length < 1 || query.length > 80) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      if (![...params.keys()].every((key) => key === 'q' || key === 'storefront_key' || key === 'storefront')) return null;
      return `?q=${encodeURIComponent(query)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    if ([...params.keys()].length !== 1) return null;
    return `?q=${encodeURIComponent(query)}`;
  }
  if (url.pathname === '/api/app/contractor/seller') {
    const storefrontId = params.get('storefront_id');
    if (!storefrontId || params.getAll('storefront_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(storefrontId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?storefront_id=${encodeURIComponent(storefrontId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?storefront_id=${encodeURIComponent(storefrontId)}`;
  }
  if (url.pathname === '/api/app/contractor/protections') {
    return sanitizedStorefrontQuery(params);
  }
  if (url.pathname === '/api/app/verified/check') {
    const checkId = params.get('check_id');
    if (!checkId || params.getAll('check_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(checkId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?check_id=${encodeURIComponent(checkId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?check_id=${encodeURIComponent(checkId)}`;
  }
  if (url.pathname === '/api/app/verified/review') {
    const reviewId = params.get('review_id');
    if (!reviewId || params.getAll('review_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reviewId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?review_id=${encodeURIComponent(reviewId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?review_id=${encodeURIComponent(reviewId)}`;
  }
  if (url.pathname === '/api/app/verified/announcement') {
    const announcementId = params.get('announcement_id');
    if (!announcementId || params.getAll('announcement_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(announcementId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?announcement_id=${encodeURIComponent(announcementId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?announcement_id=${encodeURIComponent(announcementId)}`;
  }
  if (url.pathname === '/api/app/accessibility/parish') {
    const parishId = params.get('parish_public_id');
    if (!parishId || params.getAll('parish_public_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(parishId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?parish_public_id=${encodeURIComponent(parishId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?parish_public_id=${encodeURIComponent(parishId)}`;
  }
  if (url.pathname === '/api/app/accessibility/fact') {
    const factId = params.get('fact_id');
    if (!factId || params.getAll('fact_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(factId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?fact_id=${encodeURIComponent(factId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?fact_id=${encodeURIComponent(factId)}`;
  }
  if (url.pathname === '/api/app/accessibility/media') {
    const mediaPublicId = params.get('media_public_id');
    if (!mediaPublicId || params.getAll('media_public_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(mediaPublicId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?media_public_id=${encodeURIComponent(mediaPublicId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?media_public_id=${encodeURIComponent(mediaPublicId)}`;
  }
  if (url.pathname === '/api/app/accessibility/captions/open') {
    if (method !== 'GET') return null;
    const captionStatus = params.get('caption_status');
    if (params.getAll('caption_status').length > 1) return null;
    if (captionStatus && !['NONE', 'DRAFT', 'PUBLISHED'].includes(captionStatus)) return null;
    if ([...params.keys()].some((key) => key !== 'caption_status')) return null;
    if (!captionStatus) return '';
    return `?caption_status=${encodeURIComponent(captionStatus)}`;
  }
  if (url.pathname === '/api/app/accessibility/parishes' || url.pathname === '/api/app/accessibility/captions') {
    return sanitizedStorefrontQuery(params);
  }
  if (url.pathname === '/api/app/safeguarding/resources/open') {
    if (method !== 'GET') return null;
    const audience = params.get('audience');
    if (params.getAll('audience').length > 1) return null;
    if (audience && !['PUBLIC', 'REPORTER', 'MANDATED', 'ALL'].includes(audience)) return null;
    if ([...params.keys()].some((key) => key !== 'audience')) return null;
    if (!audience) return '';
    return `?audience=${encodeURIComponent(audience)}`;
  }
  if (url.pathname === '/api/app/safeguarding/resources') {
    const jurisdiction = params.get('jurisdiction_code');
    if (jurisdiction) {
      if (params.getAll('jurisdiction_code').length !== 1) return null;
      if (!/^[A-Z]{2}(?:-[A-Z0-9]{1,8}){0,2}$/.test(jurisdiction)) return null;
      const storefrontKey = params.get('storefront_key') || params.get('storefront');
      if (storefrontKey) {
        if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
          || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
        if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
        if (![...params.keys()].every((key) => key === 'jurisdiction_code' || key === 'storefront_key' || key === 'storefront')) return null;
        return `?jurisdiction_code=${encodeURIComponent(jurisdiction)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
      }
      if (![...params.keys()].every((key) => key === 'jurisdiction_code')) return null;
      return `?jurisdiction_code=${encodeURIComponent(jurisdiction)}`;
    }
    return sanitizedStorefrontQuery(params);
  }
  if (url.pathname === '/api/app/safeguarding/report') {
    const reportId = params.get('report_id');
    if (!reportId || params.getAll('report_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reportId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?report_id=${encodeURIComponent(reportId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?report_id=${encodeURIComponent(reportId)}`;
  }
  if (url.pathname === '/api/app/safeguarding/resource') {
    const resourceId = params.get('resource_id');
    if (!resourceId || params.getAll('resource_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(resourceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?resource_id=${encodeURIComponent(resourceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?resource_id=${encodeURIComponent(resourceId)}`;
  }
  if (url.pathname === '/api/app/safeguarding/referral') {
    const referralId = params.get('referral_id');
    if (!referralId || params.getAll('referral_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(referralId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?referral_id=${encodeURIComponent(referralId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?referral_id=${encodeURIComponent(referralId)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/custodians/open') {
    if (method !== 'GET') return null;
    const coverage = params.get('register_coverage');
    if (params.getAll('register_coverage').length > 1) return null;
    if (coverage && !['BAPTISM', 'CONFIRMATION', 'MARRIAGE', 'DEATH', 'MULTI'].includes(coverage)) return null;
    if ([...params.keys()].some((key) => key !== 'register_coverage')) return null;
    if (!coverage) return '';
    return `?register_coverage=${encodeURIComponent(coverage)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/custodians') {
    const allowed = new Set(['region_code', 'register_coverage', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const region = params.get('region_code');
    const coverage = params.get('register_coverage');
    if (params.has('region_code')) {
      if (params.getAll('region_code').length !== 1) return null;
      if (!/^[A-Z]{2}(?:-[A-Z0-9]{1,8}){0,2}$/.test(region)) return null;
    }
    if (params.has('register_coverage')) {
      if (params.getAll('register_coverage').length !== 1) return null;
      if (!['BAPTISM', 'CONFIRMATION', 'MARRIAGE', 'DEATH', 'MULTI'].includes(coverage)) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (region) parts.push(`region_code=${encodeURIComponent(region)}`);
    if (coverage) parts.push(`register_coverage=${encodeURIComponent(coverage)}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/sacramental-records/custodian') {
    const custodianId = params.get('custodian_id');
    if (!custodianId || params.getAll('custodian_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(custodianId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?custodian_id=${encodeURIComponent(custodianId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?custodian_id=${encodeURIComponent(custodianId)}`;
  }
  if (url.pathname === '/api/app/sacramental-records/request') {
    const recordRequestId = params.get('record_request_id');
    if (!recordRequestId || params.getAll('record_request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(recordRequestId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?record_request_id=${encodeURIComponent(recordRequestId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?record_request_id=${encodeURIComponent(recordRequestId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities') {
    const allowed = new Set(['focus_area', 'region_code', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const focus = params.get('focus_area');
    const region = params.get('region_code');
    if (params.has('focus_area')) {
      if (params.getAll('focus_area').length !== 1) return null;
      if (!['POVERTY', 'HOUSING', 'HEALTH', 'EDUCATION', 'REFUGEE', 'DISASTER', 'FAMILY', 'OTHER'].includes(focus)) return null;
    }
    if (params.has('region_code')) {
      if (params.getAll('region_code').length !== 1) return null;
      if (!/^[A-Z]{2}(?:-[A-Z0-9]{1,8}){0,2}$/.test(region)) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (focus) parts.push(`focus_area=${encodeURIComponent(focus)}`);
    if (region) parts.push(`region_code=${encodeURIComponent(region)}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/catholic-charities/programs') {
    const allowed = new Set(['program_kind', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const kind = params.get('program_kind');
    if (params.has('program_kind')) {
      if (params.getAll('program_kind').length !== 1) return null;
      if (!['ASSISTANCE', 'GIVING', 'VOLUNTEER', 'OTHER'].includes(kind)) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (kind) parts.push(`program_kind=${encodeURIComponent(kind)}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/catholic-charities/charity') {
    const charityId = params.get('charity_id');
    if (!charityId || params.getAll('charity_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(charityId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?charity_id=${encodeURIComponent(charityId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?charity_id=${encodeURIComponent(charityId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/program') {
    const programId = params.get('program_id');
    if (!programId || params.getAll('program_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(programId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?program_id=${encodeURIComponent(programId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?program_id=${encodeURIComponent(programId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/comparison') {
    const comparisonId = params.get('comparison_id');
    if (!comparisonId || params.getAll('comparison_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(comparisonId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?comparison_id=${encodeURIComponent(comparisonId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?comparison_id=${encodeURIComponent(comparisonId)}`;
  }
  if (url.pathname === '/api/app/catholic-charities/inquiry') {
    const inquiryId = params.get('inquiry_id');
    if (!inquiryId || params.getAll('inquiry_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(inquiryId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?inquiry_id=${encodeURIComponent(inquiryId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?inquiry_id=${encodeURIComponent(inquiryId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/modules') {
    const allowed = new Set(['topic', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const topic = params.get('topic');
    if (params.has('topic')) {
      if (params.getAll('topic').length !== 1) return null;
      if (!['PHISHING', 'PASSWORDS', 'DEVICES', 'PRIVACY', 'REPORTING', 'OTHER'].includes(topic)) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (topic) parts.push(`topic=${encodeURIComponent(topic)}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/cyber-coach/guidance') {
    const allowed = new Set(['risk_level', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const risk = params.get('risk_level');
    if (params.has('risk_level')) {
      if (params.getAll('risk_level').length !== 1) return null;
      if (!['LOW', 'MEDIUM', 'HIGH', 'UNKNOWN'].includes(risk)) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (risk) parts.push(`risk_level=${encodeURIComponent(risk)}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/cyber-coach/module') {
    const moduleId = params.get('module_id');
    if (!moduleId || params.getAll('module_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(moduleId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?module_id=${encodeURIComponent(moduleId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?module_id=${encodeURIComponent(moduleId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/guide') {
    const guidanceId = params.get('guidance_id');
    if (!guidanceId || params.getAll('guidance_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(guidanceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?guidance_id=${encodeURIComponent(guidanceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?guidance_id=${encodeURIComponent(guidanceId)}`;
  }
  if (url.pathname === '/api/app/cyber-coach/check') {
    const checkId = params.get('check_id');
    if (!checkId || params.getAll('check_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(checkId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?check_id=${encodeURIComponent(checkId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?check_id=${encodeURIComponent(checkId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/resources') {
    const allowed = new Set(['resource_kind', 'discreet', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const kind = params.get('resource_kind');
    if (params.has('resource_kind')) {
      if (params.getAll('resource_kind').length !== 1) return null;
      if (!['PRAYER', 'SCRIPTURE', 'SAFETY', 'CONTACT', 'OTHER'].includes(kind)) return null;
    }
    if (params.has('discreet')) {
      if (params.getAll('discreet').length !== 1) return null;
      if (params.get('discreet') !== '1') return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (kind) parts.push(`resource_kind=${encodeURIComponent(kind)}`);
    if (params.get('discreet') === '1') parts.push('discreet=1');
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/support-toolkit/guides') {
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (![...params.keys()].every((key) => key === 'storefront_key' || key === 'storefront')) return null;
    if (!storefrontKey) return null;
    if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
      || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
    if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    return `?storefront_key=${encodeURIComponent(storefrontKey)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/resource') {
    const resourceId = params.get('resource_id');
    if (!resourceId || params.getAll('resource_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(resourceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?resource_id=${encodeURIComponent(resourceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?resource_id=${encodeURIComponent(resourceId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/guide') {
    const guideId = params.get('guide_id');
    if (!guideId || params.getAll('guide_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(guideId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?guide_id=${encodeURIComponent(guideId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?guide_id=${encodeURIComponent(guideId)}`;
  }
  if (url.pathname === '/api/app/support-toolkit/request') {
    const supportRequestId = params.get('support_request_id');
    if (!supportRequestId || params.getAll('support_request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(supportRequestId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?support_request_id=${encodeURIComponent(supportRequestId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?support_request_id=${encodeURIComponent(supportRequestId)}`;
  }
  if (url.pathname === '/api/app/volunteer/training') {
    const allowed = new Set(['required', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('required')) {
      if (params.getAll('required').length !== 1) return null;
      if (params.get('required') !== '1') return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('required') === '1') parts.push('required=1');
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/volunteer/application') {
    const applicationId = params.get('application_id');
    if (!applicationId || params.getAll('application_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(applicationId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?application_id=${encodeURIComponent(applicationId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?application_id=${encodeURIComponent(applicationId)}`;
  }
  if (url.pathname === '/api/app/volunteer/module') {
    const trainingModuleId = params.get('training_module_id');
    if (!trainingModuleId || params.getAll('training_module_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(trainingModuleId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?training_module_id=${encodeURIComponent(trainingModuleId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?training_module_id=${encodeURIComponent(trainingModuleId)}`;
  }
  if (url.pathname === '/api/app/volunteer/completion') {
    const completionId = params.get('completion_id');
    if (!completionId || params.getAll('completion_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(completionId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?completion_id=${encodeURIComponent(completionId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?completion_id=${encodeURIComponent(completionId)}`;
  }
  if (url.pathname === '/api/app/volunteer/notification') {
    const notificationId = params.get('notification_id');
    if (!notificationId || params.getAll('notification_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(notificationId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?notification_id=${encodeURIComponent(notificationId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?notification_id=${encodeURIComponent(notificationId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/sources') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/fact-checker/claim') {
    const claimId = params.get('claim_id');
    if (!claimId || params.getAll('claim_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(claimId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?claim_id=${encodeURIComponent(claimId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?claim_id=${encodeURIComponent(claimId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/source') {
    const sourceId = params.get('authority_source_id');
    if (!sourceId || params.getAll('authority_source_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(sourceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?authority_source_id=${encodeURIComponent(sourceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?authority_source_id=${encodeURIComponent(sourceId)}`;
  }
  if (url.pathname === '/api/app/fact-checker/review') {
    const reviewId = params.get('review_id');
    if (!reviewId || params.getAll('review_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reviewId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?review_id=${encodeURIComponent(reviewId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?review_id=${encodeURIComponent(reviewId)}`;
  }
  if (url.pathname === '/api/app/ethics/documents') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/ethics/project') {
    const projectId = params.get('project_id');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?project_id=${encodeURIComponent(projectId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?project_id=${encodeURIComponent(projectId)}`;
  }
  if (url.pathname === '/api/app/ethics/document') {
    const documentId = params.get('document_id');
    if (!documentId || params.getAll('document_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(documentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?document_id=${encodeURIComponent(documentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?document_id=${encodeURIComponent(documentId)}`;
  }
  if (url.pathname === '/api/app/ethics/comparison') {
    const comparisonId = params.get('comparison_id');
    if (!comparisonId || params.getAll('comparison_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(comparisonId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?comparison_id=${encodeURIComponent(comparisonId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?comparison_id=${encodeURIComponent(comparisonId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offerings') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/request') {
    const appointmentRequestId = params.get('appointment_request_id');
    if (!appointmentRequestId || params.getAll('appointment_request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(appointmentRequestId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?appointment_request_id=${encodeURIComponent(appointmentRequestId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?appointment_request_id=${encodeURIComponent(appointmentRequestId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offering') {
    const offeringId = params.get('offering_id');
    if (!offeringId || params.getAll('offering_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(offeringId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?offering_id=${encodeURIComponent(offeringId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?offering_id=${encodeURIComponent(offeringId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/item') {
    const preparationItemId = params.get('preparation_item_id');
    if (!preparationItemId || params.getAll('preparation_item_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(preparationItemId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?preparation_item_id=${encodeURIComponent(preparationItemId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?preparation_item_id=${encodeURIComponent(preparationItemId)}`;
  }
  if (url.pathname === '/api/app/sacramental-scheduling/offer') {
    const offerId = params.get('offer_id');
    if (!offerId || params.getAll('offer_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(offerId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?offer_id=${encodeURIComponent(offerId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?offer_id=${encodeURIComponent(offerId)}`;
  }
  if (url.pathname === '/api/app/tribunal/case') {
    const caseId = params.get('case_id');
    if (!caseId || params.getAll('case_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(caseId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?case_id=${encodeURIComponent(caseId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?case_id=${encodeURIComponent(caseId)}`;
  }
  if (url.pathname === '/api/app/tribunal/grant') {
    const grantId = params.get('grant_id');
    if (!grantId || params.getAll('grant_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(grantId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?grant_id=${encodeURIComponent(grantId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?grant_id=${encodeURIComponent(grantId)}`;
  }
  if (url.pathname === '/api/app/tribunal/document') {
    const documentId = params.get('document_id');
    if (!documentId || params.getAll('document_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(documentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?document_id=${encodeURIComponent(documentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?document_id=${encodeURIComponent(documentId)}`;
  }
  if (url.pathname === '/api/app/tribunal/event') {
    const eventId = params.get('event_id');
    if (!eventId || params.getAll('event_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(eventId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?event_id=${encodeURIComponent(eventId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?event_id=${encodeURIComponent(eventId)}`;
  }
  if (url.pathname === '/api/app/translation/sources' || url.pathname === '/api/app/translation/terms') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/translation/source') {
    const sourceDocumentId = params.get('source_document_id');
    if (!sourceDocumentId || params.getAll('source_document_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(sourceDocumentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?source_document_id=${encodeURIComponent(sourceDocumentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?source_document_id=${encodeURIComponent(sourceDocumentId)}`;
  }
  if (url.pathname === '/api/app/translation/project') {
    const projectId = params.get('project_id');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?project_id=${encodeURIComponent(projectId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?project_id=${encodeURIComponent(projectId)}`;
  }
  if (url.pathname === '/api/app/translation/segment') {
    const segmentId = params.get('segment_id');
    if (!segmentId || params.getAll('segment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(segmentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?segment_id=${encodeURIComponent(segmentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?segment_id=${encodeURIComponent(segmentId)}`;
  }
  if (url.pathname === '/api/app/translation/term') {
    const terminologyEntryId = params.get('terminology_entry_id');
    if (!terminologyEntryId || params.getAll('terminology_entry_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(terminologyEntryId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?terminology_entry_id=${encodeURIComponent(terminologyEntryId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?terminology_entry_id=${encodeURIComponent(terminologyEntryId)}`;
  }
  if (url.pathname === '/api/app/translation/issue') {
    const issueId = params.get('issue_id');
    if (!issueId || params.getAll('issue_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(issueId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?issue_id=${encodeURIComponent(issueId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?issue_id=${encodeURIComponent(issueId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/directives') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/project') {
    const projectId = params.get('project_id');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?project_id=${encodeURIComponent(projectId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?project_id=${encodeURIComponent(projectId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/directive') {
    const directiveId = params.get('directive_id');
    if (!directiveId || params.getAll('directive_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(directiveId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?directive_id=${encodeURIComponent(directiveId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?directive_id=${encodeURIComponent(directiveId)}`;
  }
  if (url.pathname === '/api/app/healthcare-ethics/finding') {
    const findingId = params.get('finding_id');
    if (!findingId || params.getAll('finding_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(findingId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?finding_id=${encodeURIComponent(findingId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?finding_id=${encodeURIComponent(findingId)}`;
  }
  if (url.pathname === '/api/app/ocia/topics' || url.pathname === '/api/app/ocia/programs') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/ocia/topic') {
    const topicId = params.get('topic_id');
    if (!topicId || params.getAll('topic_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(topicId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?topic_id=${encodeURIComponent(topicId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?topic_id=${encodeURIComponent(topicId)}`;
  }
  if (url.pathname === '/api/app/ocia/program') {
    const programId = params.get('program_id');
    if (!programId || params.getAll('program_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(programId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?program_id=${encodeURIComponent(programId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?program_id=${encodeURIComponent(programId)}`;
  }
  if (url.pathname === '/api/app/ocia/plan') {
    const planId = params.get('plan_id');
    if (!planId || params.getAll('plan_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(planId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?plan_id=${encodeURIComponent(planId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?plan_id=${encodeURIComponent(planId)}`;
  }
  if (url.pathname === '/api/app/ocia/inquiry') {
    const inquiryId = params.get('inquiry_id');
    if (!inquiryId || params.getAll('inquiry_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(inquiryId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?inquiry_id=${encodeURIComponent(inquiryId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?inquiry_id=${encodeURIComponent(inquiryId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/ministries') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/assistance-triage/request') {
    const requestId = params.get('triage_request_id');
    if (!requestId || params.getAll('triage_request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?triage_request_id=${encodeURIComponent(requestId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?triage_request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/ministry') {
    const ministryId = params.get('ministry_id');
    if (!ministryId || params.getAll('ministry_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(ministryId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?ministry_id=${encodeURIComponent(ministryId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?ministry_id=${encodeURIComponent(ministryId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/decision') {
    const decisionId = params.get('decision_id');
    if (!decisionId || params.getAll('decision_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(decisionId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?decision_id=${encodeURIComponent(decisionId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?decision_id=${encodeURIComponent(decisionId)}`;
  }
  if (url.pathname === '/api/app/assistance-triage/referral') {
    const referralId = params.get('referral_id');
    if (!referralId || params.getAll('referral_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(referralId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?referral_id=${encodeURIComponent(referralId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?referral_id=${encodeURIComponent(referralId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/resources') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/profile') {
    const profileId = params.get('profile_id');
    if (!profileId || params.getAll('profile_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(profileId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?profile_id=${encodeURIComponent(profileId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?profile_id=${encodeURIComponent(profileId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/request') {
    const requestId = params.get('accommodation_request_id');
    if (!requestId || params.getAll('accommodation_request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?accommodation_request_id=${encodeURIComponent(requestId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?accommodation_request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/plan') {
    const planId = params.get('plan_id');
    if (!planId || params.getAll('plan_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(planId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?plan_id=${encodeURIComponent(planId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?plan_id=${encodeURIComponent(planId)}`;
  }
  if (url.pathname === '/api/app/disability-accommodation/resource') {
    const resourceId = params.get('resource_id');
    if (!resourceId || params.getAll('resource_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(resourceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?resource_id=${encodeURIComponent(resourceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?resource_id=${encodeURIComponent(resourceId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/funds') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/financial-integrity/batch') {
    const batchId = params.get('batch_id');
    if (!batchId || params.getAll('batch_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(batchId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?batch_id=${encodeURIComponent(batchId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?batch_id=${encodeURIComponent(batchId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/report') {
    const reportId = params.get('report_id');
    if (!reportId || params.getAll('report_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reportId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?report_id=${encodeURIComponent(reportId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?report_id=${encodeURIComponent(reportId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/anomaly') {
    const anomalyId = params.get('anomaly_id');
    if (!anomalyId || params.getAll('anomaly_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(anomalyId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?anomaly_id=${encodeURIComponent(anomalyId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?anomaly_id=${encodeURIComponent(anomalyId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/fund') {
    const fundId = params.get('fund_id');
    if (!fundId || params.getAll('fund_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(fundId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?fund_id=${encodeURIComponent(fundId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?fund_id=${encodeURIComponent(fundId)}`;
  }
  if (url.pathname === '/api/app/financial-integrity/fund/activity') {
    const fundId = params.get('fund_id');
    if (!fundId || params.getAll('fund_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(fundId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?fund_id=${encodeURIComponent(fundId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?fund_id=${encodeURIComponent(fundId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/sources') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/project') {
    const projectId = params.get('project_id');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?project_id=${encodeURIComponent(projectId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?project_id=${encodeURIComponent(projectId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/source') {
    const sourceId = params.get('source_id');
    if (!sourceId || params.getAll('source_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(sourceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?source_id=${encodeURIComponent(sourceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?source_id=${encodeURIComponent(sourceId)}`;
  }
  if (url.pathname === '/api/app/ecumenical-research/review') {
    const reviewId = params.get('review_id');
    if (!reviewId || params.getAll('review_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reviewId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?review_id=${encodeURIComponent(reviewId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?review_id=${encodeURIComponent(reviewId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/course') {
    const courseId = params.get('course_id');
    if (!courseId || params.getAll('course_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(courseId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?course_id=${encodeURIComponent(courseId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?course_id=${encodeURIComponent(courseId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/lesson') {
    const lessonId = params.get('lesson_id');
    if (!lessonId || params.getAll('lesson_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(lessonId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?lesson_id=${encodeURIComponent(lessonId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?lesson_id=${encodeURIComponent(lessonId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/exercise') {
    const exerciseId = params.get('exercise_id');
    if (!exerciseId || params.getAll('exercise_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(exerciseId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?exercise_id=${encodeURIComponent(exerciseId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?exercise_id=${encodeURIComponent(exerciseId)}`;
  }
  if (url.pathname === '/api/app/ai-literacy/attempt') {
    const attemptId = params.get('attempt_id');
    if (!attemptId || params.getAll('attempt_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(attemptId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?attempt_id=${encodeURIComponent(attemptId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?attempt_id=${encodeURIComponent(attemptId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/records') {
    const allowed = new Set(['q', 'institute_id', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    if (params.has('institute_id')) {
      if (params.getAll('institute_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(params.get('institute_id'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (params.get('institute_id')) parts.push(`institute_id=${encodeURIComponent(params.get('institute_id'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/institute') {
    const instituteId = params.get('institute_id');
    if (!instituteId || params.getAll('institute_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(instituteId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?institute_id=${encodeURIComponent(instituteId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?institute_id=${encodeURIComponent(instituteId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/collection') {
    const collectionId = params.get('collection_id');
    if (!collectionId || params.getAll('collection_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(collectionId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?collection_id=${encodeURIComponent(collectionId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?collection_id=${encodeURIComponent(collectionId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/record') {
    const recordId = params.get('record_id');
    if (!recordId || params.getAll('record_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(recordId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?record_id=${encodeURIComponent(recordId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?record_id=${encodeURIComponent(recordId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/contribution') {
    const contributionId = params.get('contribution_id');
    if (!contributionId || params.getAll('contribution_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(contributionId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?contribution_id=${encodeURIComponent(contributionId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?contribution_id=${encodeURIComponent(contributionId)}`;
  }
  if (url.pathname === '/api/app/institute-knowledge/event') {
    const eventId = params.get('event_id');
    if (!eventId || params.getAll('event_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(eventId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?event_id=${encodeURIComponent(eventId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?event_id=${encodeURIComponent(eventId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/report') {
    const reportId = params.get('report_id');
    if (!reportId || params.getAll('report_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reportId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?report_id=${encodeURIComponent(reportId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?report_id=${encodeURIComponent(reportId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/incident') {
    const incidentId = params.get('incident_id');
    if (!incidentId || params.getAll('incident_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(incidentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?incident_id=${encodeURIComponent(incidentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?incident_id=${encodeURIComponent(incidentId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/alert') {
    const alertId = params.get('alert_id');
    if (!alertId || params.getAll('alert_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(alertId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?alert_id=${encodeURIComponent(alertId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?alert_id=${encodeURIComponent(alertId)}`;
  }
  if (url.pathname === '/api/app/crisis-coordination/task') {
    const taskId = params.get('task_id');
    if (!taskId || params.getAll('task_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(taskId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?task_id=${encodeURIComponent(taskId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?task_id=${encodeURIComponent(taskId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/office') {
    const officeId = params.get('office_id');
    if (!officeId || params.getAll('office_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(officeId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?office_id=${encodeURIComponent(officeId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?office_id=${encodeURIComponent(officeId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/appointment') {
    const appointmentRequestId = params.get('appointment_request_id');
    if (!appointmentRequestId || params.getAll('appointment_request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(appointmentRequestId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?appointment_request_id=${encodeURIComponent(appointmentRequestId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?appointment_request_id=${encodeURIComponent(appointmentRequestId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/offer') {
    const offerId = params.get('offer_id');
    if (!offerId || params.getAll('offer_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(offerId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?offer_id=${encodeURIComponent(offerId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?offer_id=${encodeURIComponent(offerId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/item') {
    const correspondenceId = params.get('correspondence_id');
    if (!correspondenceId || params.getAll('correspondence_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(correspondenceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?correspondence_id=${encodeURIComponent(correspondenceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?correspondence_id=${encodeURIComponent(correspondenceId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/draft') {
    const draftId = params.get('draft_id');
    if (!draftId || params.getAll('draft_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(draftId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?draft_id=${encodeURIComponent(draftId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?draft_id=${encodeURIComponent(draftId)}`;
  }
  if (url.pathname === '/api/app/clergy-office/task') {
    const clergyTaskId = params.get('task_id');
    if (!clergyTaskId || params.getAll('task_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(clergyTaskId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?task_id=${encodeURIComponent(clergyTaskId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?task_id=${encodeURIComponent(clergyTaskId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/program') {
    const programId = params.get('program_id');
    if (!programId || params.getAll('program_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(programId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?program_id=${encodeURIComponent(programId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?program_id=${encodeURIComponent(programId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/enrollment') {
    const enrollmentId = params.get('enrollment_id');
    if (!enrollmentId || params.getAll('enrollment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(enrollmentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?enrollment_id=${encodeURIComponent(enrollmentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?enrollment_id=${encodeURIComponent(enrollmentId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/module') {
    const moduleId = params.get('module_id');
    if (!moduleId || params.getAll('module_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(moduleId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?module_id=${encodeURIComponent(moduleId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?module_id=${encodeURIComponent(moduleId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/assignment') {
    const assignmentId = params.get('assignment_id');
    if (!assignmentId || params.getAll('assignment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assignmentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?assignment_id=${encodeURIComponent(assignmentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?assignment_id=${encodeURIComponent(assignmentId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/submission') {
    const submissionId = params.get('submission_id');
    if (!submissionId || params.getAll('submission_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(submissionId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?submission_id=${encodeURIComponent(submissionId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?submission_id=${encodeURIComponent(submissionId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/review') {
    const reviewId = params.get('review_id');
    if (!reviewId || params.getAll('review_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reviewId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?review_id=${encodeURIComponent(reviewId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?review_id=${encodeURIComponent(reviewId)}`;
  }
  if (url.pathname === '/api/app/seminary-formation/resources') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/seminary-formation/resource') {
    const resourceId = params.get('resource_id');
    if (!resourceId || params.getAll('resource_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(resourceId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?resource_id=${encodeURIComponent(resourceId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?resource_id=${encodeURIComponent(resourceId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/archive') {
    const archiveId = params.get('archive_id');
    if (!archiveId || params.getAll('archive_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(archiveId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?archive_id=${encodeURIComponent(archiveId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?archive_id=${encodeURIComponent(archiveId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/documents') {
    const allowed = new Set(['q', 'archive_id', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    if (params.has('archive_id')) {
      if (params.getAll('archive_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(params.get('archive_id'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (params.get('archive_id')) parts.push(`archive_id=${encodeURIComponent(params.get('archive_id'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/archive-verification/document') {
    const documentId = params.get('document_id');
    if (!documentId || params.getAll('document_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(documentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?document_id=${encodeURIComponent(documentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?document_id=${encodeURIComponent(documentId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/segment') {
    const segmentId = params.get('segment_id');
    if (!segmentId || params.getAll('segment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(segmentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?segment_id=${encodeURIComponent(segmentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?segment_id=${encodeURIComponent(segmentId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/review') {
    const reviewId = params.get('review_id');
    if (!reviewId || params.getAll('review_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reviewId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?review_id=${encodeURIComponent(reviewId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?review_id=${encodeURIComponent(reviewId)}`;
  }
  if (url.pathname === '/api/app/archive-verification/inconsistency') {
    const inconsistencyId = params.get('inconsistency_id');
    if (!inconsistencyId || params.getAll('inconsistency_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(inconsistencyId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?inconsistency_id=${encodeURIComponent(inconsistencyId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?inconsistency_id=${encodeURIComponent(inconsistencyId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/site') {
    const siteId = params.get('site_id');
    if (!siteId || params.getAll('site_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(siteId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?site_id=${encodeURIComponent(siteId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?site_id=${encodeURIComponent(siteId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/artifact') {
    const artifactId = params.get('artifact_id');
    if (!artifactId || params.getAll('artifact_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(artifactId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?artifact_id=${encodeURIComponent(artifactId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?artifact_id=${encodeURIComponent(artifactId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/need') {
    const needId = params.get('need_id');
    if (!needId || params.getAll('need_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(needId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?need_id=${encodeURIComponent(needId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?need_id=${encodeURIComponent(needId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/transition') {
    const transitionId = params.get('transition_id');
    if (!transitionId || params.getAll('transition_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(transitionId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?transition_id=${encodeURIComponent(transitionId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?transition_id=${encodeURIComponent(transitionId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/inventory') {
    const runId = params.get('run_id');
    if (!runId || params.getAll('run_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(runId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?run_id=${encodeURIComponent(runId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?run_id=${encodeURIComponent(runId)}`;
  }
  if (url.pathname === '/api/app/heritage-preservation/entry') {
    const entryId = params.get('entry_id');
    if (!entryId || params.getAll('entry_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(entryId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?entry_id=${encodeURIComponent(entryId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?entry_id=${encodeURIComponent(entryId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/matter') {
    const matterId = params.get('matter_id');
    if (!matterId || params.getAll('matter_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(matterId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?matter_id=${encodeURIComponent(matterId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?matter_id=${encodeURIComponent(matterId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/draft') {
    const draftId = params.get('draft_id');
    if (!draftId || params.getAll('draft_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(draftId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?draft_id=${encodeURIComponent(draftId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?draft_id=${encodeURIComponent(draftId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/revision') {
    const revisionId = params.get('revision_id');
    if (!revisionId || params.getAll('revision_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(revisionId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?revision_id=${encodeURIComponent(revisionId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?revision_id=${encodeURIComponent(revisionId)}`;
  }
  if (url.pathname === '/api/app/liturgical-rubrics/search') {
    const allowed = new Set(['celebration_label', 'rite_label', 'jurisdiction_label', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const labelPattern = /^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/;
    for (const key of ['celebration_label', 'rite_label', 'jurisdiction_label']) {
      if (params.has(key)) {
        if (params.getAll(key).length !== 1) return null;
        if (!labelPattern.test(params.get(key))) return null;
      }
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('celebration_label')) parts.push(`celebration_label=${encodeURIComponent(params.get('celebration_label'))}`);
    if (params.get('rite_label')) parts.push(`rite_label=${encodeURIComponent(params.get('rite_label'))}`);
    if (params.get('jurisdiction_label')) parts.push(`jurisdiction_label=${encodeURIComponent(params.get('jurisdiction_label'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/homily-research/scripture-search'
    || url.pathname === '/api/app/homily-research/patristics-search') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/curial-drafting/precedents') {
    const allowed = new Set(['q', 'storefront_key', 'storefront']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    if (params.has('q')) {
      if (params.getAll('q').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9 .:-]{0,79}$/.test(params.get('q'))) return null;
    }
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
    }
    const parts = [];
    if (params.get('q')) parts.push(`q=${encodeURIComponent(params.get('q'))}`);
    if (storefrontKey) parts.push(`storefront_key=${encodeURIComponent(storefrontKey)}`);
    if (!parts.length) return null;
    return `?${parts.join('&')}`;
  }
  if (url.pathname === '/api/app/curial-drafting/precedent') {
    const precedentId = params.get('precedent_id');
    if (!precedentId || params.getAll('precedent_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(precedentId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?precedent_id=${encodeURIComponent(precedentId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?precedent_id=${encodeURIComponent(precedentId)}`;
  }
  if (url.pathname === '/api/app/curial-drafting/finding') {
    const findingId = params.get('finding_id');
    if (!findingId || params.getAll('finding_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(findingId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?finding_id=${encodeURIComponent(findingId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?finding_id=${encodeURIComponent(findingId)}`;
  }
  const rightsIdKey = {
    '/api/app/archive-rights/work': 'work_id',
    '/api/app/archive-rights/assertion': 'assertion_id',
    '/api/app/archive-rights/record': 'evidence_id',
    '/api/app/archive-rights/permission': 'permission_request_id',
    '/api/app/archive-rights/message': 'message_id',
    '/api/app/archive-rights/license': 'license_id',
    '/api/app/archive-rights/term': 'term_id',
    '/api/app/archive-rights/check': 'use_check_id',
    '/api/app/appointment-dossiers/dossier': 'dossier_id',
    '/api/app/appointment-dossiers/document': 'document_id',
    '/api/app/appointment-dossiers/grant': 'grant_id',
    '/api/app/appointment-dossiers/requirement-set': 'requirement_set_id',
    '/api/app/appointment-dossiers/finding': 'finding_id',
    '/api/app/appointment-dossiers/stage': 'stage_id',
    '/api/app/appointment-dossiers/transition': 'transition_id',
    '/api/app/synodal-consultation/consultation': 'consultation_id',
    '/api/app/synodal-consultation/grant': 'grant_id',
    '/api/app/synodal-consultation/response': 'response_id',
    '/api/app/synodal-consultation/material': 'material_id',
    '/api/app/synodal-consultation/progress-record': 'progress_id',
    '/api/app/synodal-consultation/synthesis-run': 'synthesis_run_id',
    '/api/app/canon-law/source': 'source_id',
    '/api/app/canon-law/provision': 'provision_id',
    '/api/app/canon-law/search-run': 'search_run_id',
    '/api/app/canon-law/decision': 'jurisprudence_id',
    '/api/app/canon-law/matter': 'matter_id',
    '/api/app/canon-law/flag': 'flag_id',
    '/api/app/homily-research/edition': 'edition_id',
    '/api/app/homily-research/passage': 'passage_id',
    '/api/app/homily-research/work': 'work_id',
    '/api/app/homily-research/patristic-passage': 'patristic_passage_id',
    '/api/app/homily-research/context-entry': 'context_entry_id',
    '/api/app/homily-research/packet': 'packet_id',
    '/api/app/liturgical-rubrics/norm': 'norm_id',
    '/api/app/liturgical-rubrics/passage': 'passage_id',
    '/api/app/liturgical-rubrics/run': 'applicability_run_id',
    '/api/app/liturgical-rubrics/plan': 'plan_id',
    '/api/app/liturgical-rubrics/item': 'item_id',
    '/api/app/sacred-music/work': 'work_id',
    '/api/app/sacred-music/plan': 'plan_id',
    '/api/app/sacred-music/resource': 'resource_id',
    '/api/app/sacred-music/ensemble': 'ensemble_id',
    '/api/app/sacred-music/rehearsal': 'rehearsal_id',
    '/api/app/formation-journal/entry': 'entry_id',
    '/api/app/formation-journal/reading-item': 'reading_item_id',
    '/api/app/formation-journal/progress-record': 'progress_id',
    '/api/app/formation-journal/goal': 'goal_id',
    '/api/app/formation-journal/checkin': 'checkin_id',
    '/api/app/evangelization/resource': 'resource_id',
    '/api/app/evangelization/question': 'question_id',
    '/api/app/evangelization/packet': 'packet_id',
    '/api/app/evangelization/contact': 'contact_id',
    '/api/app/evangelization/referral': 'referral_id',
    '/api/app/vocation-resources/path': 'path_id',
    '/api/app/vocation-resources/community': 'community_id',
    '/api/app/vocation-resources/director': 'director_id',
    '/api/app/vocation-resources/inquiry': 'inquiry_id',
    '/api/app/adoration-scheduler/schedule': 'schedule_id',
    '/api/app/adoration-scheduler/commitment': 'commitment_id',
    '/api/app/adoration-scheduler/preference': 'preference_id',
    '/api/app/adoration-scheduler/reminder': 'reminder_id',
    '/api/app/adoration-scheduler/substitute': 'substitute_request_id',
    '/api/app/adoration-scheduler/offer': 'offer_id',
    '/api/app/facilities-management/report': 'report_id',
    '/api/app/facilities-management/work-order': 'work_order_id',
    '/api/app/facilities-management/transition': 'transition_id',
    '/api/app/facilities-management/meter': 'meter_id',
    '/api/app/facilities-management/reading': 'reading_id',
    '/api/app/manuscript-transcription/work': 'manuscript_id',
    '/api/app/manuscript-transcription/page': 'page_id',
    '/api/app/manuscript-transcription/transcription': 'transcription_id',
    '/api/app/manuscript-transcription/translation': 'translation_id',
    '/api/app/language-preservation/resource': 'resource_id',
    '/api/app/language-preservation/publication': 'publication_id',
    '/api/app/language-preservation/contribution': 'contribution_id',
    '/api/app/language-preservation/review': 'review_id'
  }[url.pathname];
  if (rightsIdKey) {
    const rightsId = params.get(rightsIdKey);
    if (!rightsId || params.getAll(rightsIdKey).length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(rightsId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?${rightsIdKey}=${encodeURIComponent(rightsId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?${rightsIdKey}=${encodeURIComponent(rightsId)}`;
  }
  if (url.pathname === '/api/app/accessibility/request') {
    const accommodationId = params.get('accommodation_id');
    if (!accommodationId || params.getAll('accommodation_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(accommodationId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?accommodation_id=${encodeURIComponent(accommodationId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?accommodation_id=${encodeURIComponent(accommodationId)}`;
  }
  if (url.pathname === '/api/app/artisan/assessments/submit/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assessments/open') {
    if (method !== 'GET') return null;
    const status = url.searchParams.get('status');
    if (url.searchParams.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'SUBMITTED', 'REVIEWED', 'ARCHIVED'].includes(status)) return null;
    if ([...url.searchParams.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/assessments/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assessments') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/assessment') {
    const assessmentId = params.get('assessment_id');
    if (!assessmentId || params.getAll('assessment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assessmentId)) return null;
    return `?assessment_id=${encodeURIComponent(assessmentId)}`;
  }
  if (url.pathname === '/api/app/artisan/instructions/publish/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/instructions/steps/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/instructions/steps/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/instructions/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'PUBLISHED', 'RETIRED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/artisan/instructions/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/instructions') {
    if (method === 'POST' || !params.has('request_id')) return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/artisan/instruction') {
    const packId = params.get('pack_id');
    if (!packId || params.getAll('pack_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(packId)) return null;
    return `?pack_id=${encodeURIComponent(packId)}`;
  }
  if (url.pathname === '/api/app/family/invitation') {
    const invitationId = params.get('invitation_id');
    if (!invitationId || params.getAll('invitation_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(invitationId)) return null;
    return `?invitation_id=${encodeURIComponent(invitationId)}`;
  }
  if (url.pathname === '/api/app/family/people/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['UNKNOWN', 'LIVING', 'DECEASED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/people/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/people') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/timeline/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/timeline' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/person' || url.pathname === '/api/app/family/memorial' || url.pathname === '/api/app/family/timeline') {
    const personId = params.get('person_id');
    if (!personId || params.getAll('person_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(personId)) return null;
    return `?person_id=${encodeURIComponent(personId)}`;
  }
  if (url.pathname === '/api/app/family/event') {
    const eventId = params.get('event_id');
    if (!eventId || params.getAll('event_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(eventId)) return null;
    return `?event_id=${encodeURIComponent(eventId)}`;
  }
  if (url.pathname === '/api/app/family/post') {
    const postId = params.get('post_id');
    if (!postId || params.getAll('post_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(postId)) return null;
    return `?post_id=${encodeURIComponent(postId)}`;
  }
  if (url.pathname === '/api/app/vault/document/versions') {
    const documentId = params.get('document_id');
    if (!documentId || params.getAll('document_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(documentId)) return null;
    return `?document_id=${encodeURIComponent(documentId)}`;
  }
  if (url.pathname === '/api/app/cart/lines/quantity/command') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/open/command') {
    if (method !== 'GET') return null;
    const idempotencyKey = params.get('idempotency_key');
    if (!idempotencyKey || params.getAll('idempotency_key').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/.test(idempotencyKey)) return null;
    if ([...params.keys()].some((key) => key !== 'idempotency_key')) return null;
    return `?idempotency_key=${encodeURIComponent(idempotencyKey)}`;
  }
  if (url.pathname === '/api/app/cart/lines/add/command') {
    if (method !== 'GET') return null;
    const idempotencyKey = params.get('idempotency_key');
    if (!idempotencyKey || params.getAll('idempotency_key').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/.test(idempotencyKey)) return null;
    if ([...params.keys()].some((key) => key !== 'idempotency_key')) return null;
    return `?idempotency_key=${encodeURIComponent(idempotencyKey)}`;
  }
  if (url.pathname === '/api/app/cart/lines/set-quantity/command') {
    if (method !== 'GET') return null;
    const idempotencyKey = params.get('idempotency_key');
    if (!idempotencyKey || params.getAll('idempotency_key').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/.test(idempotencyKey)) return null;
    if ([...params.keys()].some((key) => key !== 'idempotency_key')) return null;
    return `?idempotency_key=${encodeURIComponent(idempotencyKey)}`;
  }
  if (url.pathname === '/api/app/cart/lines/remove/command') {
    if (method !== 'GET') return null;
    const idempotencyKey = params.get('idempotency_key');
    if (!idempotencyKey || params.getAll('idempotency_key').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/.test(idempotencyKey)) return null;
    if ([...params.keys()].some((key) => key !== 'idempotency_key')) return null;
    return `?idempotency_key=${encodeURIComponent(idempotencyKey)}`;
  }
  if (url.pathname === '/api/app/cart/lines/recorded') {
    if (method !== 'GET') return null;
    if ([...params].length !== 1 || !params.has('request_id') || params.getAll('request_id').length !== 1) return null;
    const requestId = params.get('request_id');
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/cart/lines') {
    const lineId = params.get('line_id');
    if (!lineId || params.getAll('line_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(lineId)) return null;
    const storefrontKey = params.get('storefront_key') || params.get('storefront');
    if (storefrontKey) {
      if ((params.has('storefront_key') && params.getAll('storefront_key').length !== 1)
        || (params.has('storefront') && params.getAll('storefront').length !== 1)) return null;
      if (storefrontKey !== 'CATHOLIC_CHRISTIAN' && storefrontKey !== 'HEBREW_JEWISH') return null;
      return `?line_id=${encodeURIComponent(lineId)}&storefront_key=${encodeURIComponent(storefrontKey)}`;
    }
    return `?line_id=${encodeURIComponent(lineId)}`;
  }
  if (url.pathname === '/api/app/family/households/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const householdKind = params.get('household_kind');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('household_kind').length > 1) return null;
    if (householdKind && !['FAMILY_PRIMARY', 'EXTENDED'].includes(householdKind)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'household_kind')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (householdKind) query.set('household_kind', householdKind);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/households') {
    const allowed = new Set(['family_id', 'page', 'page_size']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const familyId = params.get('family_id');
    if (!familyId || params.getAll('family_id').length !== 1
      || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    const page = params.get('page');
    const pageSize = params.get('page_size');
    if (page != null && (params.getAll('page').length !== 1
      || !/^[1-9]\d{0,5}$/.test(page) || Number(page) > 100000)) return null;
    if (pageSize != null && (params.getAll('page_size').length !== 1
      || !/^(?:[1-9]|[1-4]\d|50)$/.test(pageSize))) return null;
    const output = [`family_id=${encodeURIComponent(familyId)}`];
    if (page != null) output.push(`page=${page}`);
    if (pageSize != null) output.push(`page_size=${pageSize}`);
    return `?${output.join('&')}`;
  }
  if (
    (url.pathname === '/api/app/family/household/calendar' || url.pathname === '/api/app/family/household/memories')
    && method === 'GET' && params.has('request_id')
  ) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/household/members/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const livingStatus = params.get('living_status');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('living_status').length > 1) return null;
    if (livingStatus && !['LIVING', 'DECEASED', 'UNKNOWN'].includes(livingStatus)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'living_status')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (livingStatus) query.set('living_status', livingStatus);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/household/calendar/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const timezone = params.get('timezone');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('timezone').length > 1) return null;
    if (timezone && timezone !== 'America/New_York' && timezone !== 'Europe/London') return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'timezone')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (timezone) query.set('timezone', timezone);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/household/memories/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const recordType = params.get('record_type');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('record_type').length > 1) return null;
    if (recordType && !['BIRTH', 'MARRIAGE', 'DEATH', 'DIPLOMA', 'CERTIFICATE', 'ACCOMPLISHMENT'].includes(recordType)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'record_type')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (recordType) query.set('record_type', recordType);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/household/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const householdKind = params.get('household_kind');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('household_kind').length > 1) return null;
    if (householdKind && !['FAMILY_PRIMARY', 'EXTENDED'].includes(householdKind)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'household_kind')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (householdKind) query.set('household_kind', householdKind);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/household'
    || url.pathname === '/api/app/family/household/calendar'
    || url.pathname === '/api/app/family/household/members'
    || url.pathname === '/api/app/family/household/memories') {
    const paged = url.pathname !== '/api/app/family/household';
    const allowed = new Set(paged
      ? ['family_id', 'household_id', 'page', 'page_size']
      : ['family_id', 'household_id']);
    if (![...params.keys()].every((key) => allowed.has(key))) return null;
    const familyId = params.get('family_id');
    const householdId = params.get('household_id');
    if (!familyId || params.getAll('family_id').length !== 1
      || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (!householdId || params.getAll('household_id').length !== 1
      || !/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(householdId)) return null;
    const page = params.get('page');
    const pageSize = params.get('page_size');
    if (page != null && (params.getAll('page').length !== 1
      || !/^[1-9]\d{0,5}$/.test(page) || Number(page) > 100000)) return null;
    if (pageSize != null && (params.getAll('page_size').length !== 1
      || !/^(?:[1-9]|[1-9]\d|100)$/.test(pageSize))) return null;
    const output = [
      `family_id=${encodeURIComponent(familyId)}`,
      `household_id=${encodeURIComponent(householdId)}`
    ];
    if (page != null) output.push(`page=${page}`);
    if (pageSize != null) output.push(`page_size=${pageSize}`);
    return `?${output.join('&')}`;
  }
  if (url.pathname === '/api/app/family/spaces/open') {
    if (method !== 'GET') return null;
    const role = params.get('membership_role');
    if (params.getAll('membership_role').length > 1) return null;
    if (role && !['ADMIN', 'MEMBER'].includes(role)) return null;
    if ([...params.keys()].some((key) => key !== 'membership_role')) return null;
    if (!role) return '';
    return `?membership_role=${encodeURIComponent(role)}`;
  }
  if (url.pathname === '/api/app/family/invitations/open') {
    if (method !== 'GET') return null;
    const familyId = params.get('family_id');
    const direction = params.get('direction');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    if (params.getAll('direction').length > 1) return null;
    if (direction && !['OUTGOING', 'RECEIVED'].includes(direction)) return null;
    if ([...params.keys()].some((key) => key !== 'family_id' && key !== 'direction')) return null;
    const query = new URLSearchParams({family_id: familyId});
    if (direction) query.set('direction', direction);
    return `?${query}`;
  }
  if (url.pathname === '/api/app/family/invitations/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/invitations') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (params.has('request_id')) {
      const requestId = params.get('request_id');
      if (!requestId || params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    return [...params].length === 0 ? '' : null;
  }
  if (url.pathname === '/api/app/family/invitations/decline') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/memberships/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'REVOKED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/invitations/accept') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/space/membership/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/space/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/space') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    if (params.has('request_id')) {
      const requestId = params.get('request_id');
      if (!requestId || params.getAll('request_id').length !== 1) return null;
      if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
      if ([...params.keys()].some((key) => key !== 'request_id')) return null;
      return `?request_id=${encodeURIComponent(requestId)}`;
    }
    if ([...params].length !== 1 || !params.has('family_id')) return null;
    const familyId = params.get('family_id');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    return `?family_id=${encodeURIComponent(familyId)}`;
  }
  if (url.pathname === '/api/app/family/relationships/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['PROPOSED', 'ACCEPTED', 'DISPUTED', 'WITHDRAWN'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/relationships/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/relationships') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/relationship') {
    const relationshipId = params.get('relationship_id');
    if (!relationshipId || params.getAll('relationship_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(relationshipId)) return null;
    return `?relationship_id=${encodeURIComponent(relationshipId)}`;
  }
  if (url.pathname === '/api/app/family/comment') {
    const commentId = params.get('comment_id');
    if (!commentId || params.getAll('comment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(commentId)) return null;
    return `?comment_id=${encodeURIComponent(commentId)}`;
  }
  if (url.pathname === '/api/app/vault/versions/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vault/documents/open') {
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ACTIVE', 'ARCHIVED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vault/project'
    || url.pathname === '/api/app/vault/folders'
    || url.pathname === '/api/app/vault/documents') {
    const projectId = params.get('project_id');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    return `?project_id=${encodeURIComponent(projectId)}`;
  }
  if (url.pathname === '/api/app/vault/document/version') {
    const versionId = params.get('version_id');
    if (!versionId || params.getAll('version_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(versionId)) return null;
    return `?version_id=${encodeURIComponent(versionId)}`;
  }
  if (url.pathname === '/api/app/vault/archives/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['ARCHIVED', 'RESTORED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/vault/archive') {
    const archiveId = params.get('archive_id');
    if (!archiveId || params.getAll('archive_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(archiveId)) return null;
    return `?archive_id=${encodeURIComponent(archiveId)}`;
  }
  if (url.pathname === '/api/app/vault/backup') {
    const backupId = params.get('backup_id');
    if (!backupId || params.getAll('backup_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(backupId)) return null;
    return `?backup_id=${encodeURIComponent(backupId)}`;
  }
  if (url.pathname === '/api/app/vault/approval') {
    const runId = params.get('run_id');
    if (!runId || params.getAll('run_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(runId)) return null;
    return `?run_id=${encodeURIComponent(runId)}`;
  }
  if (url.pathname === '/api/app/vault/search') {
    const projectId = params.get('project_id');
    const query = params.get('q');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!query || params.getAll('q').length !== 1) return null;
    if ([...params.keys()].length !== 2) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    if (query.length < 1 || query.length > 80) return null;
    return `?project_id=${encodeURIComponent(projectId)}&q=${encodeURIComponent(query)}`;
  }
  if (url.pathname === '/api/app/vault/search/hit') {
    const searchId = params.get('search_id');
    if (!searchId || params.getAll('search_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(searchId)) return null;
    return `?search_id=${encodeURIComponent(searchId)}`;
  }
  if (url.pathname === '/api/app/vault/ip') {
    const projectId = params.get('project_id');
    if (!projectId || params.getAll('project_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(projectId)) return null;
    return `?project_id=${encodeURIComponent(projectId)}`;
  }
  if (url.pathname === '/api/app/vault/ip/record') {
    const recordId = params.get('record_id');
    if (!recordId || params.getAll('record_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(recordId)) return null;
    return `?record_id=${encodeURIComponent(recordId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/rsvps/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['YES', 'NO', 'MAYBE'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/reunions/rsvp/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/rsvp' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/rsvp/recorded' && method === 'GET') {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/rsvp/open') {
    if (method !== 'GET') return null;
    const responseName = params.get('response');
    if (params.getAll('response').length > 1) return null;
    if (responseName && !['YES', 'NO', 'MAYBE'].includes(responseName)) return null;
    if ([...params.keys()].some((key) => key !== 'response')) return null;
    if (!responseName) return '';
    return `?response=${encodeURIComponent(responseName)}`;
  }
  if (url.pathname === '/api/app/family/rsvp' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/rsvp' || url.pathname === '/api/app/family/reunions/rsvp') {
    const rsvpId = params.get('rsvp_id');
    if (!rsvpId || params.getAll('rsvp_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(rsvpId)) return null;
    return `?rsvp_id=${encodeURIComponent(rsvpId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/expenses/shares/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/expenses/distribute') {
    if (method === 'POST') return [...params].length === 0 ? '' : null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/expenses/open') {
    if (method !== 'GET') return null;
    const status = params.get('status');
    if (params.getAll('status').length > 1) return null;
    if (status && !['RECORDED', 'DISTRIBUTED', 'CANCELLED'].includes(status)) return null;
    if ([...params.keys()].some((key) => key !== 'status')) return null;
    if (!status) return '';
    return `?status=${encodeURIComponent(status)}`;
  }
  if (url.pathname === '/api/app/family/reunions/expenses/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/expenses' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunion' || url.pathname === '/api/app/family/reunions/expenses') {
    const reunionId = params.get('reunion_id');
    if (!reunionId || params.getAll('reunion_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reunionId)) return null;
    return `?reunion_id=${encodeURIComponent(reunionId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/expenses/ledger') {
    const reunionId = params.get('reunion_id');
    if (!reunionId || params.getAll('reunion_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reunionId)) return null;
    const storefrontKey = params.get('storefront_key');
    if (params.getAll('storefront_key').length > 1 || params.get('storefront')) return null;
    if ([...params.keys()].some((key) => key !== 'reunion_id' && key !== 'storefront_key')) return null;
    if (storefrontKey && !/^[A-Z][A-Z_]{2,40}$/.test(storefrontKey)) return null;
    const query = new URLSearchParams({reunion_id: reunionId});
    if (storefrontKey) query.set('storefront_key', storefrontKey);
    return `?${query.toString()}`;
  }
  if (url.pathname === '/api/app/family/archive/record') {
    const recordId = params.get('record_id');
    if (!recordId || params.getAll('record_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(recordId)) return null;
    return `?record_id=${encodeURIComponent(recordId)}`;
  }
  if (url.pathname === '/api/app/family/media/item') {
    const mediaId = params.get('media_id');
    if (!mediaId || params.getAll('media_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(mediaId)) return null;
    return `?media_id=${encodeURIComponent(mediaId)}`;
  }
  if (url.pathname === '/api/app/family/occasions/item') {
    const noticeId = params.get('notice_id');
    if (!noticeId || params.getAll('notice_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(noticeId)) return null;
    return `?notice_id=${encodeURIComponent(noticeId)}`;
  }
  if (url.pathname === '/api/app/family/proposal') {
    const proposalId = params.get('proposal_id');
    if (!proposalId || params.getAll('proposal_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(proposalId)) return null;
    return `?proposal_id=${encodeURIComponent(proposalId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/expense') {
    const expenseId = params.get('expense_id');
    if (!expenseId || params.getAll('expense_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(expenseId)) return null;
    return `?expense_id=${encodeURIComponent(expenseId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/location') {
    const proposalId = params.get('proposal_id');
    if (!proposalId || params.getAll('proposal_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(proposalId)) return null;
    return `?proposal_id=${encodeURIComponent(proposalId)}`;
  }
  if (url.pathname === '/api/app/family/ballot') {
    const ballotId = params.get('ballot_id');
    if (!ballotId || params.getAll('ballot_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(ballotId)) return null;
    return `?ballot_id=${encodeURIComponent(ballotId)}`;
  }
  if (url.pathname === '/api/app/family/ballots/votes/recorded') {
    if (method !== 'GET') return null;
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/ballots/votes' && method === 'GET' && params.has('request_id')) {
    const requestId = params.get('request_id');
    if (!requestId || params.getAll('request_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(requestId)) return null;
    if ([...params.keys()].some((key) => key !== 'request_id')) return null;
    return `?request_id=${encodeURIComponent(requestId)}`;
  }
  if (url.pathname === '/api/app/family/reunions/vote' || url.pathname === '/api/app/family/ballots/vote') {
    const voteId = params.get('vote_id');
    if (!voteId || params.getAll('vote_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(voteId)) return null;
    return `?vote_id=${encodeURIComponent(voteId)}`;
  }
  if ([
    '/api/app/cart',
    '/api/app/cart/quote',
    '/api/app/catalog',
    '/api/app/marketplace',
    '/api/app/marketplace/listings'
  ].includes(url.pathname)) {
    return sanitizedStorefrontQuery(params);
  }
  return null;
}

function sanitizedCatalogSearch(url, route) {
  if (url.search.length > CATALOG_QUERY_LIMIT) return null;
  let params;
  if (route.legacy) {
    const legacy = catholicCatalogSearch(url);
    if (legacy == null) return null;
    params = new URLSearchParams(legacy);
  } else {
    params = new URLSearchParams(url.search);
    if (params.has('storefront') || params.has('storefront_key')) return null;
    params.delete('faith');
    params.delete('religion');
  }
  if (route.detail) return '';

  const output = new URLSearchParams();
  const queryNames = ['page', 'page_size', 'q', 'category', 'availability', 'sort', 'price_min', 'price_max', 'subject'];
  if (!route.legacy) queryNames.push('order_version');
  for (const name of queryNames) {
    const values = params.getAll(name);
    if (values.length > 1) return null;
    if (!values.length || values[0] === '') continue;
    const value = values[0];
    if (name === 'page' && !validUnsigned(value, 1, 1_000_000)) return null;
    if (name === 'page_size' && !validUnsigned(value, 1, 48)) return null;
    if (name === 'order_version' && !validUnsigned(value, 0, Number.MAX_SAFE_INTEGER)) return null;
    if (name === 'q' && value.length > 160) return null;
    if (name === 'category' && value.length > 100) return null;
    if (name === 'availability' && !CATALOG_AVAILABILITY.has(value)) return null;
    if (name === 'sort' && !CATALOG_SORTS.has(value)) return null;
    if ((name === 'price_min' || name === 'price_max') && !validUnsigned(value, 0, 100_000_000)) return null;
    if (name === 'subject' && (value.length > 80 || /[\u0000-\u001f\u007f]/.test(value))) return null;
    output.set(name, value);
  }
  if (output.has('price_min') && output.has('price_max') && Number(output.get('price_min')) > Number(output.get('price_max'))) return null;
  const search = output.toString();
  return search ? `?${search}` : '';
}

function normalizedPublicServiceQueryValue(name, value) {
  if (name === 'country') {
    if (!/^[A-Za-z]{2}$/.test(value)) return null;
    return value.toUpperCase();
  }
  if (name === 'year') return /^\d{4}$/.test(value) ? value : null;
  if (name === 'from') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return parsed.getUTCFullYear() === year
      && parsed.getUTCMonth() === month - 1
      && parsed.getUTCDate() === day
      ? value
      : null;
  }
  if (name === 'limit') return validUnsigned(value, 1, 100) ? value : null;
  if (name === 'work_category') return ['CORPORAL', 'SPIRITUAL'].includes(value) ? value : null;
  if (name === 'category') return canonicalOffertoryResourceCategory(value);
  if (name === 'q') {
    const text = unicodeText(value, {minimum: 0, maximum: 80, maximumBytes: 320});
    if (text == null) return null;
    let canonical;
    try { canonical = text.normalize('NFKC').trim().replace(/\s+/gu, ' '); }
    catch { return null; }
    return canonical === value ? value : null;
  }
  const limits = {
    account_subject: 200,
    order_ref: 160,
    tracking_reference: 160
  };
  const maximum = limits[name];
  if (!maximum) return null;
  return unicodeText(value, {minimum: 0, maximum, maximumBytes: maximum * 4});
}

function sanitizedPublicServiceSearch(url, route) {
  if (url.search.length > PUBLIC_SERVICE_QUERY_LIMIT) return null;
  const allowed = new Set(route.queryKeys || []);
  const seen = new Set();
  const output = new URLSearchParams();
  for (const [name, value] of url.searchParams) {
    if (!allowed.has(name) || seen.has(name)) return null;
    seen.add(name);
    const normalized = normalizedPublicServiceQueryValue(name, value);
    if (normalized == null) return null;
    output.set(name, normalized);
  }
  for (const name of route.requiredQueryKeys || []) {
    if (!seen.has(name)) return null;
  }
  const search = output.toString();
  return search ? `?${search}` : '';
}

async function boundedJson(request, maximumBytes = MAX_PUBLIC_BODY) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
    throw Object.assign(new Error('JSON required'), { status: 415 });
  }
  let text;
  try { text = await boundedWorkerBodyText(request, maximumBytes); }
  catch (error) {
    if (error?.code === 'BODY_TOO_LARGE') {
      throw Object.assign(new Error('Request too large'), {status: 413});
    }
    throw Object.assign(new Error(error?.code === 'BODY_EMPTY' ? 'JSON required' : 'Invalid JSON'), {status: 400});
  }
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw Object.assign(new Error('JSON object required'), { status: 400 });
  }
  return value;
}

const LIST_SHELL_CONTEXT = Object.freeze({
  CATHOLIC_CHRISTIAN: Object.freeze({
    storefrontId: '00000000-0000-5100-8000-000000000001'
  }),
  HEBREW_JEWISH: Object.freeze({
    storefrontId: '00000000-0000-5100-8000-000000000002'
  })
});
const LIST_SHELL_UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;
const LIST_SHELL_FIELDS = Object.freeze([
  'storefront_key', 'storefront_id', 'status', 'empty_catalog_allowed',
  'cart_merge_forbidden', 'other_cart_preserved', 'invent_inventory_forbidden',
  'proposed_copy_production_approved', 'locale_note', 'catalog_items_invented',
  'live_payment_executed', 'published'
]);

function exactListShellNote(value) {
  if (typeof value !== 'string') return null;
  let canonical;
  try { canonical = value.normalize('NFKC').trim().replace(/\s+/gu, ' '); }
  catch { return null; }
  const length = Array.from(canonical).length;
  if (canonical !== value || length < 1 || length > 240 || LIST_SHELL_UNSAFE.test(canonical)) return null;
  return canonical;
}

async function listShellContractOutput(upstream, route) {
  const scopeHeaders = {'X-Storefront-Scope': route.expectedScope};
  const unavailable = (status = 502) => json({error: 'List shell temporarily unavailable'}, status, scopeHeaders);
  if (upstream.status !== 200) {
    await cancelBody(upstream.body, 'List shell response status was not successful');
    return unavailable(503);
  }
  if (upstream.headers.get('X-Storefront-Scope') !== route.expectedScope) {
    await cancelBody(upstream.body, 'List shell response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'List shell response media type was invalid');
    return unavailable();
  }

  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_LIST_SHELL_BODY)); }
  catch { return unavailable(); }
  const context = LIST_SHELL_CONTEXT[route.expectedScope];
  const note = exactListShellNote(payload?.locale_note);
  const published = payload?.published;
  const allowed = new Set(published === true ? [...LIST_SHELL_FIELDS, 'content_hash'] : LIST_SHELL_FIELDS);
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  if (!context || typeof published !== 'boolean'
    || keys.length !== allowed.size || keys.some(key => !allowed.has(key))
    || payload.storefront_key !== route.expectedScope
    || payload.storefront_id !== context.storefrontId
    || payload.status !== (published ? 'PUBLISHED' : 'UNPUBLISHED')
    || typeof payload.empty_catalog_allowed !== 'boolean'
    || (route.expectedScope === 'HEBREW_JEWISH' && payload.empty_catalog_allowed !== true)
    || payload.cart_merge_forbidden !== true
    || payload.other_cart_preserved !== true
    || payload.invent_inventory_forbidden !== true
    || payload.proposed_copy_production_approved !== false
    || note == null
    || payload.catalog_items_invented !== false
    || payload.live_payment_executed !== false
    || (published && !/^[a-f0-9]{64}$/.test(payload.content_hash))) {
    return unavailable();
  }
  return json({
    storefront_key: route.expectedScope,
    storefront_id: context.storefrontId,
    status: payload.status,
    empty_catalog_allowed: payload.empty_catalog_allowed,
    cart_merge_forbidden: true,
    other_cart_preserved: true,
    invent_inventory_forbidden: true,
    proposed_copy_production_approved: false,
    locale_note: note,
    catalog_items_invented: false,
    live_payment_executed: false,
    ...(published ? {content_hash: payload.content_hash} : {}),
    published
  }, 200, scopeHeaders);
}

const OPPORTUNITY_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const OPPORTUNITY_FIELDS = Object.freeze([
  'opportunity_id', 'public_slug', 'title', 'work_category', 'summary', 'status',
  'capacity', 'signup_count', 'seats_remaining', 'faith_scope',
  'volunteer_subjects_exposed', 'accommodation_notes_exposed', 'live_payment_executed'
]);
const OPPORTUNITY_LIST_FIELDS = Object.freeze([
  'items', 'has_more', 'faith_scope', 'volunteer_subjects_exposed',
  'accommodation_notes_exposed', 'live_payment_executed'
]);

function exactOpportunityText(value, minimum, maximum) {
  if (typeof value !== 'string') return null;
  let canonical;
  try { canonical = value.normalize('NFKC').trim().replace(/\s+/gu, ' '); }
  catch { return null; }
  const length = Array.from(canonical).length;
  if (canonical !== value || length < minimum || length > maximum || LIST_SHELL_UNSAFE.test(canonical)) return null;
  return canonical;
}

function exactPublicOpportunity(value, expectedSlug = '') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  const title = exactOpportunityText(value.title, 1, 160);
  const summary = exactOpportunityText(value.summary, 1, 400);
  if (keys.length !== OPPORTUNITY_FIELDS.length || keys.some(key => !OPPORTUNITY_FIELDS.includes(key))
    || !OPPORTUNITY_ID.test(value.opportunity_id || '')
    || !PUBLIC_SERVICE_SLUG.test(value.public_slug || '')
    || (expectedSlug && value.public_slug !== expectedSlug)
    || title == null || summary == null
    || !['CORPORAL', 'SPIRITUAL'].includes(value.work_category)
    || value.status !== 'PUBLISHED'
    || !Number.isSafeInteger(value.capacity) || value.capacity < 1 || value.capacity > 10_000
    || !Number.isSafeInteger(value.signup_count) || value.signup_count < 0 || value.signup_count > value.capacity
    || value.seats_remaining !== value.capacity - value.signup_count
    || value.faith_scope !== 'CATHOLIC'
    || value.volunteer_subjects_exposed !== false
    || value.accommodation_notes_exposed !== false
    || value.live_payment_executed !== false) return null;
  return {
    opportunity_id: value.opportunity_id,
    public_slug: value.public_slug,
    title,
    work_category: value.work_category,
    summary,
    status: 'PUBLISHED',
    capacity: value.capacity,
    signup_count: value.signup_count,
    seats_remaining: value.seats_remaining,
    faith_scope: 'CATHOLIC',
    volunteer_subjects_exposed: false,
    accommodation_notes_exposed: false,
    live_payment_executed: false
  };
}

async function opportunityContractOutput(upstream, route, requestUrl) {
  const faithHeaders = {'X-Faith-Scope': 'CATHOLIC'};
  const unavailable = (status = 502, message = 'Opportunities temporarily unavailable') => json(
    {error: message},
    status,
    faithHeaders
  );
  if (upstream.status !== 200) {
    await cancelBody(upstream.body, 'Opportunity response status was not successful');
    return route.contract === 'opportunity-detail' && upstream.status === 404
      ? unavailable(404, 'Opportunity not found')
      : unavailable(503);
  }
  if (upstream.headers.get('X-Faith-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Opportunity response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Opportunity response media type was invalid');
    return unavailable();
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OPPORTUNITY_BODY)); }
  catch { return unavailable(); }

  if (route.contract === 'opportunity-detail') {
    const item = exactPublicOpportunity(payload, route.expectedSlug);
    return item ? json(item, 200, faithHeaders) : unavailable();
  }

  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  const requestedCategory = requestUrl.searchParams.get('work_category') || '';
  const requestedLimit = requestUrl.searchParams.has('limit') ? Number(requestUrl.searchParams.get('limit')) : 25;
  if (keys.length !== OPPORTUNITY_LIST_FIELDS.length || keys.some(key => !OPPORTUNITY_LIST_FIELDS.includes(key))
    || !Array.isArray(payload.items) || payload.items.length > requestedLimit
    || payload.has_more !== false || payload.faith_scope !== 'CATHOLIC'
    || payload.volunteer_subjects_exposed !== false
    || payload.accommodation_notes_exposed !== false
    || payload.live_payment_executed !== false) return unavailable();
  const items = [];
  const ids = new Set();
  const slugs = new Set();
  for (const value of payload.items) {
    const item = exactPublicOpportunity(value);
    if (!item || (requestedCategory && item.work_category !== requestedCategory)
      || ids.has(item.opportunity_id) || slugs.has(item.public_slug)) return unavailable();
    ids.add(item.opportunity_id);
    slugs.add(item.public_slug);
    items.push(item);
  }
  return json({
    items,
    has_more: false,
    faith_scope: 'CATHOLIC',
    volunteer_subjects_exposed: false,
    accommodation_notes_exposed: false,
    live_payment_executed: false
  }, 200, faithHeaders);
}

async function offertoryParishContractOutput(upstream, route, requestUrl) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const travel = route.contract === 'offertory-travel';
  const message = travel
    ? 'Travel parish search temporarily unavailable'
    : 'Parish directory temporarily unavailable';
  const unavailable = (status = 502) => json({error: message}, status, scopeHeaders);
  if (upstream.status !== 200) {
    await cancelBody(upstream.body, 'Parish directory response status was not successful');
    return unavailable(503);
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Parish directory response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Parish directory response media type was invalid');
    return unavailable();
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_PARISH_BODY)); }
  catch { return unavailable(); }
  const options = {
    country: (requestUrl.searchParams.get('country') || '').toUpperCase(),
    query: requestUrl.searchParams.get('q') || ''
  };
  const normalized = travel
    ? normalizeOffertoryTravelPayload(payload, options)
    : normalizeOffertoryParishListPayload(payload, options);
  return normalized ? json(normalized, 200, scopeHeaders) : unavailable();
}

async function offertoryResourcesContractOutput(upstream, requestUrl) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const unavailable = (status = 502) => json(
    {error: 'Pastoral resources temporarily unavailable'},
    status,
    scopeHeaders
  );
  if (upstream.status !== 200) {
    await cancelBody(upstream.body, 'Pastoral resource response status was not successful');
    return unavailable(503);
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Pastoral resource response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Pastoral resource response media type was invalid');
    return unavailable();
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_RESOURCES_BODY)); }
  catch { return unavailable(); }
  const normalized = normalizeOffertoryResourcesPayload(payload, {
    category: requestUrl.searchParams.get('category') || ''
  });
  return normalized ? json(normalized, 200, scopeHeaders) : unavailable();
}

async function offertoryPostsContractOutput(upstream, route, requestUrl) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const unavailable = (status = 502, message = 'Parish posts temporarily unavailable') => json(
    {error: message},
    status,
    scopeHeaders
  );
  if (upstream.status !== 200) {
    const scopedMiss = upstream.status === 404
      && upstream.headers.get('X-Offertory-Scope') === 'CATHOLIC';
    await cancelBody(upstream.body, 'Parish posts response status was not successful');
    return scopedMiss
      ? unavailable(404, 'Parish posts not found')
      : unavailable(503);
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Parish posts response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Parish posts response media type was invalid');
    return unavailable();
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_POSTS_BODY)); }
  catch { return unavailable(); }
  const normalized = normalizeOffertoryPostsPayload(payload, route.expectedParishSlug, {
    from: requestUrl.searchParams.get('from')
  });
  return normalized ? json(normalized, 200, scopeHeaders) : unavailable();
}

async function offertoryFundsContractOutput(upstream, route) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const unavailable = (status = 502, message = 'Parish funds temporarily unavailable') => json(
    {error: message},
    status,
    scopeHeaders
  );
  if (upstream.status !== 200) {
    const scoped = upstream.headers.get('X-Offertory-Scope') === 'CATHOLIC';
    const status = scoped && upstream.status === 404
      ? 404
      : scoped && upstream.status === 409
        ? 409
        : 503;
    await cancelBody(upstream.body, 'Parish funds response status was not successful');
    return status === 404
      ? unavailable(404, 'Parish funds not found')
      : status === 409
        ? unavailable(409, 'Parish is not giving-eligible')
        : unavailable(503);
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Parish funds response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Parish funds response media type was invalid');
    return unavailable();
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_FUNDS_BODY)); }
  catch { return unavailable(); }
  const normalized = normalizeOffertoryFundsPayload(payload, route.expectedParishSlug);
  return normalized ? json(normalized, 200, scopeHeaders) : unavailable();
}

async function offertoryScheduleContractOutput(upstream, route) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const unavailable = (status = 502, message = 'Parish schedule temporarily unavailable') => json(
    {error: message},
    status,
    scopeHeaders
  );
  if (upstream.status !== 200) {
    const scopedMiss = upstream.status === 404
      && upstream.headers.get('X-Offertory-Scope') === 'CATHOLIC';
    await cancelBody(upstream.body, 'Parish schedule response status was not successful');
    return scopedMiss
      ? unavailable(404, 'Parish schedule not found')
      : unavailable(503);
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Parish schedule response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Parish schedule response media type was invalid');
    return unavailable();
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_SCHEDULE_BODY)); }
  catch { return unavailable(); }
  const normalized = normalizeOffertorySchedulePayload(payload, route.expectedParishSlug);
  return normalized ? json(normalized, 200, scopeHeaders) : unavailable();
}

const OFFERTORY_STATEMENT_DISCLAIMER = 'This is not a payment receipt and not tax substantiation. It lists recorded Offertory plans and uncharged donation intents only. No payment was attempted.';
const OFFERTORY_CONFIRMATION_NOTICE = 'This is an in-app Offertory record only. No email was sent. No payment was attempted.';
const OFFERTORY_PUBLIC_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const OFFERTORY_INTENT_REQUEST_FIELDS = Object.freeze(['request_id', 'fund_id', 'amount_cents']);
const OFFERTORY_INTENT_UPSTREAM_FIELDS = Object.freeze([
  'donor_reference', 'intent_id', 'parish_id', 'fund_id', 'amount_cents',
  'currency_code', 'cadence', 'status', 'visibility', 'payment_attempted',
  'charged', 'commerce_checkout', 'faith_scope', 'confirmation_id', 'channel',
  'email_sent', 'live_email', 'notice', 'idempotent'
]);
const OFFERTORY_CONFIRMATION_UPSTREAM_FIELDS = Object.freeze([
  'confirmation_id', 'donor_reference', 'intent_id', 'parish_id', 'fund_id',
  'amount_cents', 'currency_code', 'cadence', 'status', 'intent_status',
  'channel', 'email_sent', 'live_email', 'payment_attempted', 'charged',
  'commerce_checkout', 'notice', 'faith_scope'
]);

function exactOffertoryIntentRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== OFFERTORY_INTENT_REQUEST_FIELDS.length
    || keys.some(key => !OFFERTORY_INTENT_REQUEST_FIELDS.includes(key))
    || !OFFERTORY_PUBLIC_ID.test(value.request_id || '')
    || !OFFERTORY_PUBLIC_ID.test(value.fund_id || '')
    || !Number.isSafeInteger(value.amount_cents) || value.amount_cents < 100 || value.amount_cents > 100_000_000) return null;
  return {
    request_id: value.request_id,
    fund_id: value.fund_id,
    amount_cents: value.amount_cents
  };
}

async function offertoryPastoralContractOutput(upstream, requestValue) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  if (![200, 201].includes(upstream.status)) {
    await cancelBody(upstream.body, 'Offertory pastoral response status was not successful');
    const status = [400, 404, 409].includes(upstream.status) ? upstream.status : 503;
    const error = status === 404
      ? 'Pastoral request parish not found'
      : status === 409
        ? 'Pastoral request retry conflicts with the original request'
        : status === 400
          ? 'Pastoral request was not accepted'
          : 'Pastoral request temporarily unavailable';
    return json({error}, status, scopeHeaders);
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Offertory pastoral response scope was invalid');
    return json({error: 'Pastoral request temporarily unavailable'}, 502, scopeHeaders);
  }
  const contentType = String(upstream.headers.get('content-type') || '');
  if (!/^application\/json(?:[\t ]*;[\t ]*charset[\t ]*=[\t ]*(?:utf-8|"utf-8"))?[\t ]*$/i.test(contentType)) {
    await cancelBody(upstream.body, 'Offertory pastoral response media type was invalid');
    return json({error: 'Pastoral request temporarily unavailable'}, 502, scopeHeaders);
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_PASTORAL_BODY)); }
  catch { return json({error: 'Pastoral request temporarily unavailable'}, 502, scopeHeaders); }
  const normalized = normalizeOffertoryPastoralPayload(payload, {
    request: requestValue,
    status: upstream.status
  });
  return normalized
    ? json(normalized, upstream.status, scopeHeaders)
    : json({error: 'Pastoral request temporarily unavailable'}, 502, scopeHeaders);
}

async function exactOffertoryGivingPayload(upstream, acceptedStatuses, absenceMessage) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  if (!acceptedStatuses.includes(upstream.status)) {
    await cancelBody(upstream.body, 'Offertory giving response status was not successful');
    const status = upstream.status === 404 ? 404 : [400, 409].includes(upstream.status) ? upstream.status : 503;
    return {
      response: json(
        {error: status === 404 ? absenceMessage : status === 503 ? 'Offertory giving temporarily unavailable' : 'Offertory giving request was not accepted'},
        status,
        scopeHeaders
      )
    };
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Offertory giving response scope was invalid');
    return {response: json({error: 'Offertory giving temporarily unavailable'}, 502, scopeHeaders)};
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Offertory giving response media type was invalid');
    return {response: json({error: 'Offertory giving temporarily unavailable'}, 502, scopeHeaders)};
  }
  try {
    return {payload: JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_GIVING_BODY))};
  } catch {
    return {response: json({error: 'Offertory giving temporarily unavailable'}, 502, scopeHeaders)};
  }
}

async function offertoryIntentContractOutput(upstream, requestValue) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const parsed = await exactOffertoryGivingPayload(upstream, [200, 201], 'Offertory fund not found');
  if (parsed.response) return parsed.response;
  const payload = parsed.payload;
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  if (!requestValue || keys.length !== OFFERTORY_INTENT_UPSTREAM_FIELDS.length
    || keys.some(key => !OFFERTORY_INTENT_UPSTREAM_FIELDS.includes(key))
    || !OFFERTORY_DONOR_REFERENCE.test(payload.donor_reference || '')
    || !OFFERTORY_PUBLIC_ID.test(payload.intent_id || '')
    || !OFFERTORY_PUBLIC_ID.test(payload.parish_id || '')
    || payload.fund_id !== requestValue.fund_id
    || !OFFERTORY_PUBLIC_ID.test(payload.confirmation_id || '')
    || payload.amount_cents !== requestValue.amount_cents
    || payload.currency_code !== 'USD' || payload.cadence !== 'ONE_TIME'
    || payload.status !== 'INTENT_RECORDED' || payload.visibility !== 'ANONYMOUS'
    || payload.payment_attempted !== false || payload.charged !== false
    || payload.commerce_checkout !== false || payload.faith_scope !== 'CATHOLIC'
    || payload.channel !== 'IN_APP' || payload.email_sent !== false || payload.live_email !== false
    || payload.notice !== OFFERTORY_CONFIRMATION_NOTICE
    || typeof payload.idempotent !== 'boolean'
    || (upstream.status === 200) !== payload.idempotent) {
    return json({error: 'Offertory giving temporarily unavailable'}, 502, scopeHeaders);
  }
  return json({
    donor_reference: payload.donor_reference,
    status: 'INTENT_RECORDED',
    amount_cents: requestValue.amount_cents,
    currency_code: 'USD',
    payment_attempted: false,
    charged: false,
    email_sent: false,
    faith_scope: 'CATHOLIC',
    notice: OFFERTORY_CONFIRMATION_NOTICE,
    idempotent: payload.idempotent
  }, upstream.status, scopeHeaders);
}

async function offertoryConfirmationContractOutput(upstream, route) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const parsed = await exactOffertoryGivingPayload(upstream, [200], 'Offertory confirmation not found');
  if (parsed.response) return parsed.response;
  const payload = parsed.payload;
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  if (keys.length !== OFFERTORY_CONFIRMATION_UPSTREAM_FIELDS.length
    || keys.some(key => !OFFERTORY_CONFIRMATION_UPSTREAM_FIELDS.includes(key))
    || !OFFERTORY_PUBLIC_ID.test(payload.confirmation_id || '')
    || payload.donor_reference !== route.expectedReference
    || !OFFERTORY_PUBLIC_ID.test(payload.intent_id || '')
    || !OFFERTORY_PUBLIC_ID.test(payload.parish_id || '')
    || !OFFERTORY_PUBLIC_ID.test(payload.fund_id || '')
    || !Number.isSafeInteger(payload.amount_cents) || payload.amount_cents < 100 || payload.amount_cents > 100_000_000
    || payload.currency_code !== 'USD' || payload.cadence !== 'ONE_TIME'
    || payload.status !== 'RECORDED' || payload.intent_status !== 'INTENT_RECORDED'
    || payload.channel !== 'IN_APP' || payload.email_sent !== false || payload.live_email !== false
    || payload.payment_attempted !== false || payload.charged !== false
    || payload.commerce_checkout !== false || payload.notice !== OFFERTORY_CONFIRMATION_NOTICE
    || payload.faith_scope !== 'CATHOLIC') {
    return json({error: 'Offertory giving temporarily unavailable'}, 502, scopeHeaders);
  }
  return json({
    donor_reference: route.expectedReference,
    status: 'RECORDED',
    channel: 'IN_APP',
    email_sent: false,
    payment_attempted: false,
    charged: false,
    amount_cents: payload.amount_cents,
    currency_code: 'USD',
    faith_scope: 'CATHOLIC',
    notice: OFFERTORY_CONFIRMATION_NOTICE
  }, 200, scopeHeaders);
}

const OFFERTORY_STATEMENT_FIELDS = Object.freeze([
  'statement_id', 'donor_reference', 'statement_year', 'is_payment_receipt',
  'is_tax_substantiation', 'charged', 'payment_attempted', 'disclaimer',
  'intent_count', 'recorded_amount_cents', 'currency_code', 'items',
  'faith_scope', 'content_hash', 'idempotent'
]);
const OFFERTORY_STATEMENT_ITEM_FIELDS = Object.freeze([
  'kind', 'intent_id', 'parish_id', 'fund_id', 'amount_cents', 'currency_code',
  'cadence', 'status', 'charged', 'payment_attempted', 'created_at'
]);

function exactOffertoryStatementItem(value, expectedYear) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== OFFERTORY_STATEMENT_ITEM_FIELDS.length
    || keys.some(key => !OFFERTORY_STATEMENT_ITEM_FIELDS.includes(key))
    || value.kind !== 'DONATION_INTENT'
    || !OFFERTORY_PUBLIC_ID.test(value.intent_id || '')
    || !OFFERTORY_PUBLIC_ID.test(value.parish_id || '')
    || !OFFERTORY_PUBLIC_ID.test(value.fund_id || '')
    || !Number.isSafeInteger(value.amount_cents) || value.amount_cents < 100 || value.amount_cents > 100_000_000
    || value.currency_code !== 'USD' || value.cadence !== 'ONE_TIME'
    || value.status !== 'INTENT_RECORDED'
    || value.charged !== false || value.payment_attempted !== false
    || !Number.isSafeInteger(value.created_at) || value.created_at < 0 || value.created_at > 10_000_000_000
    || new Date(value.created_at * 1000).getUTCFullYear() !== expectedYear) return null;
  return {
    kind: 'DONATION_INTENT',
    amount_cents: value.amount_cents,
    currency_code: 'USD',
    cadence: 'ONE_TIME',
    status: 'INTENT_RECORDED',
    charged: false,
    payment_attempted: false,
    created_at: value.created_at
  };
}

async function offertoryStatementContractOutput(upstream, route, requestUrl) {
  const scopeHeaders = {'X-Offertory-Scope': 'CATHOLIC'};
  const unavailable = (status = 502, message = 'Offertory statement temporarily unavailable') => json(
    {error: message},
    status,
    scopeHeaders
  );
  if (upstream.status !== 200) {
    await cancelBody(upstream.body, 'Offertory statement response status was not successful');
    return upstream.status === 404
      ? unavailable(404, 'Offertory statement not found')
      : unavailable(503);
  }
  if (upstream.headers.get('X-Offertory-Scope') !== 'CATHOLIC') {
    await cancelBody(upstream.body, 'Offertory statement response scope was invalid');
    return unavailable();
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    await cancelBody(upstream.body, 'Offertory statement response media type was invalid');
    return unavailable();
  }
  let payload;
  try { payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_OFFERTORY_STATEMENT_BODY)); }
  catch { return unavailable(); }

  const expectedYear = Number(requestUrl.searchParams.get('year'));
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  if (keys.length !== OFFERTORY_STATEMENT_FIELDS.length
    || keys.some(key => !OFFERTORY_STATEMENT_FIELDS.includes(key))
    || !OFFERTORY_PUBLIC_ID.test(payload.statement_id || '')
    || payload.donor_reference !== route.expectedReference
    || !Number.isSafeInteger(expectedYear) || expectedYear < 2000 || expectedYear > 2100
    || payload.statement_year !== expectedYear
    || payload.is_payment_receipt !== false || payload.is_tax_substantiation !== false
    || payload.charged !== false || payload.payment_attempted !== false
    || payload.disclaimer !== OFFERTORY_STATEMENT_DISCLAIMER
    || !Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > 2_000
    || payload.intent_count !== payload.items.length
    || !Number.isSafeInteger(payload.recorded_amount_cents) || payload.recorded_amount_cents < 100
    || payload.currency_code !== 'USD' || payload.faith_scope !== 'CATHOLIC'
    || !/^[a-f0-9]{64}$/.test(payload.content_hash || '')
    || typeof payload.idempotent !== 'boolean') return unavailable();

  const items = [];
  const intentIds = new Set();
  let recordedAmount = 0;
  let previousCreatedAt = -1;
  for (let index = 0; index < payload.items.length; index += 1) {
    const source = payload.items[index];
    const item = exactOffertoryStatementItem(source, expectedYear);
    if (!item || intentIds.has(source.intent_id) || item.created_at < previousCreatedAt) return unavailable();
    intentIds.add(source.intent_id);
    previousCreatedAt = item.created_at;
    recordedAmount += item.amount_cents;
    if (!Number.isSafeInteger(recordedAmount)) return unavailable();
    items.push(item);
  }
  if (recordedAmount !== payload.recorded_amount_cents) return unavailable();
  return json({
    donor_reference: route.expectedReference,
    statement_year: expectedYear,
    is_payment_receipt: false,
    is_tax_substantiation: false,
    charged: false,
    payment_attempted: false,
    disclaimer: OFFERTORY_STATEMENT_DISCLAIMER,
    intent_count: items.length,
    recorded_amount_cents: recordedAmount,
    currency_code: 'USD',
    items,
    faith_scope: 'CATHOLIC'
  }, 200, scopeHeaders);
}

const CHECKOUT_STATUS_QUOTE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;
const CHECKOUT_STATUS_IDEMPOTENCY_KEY = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,159}$/;
const CHECKOUT_STATUS_OPERATION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,119}$/;
const STRIPE_PROVIDER_OBJECT_ID = /^(?:acct|ch|cs|evt|pi|pm|py|re|tr|txr)_/i;

async function serverCartContractOutput(upstream, route) {
  const scopeHeaders = {'X-Storefront-Scope': route.expectedScope};
  if (upstream.status !== 200 && upstream.status !== 201) {
    await cancelBody(upstream.body, 'Server cart response status was not successful.');
    const status = upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502;
    const message = status === 404
      ? 'Cart not found'
      : status === 409
        ? 'Cart changed'
        : status === 400
          ? 'Cart request is invalid'
          : 'Cart temporarily unavailable';
    return json({error: message}, status, scopeHeaders);
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*utf-8)?$/i.test(contentType)) {
    await cancelBody(upstream.body, 'Server cart response media type was invalid.');
    return json({error: 'Cart temporarily unavailable'}, 502, scopeHeaders);
  }
  let payload;
  try {
    payload = JSON.parse(await boundedWorkerBodyText(upstream, MAX_SERVER_CART_RESPONSE_BODY));
  } catch {
    return json({error: 'Cart temporarily unavailable'}, 502, scopeHeaders);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return json({error: 'Cart temporarily unavailable'}, 502, scopeHeaders);
  }
  return json(payload, upstream.status, scopeHeaders);
}

function exactCheckoutRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== 2 || !Object.hasOwn(value, 'quote_id') || !Object.hasOwn(value, 'idempotency_key')) return null;
  if (!CHECKOUT_STATUS_QUOTE_ID.test(value.quote_id) || !CHECKOUT_STATUS_IDEMPOTENCY_KEY.test(value.idempotency_key)) return null;
  return {quote_id: value.quote_id, idempotency_key: value.idempotency_key};
}

function exactStripeCheckoutUrl(value) {
  if (typeof value !== 'string' || !value || value.length > 2048) return null;
  let parsed;
  try { parsed = new URL(value); } catch { parsed = null; }
  if (
    !parsed || parsed.protocol !== 'https:' || parsed.hostname !== 'checkout.stripe.com' ||
    parsed.username || parsed.password || parsed.port
  ) return null;
  return parsed.href;
}

async function checkoutContractOutput(upstream, route) {
  const scopeHeaders = {'X-Storefront-Scope': route.expectedScope};
  if (upstream.status !== 200) {
    const status = upstream.status >= 400 && upstream.status < 500 ? upstream.status : 503;
    const message = status === 404
      ? 'Checkout attempt not found'
      : status === 409
        ? 'Checkout conflict'
        : status === 400
          ? 'Checkout request is invalid'
      : 'Checkout temporarily unavailable';
    return json({error: message}, status, scopeHeaders);
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    return json({error: 'Checkout temporarily unavailable'}, 503, scopeHeaders);
  }
  let payload;
  try {
    payload = JSON.parse(await boundedWorkerBodyText(upstream, 8 * 1024));
  } catch {
    return json({error: 'Checkout temporarily unavailable'}, 503, scopeHeaders);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return json({error: 'Checkout temporarily unavailable'}, 503, scopeHeaders);
  }
  const keys = Object.keys(payload);
  const allowed = new Set(['status', 'provider', 'livemode', 'checkout_url', 'operation_id']);
  const status = payload.status;
  const operationId = payload.operation_id;
  if (
    keys.length !== 5 || keys.some((key) => !allowed.has(key)) ||
    !['ready','unknown','processing','complete','failed','refunded'].includes(status) ||
    payload.provider !== 'stripe' || payload.livemode !== false ||
    !CHECKOUT_STATUS_OPERATION_ID.test(operationId) || STRIPE_PROVIDER_OBJECT_ID.test(operationId)
  ) return json({error: 'Checkout temporarily unavailable'}, 503, scopeHeaders);
  const checkoutUrl = status === 'ready' ? exactStripeCheckoutUrl(payload.checkout_url) : null;
  if ((status === 'ready' && !checkoutUrl) || (status !== 'ready' && payload.checkout_url !== null)) {
    return json({error: 'Checkout temporarily unavailable'}, 503, scopeHeaders);
  }
  return json({
    status,
    provider: 'stripe',
    livemode: false,
    checkout_url: checkoutUrl,
    operation_id: operationId
  }, 200, scopeHeaders);
}

const SHIPMENT_STATUS_ORDER_REFERENCE = /^[A-Za-z0-9][A-Za-z0-9._:-]{3,79}$/;
const SHIPMENT_STATUS_TRACKING_REFERENCE = /^[A-Za-z0-9](?:[A-Za-z0-9._:/+ -]{2,78}[A-Za-z0-9])$/;
const SHIPMENT_STATUS_CARRIER = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;
const SHIPMENT_STATUS_VALUES = new Set(['CREATED', 'IN_TRANSIT', 'DELIVERED', 'EXCEPTION']);

function exactShipmentStatusRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== 2 || !Object.hasOwn(value, 'order_ref') || !Object.hasOwn(value, 'tracking_reference')) return null;
  const orderReference = value.order_ref;
  const trackingReference = value.tracking_reference;
  if (
    typeof orderReference !== 'string' || typeof trackingReference !== 'string' ||
    orderReference.normalize('NFKC') !== orderReference || trackingReference.normalize('NFKC') !== trackingReference ||
    !SHIPMENT_STATUS_ORDER_REFERENCE.test(orderReference) ||
    !SHIPMENT_STATUS_TRACKING_REFERENCE.test(trackingReference) ||
    trackingReference.trim() !== trackingReference || / {2,}/.test(trackingReference)
  ) return null;
  return {order_ref: orderReference, tracking_reference: trackingReference};
}

async function shipmentStatusContractOutput(upstream, route, expectedRequest) {
  const scopeHeaders = {'X-Storefront-Scope': route.expectedScope};
  if (upstream.status !== 200) {
    // The request has already passed this edge's exact media, size, grammar,
    // and identity checks. Preserve a not-found result only when the current
    // application contract proves ownership of the response with the Catholic
    // scope header. An older/missing route is unscoped and must remain a sealed
    // availability failure during a public-only rollout.
    const scopedMiss = upstream.status === 404
      && upstream.headers.get('X-Storefront-Scope') === route.expectedScope;
    const status = scopedMiss ? 404 : 503;
    const message = scopedMiss ? 'Shipment not found' : 'Shipment status temporarily unavailable';
    return json({error: message}, status, scopeHeaders);
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    return json({error: 'Shipment status temporarily unavailable'}, 502, scopeHeaders);
  }
  let payload;
  try {
    payload = JSON.parse(await boundedWorkerBodyText(upstream, 4 * 1024));
  } catch {
    return json({error: 'Shipment status temporarily unavailable'}, 502, scopeHeaders);
  }
  const allowed = new Set([
    'order_reference', 'status', 'carrier_code', 'tracking_reference_masked', 'recorded_at', 'carrier_api_called'
  ]);
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  const expectedMask = expectedRequest
    ? `••••${Array.from(expectedRequest.tracking_reference).slice(-4).join('')}`
    : '';
  if (
    keys.length !== 6 || keys.some((key) => !allowed.has(key)) ||
    !expectedRequest || payload.order_reference !== expectedRequest.order_ref ||
    !SHIPMENT_STATUS_VALUES.has(payload.status) || !SHIPMENT_STATUS_CARRIER.test(payload.carrier_code) ||
    payload.tracking_reference_masked !== expectedMask ||
    !Number.isSafeInteger(payload.recorded_at) || payload.recorded_at < 0 || payload.recorded_at > 10_000_000_000 ||
    payload.carrier_api_called !== false
  ) return json({error: 'Shipment status temporarily unavailable'}, 502, scopeHeaders);
  return json({
    order_reference: payload.order_reference,
    status: payload.status,
    carrier_code: payload.carrier_code,
    tracking_reference_masked: payload.tracking_reference_masked,
    recorded_at: payload.recorded_at,
    carrier_api_called: false
  }, 200, scopeHeaders);
}

const SUPPORT_INTAKE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const SUPPORT_INTAKE_UNSAFE = /[\p{Cc}\p{Cs}]|[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/u;

function exactSupportText(value, minimum, maximum) {
  if (typeof value !== 'string') return null;
  let canonical;
  try { canonical = value.normalize('NFKC').trim().replace(/\s+/gu, ' '); }
  catch { return null; }
  const length = Array.from(canonical).length;
  if (canonical !== value || length < minimum || length > maximum || SUPPORT_INTAKE_UNSAFE.test(canonical)) return null;
  return canonical;
}

function exactSupportIntakeRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const allowed = new Set(['request_id', 'order_ref', 'tracking_reference', 'subject_summary', 'body_summary']);
  const keys = Object.keys(value);
  if (keys.length !== allowed.size || keys.some((key) => !allowed.has(key))) return null;
  const proof = exactShipmentStatusRequest({
    order_ref: value.order_ref,
    tracking_reference: value.tracking_reference
  });
  const subject = exactSupportText(value.subject_summary, 4, 160);
  const body = exactSupportText(value.body_summary, 1, 400);
  if (!SUPPORT_INTAKE_ID.test(value.request_id) || !proof || subject == null || body == null) return null;
  return {
    request_id: value.request_id,
    order_ref: proof.order_ref,
    tracking_reference: proof.tracking_reference,
    subject_summary: subject,
    body_summary: body
  };
}

async function supportIntakeContractOutput(upstream, route, expectedRequest) {
  const scopeHeaders = {'X-Storefront-Scope': route.expectedScope};
  if (upstream.status !== 200 && upstream.status !== 201) {
    // Request correction has already completed at this edge. Upstream
    // 400/413/415 therefore means contract drift, not customer input error.
    // A scoped 404/409 is also a version handshake: older/missing application
    // routes return unscoped errors and must never be presented as case state.
    const upstreamScope = upstream.headers.get('X-Storefront-Scope');
    const scopedCustomerState = upstreamScope === route.expectedScope
      && (upstream.status === 404 || upstream.status === 409);
    const status = scopedCustomerState ? upstream.status : 503;
    const message = status === 404
      ? 'Shipment not found'
      : status === 409
        ? 'Support case retry conflicts with the original request'
        : 'Support case temporarily unavailable';
    return json({error: message}, status, scopeHeaders);
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    return json({error: 'Support case temporarily unavailable'}, 502, scopeHeaders);
  }
  let payload;
  try {
    payload = JSON.parse(await boundedWorkerBodyText(upstream, 4 * 1024));
  } catch {
    return json({error: 'Support case temporarily unavailable'}, 502, scopeHeaders);
  }
  const allowed = new Set([
    'status', 'case_id', 'operation_id', 'initial_message_received', 'live_email_sent'
  ]);
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  if (
    keys.length !== allowed.size || keys.some((key) => !allowed.has(key)) ||
    !expectedRequest || payload.status !== 'OPEN' || !SUPPORT_INTAKE_ID.test(payload.case_id) ||
    payload.operation_id !== expectedRequest.request_id || payload.initial_message_received !== true ||
    payload.live_email_sent !== false
  ) return json({error: 'Support case temporarily unavailable'}, 502, scopeHeaders);
  return json({
    status: 'OPEN',
    case_id: payload.case_id,
    operation_id: payload.operation_id,
    initial_message_received: true,
    live_email_sent: false
  }, upstream.status, scopeHeaders);
}

const ARTISAN_INTAKE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const ARTISAN_INTAKE_LANGUAGE = /^[a-z]{2}(?:-[a-z0-9]{2,8}){0,3}$/;
const ARTISAN_INTAKE_COMMUNICATION = new Set(['email', 'phone', 'assisted']);
const ARTISAN_INTAKE_STATUS = new Set(['RECEIVED', 'UNDER_REVIEW', 'NEEDS_INFO', 'ACCEPTED', 'DECLINED', 'WITHDRAWN']);
const ARTISAN_INTAKE_CONSENT = 'artisan-inquiry-consent-v1';
const ARTISAN_INTAKE_HEADERS = Object.freeze({'X-Nyahsark-Artisan-Contract': 'v1'});
const ARTISAN_INTAKE_UNSAFE = /[\u00ad\u200b-\u200d\u2060-\u2064\ufeff]/u;

function exactArtisanText(value, {minimum = 0, maximum}) {
  if (typeof value !== 'string') return null;
  let canonical;
  try { canonical = value.normalize('NFKC').trim().replace(/\s+/gu, ' '); }
  catch { return null; }
  if (canonical !== value || ARTISAN_INTAKE_UNSAFE.test(canonical)) return null;
  return unicodeText(canonical, {minimum, maximum, maximumBytes: maximum * 4});
}

function exactArtisanInquiryRequest(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const allowed = new Set([
    'request_id', 'contact', 'preferred_language', 'communication_preference',
    'interests', 'accommodations_note', 'consent_version', 'website'
  ]);
  const keys = Object.keys(value);
  if (keys.length !== allowed.size || keys.some((key) => !allowed.has(key))) return null;
  const contact = exactArtisanText(value.contact, {minimum: 3, maximum: 320});
  const preferredLanguage = exactArtisanText(value.preferred_language, {minimum: 2, maximum: 16});
  const accommodationsNote = exactArtisanText(value.accommodations_note, {minimum: 0, maximum: 2000});
  const website = exactArtisanText(value.website, {minimum: 0, maximum: 200});
  if (!ARTISAN_INTAKE_ID.test(value.request_id) || !contact || !preferredLanguage
    || !ARTISAN_INTAKE_LANGUAGE.test(preferredLanguage)
    || !ARTISAN_INTAKE_COMMUNICATION.has(value.communication_preference)
    || accommodationsNote == null || website == null || value.consent_version !== ARTISAN_INTAKE_CONSENT
    || !Array.isArray(value.interests) || value.interests.length > 12) return null;
  const interests = [];
  for (const interest of value.interests) {
    const exact = exactArtisanText(interest, {minimum: 1, maximum: 80});
    if (!exact || interests.includes(exact)) return null;
    interests.push(exact);
  }
  return {
    request_id: value.request_id,
    contact,
    preferred_language: preferredLanguage,
    communication_preference: value.communication_preference,
    interests,
    accommodations_note: accommodationsNote,
    consent_version: ARTISAN_INTAKE_CONSENT,
    website
  };
}

async function boundedArtisanResponseBytes(response, maximumBytes) {
  return boundedWorkerBodyBytes(response, maximumBytes);
}

async function artisanIntakeContractOutput(upstream) {
  if (upstream.status !== 200 && upstream.status !== 201) {
    try { await upstream.body?.cancel?.(); } catch { /* terminal response is intentionally unread */ }
    const status = [400, 409, 429].includes(upstream.status) ? upstream.status : 503;
    const message = status === 400
      ? 'Artisan inquiry request is invalid'
      : status === 409
        ? 'Artisan inquiry retry conflicts with the original request'
        : status === 429
          ? 'Too many artisan inquiries were sent. Wait before sending another.'
          : 'Artisan inquiry is temporarily unavailable';
    const headers = {...ARTISAN_INTAKE_HEADERS};
    const retryAfter = upstream.headers.get('Retry-After');
    if (status === 429 && /^\d{1,3}$/.test(retryAfter || '') && Number(retryAfter) >= 1 && Number(retryAfter) <= 900) {
      headers['Retry-After'] = retryAfter;
    }
    return json({error: message}, status, headers);
  }
  const contentType = String(upstream.headers.get('content-type') || '').trim();
  if (!/^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)(?:\s*;|$)/i.test(contentType)) {
    try { await upstream.body?.cancel?.(); } catch { /* terminal response is intentionally unread */ }
    return json({error: 'Artisan inquiry is temporarily unavailable'}, 502, ARTISAN_INTAKE_HEADERS);
  }
  const declared = upstream.headers.get('content-length');
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > 4 * 1024)) {
    try { await upstream.body?.cancel?.(); } catch { /* terminal response is intentionally unread */ }
    return json({error: 'Artisan inquiry is temporarily unavailable'}, 502, ARTISAN_INTAKE_HEADERS);
  }
  let payload;
  try {
    const bytes = await boundedArtisanResponseBytes(upstream, 4 * 1024);
    payload = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
  } catch {
    return json({error: 'Artisan inquiry is temporarily unavailable'}, 502, ARTISAN_INTAKE_HEADERS);
  }
  const allowed = new Set(['application_id', 'status', 'created_at', 'idempotent']);
  const keys = payload && typeof payload === 'object' && !Array.isArray(payload) ? Object.keys(payload) : [];
  if (keys.length !== allowed.size || keys.some((key) => !allowed.has(key))
    || !ARTISAN_INTAKE_ID.test(payload.application_id) || !ARTISAN_INTAKE_STATUS.has(payload.status)
    || !Number.isSafeInteger(payload.created_at) || payload.created_at < 0 || payload.created_at > 10_000_000_000
    || typeof payload.idempotent !== 'boolean') {
    return json({error: 'Artisan inquiry is temporarily unavailable'}, 502, ARTISAN_INTAKE_HEADERS);
  }
  return json({
    application_id: payload.application_id,
    status: payload.status,
    created_at: payload.created_at,
    idempotent: payload.idempotent
  }, upstream.status, ARTISAN_INTAKE_HEADERS);
}

function responseHeaders(upstream, route) {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY
  });
  const type = upstream.headers.get('content-type');
  if (type) headers.set('Content-Type', type);
  if (route.kind === 'media') {
    headers.set('Content-Security-Policy', "default-src 'none'; sandbox");
  }
  if (route.kind === 'member-app') {
    const cookie = upstream.headers.get('Set-Cookie');
    if (cookie) headers.set('Set-Cookie', cookie);
  }
  if (route.successScope && upstream.status >= 200 && upstream.status < 300
    && upstream.headers.get('X-Storefront-Scope') === route.successScope) {
    headers.set('X-Storefront-Scope', route.successScope);
  }
  if (route.expectedScope) headers.set('X-Storefront-Scope', route.expectedScope);
  const catalogMode = upstream.headers.get('X-Nyahsark-Catalog-Mode');
  if (route.kind === 'catalog' && catalogMode === STATIC_CATALOG_FALLBACK_MODE) {
    headers.set('X-Nyahsark-Catalog-Mode', catalogMode);
  }
  const retryAfter = upstream.headers.get('Retry-After');
  if (retryAfter) headers.set('Retry-After', retryAfter);
  return headers;
}

function hardenedAssetResponse(response, method = 'GET') {
  const headers = new Headers(response.headers);
  headers.set('Strict-Transport-Security', STRICT_TRANSPORT_SECURITY);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Content-Security-Policy', HTML_ASSET_CSP);
  if (response.status === 404) {
    headers.delete('Content-Encoding');
    headers.delete('Content-Length');
    headers.delete('ETag');
    headers.delete('Last-Modified');
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store');
    headers.set('Referrer-Policy', 'no-referrer');
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(method === 'HEAD' ? null : PUBLIC_NOT_FOUND_HTML, {
      status: 404,
      statusText: response.statusText,
      headers
    });
  }
  return new Response(method === 'HEAD' ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function catholicDetailHref(value) {
  try {
    const url = new URL(value);
    if (url.origin !== PUBLIC_CANONICAL_ORIGIN || url.pathname !== '/catholic/artwork.html'
      || [...url.searchParams.keys()].some(key => key !== 'id')
      || url.searchParams.getAll('id').length !== 1
      || !PUBLIC_ARTWORK_ID.test(url.searchParams.get('id') || '')) return '';
    return `${url.pathname}?id=${encodeURIComponent(url.searchParams.get('id'))}`;
  } catch {
    return '';
  }
}

function staticCatholicCatalogCard(item) {
  const href = catholicDetailHref(item?.url);
  if (!href || typeof item?.title !== 'string' || !item.title.trim()
    || typeof item?.content_text !== 'string') return null;
  let image = '';
  if (item.image) {
    try {
      const parsed = new URL(item.image);
      if (parsed.origin !== PUBLIC_CANONICAL_ORIGIN) return null;
      image = `<a class="gallery-image" href="${htmlText(href)}" aria-label="View ${htmlText(item.title)}"><img src="${htmlText(parsed.href)}" alt="${htmlText(item.title)}" loading="lazy" decoding="async"></a>`;
    } catch {
      return null;
    }
  }
  const description = item.content_text
    ? `<p>${htmlText(item.content_text)}</p>`
    : '<p>A public description has not been published for this artwork.</p>';
  return `<article class="gallery-card">${image}<div class="gallery-copy"><span class="number">Display-only artwork</span><h3><a href="${htmlText(href)}">${htmlText(item.title)}</a></h3>${description}<p class="gallery-coming" dir="ltr">Not offered for sale</p></div></article>`;
}

function staticCatholicCatalogBody(items) {
  if (!Array.isArray(items) || items.length !== 9) return null;
  const cards = items.map(staticCatholicCatalogCard);
  if (cards.some(card => card == null)) return null;
  return `<p id="catalog-status" class="catalog-status" role="status" aria-live="polite" dir="ltr">Showing 1–${items.length} of ${items.length} artworks. Browsing remains available while ordering is temporarily unavailable.</p><div id="gallery-grid" class="gallery-grid" aria-live="polite" data-server-rendered="true">${cards.join('')}</div><nav id="catalog-pagination" class="pagination" aria-label="Collection pages" dir="ltr" hidden><button type="button" data-page-action="previous">Previous</button><span id="catalog-page-summary"></span><button type="button" data-page-action="next">Next</button></nav><noscript><div class="status"><strong>This display-only collection is available without JavaScript.</strong><p>Search and filters require JavaScript. Prices, cart, ordering, and checkout remain unavailable.</p></div></noscript>`;
}

async function staticCatholicCatalogPageResponse(request, env) {
  if (env?.PUBLIC_CATALOG_FALLBACK_MODE !== STATIC_CATALOG_FALLBACK_MODE || !env?.ASSETS?.fetch
    || !['GET', 'HEAD'].includes(request.method)) return null;
  const requestUrl = new URL(request.url);
  if (!['/catholic', '/catholic/'].includes(requestUrl.pathname) || requestUrl.search) return null;
  let origin;
  try { origin = exactHttpsOrigin(env.CATALOG_PUBLIC_ORIGIN || env.GALLERY_ORIGIN || requestUrl.origin); }
  catch { return null; }
  const scope = publicCatalogScope('catholic-christian');
  if (!scope) return null;
  try {
    const assetRequest = new Request(new URL('/catholic/', requestUrl.origin), {
      method: 'GET',
      headers: {Accept: 'text/html'},
      redirect: 'manual'
    });
    const [asset, items] = await Promise.all([
      env.ASSETS.fetch(assetRequest),
      distributionItems(env, origin, scope, PUBLIC_CANONICAL_ORIGIN)
    ]);
    if (!asset || asset.status !== 200 || asset.headers.get('location')) return null;
    const template = await boundedWorkerBodyText(asset, MAX_CATALOG_TEMPLATE_BODY);
    const body = staticCatholicCatalogBody(items);
    const rendered = body == null ? null : exactMarkerReplacement(template, CATALOG_BODY_START, CATALOG_BODY_END, body);
    if (rendered == null || new TextEncoder().encode(rendered).byteLength > MAX_CATALOG_OUTPUT_BODY) return null;
    const headers = new Headers(asset.headers);
    headers.delete('Content-Length');
    headers.set('Content-Type', 'text/html; charset=utf-8');
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Storefront-Scope', CATHOLIC_PUBLIC_SCOPE);
    headers.set('X-Nyahsark-Catalog-Mode', STATIC_CATALOG_FALLBACK_MODE);
    return hardenedAssetResponse(new Response(request.method === 'HEAD' ? null : rendered, {status: 200, headers}));
  } catch {
    return null;
  }
}

async function validatedRootAssetResponse(response, method) {
  if (!response || response.status !== 200 || response.headers.get('location')) return null;
  if (method === 'HEAD') return hardenedAssetResponse(new Response(null, {status: 200, headers: response.headers}));
  let body;
  try { body = await boundedWorkerBodyText(response, MAX_ROOT_ASSET_BODY); }
  catch { return null; }
  if (!body.includes('data-storefront-choice="catholic-christian"')
    || !body.includes('href="/catholic"')
    || !body.includes('data-storefront-choice="hebrew-jewish"')
    || !body.includes('href="/jewish"')) return null;
  return hardenedAssetResponse(new Response(body, {status: 200, headers: response.headers}));
}

export async function proxyPublicRequest(request, env) {
  const maintenance = storefrontMaintenanceResponse(request, env);
  if (maintenance) return maintenance;
  const url = new URL(request.url);
  const route = publicRoute(url.pathname, request.method);
  if (!route) return json({ error: 'Not found' }, 404);
  const checkoutContractRoute = route.kind === 'checkout' || route.kind === 'checkout-status';
  const legacyCartQuoteContractRoute = route.contract === 'legacy-cart-quote';
  const serverCartContractRoute = route.contract === 'server-cart';
  const shipmentStatusContractRoute = route.contract === 'shipment-status';
  const supportIntakeContractRoute = route.contract === 'support-intake';
  const artisanIntakeContractRoute = route.contract === 'artisan-intake';
  const listShellContractRoute = route.contract === 'list-shell';
  const opportunityContractRoute = route.contract === 'opportunity-list' || route.contract === 'opportunity-detail';
  const offertoryParishContractRoute = route.contract === 'offertory-parish-list' || route.contract === 'offertory-travel';
  const offertoryFundsContractRoute = route.contract === 'offertory-funds';
  const offertoryScheduleContractRoute = route.contract === 'offertory-schedule';
  const offertoryPostsContractRoute = route.contract === 'offertory-posts';
  const offertoryResourcesContractRoute = route.contract === 'offertory-resources';
  const offertoryPastoralContractRoute = route.contract === 'offertory-pastoral-intake';
  const offertoryStatementContractRoute = route.contract === 'offertory-statement';
  const offertoryIntentContractRoute = route.contract === 'offertory-intent';
  const offertoryConfirmationContractRoute = route.contract === 'offertory-confirmation';
  const offertoryGivingContractRoute = offertoryIntentContractRoute || offertoryConfirmationContractRoute;
  if (checkoutContractRoute && url.href !== `${url.origin}${url.pathname}`) {
    return json({error: 'Not found'}, 404, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (serverCartContractRoute && url.href !== `${url.origin}${url.pathname}`) {
    return json({error: 'Not found'}, 404, {'X-Storefront-Scope': route.expectedScope});
  }
  if (shipmentStatusContractRoute && request.method === 'POST' && url.href !== `${url.origin}${url.pathname}`) {
    return json({error: 'Not found'}, 404, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (supportIntakeContractRoute && url.href !== `${url.origin}${url.pathname}`) {
    return json({error: 'Not found'}, 404, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (artisanIntakeContractRoute && url.href !== `${url.origin}${url.pathname}`) {
    return json({error: 'Not found'}, 404, ARTISAN_INTAKE_HEADERS);
  }
  if ((route.kind === 'feed' || route.kind === 'sitemap' || route.kind === 'sitemap-index')
    && url.href !== `${url.origin}${url.pathname}`) return json({error: 'Not found'}, 404);
  const hasScopeAuthority = url.searchParams.has('storefront') || url.searchParams.has('storefront_key');
  if (route.expectedScope && hasScopeAuthority && (!route.legacy || route.kind === 'media')) {
    return json({error: 'Not found'}, 404);
  }
  const catalogSearch = route.kind === 'catalog' ? sanitizedCatalogSearch(url, route) : '';
  if (route.kind === 'catalog' && catalogSearch == null) return json({ error: 'Catalog not found' }, 404);
  const memberSearch = route.kind === 'member-app' ? sanitizedMemberAppSearch(url, request.method) : '';
  if (route.kind === 'member-app' && memberSearch == null) return json({ error: 'Not found' }, 404);
  const publicServiceSearch = route.kind === 'public-service' ? sanitizedPublicServiceSearch(url, route) : '';
  if (route.kind === 'public-service' && publicServiceSearch == null) return json({ error: 'Not found' }, 404);
  let shipmentStatusRequest = shipmentStatusContractRoute && request.method === 'GET'
    ? exactShipmentStatusRequest({
        order_ref: url.searchParams.get('order_ref'),
        tracking_reference: url.searchParams.get('tracking_reference')
      })
    : null;
  let supportIntakeRequest = null;
  let offertoryIntentRequest = null;
  let offertoryPastoralRequest = null;
  if (shipmentStatusContractRoute && request.method === 'GET' && !shipmentStatusRequest) {
    return json({error: 'Shipment status request is invalid'}, 400, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
  }
  if (route.kind === 'catalog') {
    const fallback = staticCatalogFallbackResponse(
      new URL(url.pathname + catalogSearch, url.origin),
      env,
      route.expectedScope
    );
    if (fallback) return fallback;
  }

  let origin;
  try {
    origin = exactHttpsOrigin(env.CATALOG_PUBLIC_ORIGIN || env.GALLERY_ORIGIN || url.origin);
  } catch {
    if (checkoutContractRoute) {
      return json({error: 'Checkout temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (serverCartContractRoute) {
      return json({error: 'Cart temporarily unavailable'}, 503, {'X-Storefront-Scope': route.expectedScope});
    }
    if (shipmentStatusContractRoute) {
      return json({error: 'Shipment status temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (supportIntakeContractRoute) {
      return json({error: 'Support case temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (artisanIntakeContractRoute) {
      return json({error: 'Artisan inquiry is temporarily unavailable'}, 503, ARTISAN_INTAKE_HEADERS);
    }
    if (listShellContractRoute) {
      return json({error: 'List shell temporarily unavailable'}, 503, {'X-Storefront-Scope': route.expectedScope});
    }
    if (opportunityContractRoute) {
      return json({error: 'Opportunities temporarily unavailable'}, 503, {'X-Faith-Scope': 'CATHOLIC'});
    }
    if (offertoryParishContractRoute) {
      return json({error: route.contract === 'offertory-travel'
        ? 'Travel parish search temporarily unavailable'
        : 'Parish directory temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryFundsContractRoute) {
      return json({error: 'Parish funds temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryScheduleContractRoute) {
      return json({error: 'Parish schedule temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryPostsContractRoute) {
      return json({error: 'Parish posts temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryResourcesContractRoute) {
      return json({error: 'Pastoral resources temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryPastoralContractRoute) {
      return json({error: 'Pastoral request temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryStatementContractRoute) {
      return json({error: 'Offertory statement temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryGivingContractRoute) {
      return json({error: 'Offertory giving temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    return json({ error: 'Catalog temporarily unavailable' }, 503);
  }
  if (route.kind === 'feed' || route.kind === 'sitemap' || route.kind === 'sitemap-index') {
    return distributionOutput(request, env, route, origin, PUBLIC_CANONICAL_ORIGIN);
  }
  if (!env?.PUBLISHED_CATALOG?.fetch) {
    if (checkoutContractRoute) {
      return json({error: 'Checkout temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (serverCartContractRoute) {
      return json({error: 'Cart temporarily unavailable'}, 503, {'X-Storefront-Scope': route.expectedScope});
    }
    if (shipmentStatusContractRoute) {
      return json({error: 'Shipment status temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (supportIntakeContractRoute) {
      return json({error: 'Support case temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (artisanIntakeContractRoute) {
      return json({error: 'Artisan inquiry is temporarily unavailable'}, 503, ARTISAN_INTAKE_HEADERS);
    }
    if (listShellContractRoute) {
      return json({error: 'List shell temporarily unavailable'}, 503, {'X-Storefront-Scope': route.expectedScope});
    }
    if (opportunityContractRoute) {
      return json({error: 'Opportunities temporarily unavailable'}, 503, {'X-Faith-Scope': 'CATHOLIC'});
    }
    if (offertoryParishContractRoute) {
      return json({error: route.contract === 'offertory-travel'
        ? 'Travel parish search temporarily unavailable'
        : 'Parish directory temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryFundsContractRoute) {
      return json({error: 'Parish funds temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryScheduleContractRoute) {
      return json({error: 'Parish schedule temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryPostsContractRoute) {
      return json({error: 'Parish posts temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryResourcesContractRoute) {
      return json({error: 'Pastoral resources temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryPastoralContractRoute) {
      return json({error: 'Pastoral request temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryStatementContractRoute) {
      return json({error: 'Offertory statement temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryGivingContractRoute) {
      return json({error: 'Offertory giving temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    return json({ error: 'Catalog temporarily unavailable' }, 503);
  }
  const target = new URL(
    (route.upstreamPath || url.pathname) + (route.kind === 'catalog'
      ? catalogSearch
      : route.kind === 'member-app'
        ? memberSearch
        : publicServiceSearch),
    origin
  );
  const headers = new Headers({ Accept: route.kind === 'media' ? 'image/avif,image/webp,image/*,*/*;q=0.5' : 'application/json' });
  const capability = request.headers.get('X-Nyahsark-Cart-Capability');
  if (route.kind === 'cart') {
    if (typeof capability !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(capability)) {
      return json({ error: 'Cart not found' }, 404, {'X-Storefront-Scope': route.expectedScope});
    }
    headers.set('X-Nyahsark-Cart-Capability', capability);
  }
  if (route.kind === 'member-app' || route.kind === 'artisan-application') {
    const authorization = request.headers.get('Authorization');
    if (authorization && route.kind === 'member-app') headers.set('Authorization', authorization);
    if (route.kind === 'member-app' && url.pathname === '/api/app/cart/open/command') {
      const cartCapability = request.headers.get('X-Nyahsark-Cart-Capability');
      if (typeof cartCapability === 'string' && /^[A-Za-z0-9_-]{43}$/.test(cartCapability)) {
        headers.set('X-Nyahsark-Cart-Capability', cartCapability);
      }
    }
    if (route.kind === 'member-app' && url.pathname === '/api/app/cart/lines/add/command') {
      const cartCapability = request.headers.get('X-Nyahsark-Cart-Capability');
      if (typeof cartCapability === 'string' && /^[A-Za-z0-9_-]{43}$/.test(cartCapability)) {
        headers.set('X-Nyahsark-Cart-Capability', cartCapability);
      }
    }
    if (route.kind === 'member-app' && url.pathname === '/api/app/cart/lines/set-quantity/command') {
      const cartCapability = request.headers.get('X-Nyahsark-Cart-Capability');
      if (typeof cartCapability === 'string' && /^[A-Za-z0-9_-]{43}$/.test(cartCapability)) {
        headers.set('X-Nyahsark-Cart-Capability', cartCapability);
      }
    }
    if (route.kind === 'member-app' && url.pathname === '/api/app/cart/lines/remove/command') {
      const cartCapability = request.headers.get('X-Nyahsark-Cart-Capability');
      if (typeof cartCapability === 'string' && /^[A-Za-z0-9_-]{43}$/.test(cartCapability)) {
        headers.set('X-Nyahsark-Cart-Capability', cartCapability);
      }
    }
    const cookie = request.headers.get('Cookie');
    if (cookie && route.kind === 'member-app') headers.set('Cookie', cookie);
    const bootstrap = request.headers.get('X-Nyahsark-Bootstrap');
    if (bootstrap && route.kind === 'member-app') headers.set('X-Nyahsark-Bootstrap', bootstrap);
    const originHeader = request.headers.get('Origin');
    if (originHeader) headers.set('Origin', originHeader);
    const connectingIp = request.headers.get('CF-Connecting-IP');
    if (connectingIp && route.kind === 'artisan-application') headers.set('CF-Connecting-IP', connectingIp);
  }
  const init = { method: request.method, headers, redirect: 'manual' };
  if (request.method === 'POST' || request.method === 'PUT'
    || (route.kind === 'member-app' && request.method === 'DELETE' && request.headers.get('content-type'))) {
    try {
      const body = await boundedJson(request, route.maximumBody || MAX_PUBLIC_BODY);
      const forwarded = checkoutContractRoute
        ? exactCheckoutRequest(body)
        : legacyCartQuoteContractRoute
          ? normalizeLegacyCartQuoteRequest(body)
        : serverCartContractRoute
          ? normalizeServerCartRequest(url.pathname, body)
        : shipmentStatusContractRoute
          ? exactShipmentStatusRequest(body)
          : supportIntakeContractRoute
            ? exactSupportIntakeRequest(body)
            : artisanIntakeContractRoute
              ? exactArtisanInquiryRequest(body)
            : offertoryPastoralContractRoute
              ? normalizeOffertoryPastoralRequest(body)
              : offertoryIntentContractRoute
                ? exactOffertoryIntentRequest(body)
                : body;
      if (!forwarded) {
        const message = legacyCartQuoteContractRoute
          ? 'Cart quote request is invalid'
          : serverCartContractRoute
            ? 'Cart request is invalid'
          : shipmentStatusContractRoute
          ? 'Shipment status request is invalid'
          : supportIntakeContractRoute
            ? 'Support case request is invalid'
            : artisanIntakeContractRoute
              ? 'Artisan inquiry request is invalid'
            : offertoryPastoralContractRoute
              ? 'Pastoral request is invalid'
              : offertoryIntentContractRoute
                ? 'Offertory intent request is invalid'
                : 'Checkout request is invalid';
        return json({error: message}, 400, artisanIntakeContractRoute
          ? ARTISAN_INTAKE_HEADERS
          : legacyCartQuoteContractRoute
            ? {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE}
          : serverCartContractRoute
            ? {'X-Storefront-Scope': route.expectedScope}
          : offertoryIntentContractRoute || offertoryPastoralContractRoute
            ? {'X-Offertory-Scope': 'CATHOLIC'}
            : {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
      }
      if (shipmentStatusContractRoute) shipmentStatusRequest = forwarded;
      if (supportIntakeContractRoute) supportIntakeRequest = forwarded;
      if (offertoryIntentContractRoute) offertoryIntentRequest = forwarded;
      if (offertoryPastoralContractRoute) offertoryPastoralRequest = forwarded;
      init.body = JSON.stringify(forwarded);
      headers.set('Content-Type', 'application/json');
    } catch (error) {
      if (request.method === 'DELETE' && error.status === 400) {
        /* empty sign-out body is allowed */
      } else {
        return json(
          { error: artisanIntakeContractRoute
            ? 'Artisan inquiry request is invalid'
            : offertoryIntentContractRoute
              ? 'Offertory intent request is invalid'
              : error.message },
          error.status || 400,
          artisanIntakeContractRoute
            ? ARTISAN_INTAKE_HEADERS
            : checkoutContractRoute || shipmentStatusContractRoute || supportIntakeContractRoute
              ? {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE}
              : serverCartContractRoute
                ? {'X-Storefront-Scope': route.expectedScope}
              : offertoryIntentContractRoute || offertoryPastoralContractRoute
                ? {'X-Offertory-Scope': 'CATHOLIC'}
                : {}
        );
      }
    }
  }

  let upstream;
  try {
    upstream = await env.PUBLISHED_CATALOG.fetch(new Request(target, init));
  } catch {
    const fallback = route.kind === 'catalog'
      ? staticCatalogFallbackResponse(target, env, route.expectedScope)
      : null;
    if (checkoutContractRoute) {
      return json({error: 'Checkout temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (serverCartContractRoute) {
      return json({error: 'Cart temporarily unavailable'}, 503, {'X-Storefront-Scope': route.expectedScope});
    }
    if (shipmentStatusContractRoute) {
      return json({error: 'Shipment status temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (supportIntakeContractRoute) {
      return json({error: 'Support case temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (artisanIntakeContractRoute) {
      return json({error: 'Artisan inquiry is temporarily unavailable'}, 503, ARTISAN_INTAKE_HEADERS);
    }
    if (listShellContractRoute) {
      return json({error: 'List shell temporarily unavailable'}, 503, {'X-Storefront-Scope': route.expectedScope});
    }
    if (opportunityContractRoute) {
      return json({error: 'Opportunities temporarily unavailable'}, 503, {'X-Faith-Scope': 'CATHOLIC'});
    }
    if (offertoryParishContractRoute) {
      return json({error: route.contract === 'offertory-travel'
        ? 'Travel parish search temporarily unavailable'
        : 'Parish directory temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryFundsContractRoute) {
      return json({error: 'Parish funds temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryScheduleContractRoute) {
      return json({error: 'Parish schedule temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryPostsContractRoute) {
      return json({error: 'Parish posts temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryResourcesContractRoute) {
      return json({error: 'Pastoral resources temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryPastoralContractRoute) {
      return json({error: 'Pastoral request temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryStatementContractRoute) {
      return json({error: 'Offertory statement temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    if (offertoryGivingContractRoute) {
      return json({error: 'Offertory giving temporarily unavailable'}, 503, {'X-Offertory-Scope': 'CATHOLIC'});
    }
    return fallback || json({ error: 'Catalog temporarily unavailable' }, 503);
  }
  if (route.kind === 'catalog' && shouldUseStaticCatalogFallback(upstream, route.expectedScope)) {
    upstream = staticCatalogFallbackResponse(target, env, route.expectedScope) || upstream;
  }
  if (listShellContractRoute) return listShellContractOutput(upstream, route);
  if (opportunityContractRoute) return opportunityContractOutput(upstream, route, url);
  if (offertoryParishContractRoute) return offertoryParishContractOutput(upstream, route, url);
  if (offertoryFundsContractRoute) return offertoryFundsContractOutput(upstream, route);
  if (offertoryScheduleContractRoute) return offertoryScheduleContractOutput(upstream, route);
  if (offertoryPostsContractRoute) return offertoryPostsContractOutput(upstream, route, url);
  if (offertoryResourcesContractRoute) return offertoryResourcesContractOutput(upstream, url);
  if (offertoryPastoralContractRoute) return offertoryPastoralContractOutput(upstream, offertoryPastoralRequest);
  if (offertoryStatementContractRoute) return offertoryStatementContractOutput(upstream, route, url);
  if (offertoryIntentContractRoute) return offertoryIntentContractOutput(upstream, offertoryIntentRequest);
  if (offertoryConfirmationContractRoute) return offertoryConfirmationContractOutput(upstream, route);
  if (upstream.status >= 300 && upstream.status < 400) {
    if (checkoutContractRoute) {
      return json({error: 'Checkout temporarily unavailable'}, 503, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (serverCartContractRoute) {
      return json({error: 'Cart temporarily unavailable'}, 502, {'X-Storefront-Scope': route.expectedScope});
    }
    if (shipmentStatusContractRoute) {
      return json({error: 'Shipment status temporarily unavailable'}, 502, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (supportIntakeContractRoute) {
      return json({error: 'Support case temporarily unavailable'}, 502, {'X-Storefront-Scope': CATHOLIC_PUBLIC_SCOPE});
    }
    if (artisanIntakeContractRoute) {
      return json({error: 'Artisan inquiry is temporarily unavailable'}, 502, ARTISAN_INTAKE_HEADERS);
    }
    return json({ error: 'Unexpected catalog response' }, 502);
  }
  if (checkoutContractRoute && upstream.status !== 200) {
    return checkoutContractOutput(upstream, route);
  }
  if (shipmentStatusContractRoute && upstream.status !== 200) {
    return shipmentStatusContractOutput(upstream, route, shipmentStatusRequest);
  }
  if (supportIntakeContractRoute && upstream.status !== 200 && upstream.status !== 201) {
    return supportIntakeContractOutput(upstream, route, supportIntakeRequest);
  }
  if (artisanIntakeContractRoute) return artisanIntakeContractOutput(upstream);
  if (route.successScope && upstream.status >= 200 && upstream.status < 300
    && upstream.headers.get('X-Storefront-Scope') !== route.successScope) {
    await cancelBody(upstream.body, 'Member response scope was invalid');
    return json(
      {error: 'Member request temporarily unavailable'},
      502,
      {'X-Storefront-Scope': route.successScope}
    );
  }
  if (route.expectedScope) {
    const upstreamScope = upstream.headers.get('X-Storefront-Scope');
    if (upstreamScope !== route.expectedScope) {
      if (upstream.status >= 400 && !upstreamScope) {
        const status = upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502;
        const message = status === 404 ? 'Not found' : 'Catalog request failed';
        return json({error: message}, status, {'X-Storefront-Scope': route.expectedScope});
      }
      return json({error: 'Unexpected catalog response'}, 502, {'X-Storefront-Scope': route.expectedScope});
    }
  }
  if (checkoutContractRoute) return checkoutContractOutput(upstream, route);
  if (serverCartContractRoute) return serverCartContractOutput(upstream, route);
  if (shipmentStatusContractRoute) return shipmentStatusContractOutput(upstream, route, shipmentStatusRequest);
  if (supportIntakeContractRoute) return supportIntakeContractOutput(upstream, route, supportIntakeRequest);
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders(upstream, route)
  });
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const health = publicHealthResponse(request, env);
      if (health) return health;
      if (env?.GALLERY_ORIGIN && url.origin !== exactHttpsOrigin(env.GALLERY_ORIGIN)) {
        return json({ error: 'Not found' }, 404);
      }
      const maintenance = storefrontMaintenanceResponse(request, env);
      if (maintenance) return maintenance;
      if (Object.hasOwn(DETAIL_ROUTES, url.pathname)) {
        let origin;
        try { origin = exactHttpsOrigin(env.CATALOG_PUBLIC_ORIGIN || env.GALLERY_ORIGIN || url.origin); }
        catch {
          const baseRoute = DETAIL_ROUTES[url.pathname];
          const scope = publicCatalogScope(baseRoute.slug);
          return noindexDetailResponse({...baseRoute, scope}, 503, request.method);
        }
        return storefrontSeoDetailResponse(request, env, DETAIL_ROUTES[url.pathname], origin);
      }
      if (url.pathname === '/' && ['GET', 'HEAD'].includes(request.method)) {
        if (!env?.ASSETS?.fetch) return rootFallbackResponse(request);
        try {
          const response = await env.ASSETS.fetch(request);
          return await validatedRootAssetResponse(response, request.method) || rootFallbackResponse(request);
        } catch {
          return rootFallbackResponse(request);
        }
      }
      if ((url.pathname === '/catholic' || url.pathname === '/catholic/')
        && ['GET', 'HEAD'].includes(request.method)) {
        const fallbackCatalog = await staticCatholicCatalogPageResponse(request, env);
        if (fallbackCatalog) return fallbackCatalog;
      }
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/catalog-media/') || Object.hasOwn(DISTRIBUTION_ROUTES, url.pathname)) {
        return proxyPublicRequest(request, env);
      }
      if (!env.ASSETS?.fetch || !['GET', 'HEAD'].includes(request.method)) {
        return json({ error: 'Not found' }, 404);
      }
      return hardenedAssetResponse(await env.ASSETS.fetch(request), request.method);
    } catch {
      return json({ error: 'Request could not be completed' }, 500);
    }
  }
};

