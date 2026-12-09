import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  createMembershipLifecycleAttemptManager,
  createMembershipLifecycleBody,
  membershipLifecycleActionsFor,
  membershipLifecycleActionDefinition,
  membershipLifecycleConsequence,
  membershipLifecyclePath,
  membershipLifecycleResultDisposition,
  renderStorefrontPreview,
  validateMembershipLifecycleFields
} from './storefront-preview.js';

const MEMBERSHIP_ID = 'membership:lifecycle:0001';
const CONTENT_HASH = 'a'.repeat(64);
const REQUEST_ID = '00000000-0000-4000-8000-000000000010';
const OWNER_PAYLOAD = Object.freeze({owner_workflow_controls: true, storefront_slug: 'catholic-christian'});

function context(state = 'PUBLISHED', version = 3) {
  return {
    membership_id: MEMBERSHIP_ID,
    expected_state: state,
    expected_content_version: version,
    expected_content_hash: CONTENT_HASH
  };
}

function item(state = 'PUBLISHED', version = 3, lifecycleContext = context(state, version), restoreDestination) {
  return {
    public_title: 'Lifecycle test membership',
    public_description: 'Visible copy',
    storefront_slug: 'lifecycle-test-membership',
    taxonomy_label: 'Test',
    locale: 'en',
    direction: 'ltr',
    publication_state: state,
    content_version: version,
    offered_for_sale: false,
    approval_present: true,
    lifecycle_context: lifecycleContext,
    ...(restoreDestination === undefined ? {} : {restore_destination: restoreDestination}),
    media: []
  };
}

test('membership lifecycle action mapping is exact and separate from publication actions', () => {
  for (const state of [
    'DRAFT', 'CONTENT_REVIEW', 'APPROVED', 'CHANGES_REQUIRED', 'REJECTED',
    'CATALOG_APPROVED', 'PUBLISHED', 'UNPUBLISHED'
  ]) assert.deepEqual(membershipLifecycleActionsFor(item(state), OWNER_PAYLOAD), ['ARCHIVE'], state);
  assert.deepEqual(membershipLifecycleActionsFor(item('ARCHIVED', 3, context('ARCHIVED'), 'DRAFT'), OWNER_PAYLOAD), ['RESTORE']);
  assert.deepEqual(membershipLifecycleActionsFor(item('ARCHIVED', 3, context('ARCHIVED'), 'UNPUBLISHED'), OWNER_PAYLOAD), ['RESTORE']);
  assert.deepEqual(membershipLifecycleActionsFor(item('ARCHIVED', 3, context('ARCHIVED')), OWNER_PAYLOAD), []);
  assert.deepEqual(membershipLifecycleActionsFor(item('ARCHIVED', 3, context('ARCHIVED'), 'PUBLISHED'), OWNER_PAYLOAD), []);
  for (const state of ['UNKNOWN', 'constructor', 'toString', '__proto__']) {
    assert.deepEqual(membershipLifecycleActionsFor(item(state), OWNER_PAYLOAD), [], state);
  }
});

test('membership lifecycle controls fail closed for authority, stale, malformed, and extra context', () => {
  const valid = context();
  assert.deepEqual(membershipLifecycleActionsFor(item(), null), []);
  assert.deepEqual(membershipLifecycleActionsFor(item(), {...OWNER_PAYLOAD, owner_workflow_controls: false}), []);
  assert.deepEqual(membershipLifecycleActionsFor(item(), {...OWNER_PAYLOAD, storefront_slug: 'catholic'}), []);
  assert.deepEqual(membershipLifecycleActionsFor(item('PUBLISHED', 3, null), OWNER_PAYLOAD), []);
  assert.deepEqual(membershipLifecycleActionsFor(item('PUBLISHED', 3, {...valid, expected_state: 'DRAFT'}), OWNER_PAYLOAD), []);
  assert.deepEqual(membershipLifecycleActionsFor(item('PUBLISHED', 3, {...valid, expected_content_version: 4}), OWNER_PAYLOAD), []);
  assert.deepEqual(membershipLifecycleActionsFor(item('PUBLISHED', 3, {...valid, expected_content_hash: 'x'.repeat(63)}), OWNER_PAYLOAD), []);
  assert.deepEqual(membershipLifecycleActionsFor(item('PUBLISHED', 3, {...valid, unexpected_authority: true}), OWNER_PAYLOAD), []);
});

test('lifecycle path and body contain only fixed route-derived authority and exact CAS fields', () => {
  assert.equal(
    membershipLifecyclePath('catholic-christian', MEMBERSHIP_ID),
    '/api/admin/storefronts/catholic-christian/memberships/membership%3Alifecycle%3A0001/lifecycle-commands'
  );
  assert.equal(
    membershipLifecyclePath('hebrew-jewish', MEMBERSHIP_ID),
    '/api/admin/storefronts/hebrew-jewish/memberships/membership%3Alifecycle%3A0001/lifecycle-commands'
  );
  for (const value of ['catholic', 'constructor', 'toString', '__proto__']) {
    assert.equal(membershipLifecyclePath(value, MEMBERSHIP_ID), '');
  }
  assert.equal(membershipLifecyclePath('catholic-christian', 'bad/id'), '');
  const body = createMembershipLifecycleBody('ARCHIVE', context(), REQUEST_ID, {note: '  Owner archive request.  '});
  assert.deepEqual(body, {
    request_id: REQUEST_ID,
    action: 'ARCHIVE',
    expected_state: 'PUBLISHED',
    expected_content_version: 3,
    expected_content_hash: CONTENT_HASH,
    note: 'Owner archive request.'
  });
  assert.deepEqual(Object.keys(body).sort(), [
    'action', 'expected_content_hash', 'expected_content_version', 'expected_state', 'note', 'request_id'
  ]);
  for (const forbidden of ['target_state', 'storefront_id', 'storefront_key', 'membership_id', 'artwork_revision_id']) {
    assert.equal(Object.hasOwn(body, forbidden), false, forbidden);
  }
  assert.equal(createMembershipLifecycleBody('RESTORE', context(), REQUEST_ID, {note: 'Long enough note'}), null);
  assert.equal(createMembershipLifecycleBody('ARCHIVE', context('ARCHIVED'), REQUEST_ID, {note: 'Long enough note'}), null);
  assert.equal(createMembershipLifecycleBody('constructor', context(), REQUEST_ID, {note: 'Long enough note'}), null);
});

test('lifecycle confirmation requires an explicit confirmation and bounded audit note', () => {
  assert.equal(validateMembershipLifecycleFields('ARCHIVE', {confirmed: false, note: 'Long enough note'}).field, 'confirmation');
  assert.equal(validateMembershipLifecycleFields('ARCHIVE', {confirmed: true, note: 'short'}).field, 'note');
  assert.equal(validateMembershipLifecycleFields('RESTORE', {confirmed: true, note: 'x'.repeat(2001)}).field, 'note');
  assert.equal(validateMembershipLifecycleFields('ARCHIVE', {confirmed: true, note: '😀'.repeat(4)}).field, 'note');
  assert.deepEqual(validateMembershipLifecycleFields('ARCHIVE', {
    confirmed: true,
    note: '😀'.repeat(8)
  }), {valid: true, note: '😀'.repeat(8)});
  assert.equal(validateMembershipLifecycleFields('ARCHIVE', {
    confirmed: true,
    note: '😀'.repeat(2000)
  }).valid, true);
  assert.equal(validateMembershipLifecycleFields('ARCHIVE', {
    confirmed: true,
    note: '😀'.repeat(2001)
  }).field, 'note');
  assert.deepEqual(validateMembershipLifecycleFields('RESTORE', {
    confirmed: true,
    note: '  Restore after owner review.  '
  }), {valid: true, note: 'Restore after owner review.'});
  for (const action of ['constructor', 'toString', '__proto__']) {
    assert.equal(validateMembershipLifecycleFields(action, {confirmed: true, note: 'Long enough note'}).field, 'action');
  }
});

test('lifecycle consequences state private restore destinations and never imply republish', () => {
  assert.match(membershipLifecycleConsequence('ARCHIVE'), /only this storefront membership/i);
  assert.match(membershipLifecycleConsequence('ARCHIVE'), /order history/i);
  assert.match(membershipLifecycleConsequence('RESTORE', 'DRAFT'), /private Draft/);
  assert.match(membershipLifecycleConsequence('RESTORE', 'DRAFT'), /not be published/i);
  assert.match(membershipLifecycleConsequence('RESTORE', 'UNPUBLISHED'), /private Unpublished/);
  assert.match(membershipLifecycleConsequence('RESTORE', 'UNPUBLISHED'), /not be republished/i);
  assert.equal(membershipLifecycleConsequence('RESTORE', 'PUBLISHED'), '');
  assert.equal(membershipLifecycleActionDefinition('ARCHIVE').label, 'Archive membership');
  assert.equal(membershipLifecycleActionDefinition('__proto__'), null);
});

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return {promise, resolve};
}

test('a busy membership lifecycle attempt suppresses double submission', async () => {
  const pending = deferred();
  const calls = [];
  const manager = createMembershipLifecycleAttemptManager(async (...args) => {
    calls.push(args);
    await pending.promise;
  });
  const attempt = {path: membershipLifecyclePath('catholic-christian', MEMBERSHIP_ID), body: createMembershipLifecycleBody('ARCHIVE', context(), REQUEST_ID, {note: 'Owner archive request.'})};
  const first = manager.submit(attempt);
  assert.equal((await manager.submit(attempt)).kind, 'busy');
  assert.equal(calls.length, 1);
  pending.resolve();
  assert.equal((await first).kind, 'success');
});

test('ambiguous lifecycle retry preserves the same deeply frozen request identity', async () => {
  const calls = [];
  const manager = createMembershipLifecycleAttemptManager(async (...args) => {
    calls.push(args);
    if (calls.length === 1) throw new Error('private network detail');
  });
  const attempt = {path: membershipLifecyclePath('catholic-christian', MEMBERSHIP_ID), body: createMembershipLifecycleBody('ARCHIVE', context(), REQUEST_ID, {note: 'Owner archive request.'})};
  assert.equal((await manager.submit(attempt)).kind, 'ambiguous');
  assert.equal(Object.isFrozen(manager.attempt), true);
  assert.equal(Object.isFrozen(manager.attempt.body), true);
  assert.equal((await manager.submit()).kind, 'success');
  assert.equal(calls[0][0], calls[1][0]);
  assert.equal(calls[0][2], calls[1][2]);
  assert.equal(calls[1][2].request_id, REQUEST_ID);
});

test('lifecycle result dispositions refresh on 409, close on authorization denial, and lock ambiguous retry', () => {
  assert.equal(membershipLifecycleResultDisposition('conflict').no_override, true);
  assert.deepEqual(membershipLifecycleResultDisposition('unauthorized'), {
    mode: 'unauthorized', close: true, refresh: false, lock_fields: false, prevent_navigation: false
  });
  const ambiguous = membershipLifecycleResultDisposition('ambiguous');
  assert.equal(ambiguous.prevent_navigation, true);
  assert.equal(ambiguous.retry_same_request, true);
});

class PreviewNode {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.className = '';
    this.dataset = {};
    this.hidden = false;
    this.dir = '';
    this.lang = '';
    this.alt = '';
    this.attributes = new Map();
    this.listeners = new Map();
    this._text = '';
  }
  set textContent(value) { this._text = value == null ? '' : String(value); this.children = []; }
  get textContent() { return this.children.length ? this.children.map((child) => child.textContent).join('') : this._text; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); this[name] = String(value); }
  addEventListener(type, listener) { this.listeners.set(type, [...(this.listeners.get(type) || []), listener]); }
  click() { for (const listener of this.listeners.get('click') || []) listener({target: this, currentTarget: this}); }
}

function previewNodes(node, list = []) {
  list.push(node);
  for (const child of node.children || []) previewNodes(child, list);
  return list;
}

test('rendered lifecycle controls are storefront-specific, non-secret, and visibly destructive only for archive', () => {
  const previous = globalThis.document;
  globalThis.document = {createElement: (tag) => new PreviewNode(tag)};
  try {
    const calls = [];
    const container = new PreviewNode('div');
    renderStorefrontPreview(container, {...OWNER_PAYLOAD, items: [item()]}, {
      loadImage: () => {}, onLifecycle: (...args) => calls.push(args)
    });
    const archive = previewNodes(container).find((node) => node.tagName === 'BUTTON' && node.textContent === 'Archive membership');
    assert.ok(archive);
    assert.equal(archive.className, 'danger');
    archive.click();
    assert.equal(calls[0][0].storefrontSlug, 'catholic-christian');
    assert.equal(calls[0][0].action, 'ARCHIVE');
    const surface = previewNodes(container).map((node) => node.textContent).join('\n');
    assert.equal(surface.includes(MEMBERSHIP_ID), false);
    assert.equal(surface.includes(CONTENT_HASH), false);

    const restored = new PreviewNode('div');
    renderStorefrontPreview(restored, {...OWNER_PAYLOAD, items: [item('ARCHIVED', 3, context('ARCHIVED'), 'UNPUBLISHED')]}, {
      loadImage: () => {}, onLifecycle: (...args) => calls.push(args)
    });
    const restore = previewNodes(restored).find((node) => node.tagName === 'BUTTON' && node.textContent === 'Restore membership');
    assert.ok(restore);
    assert.equal(restore.className, 'secondary');
    restore.click();
    assert.equal(calls[1][0].restoreDestination, 'UNPUBLISHED');
  } finally {
    globalThis.document = previous;
  }
});

test('owner lifecycle dialog and controller are accessible, fixed-route, and contain no alternate authority', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('./storefront-preview.js', import.meta.url), 'utf8');
  const dialog = html.slice(html.indexOf('<dialog id="storefront-lifecycle-dialog"'), html.indexOf('<datalist id="category-options"'));
  const controller = admin.slice(admin.indexOf('function setStorefrontLifecycleStatus'), admin.indexOf('async function loadStorefrontPreview'));
  assert.match(dialog, /aria-labelledby="storefront-lifecycle-heading"/);
  assert.match(dialog, /aria-describedby="storefront-lifecycle-consequence"/);
  assert.match(dialog, /id="storefront-lifecycle-note"[^>]*minlength="8"[^>]*maxlength="4000"[^>]*required/);
  assert.match(dialog, /8–2000 Unicode characters/);
  assert.match(dialog, /id="storefront-lifecycle-confirm"[^>]*required/);
  assert.match(dialog, /id="storefront-lifecycle-status"[^>]*aria-live="assertive"/);
  assert.match(dialog, /Restore always remains private; it never republishes automatically/);
  assert.match(dialog, /Retry same request/);
  assert.doesNotMatch(dialog, /method\s*=\s*["']dialog|target[_-]state|storefront[_-]id|approval[_-]ref|password/i);
  assert.match(controller, /createMembershipLifecycleBody/);
  assert.match(controller, /Retrying the exact same lifecycle request/);
  assert.match(controller, /membershipLifecycleResultDisposition/);
  assert.match(controller, /closeStorefrontLifecycle\(\)/);
  assert.match(controller, /No override was attempted/);
  assert.match(preview, /\/lifecycle-commands/);
  assert.doesNotMatch(`${dialog}\n${controller}`, /commerce_storefront_grants|claims\.sub|reviewer[_-](?:signin|login|email|subject)|grant[_-]reviewer/i);
  assert.match(admin, /lifecycleAttempts\.busy \|\| lifecycleAttempts\.ambiguous/);
  assert.match(admin, /onLifecycle: openStorefrontLifecycle/);
});
