import {catholicCatalogSearch, CATHOLIC_PUBLIC_SCOPE, publicCatalogScope} from '../admin/src/catalog-scope.js';
import {rootFallbackResponse, storefrontMaintenanceResponse} from './storefront-availability.js';

const JSON_TYPE = 'application/json; charset=utf-8';
const MAX_PUBLIC_BODY = 64 * 1024;
const MAX_DISTRIBUTION_BODY = 256 * 1024;
const MAX_DISTRIBUTION_OUTPUT = 512 * 1024;
const MAX_SEO_DETAIL_BODY = 256 * 1024;
const MAX_SEO_TEMPLATE_BODY = 128 * 1024;
const MAX_SEO_OUTPUT_BODY = 160 * 1024;
const MAX_DISTRIBUTION_PAGES = 5;
const DISTRIBUTION_PAGE_SIZE = 48;
const MAX_DISTRIBUTION_ITEMS = MAX_DISTRIBUTION_PAGES * DISTRIBUTION_PAGE_SIZE;
const STRICT_TRANSPORT_SECURITY = 'max-age=31536000; includeSubDomains';
const HTML_ASSET_CSP = "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'";
const PUBLIC_CANONICAL_ORIGIN = 'https://nyahsark.com';
const CATALOG_QUERY_LIMIT = 2 * 1024;
const MAX_MEDIA_PATH_SEGMENT = 160 * 3;
const OPAQUE_MEDIA_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,159}$/;
const CATALOG_SORTS = new Set(['store', 'price_asc', 'price_desc']);
const CATALOG_AVAILABILITY = new Set(['all', 'in_stock', 'sold_out', 'display_only']);
const PUBLIC_ARTWORK_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const SEO_ROOT_START = '<!--NYAHSARK_SEO_ROOT_START-->';
const SEO_ROOT_END = '<!--NYAHSARK_SEO_ROOT_END-->';
const SEO_HEAD_START = '<!--NYAHSARK_SEO_HEAD_START-->';
const SEO_HEAD_END = '<!--NYAHSARK_SEO_HEAD_END-->';
const DETAIL_ROUTES = Object.freeze({
  '/catholic/artwork': Object.freeze({slug: 'catholic-christian', templatePath: '/catholic/artwork.html'}),
  '/catholic/artwork.html': Object.freeze({slug: 'catholic-christian', templatePath: '/catholic/artwork.html'}),
  '/jewish/artwork': Object.freeze({slug: 'hebrew-jewish', templatePath: '/jewish/artwork.html'}),
  '/jewish/artwork.html': Object.freeze({slug: 'hebrew-jewish', templatePath: '/jewish/artwork.html'}),
  '/artwork': Object.freeze({slug: 'catholic-christian', templatePath: '/artwork.html', legacy: true}),
  '/artwork.html': Object.freeze({slug: 'catholic-christian', templatePath: '/artwork.html', legacy: true})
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

const json = (value, status = 200, extraHeaders = {}) => new Response(JSON.stringify(value), {
  status,
  headers: {
    'Content-Type': JSON_TYPE,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Strict-Transport-Security': STRICT_TRANSPORT_SECURITY,
    ...extraHeaders
  }
});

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
  if (method === 'POST' && pathname === '/api/cart/quote') return {kind: 'quote'};
  if (method === 'POST' && pathname === '/api/checkout') return {kind: 'checkout'};
  if (method === 'POST' && pathname === '/api/artisans/applications') return {kind: 'artisan-application'};
  if (pathname.startsWith('/api/app/')) {
    const memberMethods = {
      '/api/app/session': ['GET', 'POST', 'DELETE'],
      '/api/app/home': ['GET'],
      '/api/app/bootstrap': ['POST'],
      '/api/app/members': ['POST'],
      '/api/app/password-change': ['POST'],
      '/api/app/cart': ['GET'],
      '/api/app/cart/lines': ['GET', 'POST'],
      '/api/app/cart/lines/quantity': ['POST'],
      '/api/app/cart/lines/remove': ['POST'],
      '/api/app/cart/quote': ['GET', 'POST'],
      '/api/app/cart/switch': ['GET'],
      '/api/app/catalog': ['GET'],
      '/api/app/catalog/item': ['GET'],
      '/api/app/checkouts': ['GET'],
      '/api/app/checkout': ['GET', 'POST'],
      '/api/app/family': ['GET'],
      '/api/app/family/invitations': ['GET', 'POST'],
      '/api/app/family/invitations/accept': ['POST'],
      '/api/app/family/invitations/decline': ['POST'],
      '/api/app/family/tree': ['GET'],
      '/api/app/family/calendar': ['GET', 'POST'],
      '/api/app/family/invitation': ['GET'],
      '/api/app/family/person': ['GET'],
      '/api/app/family/event': ['GET'],
      '/api/app/family/post': ['GET'],
      '/api/app/family/space': ['GET'],
      '/api/app/family/relationship': ['GET'],
      '/api/app/family/comment': ['GET'],
      '/api/app/family/people': ['POST'],
      '/api/app/family/relationships': ['POST'],
      '/api/app/family/forum': ['GET', 'POST'],
      '/api/app/family/comments': ['POST'],
      '/api/app/family/rsvp': ['GET', 'POST'],
      '/api/app/family/reunions': ['GET', 'POST'],
      '/api/app/family/reunion': ['GET'],
      '/api/app/family/reunions/locations': ['POST'],
      '/api/app/family/reunions/location': ['GET'],
      '/api/app/family/reunions/votes': ['POST'],
      '/api/app/family/reunions/vote': ['GET'],
      '/api/app/family/reunions/rsvp': ['GET', 'POST'],
      '/api/app/family/reunions/expenses': ['GET', 'POST'],
      '/api/app/family/reunions/expense': ['GET'],
      '/api/app/family/reunions/expenses/distribute': ['POST'],
      '/api/app/family/proposals': ['GET', 'POST'],
      '/api/app/family/proposal': ['GET'],
      '/api/app/family/archive': ['GET', 'POST'],
      '/api/app/family/archive/record': ['GET'],
      '/api/app/family/memorials': ['GET'],
      '/api/app/family/memorial': ['GET'],
      '/api/app/family/timelines': ['GET'],
      '/api/app/family/timeline': ['GET', 'POST'],
      '/api/app/family/ballots': ['GET', 'POST'],
      '/api/app/family/ballot': ['GET'],
      '/api/app/family/ballots/votes': ['POST'],
      '/api/app/family/ballots/vote': ['GET'],
      '/api/app/artisan/workspace': ['GET'],
      '/api/app/artisan/assignments': ['GET'],
      '/api/app/artisan/assignments/respond': ['POST'],
      '/api/app/artisan/times': ['GET', 'POST'],
      '/api/app/artisan/submissions': ['GET', 'POST'],
      '/api/app/artisan/submission': ['GET'],
      '/api/app/artisan/assignment': ['GET'],
      '/api/app/artisan/time': ['GET'],
      '/api/app/artisan/helps': ['GET', 'POST'],
      '/api/app/artisan/help': ['GET'],
      '/api/app/artisan/schedules': ['GET', 'POST'],
      '/api/app/artisan/schedule': ['GET'],
      '/api/app/artisan/schedules/changes': ['GET', 'POST'],
      '/api/app/artisan/schedules/change': ['GET'],
      '/api/app/artisan/profile': ['GET', 'POST'],
      '/api/app/artisan/assessments': ['GET', 'POST'],
      '/api/app/artisan/assessment': ['GET'],
      '/api/app/artisan/abilities': ['GET', 'POST'],
      '/api/app/artisan/ability': ['GET'],
      '/api/app/artisan/instructions': ['GET', 'POST'],
      '/api/app/artisan/instruction': ['GET'],
      '/api/app/artisan/assessments/submit': ['POST'],
      '/api/app/artisan/instructions/publish': ['POST'],
      '/api/app/artisan/skills/programs': ['GET', 'POST'],
      '/api/app/artisan/skills/program': ['GET'],
      '/api/app/artisan/skills/enrollments': ['GET', 'POST'],
      '/api/app/artisan/skills/enrollment': ['GET'],
      '/api/app/artisan/skills/modules': ['GET', 'POST'],
      '/api/app/artisan/skills/module': ['GET'],
      '/api/app/artisan/skills/progress': ['GET', 'POST'],
      '/api/app/artisan/skills/progress/item': ['GET'],
      '/api/app/contractor/applications': ['GET', 'POST'],
      '/api/app/contractor/application': ['GET'],
      '/api/app/contractor/storefronts': ['GET', 'POST'],
      '/api/app/contractor/storefront': ['GET'],
      '/api/app/contractor/listings': ['GET', 'POST'],
      '/api/app/contractor/listing': ['GET'],
      '/api/app/contractor/customizations': ['GET', 'POST'],
      '/api/app/contractor/customization': ['GET'],
      '/api/app/contractor/availabilities': ['GET', 'POST'],
      '/api/app/contractor/availability': ['GET'],
      '/api/app/contractor/catalog': ['GET'],
      '/api/app/contractor/catalog/item': ['GET'],
      '/api/app/contractor/artists': ['GET'],
      '/api/app/contractor/seller': ['GET'],
      '/api/app/contractor/protections': ['GET'],
      '/api/app/verified/checks': ['GET', 'POST'],
      '/api/app/verified/check': ['GET'],
      '/api/app/verified/reviews': ['GET', 'POST'],
      '/api/app/verified/review': ['GET'],
      '/api/app/verified/announcements': ['GET', 'POST'],
      '/api/app/verified/announcement': ['GET'],
      '/api/app/accessibility/parish': ['GET'],
      '/api/app/accessibility/facts': ['POST'],
      '/api/app/accessibility/fact': ['GET'],
      '/api/app/accessibility/media': ['GET', 'POST'],
      '/api/app/accessibility/requests': ['GET', 'POST'],
      '/api/app/accessibility/request': ['GET'],
      '/api/app/accessibility/parishes': ['GET'],
      '/api/app/accessibility/captions': ['GET'],
      '/api/app/safeguarding/reports': ['GET', 'POST'],
      '/api/app/safeguarding/report': ['GET'],
      '/api/app/safeguarding/resources': ['GET', 'POST'],
      '/api/app/safeguarding/resource': ['GET'],
      '/api/app/safeguarding/referrals': ['GET', 'POST'],
      '/api/app/safeguarding/referral': ['GET'],
      '/api/app/sacramental-records/custodians': ['GET', 'POST'],
      '/api/app/sacramental-records/custodian': ['GET'],
      '/api/app/sacramental-records/requests': ['GET', 'POST'],
      '/api/app/sacramental-records/request': ['GET'],
      '/api/app/catholic-charities': ['GET', 'POST'],
      '/api/app/catholic-charities/charity': ['GET'],
      '/api/app/catholic-charities/programs': ['GET', 'POST'],
      '/api/app/catholic-charities/program': ['GET'],
      '/api/app/catholic-charities/comparisons': ['GET', 'POST'],
      '/api/app/catholic-charities/comparison': ['GET'],
      '/api/app/catholic-charities/inquiries': ['GET', 'POST'],
      '/api/app/catholic-charities/inquiry': ['GET'],
      '/api/app/cyber-coach/modules': ['GET', 'POST'],
      '/api/app/cyber-coach/module': ['GET'],
      '/api/app/cyber-coach/guidance': ['GET', 'POST'],
      '/api/app/cyber-coach/guide': ['GET'],
      '/api/app/cyber-coach/checks': ['GET', 'POST'],
      '/api/app/cyber-coach/check': ['GET'],
      '/api/app/support-toolkit/resources': ['GET', 'POST'],
      '/api/app/support-toolkit/resource': ['GET'],
      '/api/app/support-toolkit/guides': ['GET', 'POST'],
      '/api/app/support-toolkit/guide': ['GET'],
      '/api/app/support-toolkit/requests': ['GET', 'POST'],
      '/api/app/support-toolkit/request': ['GET'],
      '/api/app/volunteer/applications': ['GET', 'POST'],
      '/api/app/volunteer/application': ['GET'],
      '/api/app/volunteer/training': ['GET', 'POST'],
      '/api/app/volunteer/module': ['GET'],
      '/api/app/volunteer/completions': ['GET', 'POST'],
      '/api/app/volunteer/completion': ['GET'],
      '/api/app/volunteer/notifications': ['GET', 'POST'],
      '/api/app/volunteer/notification': ['GET'],
      '/api/app/fact-checker/claims': ['GET', 'POST'],
      '/api/app/fact-checker/claim': ['GET'],
      '/api/app/fact-checker/sources': ['GET', 'POST'],
      '/api/app/fact-checker/source': ['GET'],
      '/api/app/fact-checker/reviews': ['GET', 'POST'],
      '/api/app/fact-checker/review': ['GET'],
      '/api/app/ethics/projects': ['GET', 'POST'],
      '/api/app/ethics/project': ['GET'],
      '/api/app/ethics/documents': ['GET', 'POST'],
      '/api/app/ethics/document': ['GET'],
      '/api/app/ethics/comparisons': ['GET', 'POST'],
      '/api/app/ethics/comparison': ['GET'],
      '/api/app/sacramental-scheduling/requests': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/request': ['GET'],
      '/api/app/sacramental-scheduling/offerings': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/offering': ['GET'],
      '/api/app/sacramental-scheduling/preparation': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/item': ['GET'],
      '/api/app/sacramental-scheduling/offers': ['GET', 'POST'],
      '/api/app/sacramental-scheduling/offer': ['GET'],
      '/api/app/sacramental-scheduling/accept': ['POST'],
      '/api/app/tribunal/cases': ['GET', 'POST'],
      '/api/app/tribunal/case': ['GET'],
      '/api/app/tribunal/grants': ['GET', 'POST'],
      '/api/app/tribunal/grant': ['GET'],
      '/api/app/tribunal/documents': ['GET', 'POST'],
      '/api/app/tribunal/document': ['GET'],
      '/api/app/tribunal/events': ['GET', 'POST'],
      '/api/app/tribunal/event': ['GET'],
      '/api/app/translation/sources': ['GET', 'POST'],
      '/api/app/translation/source': ['GET'],
      '/api/app/translation/projects': ['GET', 'POST'],
      '/api/app/translation/project': ['GET'],
      '/api/app/translation/segment': ['GET'],
      '/api/app/translation/terms': ['GET', 'POST'],
      '/api/app/translation/term': ['GET'],
      '/api/app/translation/issues': ['GET', 'POST'],
      '/api/app/translation/issue': ['GET'],
      '/api/app/translation/resolve': ['POST'],
      '/api/app/healthcare-ethics/projects': ['GET', 'POST'],
      '/api/app/healthcare-ethics/project': ['GET'],
      '/api/app/healthcare-ethics/directives': ['GET', 'POST'],
      '/api/app/healthcare-ethics/directive': ['GET'],
      '/api/app/healthcare-ethics/findings': ['GET', 'POST'],
      '/api/app/healthcare-ethics/finding': ['GET'],
      '/api/app/ocia/topics': ['GET', 'POST'],
      '/api/app/ocia/topic': ['GET'],
      '/api/app/ocia/programs': ['GET', 'POST'],
      '/api/app/ocia/program': ['GET'],
      '/api/app/ocia/plans': ['GET', 'POST'],
      '/api/app/ocia/plan': ['GET'],
      '/api/app/ocia/plans/clear': ['POST'],
      '/api/app/ocia/inquiries': ['GET', 'POST'],
      '/api/app/ocia/inquiry': ['GET'],
      '/api/app/assistance-triage/requests': ['GET', 'POST'],
      '/api/app/assistance-triage/request': ['GET'],
      '/api/app/assistance-triage/ministries': ['GET', 'POST'],
      '/api/app/assistance-triage/ministry': ['GET'],
      '/api/app/assistance-triage/decisions': ['GET', 'POST'],
      '/api/app/assistance-triage/decision': ['GET'],
      '/api/app/assistance-triage/referrals': ['GET', 'POST'],
      '/api/app/assistance-triage/referral': ['GET'],
      '/api/app/assistance-triage/referrals/decide': ['POST'],
      '/api/app/disability-accommodation/profiles': ['GET', 'POST'],
      '/api/app/disability-accommodation/profile': ['GET'],
      '/api/app/disability-accommodation/requests': ['GET', 'POST'],
      '/api/app/disability-accommodation/request': ['GET'],
      '/api/app/disability-accommodation/plans': ['GET', 'POST'],
      '/api/app/disability-accommodation/plan': ['GET'],
      '/api/app/disability-accommodation/appeals': ['POST'],
      '/api/app/disability-accommodation/resources': ['GET', 'POST'],
      '/api/app/disability-accommodation/resource': ['GET'],
      '/api/app/financial-integrity/batches': ['GET', 'POST'],
      '/api/app/financial-integrity/batch': ['GET'],
      '/api/app/financial-integrity/reports': ['GET', 'POST'],
      '/api/app/financial-integrity/report': ['GET'],
      '/api/app/financial-integrity/anomalies': ['GET', 'POST'],
      '/api/app/financial-integrity/anomaly': ['GET'],
      '/api/app/financial-integrity/anomalies/resolve': ['POST'],
      '/api/app/financial-integrity/funds': ['GET', 'POST'],
      '/api/app/financial-integrity/fund': ['GET'],
      '/api/app/ecumenical-research/projects': ['GET', 'POST'],
      '/api/app/ecumenical-research/project': ['GET'],
      '/api/app/ecumenical-research/sources': ['GET', 'POST'],
      '/api/app/ecumenical-research/source': ['GET'],
      '/api/app/ecumenical-research/reviews': ['GET', 'POST'],
      '/api/app/ecumenical-research/review': ['GET'],
      '/api/app/ai-literacy/courses': ['GET', 'POST'],
      '/api/app/ai-literacy/course': ['GET'],
      '/api/app/ai-literacy/lessons': ['GET', 'POST'],
      '/api/app/ai-literacy/lesson': ['GET'],
      '/api/app/ai-literacy/exercises': ['GET', 'POST'],
      '/api/app/ai-literacy/exercise': ['GET'],
      '/api/app/ai-literacy/attempts': ['GET', 'POST'],
      '/api/app/ai-literacy/attempt': ['GET'],
      '/api/app/institute-knowledge/institutes': ['GET', 'POST'],
      '/api/app/institute-knowledge/institute': ['GET'],
      '/api/app/institute-knowledge/collections': ['GET', 'POST'],
      '/api/app/institute-knowledge/collection': ['GET'],
      '/api/app/institute-knowledge/records': ['GET', 'POST'],
      '/api/app/institute-knowledge/record': ['GET'],
      '/api/app/institute-knowledge/contributions': ['GET', 'POST'],
      '/api/app/institute-knowledge/contribution': ['GET'],
      '/api/app/institute-knowledge/preservation': ['GET', 'POST'],
      '/api/app/institute-knowledge/event': ['GET'],
      '/api/app/crisis-coordination/reports': ['GET', 'POST'],
      '/api/app/crisis-coordination/report': ['GET'],
      '/api/app/crisis-coordination/incidents': ['GET', 'POST'],
      '/api/app/crisis-coordination/incident': ['GET'],
      '/api/app/crisis-coordination/alerts': ['GET', 'POST'],
      '/api/app/crisis-coordination/alert': ['GET'],
      '/api/app/crisis-coordination/tasks': ['GET', 'POST'],
      '/api/app/crisis-coordination/task': ['GET'],
      '/api/app/clergy-office/offices': ['GET', 'POST'],
      '/api/app/clergy-office/office': ['GET'],
      '/api/app/clergy-office/appointments': ['GET', 'POST'],
      '/api/app/clergy-office/appointment': ['GET'],
      '/api/app/clergy-office/offers': ['GET', 'POST'],
      '/api/app/clergy-office/offer': ['GET'],
      '/api/app/clergy-office/accept': ['POST'],
      '/api/app/clergy-office/correspondence': ['GET', 'POST'],
      '/api/app/clergy-office/item': ['GET'],
      '/api/app/clergy-office/drafts': ['GET', 'POST'],
      '/api/app/clergy-office/draft': ['GET'],
      '/api/app/clergy-office/tasks': ['GET', 'POST'],
      '/api/app/clergy-office/task': ['GET'],
      '/api/app/seminary-formation/programs': ['GET', 'POST'],
      '/api/app/seminary-formation/program': ['GET'],
      '/api/app/seminary-formation/enrollments': ['GET', 'POST'],
      '/api/app/seminary-formation/enrollment': ['GET'],
      '/api/app/seminary-formation/modules': ['GET', 'POST'],
      '/api/app/seminary-formation/module': ['GET'],
      '/api/app/seminary-formation/assignments': ['GET', 'POST'],
      '/api/app/seminary-formation/assignment': ['GET'],
      '/api/app/seminary-formation/submissions': ['GET', 'POST'],
      '/api/app/seminary-formation/submission': ['GET'],
      '/api/app/seminary-formation/reviews': ['GET', 'POST'],
      '/api/app/seminary-formation/review': ['GET'],
      '/api/app/seminary-formation/resources': ['GET', 'POST'],
      '/api/app/seminary-formation/resource': ['GET'],
      '/api/app/archive-verification/archives': ['GET', 'POST'],
      '/api/app/archive-verification/archive': ['GET'],
      '/api/app/archive-verification/documents': ['GET', 'POST'],
      '/api/app/archive-verification/document': ['GET'],
      '/api/app/archive-verification/segments': ['GET', 'POST'],
      '/api/app/archive-verification/segment': ['GET'],
      '/api/app/archive-verification/verify': ['POST'],
      '/api/app/archive-verification/review': ['GET'],
      '/api/app/archive-verification/inconsistencies': ['GET', 'POST'],
      '/api/app/archive-verification/inconsistency': ['GET'],
      '/api/app/archive-verification/classify': ['POST'],
      '/api/app/heritage-preservation/sites': ['GET', 'POST'],
      '/api/app/heritage-preservation/site': ['GET'],
      '/api/app/heritage-preservation/artifacts': ['GET', 'POST'],
      '/api/app/heritage-preservation/artifact': ['GET'],
      '/api/app/heritage-preservation/needs': ['GET', 'POST'],
      '/api/app/heritage-preservation/need': ['GET'],
      '/api/app/heritage-preservation/transition': ['GET', 'POST'],
      '/api/app/heritage-preservation/inventories': ['GET', 'POST'],
      '/api/app/heritage-preservation/inventory': ['GET'],
      '/api/app/heritage-preservation/entries': ['GET', 'POST'],
      '/api/app/heritage-preservation/entry': ['GET'],
      '/api/app/curial-drafting/matters': ['GET', 'POST'],
      '/api/app/curial-drafting/matter': ['GET'],
      '/api/app/curial-drafting/drafts': ['GET', 'POST'],
      '/api/app/curial-drafting/draft': ['GET'],
      '/api/app/curial-drafting/revisions': ['GET', 'POST'],
      '/api/app/curial-drafting/revision': ['GET'],
      '/api/app/curial-drafting/precedents': ['GET', 'POST'],
      '/api/app/curial-drafting/precedent': ['GET'],
      '/api/app/curial-drafting/findings': ['GET', 'POST'],
      '/api/app/curial-drafting/finding': ['GET'],
      '/api/app/curial-drafting/resolve': ['POST'],
      '/api/app/archive-rights/works': ['GET', 'POST'],
      '/api/app/archive-rights/work': ['GET'],
      '/api/app/archive-rights/assertions': ['GET', 'POST'],
      '/api/app/archive-rights/assertion': ['GET'],
      '/api/app/archive-rights/evidence': ['GET', 'POST'],
      '/api/app/archive-rights/record': ['GET'],
      '/api/app/archive-rights/review': ['POST'],
      '/api/app/archive-rights/permissions': ['GET', 'POST'],
      '/api/app/archive-rights/permission': ['GET'],
      '/api/app/archive-rights/messages': ['GET', 'POST'],
      '/api/app/archive-rights/message': ['GET'],
      '/api/app/archive-rights/decide': ['POST'],
      '/api/app/archive-rights/licenses': ['GET', 'POST'],
      '/api/app/archive-rights/license': ['GET'],
      '/api/app/archive-rights/terms': ['GET', 'POST'],
      '/api/app/archive-rights/term': ['GET'],
      '/api/app/archive-rights/checks': ['GET', 'POST'],
      '/api/app/archive-rights/check': ['GET'],
      '/api/app/appointment-dossiers/dossiers': ['GET', 'POST'],
      '/api/app/appointment-dossiers/dossier': ['GET'],
      '/api/app/appointment-dossiers/documents': ['GET', 'POST'],
      '/api/app/appointment-dossiers/document': ['GET'],
      '/api/app/appointment-dossiers/grants': ['GET', 'POST'],
      '/api/app/appointment-dossiers/grant': ['GET'],
      '/api/app/appointment-dossiers/requirement-sets': ['GET', 'POST'],
      '/api/app/appointment-dossiers/requirement-set': ['GET'],
      '/api/app/appointment-dossiers/findings': ['GET', 'POST'],
      '/api/app/appointment-dossiers/finding': ['GET'],
      '/api/app/appointment-dossiers/stages': ['GET', 'POST'],
      '/api/app/appointment-dossiers/stage': ['GET'],
      '/api/app/appointment-dossiers/transitions': ['GET', 'POST'],
      '/api/app/appointment-dossiers/transition': ['GET'],
      '/api/app/appointment-dossiers/queue': ['GET'],
      '/api/app/synodal-consultation/consultations': ['GET', 'POST'],
      '/api/app/synodal-consultation/consultation': ['GET'],
      '/api/app/synodal-consultation/grants': ['GET', 'POST'],
      '/api/app/synodal-consultation/grant': ['GET'],
      '/api/app/synodal-consultation/responses': ['GET', 'POST'],
      '/api/app/synodal-consultation/response': ['GET'],
      '/api/app/synodal-consultation/withdraw': ['POST'],
      '/api/app/synodal-consultation/materials': ['GET', 'POST'],
      '/api/app/synodal-consultation/material': ['GET'],
      '/api/app/synodal-consultation/progress': ['GET', 'POST'],
      '/api/app/synodal-consultation/progress-record': ['GET'],
      '/api/app/synodal-consultation/synthesis': ['GET', 'POST'],
      '/api/app/synodal-consultation/synthesis-run': ['GET'],
      '/api/app/synodal-consultation/approve': ['POST'],
      '/api/app/canon-law/sources': ['GET', 'POST'],
      '/api/app/canon-law/source': ['GET'],
      '/api/app/canon-law/provisions': ['GET', 'POST'],
      '/api/app/canon-law/provision': ['GET'],
      '/api/app/canon-law/search': ['GET', 'POST'],
      '/api/app/canon-law/search-run': ['GET'],
      '/api/app/canon-law/jurisprudence': ['GET', 'POST'],
      '/api/app/canon-law/decision': ['GET'],
      '/api/app/canon-law/matters': ['GET', 'POST'],
      '/api/app/canon-law/matter': ['GET'],
      '/api/app/canon-law/flags': ['GET', 'POST'],
      '/api/app/canon-law/flag': ['GET'],
      '/api/app/canon-law/dispose': ['POST'],
      '/api/app/homily-research/editions': ['GET', 'POST'],
      '/api/app/homily-research/edition': ['GET'],
      '/api/app/homily-research/passages': ['GET', 'POST'],
      '/api/app/homily-research/passage': ['GET'],
      '/api/app/homily-research/scripture-search': ['GET'],
      '/api/app/homily-research/works': ['GET', 'POST'],
      '/api/app/homily-research/work': ['GET'],
      '/api/app/homily-research/patristic-passages': ['GET', 'POST'],
      '/api/app/homily-research/patristic-passage': ['GET'],
      '/api/app/homily-research/patristics-search': ['GET'],
      '/api/app/homily-research/context': ['GET', 'POST'],
      '/api/app/homily-research/context-entry': ['GET'],
      '/api/app/homily-research/packets': ['GET', 'POST'],
      '/api/app/homily-research/packet': ['GET'],
      '/api/app/liturgical-rubrics/norms': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/norm': ['GET'],
      '/api/app/liturgical-rubrics/passages': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/passage': ['GET'],
      '/api/app/liturgical-rubrics/search': ['GET'],
      '/api/app/liturgical-rubrics/applicability': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/run': ['GET'],
      '/api/app/liturgical-rubrics/confirm': ['POST'],
      '/api/app/liturgical-rubrics/plans': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/plan': ['GET'],
      '/api/app/liturgical-rubrics/items': ['GET', 'POST'],
      '/api/app/liturgical-rubrics/item': ['GET'],
      '/api/app/liturgical-rubrics/approve': ['POST'],
      '/api/app/sacred-music/works': ['GET', 'POST'],
      '/api/app/sacred-music/work': ['GET'],
      '/api/app/sacred-music/plans': ['GET', 'POST'],
      '/api/app/sacred-music/plan': ['GET'],
      '/api/app/sacred-music/resources': ['GET', 'POST'],
      '/api/app/sacred-music/resource': ['GET'],
      '/api/app/sacred-music/ensembles': ['GET', 'POST'],
      '/api/app/sacred-music/ensemble': ['GET'],
      '/api/app/sacred-music/rehearsals': ['GET', 'POST'],
      '/api/app/sacred-music/rehearsal': ['GET'],
      '/api/app/formation-journal/entries': ['GET', 'POST'],
      '/api/app/formation-journal/entry': ['GET'],
      '/api/app/formation-journal/seal': ['POST'],
      '/api/app/formation-journal/reading': ['GET', 'POST'],
      '/api/app/formation-journal/reading-item': ['GET'],
      '/api/app/formation-journal/progress': ['GET', 'POST'],
      '/api/app/formation-journal/progress-record': ['GET'],
      '/api/app/formation-journal/goals': ['GET', 'POST'],
      '/api/app/formation-journal/goal': ['GET'],
      '/api/app/formation-journal/checkins': ['GET', 'POST'],
      '/api/app/formation-journal/checkin': ['GET'],
      '/api/app/formation-journal/status': ['POST'],
      '/api/app/evangelization/resources': ['GET', 'POST'],
      '/api/app/evangelization/resource': ['GET'],
      '/api/app/evangelization/questions': ['GET', 'POST'],
      '/api/app/evangelization/question': ['GET'],
      '/api/app/evangelization/packets': ['GET', 'POST'],
      '/api/app/evangelization/packet': ['GET'],
      '/api/app/evangelization/publish': ['POST'],
      '/api/app/evangelization/contacts': ['GET', 'POST'],
      '/api/app/evangelization/contact': ['GET'],
      '/api/app/evangelization/referrals': ['GET', 'POST'],
      '/api/app/evangelization/referral': ['GET'],
      '/api/app/vocation-resources/paths': ['GET', 'POST'],
      '/api/app/vocation-resources/path': ['GET'],
      '/api/app/vocation-resources/communities': ['GET', 'POST'],
      '/api/app/vocation-resources/community': ['GET'],
      '/api/app/vocation-resources/directors': ['GET', 'POST'],
      '/api/app/vocation-resources/director': ['GET'],
      '/api/app/vocation-resources/inquiries': ['GET', 'POST'],
      '/api/app/vocation-resources/inquiry': ['GET'],
      '/api/app/vocation-resources/acknowledge': ['POST'],
      '/api/app/adoration-scheduler/schedules': ['GET', 'POST'],
      '/api/app/adoration-scheduler/schedule': ['GET'],
      '/api/app/adoration-scheduler/commitments': ['GET', 'POST'],
      '/api/app/adoration-scheduler/commitment': ['GET'],
      '/api/app/adoration-scheduler/preferences': ['GET', 'POST'],
      '/api/app/adoration-scheduler/preference': ['GET'],
      '/api/app/adoration-scheduler/reminders': ['GET', 'POST'],
      '/api/app/adoration-scheduler/reminder': ['GET'],
      '/api/app/adoration-scheduler/substitutes': ['GET', 'POST'],
      '/api/app/adoration-scheduler/substitute': ['GET'],
      '/api/app/adoration-scheduler/offers': ['GET', 'POST'],
      '/api/app/adoration-scheduler/offer': ['GET'],
      '/api/app/facilities-management/reports': ['GET', 'POST'],
      '/api/app/facilities-management/report': ['GET'],
      '/api/app/facilities-management/work-orders': ['GET', 'POST'],
      '/api/app/facilities-management/work-order': ['GET'],
      '/api/app/facilities-management/transitions': ['GET', 'POST'],
      '/api/app/facilities-management/transition': ['GET'],
      '/api/app/facilities-management/meters': ['GET', 'POST'],
      '/api/app/facilities-management/meter': ['GET'],
      '/api/app/facilities-management/readings': ['GET', 'POST'],
      '/api/app/facilities-management/reading': ['GET'],
      '/api/app/manuscript-transcription/works': ['GET', 'POST'],
      '/api/app/manuscript-transcription/work': ['GET'],
      '/api/app/manuscript-transcription/pages': ['GET', 'POST'],
      '/api/app/manuscript-transcription/page': ['GET'],
      '/api/app/manuscript-transcription/transcriptions': ['GET', 'POST'],
      '/api/app/manuscript-transcription/transcription': ['GET'],
      '/api/app/manuscript-transcription/verify': ['POST'],
      '/api/app/manuscript-transcription/translations': ['GET', 'POST'],
      '/api/app/manuscript-transcription/translation': ['GET'],
      '/api/app/language-preservation/resources': ['GET', 'POST'],
      '/api/app/language-preservation/resource': ['GET'],
      '/api/app/language-preservation/publications': ['GET', 'POST'],
      '/api/app/language-preservation/publication': ['GET'],
      '/api/app/language-preservation/contributions': ['GET', 'POST'],
      '/api/app/language-preservation/contribution': ['GET'],
      '/api/app/language-preservation/reviews': ['GET', 'POST'],
      '/api/app/language-preservation/review': ['GET'],
      '/api/app/marketplace': ['GET'],
      '/api/app/marketplace/listings': ['GET', 'POST'],
      '/api/app/marketplace/listing': ['GET'],
      '/api/app/marketplace/interest': ['GET', 'POST'],
      '/api/app/vault': ['GET'],
      '/api/app/vault/folders': ['GET', 'POST'],
      '/api/app/vault/documents': ['GET', 'POST'],
      '/api/app/vault/folder': ['GET'],
      '/api/app/vault/document': ['GET'],
      '/api/app/vault/document/versions': ['GET'],
      '/api/app/vault/document/version': ['GET'],
      '/api/app/vault/document/submit': ['POST'],
      '/api/app/vault/document/archive': ['POST'],
      '/api/app/vault/document/restore': ['POST'],
      '/api/app/vault/archives': ['GET'],
      '/api/app/vault/archive': ['GET'],
      '/api/app/vault/backups': ['GET', 'POST'],
      '/api/app/vault/backup': ['GET'],
      '/api/app/vault/backups/verify': ['POST'],
      '/api/app/vault/approvals': ['GET', 'POST'],
      '/api/app/vault/approval': ['GET'],
      '/api/app/vault/approvals/decide': ['POST'],
      '/api/app/vault/search': ['GET'],
      '/api/app/vault/search/index': ['POST'],
      '/api/app/vault/search/hit': ['GET'],
      '/api/app/vault/ip': ['GET'],
      '/api/app/vault/ip/records': ['POST'],
      '/api/app/vault/ip/record': ['GET'],
      '/api/app/vault/project': ['GET']
    };
    return memberMethods[pathname]?.includes(method) ? {kind: 'member-app'} : null;
  }
  const cartOpen = /^\/api\/storefronts\/([a-z0-9-]+)\/cart$/.exec(pathname);
  if (method === 'POST' && cartOpen) {
    const scope = publicCatalogScope(cartOpen[1]);
    return scope ? {kind: 'cart', expectedScope: scope.storefront_key, legacy: false} : null;
  }
  const cartRead = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})$/.exec(pathname);
  if (method === 'GET' && cartRead) {
    const scope = publicCatalogScope(cartRead[1]);
    return scope ? {kind: 'cart', expectedScope: scope.storefront_key, legacy: false} : null;
  }
  const cartLines = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/lines$/.exec(pathname);
  if (method === 'POST' && cartLines) {
    const scope = publicCatalogScope(cartLines[1]);
    return scope ? {kind: 'cart', expectedScope: scope.storefront_key, legacy: false} : null;
  }
  const cartLineAction = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/lines\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/(quantity|remove)$/.exec(pathname);
  if (method === 'POST' && cartLineAction) {
    const scope = publicCatalogScope(cartLineAction[1]);
    return scope ? {kind: 'cart', expectedScope: scope.storefront_key, legacy: false} : null;
  }
  const cartQuote = /^\/api\/storefronts\/([a-z0-9-]+)\/cart\/([A-Za-z0-9][A-Za-z0-9._:-]{7,79})\/quote$/.exec(pathname);
  if (method === 'POST' && cartQuote) {
    const scope = publicCatalogScope(cartQuote[1]);
    return scope ? {kind: 'cart', expectedScope: scope.storefront_key, legacy: false} : null;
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
  return {title, description, locale, direction, canonical: canonical.href, image};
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

async function boundedSeoJson(response, expectedScope) {
  if (!response || response.status !== 200 || response.headers.get('X-Storefront-Scope') !== expectedScope
    || response.headers.get('location')) throw new Error('Unexpected catalog response');
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_SEO_DETAIL_BODY) throw new Error('Catalog response is too large');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_SEO_DETAIL_BODY) throw new Error('Catalog response is invalid');
  try { return JSON.parse(new TextDecoder().decode(bytes)); }
  catch { throw new Error('Catalog response is invalid'); }
}

async function storefrontSeoDetailResponse(request, env, baseRoute, origin) {
  const route = {...baseRoute, scope: publicCatalogScope(baseRoute.slug)};
  if (!route.scope || !['GET', 'HEAD'].includes(request.method)) return noindexDetailResponse(route, 404, request.method);
  const url = new URL(request.url);
  if (url.hash || url.search.length > CATALOG_QUERY_LIMIT || [...url.searchParams.keys()].some(key => key !== 'id')
    || url.searchParams.getAll('id').length !== 1) return noindexDetailResponse(route, 404, request.method);
  const requestedId = url.searchParams.get('id') || '';
  if (!PUBLIC_ARTWORK_ID.test(requestedId) || !env?.PUBLISHED_CATALOG?.fetch || !env?.ASSETS?.fetch) {
    return noindexDetailResponse(route, PUBLIC_ARTWORK_ID.test(requestedId) ? 503 : 404, request.method);
  }
  let upstream;
  try {
    const target = new URL(`/api/storefronts/${route.slug}/catalog/${encodeURIComponent(requestedId)}`, origin);
    upstream = await env.PUBLISHED_CATALOG.fetch(new Request(target, {method: 'GET', headers: {Accept: 'application/json'}, redirect: 'error'}));
  } catch {
    return noindexDetailResponse(route, 503, request.method);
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
    asset = await env.ASSETS.fetch(new Request(assetUrl, {method: 'GET', headers: {Accept: 'text/html'}, redirect: 'error'}));
  } catch {
    return noindexDetailResponse(route, 503, request.method);
  }
  if (!asset || asset.status !== 200 || asset.headers.get('location')) return noindexDetailResponse(route, 503, request.method);
  const declared = Number(asset.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_SEO_TEMPLATE_BODY) return noindexDetailResponse(route, 503, request.method);
  const template = await asset.text();
  if (!template || new TextEncoder().encode(template).byteLength > MAX_SEO_TEMPLATE_BODY) return noindexDetailResponse(route, 503, request.method);
  const rooted = exactMarkerReplacement(template, SEO_ROOT_START, SEO_ROOT_END, `<html lang="${htmlText(item.locale)}" dir="${item.direction}">`);
  const rendered = rooted == null ? null : exactMarkerReplacement(rooted, SEO_HEAD_START, SEO_HEAD_END, seoHead(item));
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
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_DISTRIBUTION_BODY) throw new Error('Catalog response is too large');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_DISTRIBUTION_BODY) throw new Error('Catalog response is invalid');
  let payload;
  try { payload = JSON.parse(new TextDecoder().decode(bytes)); }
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
      redirect: 'error'
    });
    const response = await env.PUBLISHED_CATALOG.fetch(request);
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

function sanitizedMemberAppSearch(url) {
  if (!url.search) return '';
  if (url.search.length > 256) return null;
  if (url.pathname === '/api/app/home' || url.pathname === '/api/app/session') return '';
  const params = new URLSearchParams(url.search);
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
      '/api/app/catalog/item',
      '/api/app/contractor/application',
      '/api/app/contractor/storefront',
      '/api/app/contractor/listing',
      '/api/app/contractor/customization',
      '/api/app/contractor/availability',
      '/api/app/contractor/catalog',
      '/api/app/contractor/catalog/item',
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
  if (['/api/app/family/tree', '/api/app/family/calendar', '/api/app/family/forum', '/api/app/family/reunions', '/api/app/family/proposals', '/api/app/family/archive', '/api/app/family/memorials', '/api/app/family/timelines', '/api/app/family/ballots'].includes(url.pathname)) {
    const familyId = params.get('family_id');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    return `?family_id=${encodeURIComponent(familyId)}`;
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
  if (url.pathname === '/api/app/checkout') {
    const checkoutId = params.get('checkout_id');
    if (!checkoutId || params.getAll('checkout_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(checkoutId)) return null;
    return `?checkout_id=${encodeURIComponent(checkoutId)}`;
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
  if (url.pathname === '/api/app/artisan/assignment') {
    const assignmentId = params.get('assignment_id');
    if (!assignmentId || params.getAll('assignment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assignmentId)) return null;
    return `?assignment_id=${encodeURIComponent(assignmentId)}`;
  }
  if (url.pathname === '/api/app/artisan/time') {
    const timeEntryId = params.get('time_entry_id');
    if (!timeEntryId || params.getAll('time_entry_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(timeEntryId)) return null;
    return `?time_entry_id=${encodeURIComponent(timeEntryId)}`;
  }
  if (url.pathname === '/api/app/artisan/help') {
    const helpId = params.get('help_id');
    if (!helpId || params.getAll('help_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(helpId)) return null;
    return `?help_id=${encodeURIComponent(helpId)}`;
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
  if (url.pathname === '/api/app/artisan/ability') {
    const assignmentId = params.get('assignment_id');
    if (!assignmentId || params.getAll('assignment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assignmentId)) return null;
    return `?assignment_id=${encodeURIComponent(assignmentId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/program') {
    const programId = params.get('program_id');
    if (!programId || params.getAll('program_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(programId)) return null;
    return `?program_id=${encodeURIComponent(programId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/enrollment') {
    const enrollmentId = params.get('enrollment_id');
    if (!enrollmentId || params.getAll('enrollment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(enrollmentId)) return null;
    return `?enrollment_id=${encodeURIComponent(enrollmentId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/module') {
    const moduleId = params.get('module_id');
    if (!moduleId || params.getAll('module_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(moduleId)) return null;
    return `?module_id=${encodeURIComponent(moduleId)}`;
  }
  if (url.pathname === '/api/app/artisan/skills/progress/item') {
    const progressId = params.get('progress_id');
    if (!progressId || params.getAll('progress_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(progressId)) return null;
    return `?progress_id=${encodeURIComponent(progressId)}`;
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
  if (url.pathname === '/api/app/contractor/catalog') {
    return sanitizedStorefrontQuery(params);
  }
  if (url.pathname === '/api/app/contractor/catalog/item') {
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
  if (url.pathname === '/api/app/accessibility/parishes' || url.pathname === '/api/app/accessibility/captions') {
    return sanitizedStorefrontQuery(params);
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
  if (url.pathname === '/api/app/artisan/assessment') {
    const assessmentId = params.get('assessment_id');
    if (!assessmentId || params.getAll('assessment_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(assessmentId)) return null;
    return `?assessment_id=${encodeURIComponent(assessmentId)}`;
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
  if (url.pathname === '/api/app/family/space') {
    const familyId = params.get('family_id');
    if (!familyId || params.getAll('family_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(familyId)) return null;
    return `?family_id=${encodeURIComponent(familyId)}`;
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
  if (url.pathname === '/api/app/family/rsvp' || url.pathname === '/api/app/family/reunions/rsvp') {
    const rsvpId = params.get('rsvp_id');
    if (!rsvpId || params.getAll('rsvp_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(rsvpId)) return null;
    return `?rsvp_id=${encodeURIComponent(rsvpId)}`;
  }
  if (url.pathname === '/api/app/family/reunion' || url.pathname === '/api/app/family/reunions/expenses') {
    const reunionId = params.get('reunion_id');
    if (!reunionId || params.getAll('reunion_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(reunionId)) return null;
    return `?reunion_id=${encodeURIComponent(reunionId)}`;
  }
  if (url.pathname === '/api/app/family/archive/record') {
    const recordId = params.get('record_id');
    if (!recordId || params.getAll('record_id').length !== 1) return null;
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/.test(recordId)) return null;
    return `?record_id=${encodeURIComponent(recordId)}`;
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

async function boundedJson(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
    throw Object.assign(new Error('JSON required'), { status: 415 });
  }
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_PUBLIC_BODY) {
    throw Object.assign(new Error('Request too large'), { status: 413 });
  }
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length || bytes.length > MAX_PUBLIC_BODY) {
    throw Object.assign(new Error(bytes.length ? 'Request too large' : 'JSON required'), { status: bytes.length ? 413 : 400 });
  }
  let value;
  try {
    value = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw Object.assign(new Error('JSON object required'), { status: 400 });
  }
  return value;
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
  if (route.expectedScope) headers.set('X-Storefront-Scope', route.expectedScope);
  const retryAfter = upstream.headers.get('Retry-After');
  if (retryAfter) headers.set('Retry-After', retryAfter);
  return headers;
}

function hardenedAssetResponse(response) {
  const headers = new Headers(response.headers);
  headers.set('Strict-Transport-Security', STRICT_TRANSPORT_SECURITY);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Content-Security-Policy', HTML_ASSET_CSP);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

async function validatedRootAssetResponse(response, method) {
  if (!response || response.status !== 200 || response.headers.get('location')) return null;
  if (method === 'HEAD') return hardenedAssetResponse(new Response(null, {status: 200, headers: response.headers}));
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > 128 * 1024) return null;
  const body = await response.text();
  if (!body || new TextEncoder().encode(body).byteLength > 128 * 1024
    || !body.includes('data-storefront-choice="catholic-christian"')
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
  if ((route.kind === 'feed' || route.kind === 'sitemap' || route.kind === 'sitemap-index')
    && url.href !== `${url.origin}${url.pathname}`) return json({error: 'Not found'}, 404);
  const hasScopeAuthority = url.searchParams.has('storefront') || url.searchParams.has('storefront_key');
  if (route.expectedScope && hasScopeAuthority && (!route.legacy || route.kind === 'media')) {
    return json({error: 'Not found'}, 404);
  }
  const catalogSearch = route.kind === 'catalog' ? sanitizedCatalogSearch(url, route) : '';
  if (route.kind === 'catalog' && catalogSearch == null) return json({ error: 'Catalog not found' }, 404);
  const memberSearch = route.kind === 'member-app' ? sanitizedMemberAppSearch(url) : '';
  if (route.kind === 'member-app' && memberSearch == null) return json({ error: 'Not found' }, 404);
  if (!env?.PUBLISHED_CATALOG?.fetch) return json({ error: 'Catalog temporarily unavailable' }, 503);

  let origin;
  try {
    origin = exactHttpsOrigin(env.CATALOG_PUBLIC_ORIGIN || env.GALLERY_ORIGIN || url.origin);
  } catch {
    return json({ error: 'Catalog temporarily unavailable' }, 503);
  }
  if (route.kind === 'feed' || route.kind === 'sitemap' || route.kind === 'sitemap-index') {
    return distributionOutput(request, env, route, origin, PUBLIC_CANONICAL_ORIGIN);
  }
  const target = new URL(
    (route.upstreamPath || url.pathname) + (route.kind === 'catalog' ? catalogSearch : memberSearch),
    origin
  );
  const headers = new Headers({ Accept: route.kind === 'media' ? 'image/avif,image/webp,image/*,*/*;q=0.5' : 'application/json' });
  const capability = request.headers.get('X-Nyahsark-Cart-Capability');
  if (route.kind === 'cart') {
    if (typeof capability !== 'string' || !capability) return json({ error: 'Cart not found' }, 404);
    headers.set('X-Nyahsark-Cart-Capability', capability);
  }
  if (route.kind === 'member-app' || route.kind === 'artisan-application') {
    const authorization = request.headers.get('Authorization');
    if (authorization && route.kind === 'member-app') headers.set('Authorization', authorization);
    const cookie = request.headers.get('Cookie');
    if (cookie && route.kind === 'member-app') headers.set('Cookie', cookie);
    const bootstrap = request.headers.get('X-Nyahsark-Bootstrap');
    if (bootstrap && route.kind === 'member-app') headers.set('X-Nyahsark-Bootstrap', bootstrap);
    const originHeader = request.headers.get('Origin');
    if (originHeader) headers.set('Origin', originHeader);
    const connectingIp = request.headers.get('CF-Connecting-IP');
    if (connectingIp && route.kind === 'artisan-application') headers.set('CF-Connecting-IP', connectingIp);
  }
  const init = { method: request.method, headers, redirect: 'error' };
  if (request.method === 'POST' || (route.kind === 'member-app' && request.method === 'DELETE' && request.headers.get('content-type'))) {
    try {
      init.body = JSON.stringify(await boundedJson(request));
      headers.set('Content-Type', 'application/json');
    } catch (error) {
      if (request.method === 'DELETE' && error.status === 400) {
        /* empty sign-out body is allowed */
      } else {
        return json({ error: error.message }, error.status || 400);
      }
    }
  }

  let upstream;
  try {
    upstream = await env.PUBLISHED_CATALOG.fetch(new Request(target, init));
  } catch {
    return json({ error: 'Catalog temporarily unavailable' }, 503);
  }
  if (upstream.status >= 300 && upstream.status < 400) {
    return json({ error: 'Unexpected catalog response' }, 502);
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
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders(upstream, route)
  });
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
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
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/catalog-media/') || Object.hasOwn(DISTRIBUTION_ROUTES, url.pathname)) {
        return proxyPublicRequest(request, env);
      }
      if (!env.ASSETS?.fetch || !['GET', 'HEAD'].includes(request.method)) {
        return json({ error: 'Not found' }, 404);
      }
      return hardenedAssetResponse(await env.ASSETS.fetch(request));
    } catch {
      return json({ error: 'Request could not be completed' }, 500);
    }
  }
};

