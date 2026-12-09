import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  artworkCanCreateMembershipDraft,
  createMembershipAuthoringAttemptManager,
  createMembershipAuthoringBody,
  membershipAuthoringContext,
  membershipAuthoringMediaOptions,
  membershipAuthoringPath,
  membershipAuthoringResultDisposition,
  renderStorefrontPreview,
  validateMembershipAuthoringDraft
} from './storefront-preview.js';

const REQUEST_ID = 'authoring-request-0001';
const ARTWORK_ID = 'artwork-authoring-0001';
const MEMBERSHIP_ID = 'membership-authoring-0001';
const CONTENT_HASH = 'a'.repeat(64);

function draft(overrides = {}) {
  return {
    storefront_slug: 'owner-draft-001',
    public_title: 'Owner storefront title',
    public_description: 'Storefront-specific public description.',
    taxonomy_label: 'Devotional art',
    offered_for_sale: false,
    locale: 'en',
    direction: 'ltr',
    media: [{
      asset_id: 'media-authoring-0001',
      alt: 'Public alternative text',
      locale: 'en',
      direction: 'ltr',
      position: 0,
      is_primary: true
    }],
    ...overrides
  };
}

function publishedCard(overrides = {}) {
  return {
    id: ARTWORK_ID,
    state: 'published',
    dirty: false,
    saveState: 'saved',
    draft: {
      photos: [{asset_id: 'media-authoring-0001', is_main: true}]
    },
    ...overrides
  };
}

test('membership authoring paths are fixed to the two exact storefront collections', () => {
  assert.equal(
    membershipAuthoringPath('catholic-christian', 'CREATE'),
    '/api/admin/storefronts/catholic-christian/catalog-memberships'
  );
  assert.equal(
    membershipAuthoringPath('hebrew-jewish', 'UPDATE', MEMBERSHIP_ID),
    `/api/admin/storefronts/hebrew-jewish/catalog-memberships/${MEMBERSHIP_ID}`
  );
  assert.equal(membershipAuthoringPath('catholic', 'CREATE'), '');
  assert.equal(membershipAuthoringPath('CATHOLIC_CHRISTIAN', 'CREATE'), '');
  assert.equal(membershipAuthoringPath('hebrew-jewish', 'UPDATE', 'short'), '');
  assert.equal(membershipAuthoringPath('hebrew-jewish', 'CREATE', MEMBERSHIP_ID), '');
  assert.equal(membershipAuthoringPath('hebrew-jewish', 'constructor', MEMBERSHIP_ID), '');
});

test('CREATE and UPDATE bodies have separate exact authority and snake-case media', () => {
  const create = createMembershipAuthoringBody('CREATE', {artwork_id: ARTWORK_ID}, REQUEST_ID, draft());
  assert.deepEqual(Object.keys(create).sort(), [
    'artwork_id', 'direction', 'locale', 'media', 'offered_for_sale', 'public_description',
    'public_title', 'request_id', 'storefront_slug', 'taxonomy_label'
  ]);
  assert.deepEqual(Object.keys(create.media[0]).sort(), [
    'alt_text', 'direction', 'is_primary', 'locale', 'media_asset_id', 'sort_order'
  ]);
  assert.equal(Object.hasOwn(create, 'membership_id'), false);
  assert.equal(Object.hasOwn(create, 'expected_content_hash'), false);
  assert.equal(Object.hasOwn(create, 'expected_content_version'), false);

  const context = {
    membership_id: MEMBERSHIP_ID,
    expected_content_version: 7,
    expected_content_hash: CONTENT_HASH
  };
  const update = createMembershipAuthoringBody('UPDATE', context, REQUEST_ID, draft());
  assert.deepEqual(Object.keys(update).sort(), [
    'direction', 'expected_content_hash', 'expected_content_version', 'locale', 'media',
    'offered_for_sale', 'public_description', 'public_title', 'request_id',
    'storefront_slug', 'taxonomy_label'
  ]);
  assert.equal(Object.hasOwn(update, 'artwork_id'), false);
  assert.equal(Object.hasOwn(update, 'membership_id'), false);
  assert.equal(update.expected_content_version, 7);
  assert.equal(update.expected_content_hash, CONTENT_HASH);

  assert.equal(createMembershipAuthoringBody('CREATE', {artwork_id: ARTWORK_ID, membership_id: MEMBERSHIP_ID}, REQUEST_ID, draft()), null);
  assert.equal(createMembershipAuthoringBody('UPDATE', {...context, publication_state: 'DRAFT'}, REQUEST_ID, draft()), null);
  assert.equal(createMembershipAuthoringBody('constructor', context, REQUEST_ID, draft()), null);
});

test('CREATE eligibility requires the exact saved published artwork state and ready media shape', () => {
  assert.equal(artworkCanCreateMembershipDraft(publishedCard()), true);
  for (const [reason, card] of [
    ['missing saved id', publishedCard({id: null})],
    ['short id', publishedCard({id: 'short'})],
    ['draft state', publishedCard({state: 'draft'})],
    ['case-changed state', publishedCard({state: 'PUBLISHED'})],
    ['dirty working copy', publishedCard({dirty: true})],
    ['non-saved status', publishedCard({saveState: 'saving'})],
    ['no media', publishedCard({draft: {photos: []}})],
    ['too many media', publishedCard({draft: {photos: Array.from({length: 5}, (_, index) => ({asset_id: `media-authoring-000${index}`, is_main: index === 0}))}})],
    ['invalid media id', publishedCard({draft: {photos: [{asset_id: 'short', is_main: true}]}})],
    ['missing primary', publishedCard({draft: {photos: [{asset_id: 'media-authoring-0001', is_main: false}]}})],
    ['multiple primary', publishedCard({draft: {photos: [
      {asset_id: 'media-authoring-0001', is_main: true},
      {asset_id: 'media-authoring-0002', is_main: true}
    ]}})]
  ]) assert.equal(artworkCanCreateMembershipDraft(card), false, reason);
});

test('UPDATE authoring context fails closed for every missing, malformed, extra, or inconsistent authority field', () => {
  const payload = {owner_workflow_controls: true, storefront_slug: 'catholic-christian'};
  const context = {
    membership_id: MEMBERSHIP_ID,
    expected_content_version: 7,
    expected_content_hash: CONTENT_HASH
  };
  const item = {publication_state: 'DRAFT', content_version: 7, authoring_context: context};
  assert.deepEqual(membershipAuthoringContext(item, payload), context);
  assert.equal(Object.isFrozen(membershipAuthoringContext(item, payload)), true);
  assert.deepEqual(membershipAuthoringContext({...item, publication_state: 'CHANGES_REQUIRED'}, payload), context);
  for (const [reason, candidate, owner = payload] of [
    ['not owner-controlled', item, {...payload, owner_workflow_controls: false}],
    ['wrong storefront', item, {...payload, storefront_slug: 'catholic'}],
    ['prototype route name', item, {...payload, storefront_slug: 'constructor'}],
    ['missing context', {...item, authoring_context: null}],
    ['array context', {...item, authoring_context: []}],
    ['extra key', {...item, authoring_context: {...context, reviewer: true}}],
    ['missing key', {...item, authoring_context: {membership_id: MEMBERSHIP_ID, expected_content_version: 7}}],
    ['short membership id', {...item, authoring_context: {...context, membership_id: 'short'}}],
    ['non-hex hash', {...item, authoring_context: {...context, expected_content_hash: 'g'.repeat(64)}}],
    ['uppercase hash', {...item, authoring_context: {...context, expected_content_hash: 'A'.repeat(64)}}],
    ['short hash', {...item, authoring_context: {...context, expected_content_hash: 'a'.repeat(63)}}],
    ['zero version', {...item, authoring_context: {...context, expected_content_version: 0}}],
    ['fractional version', {...item, authoring_context: {...context, expected_content_version: 7.5}}],
    ['version mismatch', {...item, authoring_context: {...context, expected_content_version: 8}}],
    ['ineligible state', {...item, publication_state: 'CONTENT_REVIEW'}]
  ]) assert.equal(membershipAuthoringContext(candidate, owner), null, reason);
});

test('current-revision media options never present stale selected membership media as ready', () => {
  const options = membershipAuthoringMediaOptions({
    draft: {
      locale: 'en', direction: 'ltr',
      media: [
        {asset_id: 'media-authoring-0001', alt: 'Current copy', locale: 'en', direction: 'ltr', position: 0, is_primary: true, approval_ref: 'must-not-copy'},
        {asset_id: 'media-authoring-0009', alt: 'Stale copy', locale: 'en', direction: 'ltr', position: 1, is_primary: false, approval_ref: 'must-not-copy'}
      ]
    },
    availableMedia: [
      {asset_id: 'media-authoring-0001', alt: 'Ready copy', locale: 'en', direction: 'ltr', position: 0, is_primary: true, display_url: '/api/admin/media/media-authoring-0001/display', approval_ref: 'must-not-copy'},
      {asset_id: 'media-authoring-0002', alt: 'Another ready image', locale: 'en', direction: 'ltr', position: 1, is_primary: false, display_url: '/api/admin/media/media-authoring-0002/display'}
    ]
  });
  assert.equal(options.length, 3);
  const current = options.find((item) => item.asset_id === 'media-authoring-0001');
  assert.equal(current.available, true);
  assert.equal(current.selected, true);
  assert.equal(current.is_primary, true);
  const stale = options.find((item) => item.asset_id === 'media-authoring-0009');
  assert.deepEqual({available: stale.available, selected: stale.selected, is_primary: stale.is_primary, was_selected: stale.was_selected}, {
    available: false, selected: false, is_primary: false, was_selected: true
  });
  assert.equal(options.some((item) => item.available === false && item.selected === true), false);
  assert.equal(JSON.stringify(options).includes('must-not-copy'), false);
  assert.deepEqual(Object.keys(stale).sort(), [
    'alt', 'asset_id', 'available', 'direction', 'display_url', 'is_primary', 'locale',
    'position', 'selected', 'source_position', 'was_selected'
  ]);
});

test('draft validation rejects unsafe text and ambiguous media manifests', () => {
  assert.equal(validateMembershipAuthoringDraft(draft()).valid, true);
  assert.deepEqual(validateMembershipAuthoringDraft(draft({
    public_title: '  כותרת  ',
    public_description: '  תיאור  ',
    taxonomy_label: '',
    locale: 'he',
    direction: 'rtl',
    media: [{
      asset_id: 'media-authoring-0001', alt: 'תמונה', locale: 'he', direction: 'rtl', position: 0, is_primary: true
    }]
  })).value, {
    storefront_slug: 'owner-draft-001',
    public_title: 'כותרת',
    public_description: 'תיאור',
    taxonomy_label: null,
    offered_for_sale: false,
    locale: 'he',
    direction: 'rtl',
    media: [{
      asset_id: 'media-authoring-0001', alt: 'תמונה', locale: 'he', direction: 'rtl', position: 0, is_primary: true
    }]
  });

  const sparseMedia = new Array(2);
  sparseMedia[0] = {asset_id: 'media-authoring-0001', alt: '', locale: 'en', direction: 'ltr', position: 0, is_primary: true};
  for (const [reason, value] of [
    ['bidi control', draft({public_title: `Hidden\u202e title`})],
    ['unsafe slug', draft({storefront_slug: 'Wrong Store'})],
    ['bad locale', draft({locale: 'not_a_locale'})],
    ['bad direction', draft({direction: 'auto'})],
    ['no media', draft({media: []})],
    ['sparse media', draft({media: sparseMedia})],
    ['too many media', draft({media: Array.from({length: 5}, (_, index) => ({asset_id: `media-authoring-000${index}`, alt: '', locale: 'en', direction: 'ltr', position: index, is_primary: index === 0}))})],
    ['duplicate assets', draft({media: [
      {asset_id: 'media-authoring-0001', alt: '', locale: 'en', direction: 'ltr', position: 0, is_primary: true},
      {asset_id: 'media-authoring-0001', alt: '', locale: 'en', direction: 'ltr', position: 1, is_primary: false}
    ]})],
    ['no primary', draft({media: [{asset_id: 'media-authoring-0001', alt: '', locale: 'en', direction: 'ltr', position: 0, is_primary: false}]})],
    ['gap in order', draft({media: [{asset_id: 'media-authoring-0001', alt: '', locale: 'en', direction: 'ltr', position: 1, is_primary: true}]})]
  ]) assert.equal(validateMembershipAuthoringDraft(value).valid, false, reason);
});

test('network and 5xx ambiguity retries reuse the exact deeply frozen method, path, and body', async () => {
  for (const status of [0, 503]) {
    const calls = [];
    let fail = true;
    const manager = createMembershipAuthoringAttemptManager(async (path, method, body) => {
      calls.push({path, method, body});
      if (fail) {
        fail = false;
        const error = new Error('private server detail');
        if (status) error.status = status;
        throw error;
      }
    });
    const body = createMembershipAuthoringBody('CREATE', {artwork_id: ARTWORK_ID}, REQUEST_ID, draft());
    const path = membershipAuthoringPath('catholic-christian', 'CREATE');
    assert.deepEqual(await manager.submit({path, method: 'POST', body}), {kind: 'ambiguous', status});
    const frozen = manager.attempt;
    assert.equal(Object.isFrozen(frozen), true);
    assert.equal(Object.isFrozen(frozen.body), true);
    assert.equal(Object.isFrozen(frozen.body.media), true);
    assert.equal(Object.isFrozen(frozen.body.media[0]), true);
    body.public_title = 'Changed after the first send';
    body.media[0].alt_text = 'Changed after the first send';
    assert.deepEqual(await manager.submit(), {kind: 'success'});
    assert.equal(calls.length, 2);
    assert.equal(calls[0].path, calls[1].path);
    assert.equal(calls[0].method, 'POST');
    assert.equal(calls[1].method, 'POST');
    assert.strictEqual(calls[0].body, calls[1].body);
    assert.equal(calls[1].body.public_title, 'Owner storefront title');
    assert.equal(calls[1].body.media[0].alt_text, 'Public alternative text');
  }
});

test('400 correction clears the request and the next save accepts a newly generated request id', async () => {
  const calls = [];
  const manager = createMembershipAuthoringAttemptManager(async (path, method, body) => {
    calls.push({path, method, body});
    if (calls.length === 1) {
      const error = new Error('private validation detail');
      error.status = 400;
      throw error;
    }
  });
  const context = {
    membership_id: MEMBERSHIP_ID,
    expected_content_version: 2,
    expected_content_hash: CONTENT_HASH
  };
  const path = membershipAuthoringPath('catholic-christian', 'UPDATE', MEMBERSHIP_ID);
  const result = await manager.submit({path, method: 'PUT', body: createMembershipAuthoringBody('UPDATE', context, REQUEST_ID, draft())});
  assert.deepEqual(result, {kind: 'correction', status: 400});
  assert.equal(manager.attempt, null);
  const correctedId = 'authoring-request-0002';
  assert.deepEqual(await manager.submit({path, method: 'PUT', body: createMembershipAuthoringBody('UPDATE', context, correctedId, draft({public_title: 'Corrected title'}))}), {kind: 'success'});
  assert.equal(calls[0].body.request_id, REQUEST_ID);
  assert.equal(calls[1].body.request_id, correctedId);
  assert.notStrictEqual(calls[0].body, calls[1].body);
  assert.equal(membershipAuthoringResultDisposition('correction').new_request, true);
});

test('403 closes while 409 and 422 close and refresh without an override path', async () => {
  for (const [status, kind] of [[403, 'unauthorized'], [409, 'conflict'], [422, 'unready']]) {
    const manager = createMembershipAuthoringAttemptManager(async () => {
      const error = new Error('private server detail');
      error.status = status;
      throw error;
    });
    const result = await manager.submit({
      path: membershipAuthoringPath('catholic-christian', 'CREATE'),
      method: 'POST',
      body: createMembershipAuthoringBody('CREATE', {artwork_id: ARTWORK_ID}, REQUEST_ID, draft())
    });
    assert.deepEqual(result, {kind, status});
    assert.equal(manager.attempt, null);
    const disposition = membershipAuthoringResultDisposition(kind);
    assert.equal(disposition.close, true);
    assert.equal(disposition.refresh, status !== 403);
    if (status !== 403) assert.equal(disposition.no_override, true);
  }
  assert.equal(membershipAuthoringResultDisposition('ambiguous').retry_same_request, true);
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
  click() { for (const listener of this.listeners.get('click') || []) listener({type: 'click', target: this, currentTarget: this}); }
}

function previewNodes(node, list = []) {
  list.push(node);
  for (const child of node.children || []) previewNodes(child, list);
  return list;
}

test('runtime authoring control keeps CAS and approval values out of the DOM and callback media', () => {
  const previous = globalThis.document;
  globalThis.document = {createElement: (tag) => new PreviewNode(tag)};
  try {
    const commands = [];
    const container = new PreviewNode('div');
    const approvalSecret = 'approval-secret-must-not-render';
    renderStorefrontPreview(container, {
      owner_workflow_controls: true,
      storefront_slug: 'hebrew-jewish',
      items: [{
        public_title: 'שלום', public_description: 'תיאור', taxonomy_label: 'אמנות',
        locale: 'he', direction: 'rtl', storefront_slug: 'shalom-art',
        publication_state: 'DRAFT', content_version: 7, offered_for_sale: false,
        approval_present: false, approval_ref: approvalSecret,
        authoring_context: {membership_id: MEMBERSHIP_ID, expected_content_version: 7, expected_content_hash: CONTENT_HASH},
        media: [{asset_id: 'media-authoring-0001', alt: 'תמונה', locale: 'he', direction: 'rtl', position: 0, is_primary: true, display_url: '/api/admin/media/media-authoring-0001/display', approval_present: false, approval_ref: approvalSecret}],
        available_media: [{asset_id: 'media-authoring-0001', alt: 'תמונה', locale: 'he', direction: 'rtl', position: 0, is_primary: true, display_url: '/api/admin/media/media-authoring-0001/display', approval_ref: approvalSecret}]
      }]
    }, {loadImage: () => {}, onAuthor: (command, button) => commands.push({command, button})});
    const edit = previewNodes(container).find((node) => node.tagName === 'BUTTON' && node.textContent === 'Edit draft membership');
    assert.ok(edit);
    edit.click();
    assert.equal(commands.length, 1);
    assert.equal(commands[0].button, edit);
    assert.deepEqual(Object.keys(commands[0].command.context).sort(), ['expected_content_hash', 'expected_content_version', 'membership_id']);
    assert.equal(commands[0].command.availableMedia.length, 1);
    assert.equal(Object.hasOwn(commands[0].command.availableMedia[0], 'approval_present'), false);
    assert.equal(Object.hasOwn(commands[0].command.availableMedia[0], 'approval_ref'), false);
    assert.equal(Object.hasOwn(commands[0].command.draft.media[0], 'approval_present'), false);
    assert.equal(Object.hasOwn(commands[0].command.draft.media[0], 'approval_ref'), false);
    const surface = JSON.stringify(previewNodes(container).map((node) => ({
      text: node.textContent,
      className: node.className,
      dataset: node.dataset,
      attributes: Object.fromEntries(node.attributes)
    })));
    for (const secret of [MEMBERSHIP_ID, CONTENT_HASH, approvalSecret, 'media-authoring-0001']) assert.equal(surface.includes(secret), false, secret);
  } finally {
    globalThis.document = previous;
  }
});

test('authoring UI is accessible, fixed-route, and contains no alternate authorization surface', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('./storefront-preview.js', import.meta.url), 'utf8');
  const authoringHtml = html.slice(html.indexOf('<dialog id="storefront-authoring-dialog"'), html.indexOf('<dialog id="storefront-command-dialog"'));
  assert.match(authoringHtml, /aria-labelledby="storefront-authoring-heading"/);
  assert.match(authoringHtml, /aria-describedby="storefront-authoring-help"/);
  assert.match(authoringHtml, /id="storefront-authoring-status"[^>]*aria-live="assertive"/);
  assert.match(authoringHtml, /id="storefront-authoring-media"[^>]*tabindex="-1"/);
  assert.match(authoringHtml, /Retry same request/);
  assert.match(authoringHtml, /Abandon this attempt/);
  assert.doesNotMatch(authoringHtml, /method\s*=\s*["']dialog|approval[_-]ref|reviewer[_-](?:login|email|subject)|password/i);
  assert.match(preview, /\/api\/admin\/storefronts\/catholic-christian\/catalog-memberships/);
  assert.match(preview, /\/api\/admin\/storefronts\/hebrew-jewish\/catalog-memberships/);
  assert.doesNotMatch(`${admin}\n${preview}`, /innerHTML|insertAdjacentHTML/);
  const authoringController = admin.slice(admin.indexOf('function cardCanCreateMembership'), admin.indexOf('function publicationNavigationBlocked'));
  assert.match(authoringController, /return artworkCanCreateMembershipDraft\(card\)/);
  assert.match(authoringController, /createMembershipAuthoringBody/);
  assert.match(authoringController, /newStorefrontAuthoringRequestId\(\)/);
  assert.match(authoringController, /Retrying the exact same authoring request/);
  assert.match(authoringController, /Previously selected image — unavailable on the current published revision/);
  assert.match(authoringController, /authoringUnavailable/);
  assert.doesNotMatch(authoringController, /commerce_storefront_grants|claims\.sub|reviewer[_-](?:signin|login|email|subject)|grant[_-]reviewer/i);
});
