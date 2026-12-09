import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  createMembershipSeoAttemptManager,
  createMembershipSeoBody,
  createPublicationCommandBody,
  membershipSeoContext,
  membershipSeoPath,
  membershipSeoResultDisposition,
  publicationActionsFor,
  validateMembershipSeoFields
} from './storefront-preview.js';

const MEMBERSHIP_ID = 'membership:seo:0001';
const REQUEST_ID = 'request:seo:0000001';
const CONTENT_HASH = 'a'.repeat(64);
const SEO_HASH = 'b'.repeat(64);
const REVISION_HASH = 'c'.repeat(64);
const payload = Object.freeze({owner_workflow_controls: true, storefront_slug: 'catholic-christian'});

function seoContext(overrides = {}) {
  return {
    membership_id: MEMBERSHIP_ID,
    expected_membership_content_version: 3,
    expected_membership_content_hash: CONTENT_HASH,
    expected_seo_version: 2,
    expected_seo_hash: SEO_HASH,
    ...overrides
  };
}

function seoSnapshot(overrides = {}) {
  return {
    membership_content_version: 3,
    membership_content_hash: CONTENT_HASH,
    seo_version: 2,
    seo_hash: SEO_HASH,
    seo_title: 'Exact Catholic membership title',
    meta_description: 'Exact storefront-specific search description.',
    ...overrides
  };
}

function editableItem(overrides = {}) {
  return {
    publication_state: 'DRAFT',
    content_version: 3,
    storefront_slug: 'exact-membership',
    seo_context: seoContext(),
    seo_snapshot: seoSnapshot(),
    seo_binding: null,
    seo_readiness: {editable: true, ready: false},
    canonical_url: 'https://nyahsark.com/catholic/artwork.html?id=exact-membership',
    ...overrides
  };
}

function publicationContext(state, seoVersion = 2, seoHash = SEO_HASH) {
  return {
    membership_id: MEMBERSHIP_ID,
    expected_state: state,
    expected_content_version: 3,
    expected_content_hash: CONTENT_HASH,
    expected_seo_version: seoVersion,
    expected_seo_hash: seoHash,
    artwork_revision_id: 'artwork:revision:0001',
    artwork_revision_hash: REVISION_HASH
  };
}

test('SEO editor uses only the two fixed route-derived storefront paths', () => {
  assert.equal(membershipSeoPath('catholic-christian', MEMBERSHIP_ID), `/api/admin/storefronts/catholic-christian/catalog-memberships/${encodeURIComponent(MEMBERSHIP_ID)}/seo`);
  assert.equal(membershipSeoPath('hebrew-jewish', MEMBERSHIP_ID), `/api/admin/storefronts/hebrew-jewish/catalog-memberships/${encodeURIComponent(MEMBERSHIP_ID)}/seo`);
  for (const slug of ['catholic', 'CATHOLIC_CHRISTIAN', 'constructor', 'toString', '__proto__', '']) assert.equal(membershipSeoPath(slug, MEMBERSHIP_ID), '', slug);
  assert.equal(membershipSeoPath('catholic-christian', 'short'), '');
});

test('SEO edit authority fails closed unless draft, unbound, exact, and canonically scoped', () => {
  const result = membershipSeoContext(editableItem(), payload);
  assert.ok(result);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.context), true);
  assert.equal(result.canonical_url, 'https://nyahsark.com/catholic/artwork.html?id=exact-membership');
  assert.equal(result.snapshot.seo_version, 2);

  const inherited = Object.create(seoContext());
  for (const [reason, item, owner = payload] of [
    ['controls disabled', editableItem(), {...payload, owner_workflow_controls: false}],
    ['unknown store', editableItem(), {...payload, storefront_slug: 'constructor'}],
    ['review state', editableItem({publication_state: 'CONTENT_REVIEW'})],
    ['published state', editableItem({publication_state: 'PUBLISHED'})],
    ['binding recorded', editableItem({seo_binding: {binding_kind: 'REVIEWED'}})],
    ['readiness denied', editableItem({seo_readiness: {editable: false}})],
    ['context inherited', editableItem({seo_context: inherited})],
    ['context extra', editableItem({seo_context: {...seoContext(), actor: 'owner'}})],
    ['content version stale', editableItem({seo_context: seoContext({expected_membership_content_version: 4})})],
    ['SEO half-null', editableItem({seo_context: seoContext({expected_seo_hash: null})})],
    ['snapshot stale', editableItem({seo_snapshot: seoSnapshot({seo_version: 1})})],
    ['snapshot extra', editableItem({seo_snapshot: {...seoSnapshot(), actor_subject: 'secret'}})],
    ['canonical wrong store', editableItem({canonical_url: 'https://nyahsark.com/jewish/artwork.html?id=exact-membership'})],
    ['canonical alternate host', editableItem({canonical_url: 'https://example.test/catholic/artwork.html?id=exact-membership'})]
  ]) assert.equal(membershipSeoContext(item, owner), null, reason);

  const first = editableItem({
    seo_context: seoContext({expected_seo_version: null, expected_seo_hash: null}),
    seo_snapshot: null
  });
  assert.equal(membershipSeoContext(first, payload)?.snapshot, null);
});

test('SEO validation counts Unicode code points, applies UTF-8 ceilings, and rejects controls', () => {
  const valid = validateMembershipSeoFields({
    confirmed: true,
    seo_title: '  חַיִּים 😀  ',
    meta_description: '  תיאור יהודי מדויק  ',
    note: '  Owner reviewed this draft.  '
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.value, {
    seo_title: 'חַיִּים 😀',
    meta_description: 'תיאור יהודי מדויק',
    note: 'Owner reviewed this draft.'
  });
  assert.equal(validateMembershipSeoFields({confirmed: false, seo_title: 'Valid', meta_description: '', note: ''}).field, 'confirmation');
  assert.equal(validateMembershipSeoFields({confirmed: true, seo_title: 'a'.repeat(160), meta_description: '', note: ''}).valid, true);
  assert.equal(validateMembershipSeoFields({confirmed: true, seo_title: 'a'.repeat(161), meta_description: '', note: ''}).field, 'seo_title');
  assert.equal(validateMembershipSeoFields({confirmed: true, seo_title: '😀'.repeat(128), meta_description: '', note: ''}).valid, true);
  assert.equal(validateMembershipSeoFields({confirmed: true, seo_title: '😀'.repeat(129), meta_description: '', note: ''}).field, 'seo_title');
  assert.equal(validateMembershipSeoFields({confirmed: true, seo_title: 'Valid', meta_description: 'a'.repeat(320), note: ''}).valid, true);
  assert.equal(validateMembershipSeoFields({confirmed: true, seo_title: 'Valid', meta_description: 'a'.repeat(321), note: ''}).field, 'meta_description');
  for (const unsafe of ['title\u0000', 'title\u202e', 'title\u2067']) {
    assert.equal(validateMembershipSeoFields({confirmed: true, seo_title: unsafe, meta_description: '', note: ''}).field, 'seo_title');
  }
});

test('SEO save body is exact, normalized, and contains no alternate authority', () => {
  const body = createMembershipSeoBody(seoContext(), REQUEST_ID, {
    seo_title: '  Exact title  ',
    meta_description: '  Exact description.  ',
    note: '  Audit note.  '
  });
  assert.deepEqual(body, {
    request_id: REQUEST_ID,
    expected_membership_content_version: 3,
    expected_membership_content_hash: CONTENT_HASH,
    expected_seo_version: 2,
    expected_seo_hash: SEO_HASH,
    seo_title: 'Exact title',
    meta_description: 'Exact description.',
    note: 'Audit note.'
  });
  for (const forbidden of ['storefront', 'storefront_id', 'storefront_key', 'membership_id', 'actor', 'permission', 'approval_ref']) assert.equal(Object.hasOwn(body, forbidden), false, forbidden);
  assert.equal(createMembershipSeoBody({...seoContext(), actor: 'owner'}, REQUEST_ID, {seo_title: 'Title', meta_description: '', note: ''}), null);
  assert.equal(createMembershipSeoBody(seoContext({expected_seo_hash: null}), REQUEST_ID, {seo_title: 'Title', meta_description: '', note: ''}), null);
});

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return {promise, resolve};
}

test('SEO attempt manager suppresses duplicate saves and retries only the deeply frozen PUT request', async () => {
  const path = membershipSeoPath('catholic-christian', MEMBERSHIP_ID);
  const body = createMembershipSeoBody(seoContext(), REQUEST_ID, {seo_title: 'Title', meta_description: '', note: ''});
  const pending = deferred();
  const busyCalls = [];
  const busy = createMembershipSeoAttemptManager(async (...args) => { busyCalls.push(args); await pending.promise; });
  const first = busy.submit({path, method: 'PUT', body});
  assert.equal((await busy.submit({path, method: 'PUT', body})).kind, 'busy');
  assert.equal(busyCalls.length, 1);
  pending.resolve();
  assert.equal((await first).kind, 'success');

  const calls = [];
  const retry = createMembershipSeoAttemptManager(async (...args) => {
    calls.push(args);
    if (calls.length === 1) throw new Error('private transport detail');
  });
  assert.equal((await retry.submit({path, method: 'PUT', body})).kind, 'ambiguous');
  assert.equal(Object.isFrozen(retry.attempt), true);
  assert.equal(Object.isFrozen(retry.attempt.body), true);
  assert.equal((await retry.submit()).kind, 'success');
  assert.equal(calls[0][0], calls[1][0]);
  assert.equal(calls[0][1], 'PUT');
  assert.equal(calls[0][2], calls[1][2]);
  assert.equal(calls[1][2].request_id, REQUEST_ID);
});

test('positive publication requires exact SEO CAS while fail-safe negative actions accept null SEO', () => {
  const owner = {owner_workflow_controls: true, storefront_slug: 'catholic-christian'};
  assert.deepEqual(publicationActionsFor({publication_state: 'DRAFT', content_version: 3, command_context: publicationContext('DRAFT')}, owner), ['SUBMIT_REVIEW']);
  assert.deepEqual(publicationActionsFor({publication_state: 'DRAFT', content_version: 3, command_context: publicationContext('DRAFT', null, null)}, owner), []);
  assert.deepEqual(publicationActionsFor({publication_state: 'CONTENT_REVIEW', content_version: 3, command_context: publicationContext('CONTENT_REVIEW', null, null)}, owner), ['CHANGES_REQUIRED', 'REJECT']);
  assert.deepEqual(publicationActionsFor({publication_state: 'PUBLISHED', content_version: 3, command_context: publicationContext('PUBLISHED', null, null)}, owner), ['UNPUBLISH']);
  assert.deepEqual(publicationActionsFor({publication_state: 'UNPUBLISHED', content_version: 3, command_context: publicationContext('UNPUBLISHED')}, owner), ['REPUBLISH']);
  assert.deepEqual(publicationActionsFor({publication_state: 'UNPUBLISHED', content_version: 3, command_context: publicationContext('UNPUBLISHED', null, null)}, owner), []);

  const exact = createPublicationCommandBody('APPROVE', publicationContext('CONTENT_REVIEW'), REQUEST_ID, {note: 'Reviewed exact SEO.', approval_ref: 'approval-exact-001'});
  assert.equal(exact.expected_seo_version, 2);
  assert.equal(exact.expected_seo_hash, SEO_HASH);
  assert.equal(createPublicationCommandBody('APPROVE', publicationContext('CONTENT_REVIEW', null, null), REQUEST_ID, {note: 'Reviewed exact SEO.', approval_ref: 'approval-exact-001'}), null);
  const unpublish = createPublicationCommandBody('UNPUBLISH', publicationContext('PUBLISHED', null, null), REQUEST_ID);
  assert.equal(Object.hasOwn(unpublish, 'expected_seo_version'), false);
  assert.equal(Object.hasOwn(unpublish, 'expected_seo_hash'), false);
  const republish = createPublicationCommandBody('REPUBLISH', publicationContext('UNPUBLISHED'), REQUEST_ID);
  assert.equal(republish.expected_seo_version, 2);
  assert.equal(republish.expected_seo_hash, SEO_HASH);
});

test('SEO dispositions lock ambiguity, refresh stale state, and close authorization denial', () => {
  assert.equal(membershipSeoResultDisposition('ambiguous').prevent_navigation, true);
  assert.equal(membershipSeoResultDisposition('ambiguous').retry_same_request, true);
  assert.equal(membershipSeoResultDisposition('conflict').refresh, true);
  assert.equal(membershipSeoResultDisposition('unready').no_override, true);
  assert.equal(membershipSeoResultDisposition('unauthorized').close, true);
});

test('owner SEO dialog is accessible, Unicode-aware, fixed-route, and contains no alternate authority', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('./storefront-preview.js', import.meta.url), 'utf8');
  const dialog = html.slice(html.indexOf('<dialog id="storefront-seo-dialog"'), html.indexOf('<dialog id="storefront-command-dialog"'));
  const controller = admin.slice(admin.indexOf('function setStorefrontSeoStatus'), admin.indexOf('function publicationNavigationBlocked'));
  assert.match(dialog, /aria-labelledby="storefront-seo-heading"/);
  assert.match(dialog, /aria-describedby="storefront-seo-help"/);
  assert.match(dialog, /id="storefront-seo-status"[^>]*aria-live="assertive"/);
  assert.match(dialog, /Canonical URL \(derived, read only\)/);
  assert.match(dialog, /50–60 characters is usually preferable; this is guidance, not a publication rule/);
  assert.match(dialog, /120–160 characters is usually preferable/);
  assert.match(dialog, /Retry same request/);
  assert.match(dialog, /Abandon this attempt/);
  assert.doesNotMatch(dialog, /approval[_-]ref|reviewer[_-](?:login|email|subject)|password|permission[_-]grant/i);
  assert.match(controller, /Array\.from\(String\(value \|\| ''\)\.normalize\('NFKC'\)\.trim\(\)\)\.length/);
  assert.match(controller, /Retrying the exact same SEO request/);
  assert.match(controller, /No permission or reviewer access was added/);
  assert.match(controller, /result\.field_errors/);
  assert.match(preview, /\/api\/admin\/storefronts\/catholic-christian\/catalog-memberships\//);
  assert.match(preview, /\/api\/admin\/storefronts\/hebrew-jewish\/catalog-memberships\//);
  assert.doesNotMatch(`${admin}\n${preview}`, /innerHTML|insertAdjacentHTML/);
});
