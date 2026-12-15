import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {assertNativeApiPath, NATIVE_WEBSITE_API_REFUSAL} from '../native-api-guard.mjs';
import {createJsonClient} from '../http-client.mjs';

const allowed = [
  '/api/offertory/parishes',
  '/api/rosary/accounts/me',
  '/api/myworks/opportunities',
  '/api/parish-assistance/routing/queue',
  '/api/rosary/memorial-intents'
];

const refused = [
  '/api/app/cart',
  '/api/app/checkout',
  '/api/app/orders',
  '/api/app/orders/return-reviews',
  '/api/app/orders/item',
  '/api/app/orders/operation',
  '/api/app/orders/shipment',
  '/api/app/technology-offerings',
  '/api/catholic/technology-offerings',
  '/api/hebrew/technology-offerings',
  '/api/app/family/invitations',
  '/api/customer/orders',
  '/api/cart/quote',
  '/api/admin/parish-assistance/routing/queue',
  '/api/admin/rosary/organizations/grants/revoke',
  '/api/family/tv/rooms/privacy',
  '/api/rosary/memorial/checkout',
  '/api/rosary/organizations/finance-summary',
  '/api/parish-assistance/taxonomy',
  '/api/parish-assistance/intake/drafts',
  '/api/parish-assistance/delegations',
  '/api/parish-assistance/responders/disposition',
  '/api/myworks/charity-gifts/preview',
  '/api/app/myworks/opportunities',
  '/api/app/family/media',
  '/api/app/family/media/item',
  '/api/app/family/occasions',
  '/api/app/artisan/independent-agreements',
  '/api/app/artisan/independent-agreement',
  '/api/app/artisan/independent-agreements/catalog',
  '/api/app/cart/controls',
  '/api/app/cart/controls/item',
  '/api/app/cart/controls/reserve',
  '/api/app/cart/controls/quote',
  '/api/app/cart/controls/event',
  '/api/app/cart/controls/recovery',
  '/api/app/cart/controls/reconcile',
  '/api/app/orders/support-case',
  '/api/app/orders/support-cases',
  '/api/app/orders/support-cases/messages',
  '/api/app/orders/confirmation',
  '/api/admin/commerce/staff-orders',
  '/api/app/artisan/recognitions',
  '/api/app/artisan/recognition',
  '/api/app/artisan/recognitions/consent',
  '/api/app/artisan/portfolio',
  '/api/app/artisan/portfolio/item',
  '/api/app/artisan/portfolio/consent',
  '/api/admin/artisans/recognitions',
  '/api/admin/artisans/recognition-consent',
  '/api/admin/artisans/portfolio-items',
  '/api/admin/artisans/portfolio-consent',
  '/api/admin/artisans/privacy-incidents',
  '/api/app/privacy/preferences',
  '/api/app/privacy/accessibility',
  '/api/app/privacy/preferences/revoke',
  '/api/app/ops-health/status',
  '/api/app/ops-health/snapshots',
  '/api/app/ops-health/alerts',
  '/api/app/ops-health/alert',
  '/api/app/ops-health/rollback-smoke',
  '/api/app/offertory/saved-parishes',
  '/api/app/offertory/home-parish',
  '/api/app/offertory/pastoral-requests',
  '/api/app/rosary/account',
  '/api/app/rosary/prayer-sessions',
  '/api/app/parish-assistance/categories',
  '/api/app/parish-assistance/requests',
  '/api/app/myworks/profile',
  '/api/app/myworks/requests',
  '/api/app/myworks/volunteer-signups',
  '/api/app/catalog',
  '/api/app/catalog/item',
  '/api/app/session',
  '/api/app/home',
  '/api/app/bootstrap',
  '/api/app/checkouts',
  '/api/app/cart/lines',
  '/api/app/cart/quote',
  '/api/app/cart/switch',
  '/api/app/contractor/applications',
  '/api/app/contractor/storefronts',
  '/api/admin/offertory/parishes',
  '/api/admin/offertory/refunds',
  '/api/admin/artisans/assignments',
  '/api/admin/storefronts/hebrew-jewish/catalog-preview',
  '/api/admin/storefronts/catholic-christian/catalog-preview',
  '/api/app/safeguarding/reports',
  '/api/app/volunteer/applications',
  '/api/app/verified/checks',
  '/api/app/sacramental-records/requests',
  '/api/app/sacramental-scheduling/requests',
  '/api/app/fact-checker/claims',
  '/api/app/ethics/projects',
  '/api/app/tribunal/cases',
  '/api/app/ocia/plans',
  '/api/app/assistance-triage/requests',
  '/api/app/disability-accommodation/requests',
  '/api/app/support-toolkit/requests',
  '/api/app/catholic-charities',
  '/api/app/cyber-coach/modules',
  '/api/app/accessibility/parish',
  '/api/app/artisan/benefits',
  '/api/app/artisan/support-grants',
  '/api/app/family/calendar',
  '/api/app/family/reunions',
  '/api/app/family/ballots',
  '/api/app/members',
  '/api/app/password-change',
  '/api/app/healthcare-ethics/projects',
  '/api/app/translation/projects',
  '/api/app/formation-journal/entries',
  '/api/app/ai-literacy/courses',
  '/api/app/ecumenical-research/projects',
  '/api/app/canon-law/matters',
  '/api/app/vocation-resources/inquiries',
  '/api/app/evangelization/referrals',
  '/api/app/financial-integrity/batches',
  '/api/app/marketplace/listings',
  '/api/app/family/invitations',
  '/api/app/family/households',
  '/api/app/family/memorials',
  '/api/app/family/archive',
  '/api/app/family/forum',
  '/api/app/family/timelines',
  '/api/app/family/tree',
  '/api/app/family/people',
  '/api/app/vault/documents',
  '/api/app/artisan/workspace',
  '/api/app/artisan/assignments',
  '/api/app/artisan/skills/programs',
  '/api/app/clergy-office/offices',
  '/api/app/seminary-formation/programs',
  '/api/app/sacred-music/plans',
  '/api/app/homily-research/packets',
  '/api/app/liturgical-rubrics/plans',
  '/api/app/institute-knowledge/collections',
  '/api/app/heritage-preservation/sites',
  '/api/app/adoration-scheduler/schedules',
  '/api/app/facilities-management/work-orders',
  '/api/app/synodal-consultation/consultations',
  '/api/app/crisis-coordination/incidents',
  '/api/app/curial-drafting/drafts',
  '/api/app/appointment-dossiers/dossiers',
  '/api/app/vault/folders',
  '/api/app/artisan/abilities',
  '/api/app/artisan/helps',
  '/api/app/artisan/schedules',
  '/api/app/artisan/submissions',
  '/api/app/artisan/times',
  '/api/app/catholic-charities/programs',
  '/api/app/accessibility/facts',
  '/api/app/volunteer/completions',
  '/api/app/verified/announcements',
  '/api/app/support-toolkit/guides',
  '/api/app/ocia/programs',
  '/api/app/language-preservation/resources',
  '/api/app/manuscript-transcription/works',
  '/api/app/sacred-music/works',
  '/api/app/homily-research/works',
  '/api/app/safeguarding/resources',
  '/api/app/verified/reviews',
  '/api/app/catholic-charities/comparisons',
  '/api/app/ethics/documents',
  '/api/app/fact-checker/sources',
  '/api/app/tribunal/documents',
  '/api/app/heritage-preservation/artifacts',
  '/api/app/institute-knowledge/records',
  '/api/app/adoration-scheduler/preferences',
  '/api/app/facilities-management/meters',
  '/api/app/formation-journal/goals',
  '/api/app/healthcare-ethics/findings',
  '/api/app/archive-rights/works',
  '/api/app/volunteer/notifications',
  '/api/app/contractor/listings',
  '/api/app/adoration-scheduler/commitments',
  '/api/app/accessibility/requests',
  '/api/app/clergy-office/appointments',
  '/api/app/crisis-coordination/alerts',
  '/api/app/cyber-coach/checks',
  '/api/app/disability-accommodation/plans',
  '/api/app/evangelization/resources',
  '/api/app/formation-journal/checkins',
  '/api/app/healthcare-ethics/directives',
  '/api/app/safeguarding/referrals',
  '/api/app/seminary-formation/assignments',
  '/api/app/vocation-resources/paths',
  '/api/app/adoration-scheduler/offers',
  '/api/app/adoration-scheduler/reminders',
  '/api/app/archive-rights/licenses',
  '/api/app/artisan/assessments',
  '/api/app/assistance-triage/referrals',
  '/api/app/catholic-charities/inquiries',
  '/api/app/contractor/artists',
  '/api/app/crisis-coordination/reports',
  '/api/app/facilities-management/readings',
  '/api/app/family/comments',
  '/api/app/financial-integrity/reports',
  '/api/app/ocia/inquiries',
  '/api/app/adoration-scheduler/substitutes',
  '/api/app/ai-literacy/lessons',
  '/api/app/appointment-dossiers/findings',
  '/api/app/archive-rights/terms',
  '/api/app/artisan/skills/modules',
  '/api/app/canon-law/sources',
  '/api/app/clergy-office/tasks',
  '/api/app/contractor/availabilities',
  '/api/app/disability-accommodation/resources',
  '/api/app/family/proposals',
  '/api/app/formation-journal/progress',
  '/api/app/vault/approvals',
  '/api/app/accessibility/parishes',
  '/api/app/ai-literacy/exercises',
  '/api/app/appointment-dossiers/stages',
  '/api/app/archive-rights/permissions',
  '/api/app/artisan/skills/enrollments',
  '/api/app/canon-law/provisions',
  '/api/app/clergy-office/drafts',
  '/api/app/contractor/protections',
  '/api/app/crisis-coordination/tasks',
  '/api/app/ecumenical-research/sources',
  '/api/app/ethics/comparisons',
  '/api/app/family/relationships',
  '/api/app/curial-drafting/findings',
  '/api/app/evangelization/packets',
  '/api/app/facilities-management/reports',
  '/api/app/heritage-preservation/needs',
  '/api/app/homily-research/passages',
  '/api/app/institute-knowledge/contributions',
  '/api/app/liturgical-rubrics/norms',
  '/api/app/sacramental-scheduling/offerings',
  '/api/app/sacred-music/ensembles',
  '/api/app/seminary-formation/modules',
  '/api/app/synodal-consultation/responses',
  '/api/app/translation/terms',
  '/api/app/accessibility/captions',
  '/api/app/ai-literacy/attempts',
  '/api/app/appointment-dossiers/grants',
  '/api/app/archive-rights/assertions',
  '/api/app/artisan/instructions',
  '/api/app/assistance-triage/ministries',
  '/api/app/canon-law/flags',
  '/api/app/clergy-office/offers',
  '/api/app/contractor/customizations',
  '/api/app/curial-drafting/matters',
  '/api/app/disability-accommodation/appeals',
  '/api/app/ecumenical-research/reviews',
  '/api/app/appointment-dossiers/requirement-sets',
  '/api/app/appointment-dossiers/transitions',
  '/api/app/archive-rights/checks',
  '/api/app/archive-rights/messages',
  '/api/app/archive-verification/inconsistencies',
  '/api/app/artisan/skills/progress',
  '/api/app/artisan/support-messages',
  '/api/app/assistance-triage/decisions',
  '/api/app/disability-accommodation/profiles',
  '/api/app/evangelization/contacts',
  '/api/app/fact-checker/reviews',
  '/api/app/family/household/members',
  '/api/app/curial-drafting/precedents',
  '/api/app/curial-drafting/revisions',
  '/api/app/evangelization/questions',
  '/api/app/facilities-management/transitions',
  '/api/app/family/household/memories',
  '/api/app/family/reunions/expenses',
  '/api/app/family/reunions/locations',
  '/api/app/financial-integrity/anomalies',
  '/api/app/financial-integrity/funds',
  '/api/app/formation-journal/status',
  '/api/app/heritage-preservation/entries',
  '/api/app/homily-research/editions',
  '/api/app/archive-verification/segments',
  '/api/app/heritage-preservation/inventories',
  '/api/app/homily-research/patristic-passages',
  '/api/app/institute-knowledge/institutes',
  '/api/app/language-preservation/contributions',
  '/api/app/language-preservation/publications',
  '/api/app/language-preservation/reviews',
  '/api/app/liturgical-rubrics/items',
  '/api/app/liturgical-rubrics/passages',
  '/api/app/myworks/churches',
  '/api/app/myworks/intentions',
  '/api/app/myworks/opportunities',
  '/api/app/ocia/topics',
  '/api/app/offertory/privacy-preferences',
  '/api/app/parish-assistance/request/status-events',
  '/api/app/sacramental-records/custodians',
  '/api/app/sacramental-scheduling/offers',
  '/api/app/sacred-music/rehearsals',
  '/api/app/sacred-music/resources',
  '/api/app/seminary-formation/enrollments',
  '/api/app/seminary-formation/resources',
  '/api/app/seminary-formation/reviews',
  '/api/app/seminary-formation/submissions',
  '/api/app/support-toolkit/resources',
  '/api/app/synodal-consultation/grants',
  '/api/app/synodal-consultation/materials',
  '/api/app/synodal-consultation/progress',
  '/api/app/synodal-consultation/synthesis',
  '/api/app/translation/issues',
  '/api/app/translation/sources',
  '/api/app/tribunal/events',
  '/api/app/tribunal/grants',
  '/api/app/vault/ip/records',
  '/api/app/vocation-resources/communities',
  '/api/app/vocation-resources/directors'
];

test('native API guard allows the four app prefixes and refuses 0158-0176 website paths', () => {
  for (const path of allowed) {
    assert.equal(assertNativeApiPath(path), path.split('?')[0]);
  }
  for (const path of refused) {
    assert.throws(() => assertNativeApiPath(path), (error) => {
      assert.equal(error.message, NATIVE_WEBSITE_API_REFUSAL);
      assert.equal(error.status, 400);
      return true;
    }, path);
  }
});

test('JSON client never fetches refused website Worker paths', async () => {
  let fetched = false;
  const client = createJsonClient({
    baseUrl: 'http://native.local',
    fetchImpl: async () => {
      fetched = true;
      return new Response('{}', {status: 200});
    }
  });
  await assert.rejects(client.json('/api/app/cart'), /0158-0176/);
  await assert.rejects(client.json('/api/rosary/memorial/checkout', {method: 'POST'}), /0158-0176/);
  await assert.rejects(client.json('/api/admin/parish-assistance/routing/queue'), /0158-0176/);
  await assert.rejects(client.json('/api/app/family/media'), /0158-0176/);
  await assert.rejects(client.json('/api/app/artisan/independent-agreements'), /0158-0176/);
  await assert.rejects(client.json('/api/app/cart/controls/reserve', {method: 'POST'}), /0158-0176/);
  await assert.rejects(client.json('/api/app/orders/support-case'), /0158-0176/);
  await assert.rejects(client.json('/api/app/artisan/recognitions'), /0158-0176/);
  await assert.rejects(client.json('/api/app/artisan/portfolio'), /0158-0176/);
  await assert.rejects(client.json('/api/app/privacy/preferences'), /0158-0176/);
  await assert.rejects(client.json('/api/app/ops-health/rollback-smoke', {method: 'POST'}), /0158-0176/);
  await assert.rejects(client.json('/api/app/privacy/accessibility'), /0158-0176/);
  await assert.rejects(client.json('/api/app/orders'), /0158-0176/);
  await assert.rejects(client.json('/api/app/orders/item'), /0158-0176/);
  await assert.rejects(client.json('/api/app/orders/operation', {method: 'POST'}), /0158-0176/);
  await assert.rejects(client.json('/api/app/orders/return-reviews', {method: 'POST'}), /0158-0176/);
  await assert.rejects(client.json('/api/admin/artisans/recognitions'), /0158-0176/);
  await assert.rejects(client.json('/api/admin/artisans/portfolio-items'), /0158-0176/);
  await assert.rejects(client.json('/api/admin/artisans/privacy-incidents'), /0158-0176/);
  await assert.rejects(client.json('/api/app/ops-health/rollback-smoke'), /0158-0176/);
  await assert.rejects(client.json('/api/app/offertory/saved-parishes'), /0158-0176/);
  await assert.rejects(client.json('/api/app/rosary/account'), /0158-0176/);
  await assert.rejects(client.json('/api/app/parish-assistance/categories'), /0158-0176/);
  await assert.rejects(client.json('/api/app/myworks/profile'), /0158-0176/);
  await assert.rejects(client.json('/api/app/catalog'), /0158-0176/);
  await assert.rejects(client.json('/api/app/checkouts'), /0158-0176/);
  await assert.rejects(client.json('/api/app/contractor/applications'), /0158-0176/);
  await assert.rejects(client.json('/api/admin/offertory/parishes'), /0158-0176/);
  await assert.rejects(client.json('/api/admin/offertory/refunds', {method: 'POST'}), /0158-0176/);
  await assert.rejects(client.json('/api/admin/storefronts/hebrew-jewish/catalog-preview'), /0158-0176/);
  await assert.rejects(client.json('/api/app/safeguarding/reports'), /0158-0176/);
  await assert.rejects(client.json('/api/app/volunteer/applications'), /0158-0176/);
  await assert.rejects(client.json('/api/app/verified/checks'), /0158-0176/);
  await assert.rejects(client.json('/api/app/sacramental-records/requests'), /0158-0176/);
  await assert.rejects(client.json('/api/app/tribunal/cases'), /0158-0176/);
  await assert.rejects(client.json('/api/app/ocia/plans'), /0158-0176/);
  await assert.rejects(client.json('/api/app/members'), /0158-0176/);
  await assert.rejects(client.json('/api/app/password-change'), /0158-0176/);
  assert.equal(fetched, false);
});

test('native client sources stay off website 0158-0176 prefixes except explicit refuse adapters', () => {
  const root = new URL('../../', import.meta.url);
  const files = [
    'offertory/src/client.mjs',
    'rosary/src/client.mjs',
    'myworks/src/client.mjs',
    'parish-assistance/src/client.mjs'
  ];
  const allowedRefuse = [
    '/api/app/cart',
    '/api/app/checkout',
    '/api/app/orders/return-reviews',
    '/api/app/myworks/opportunities',
    '/api/rosary/memorial/checkout',
    '/api/rosary/organizations/finance-summary',
    '/api/admin/parish-assistance/routing/queue'
  ];
  for (const rel of files) {
    const source = readFileSync(fileURLToPath(new URL(rel, root)), 'utf8');
    for (const path of allowedRefuse) {
      if (source.includes(path)) continue;
    }
    assert.equal(source.includes('/api/customer/'), false, rel);
    assert.equal(source.includes('/api/cart/quote'), false, rel);
    assert.equal(source.includes('/api/family/'), false, rel);
    assert.equal(source.includes('/api/artisan/'), false, rel);
    assert.equal(source.includes('/api/app/technology-offerings'), false, rel);
  }
});
