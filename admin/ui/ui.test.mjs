import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  parseEighths, formatEighths, stepEighths,
  parsePriceCents, formatPriceInput, parseWhole, uploadMimeType,
} from './common.js';
import {
  activateStorefrontTabKey, artworkCanCreateMembershipDraft,
  createMembershipAuthoringAttemptManager, createMembershipAuthoringBody,
  createPreviewRequestGuard, createPublicationAttemptManager,
  createPublicationCommandBody, publicationActionsFor, publicationCommandPath,
  membershipAuthoringContext, membershipAuthoringMediaOptions, membershipAuthoringPath,
  membershipAuthoringResultDisposition, publicationFieldRules, publicationResultDisposition,
  renderStorefrontPreview, resolveStorefrontPreview,
  validatePublicationFields,
} from './storefront-preview.js';

test('measurements preserve exact eighth-inch values', () => {
  assert.equal(parseEighths('12 3/8'), 99);
  assert.equal(parseEighths('12.375'), 99);
  assert.equal(parseEighths('1/8'), 1);
  assert.equal(parseEighths('12 1/2 in'), 100);
  assert.equal(formatEighths(99), '12 3/8 in');
  assert.equal(formatEighths(100), '12 1/2 in');
  assert.equal(stepEighths(99, 1), 100);
  assert.equal(stepEighths(null, 1), 1);
  assert.equal(stepEighths(null, -1), null);
  assert.equal(stepEighths(1, -1), 1);
  assert.equal(parseEighths(''), null);
  assert.throws(() => parseEighths('12.3'), /one-eighth-inch/);
  assert.throws(() => parseEighths('0'), /positive/);
});

test('money is integer cents and blank stays null', () => {
  assert.equal(parsePriceCents('12.34'), 1234);
  assert.equal(parsePriceCents('0'), 0);
  assert.equal(parsePriceCents(''), null);
  assert.equal(formatPriceInput(1234), '12.34');
  assert.throws(() => parsePriceCents('12.345'), /two decimal/);
  assert.throws(() => parsePriceCents('-1'), /two decimal/);
});

test('intentional zero quantity remains distinct from blank', () => {
  assert.equal(parseWhole('0'), 0);
  assert.equal(parseWhole(''), null);
  assert.throws(() => parseWhole('-1'), /whole number/);
});

test('upload MIME normalization supports iPhone HEIC and HEIF filenames without trusting unrelated extensions', () => {
  assert.equal(uploadMimeType({name: 'portrait.HEIC', type: ''}), 'image/heic');
  assert.equal(uploadMimeType({name: 'portrait.heif', type: 'application/octet-stream'}), 'image/heif');
  assert.equal(uploadMimeType({name: 'portrait.heic', type: 'image/HEIC'}), 'image/heic');
  assert.equal(uploadMimeType({name: 'portrait.jpg', type: 'image/jpeg'}), 'image/jpeg');
  assert.equal(uploadMimeType({name: 'portrait.jpg', type: ''}), '');
  assert.equal(uploadMimeType({name: 'portrait.heic.exe', type: ''}), '');
});

test('admin shell exposes required workspace controls without inline code', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  for (const text of ['Artwork', 'Add Artwork', 'Save All Draft Changes', 'Save Legacy Artwork Order', 'Settings', 'Orders', 'Forgot password']) assert.match(html, new RegExp(text));
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(html, /\sstyle=/i);
  assert.doesNotMatch(html, /Publish All/i);
});

test('admin upload controls advertise backend HEIC conversion', () => {
  const javascript = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  assert.match(javascript, /\.heic,\.heif,image\/heic,image\/heif/);
  assert.match(javascript, /backend converts every accepted upload to private WebP derivatives/i);
  assert.doesNotMatch(javascript, /HEIC\/HEIF is not supported/i);
});

test('Listing Copilot collects disclosures and keeps AI wording suggestion-only', () => {
  const javascript = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  for (const field of [
    'object_kind', 'blessed_or_dedicated', 'purported_relic', 'contains_human_material',
    'provenance_known', 'ecclesiastical_owner', 'authenticity_document',
    'spiritual_benefit_priced', 'seller_attested',
  ]) assert.match(javascript, new RegExp(field));
  for (const endpoint of ['assist/draft-copy', 'assist/price', 'compliance/assess', 'compliance/review', 'compliance/escalate']) assert.match(javascript, new RegExp(endpoint));
  assert.match(javascript, /Applying suggestions changes only this unsaved form/i);
  assert.match(javascript, /A photograph cannot prove a blessing, provenance, or relic authenticity/i);
  assert.match(javascript, /assessment\?\.effective_decision \|\| assessment\?\.decision/);
  assert.match(javascript, /human_blocked: 'Blocked after human review'/);
  assert.match(javascript, /Bounded visual observations \(not authentication\)/);
  assert.match(javascript, /reviewNote\.trim\(\)\.length < 8/);
  assert.match(javascript, /Listing Copilot is temporarily unavailable/);
  const applyFunction = /function applyCopilotSuggestion[\s\S]*?\r?\n}\r?\n\r?\nfunction copilotUnavailableMessage/.exec(javascript)?.[0] || '';
  assert.ok(applyFunction);
  assert.doesNotMatch(applyFunction, /sendJSON|saveCards|publishCard/);
  assert.match(javascript, /Guidance uses verified store sales and server-owned activity only/i);
  assert.match(javascript, /Applying guidance changes only the unsaved price field/i);
  assert.match(javascript, /Seller-floor-adjusted range/);
  assert.match(javascript, /latest recorded local-priest or diocesan consultation is cleared/);
  assert.match(javascript, /assessmentChanged[\s\S]*?priceGuidance = null[\s\S]*?reviewNote = ''[\s\S]*?escalations = \[\]/);
  assert.match(javascript, /escalationOutcome = 'requested'[\s\S]*?escalationReviewerRole = ''[\s\S]*?escalationNote = ''/);
  assert.match(javascript, /permittedStage !== 'seller_clarification' \|\| value !== 'cleared'/);
  assert.match(javascript, /Sarah may override every suggestion/i);
  assert.match(javascript, /made_to_order: 'unknown', production_method: 'unknown'/);
  assert.match(javascript, /Made to order\?/);
  assert.match(javascript, /Production method/);
  assert.match(javascript, /representative sample; Listing Copilot must not describe it as stocked inventory/i);
  assert.match(javascript, /draft\.made_to_order === 'yes' && draft\.production_method === 'unknown'/);
  assert.match(javascript, /requestIds: \{copy: null, compliance: null\}/);
  assert.match(javascript, /nyahsark:copilot-request:\$\{encodeURIComponent\(card\.id\)\}:\$\{card\.version\}:\$\{action\}/);
  assert.match(javascript, /copilotRequestMemory\.set\(key, requestId\)/);
  assert.match(javascript, /sessionStorage\.setItem\(key, requestId\)/);
  assert.match(javascript, /sessionStorage\.getItem\(key\)/);
  assert.match(javascript, /sessionStorage\.removeItem\(key\)/);
  assert.match(javascript, /function pruneStaleCopilotRequestIds[\s\S]*?sessionStorage\.key\(index\)[\s\S]*?!current\.has\(key\)/);
  assert.match(javascript, /const requestId = retainedCopilotRequestId\(card, 'copy'\)[\s\S]*?request_id: requestId/);
  assert.match(javascript, /const requestId = retainedCopilotRequestId\(card, 'compliance'\)[\s\S]*?request_id: requestId/);
  assert.match(javascript, /clearCopilotRequestIds\(card, 'copy'\)/);
  assert.match(javascript, /clearCopilotRequestIds\(card, 'compliance'\)/);
  assert.match(javascript, /function markDirty[\s\S]*?clearCopilotRequestIds\(card\)/);
  assert.match(javascript, /Retry the same wording request/);
  assert.match(javascript, /Retry the same canonical review/);
  assert.match(javascript, /Start a new wording action/);
  assert.match(javascript, /Start a new review action/);
  const applyPriceFunction = /function applyPriceGuidance[\s\S]*?\r?\n}\r?\n\r?\nasync function submitHumanReview/.exec(javascript)?.[0] || '';
  assert.ok(applyPriceFunction);
  assert.match(applyPriceFunction, /card\._raw\.price = formatPriceInput\(cents\)/);
  assert.match(applyPriceFunction, /markDirty\(card\)/);
  assert.doesNotMatch(applyPriceFunction, /sendJSON|saveCards|publishCard/);
});

test('the first catalog load reaches the server instead of caching an empty page', () => {
  const javascript = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const loadFunction = /async function loadArtworks[\s\S]*?const key = viewKey\(\);/.exec(javascript)?.[0] || '';
  assert.ok(loadFunction);
  assert.doesNotMatch(loadFunction, /cacheCurrent\(\)/);
});

test('catalog preview exposes a bounded owner workflow without expanding authorization', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('./storefront-preview.js', import.meta.url), 'utf8');
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const calls = admin.slice(admin.indexOf('async function loadStorefrontPreview'), admin.indexOf('async function switchView'));
  const commandController = admin.slice(admin.indexOf('const storefrontPreview'), admin.indexOf('async function loadStorefrontPreview'));
  const publicationSend = admin.slice(admin.indexOf('async function sendStorefrontCommand'), admin.indexOf('function setStorefrontLifecycleStatus'));
  assert.ok(calls.includes('async function loadStorefrontPreview'));
  assert.match(html, /Owner publication workflow/);
  assert.match(html, /does not grant reviewer access or add permissions/i);
  assert.match(html, /server independently enforces owner authentication, state transitions, revision identity, approvals, and publication readiness/i);
  assert.match(html, /data-storefront-slug="catholic-christian"/);
  assert.match(html, /data-storefront-slug="hebrew-jewish"/);
  assert.match(calls, /\/api\/admin\/storefronts\/catholic-christian\/catalog-preview/);
  assert.match(calls, /\/api\/admin\/storefronts\/hebrew-jewish\/catalog-preview/);
  assert.match(preview, /\/api\/admin\/storefronts\/catholic-christian\/memberships\//);
  assert.match(preview, /\/api\/admin\/storefronts\/hebrew-jewish\/memberships\//);
  assert.match(preview, /encodeURIComponent\(membershipId\)/);
  assert.doesNotMatch(preview, /sendJSON|innerHTML|insertAdjacentHTML|\/catalog-media/);
  assert.match(preview, /el\(/);
  assert.match(preview, /privateImage/);
  assert.match(readFileSync(new URL('./common.js', import.meta.url), 'utf8'), /node\.textContent = String\(text\)/);
  assert.match(html, /id="storefront-tab-catholic"[^>]*tabindex="0"/);
  assert.match(html, /id="storefront-tab-hebrew"[^>]*tabindex="-1"/);
  assert.match(admin, /activateStorefrontTabKey\([\s\S]*?selectStorefrontPreview\(next\.dataset\.storefrontSlug\)/);
  assert.match(calls, /request\.current\(\)/);
  assert.match(calls, /signal: request\.signal/);
  assert.doesNotMatch(calls, /sendJSON|\bPOST\b|\bPUT\b|\bPATCH\b|\bDELETE\b/);
  assert.match(html, /<dialog id="storefront-command-dialog"/);
  assert.doesNotMatch(html, /<form id="storefront-command-form"[^>]*method\s*=\s*["']dialog/i);
  assert.match(html, /id="storefront-command-confirm"[^>]*required/);
  assert.match(commandController, /createPublicationAttemptManager\(sendJSON\)/);
  assert.equal((publicationSend.match(/\buuid\(\)/g) || []).length, 1);
  assert.match(commandController, /const path = publicationCommandPath[\s\S]*?storefrontCommand = \{command: frozenCommand, invoker, path, rules\}/);
  assert.match(commandController, /Retrying the exact same request/);
  assert.match(commandController, /publicationResultDisposition\(result\.kind\)/);
  assert.match(commandController, /disposition\.mode === 'complete'/);
  assert.match(commandController, /disposition\.mode === 'correction'/);
  assert.match(commandController, /disposition\.mode === 'refresh'/);
  assert.match(commandController, /disposition\.mode === 'unauthorized'/);
  assert.match(commandController, /disposition\.mode === 'ambiguous'/);
  assert.doesNotMatch(commandController, /error\?*\.(?:message|details)|SARAH_AUTH_SUB|claims\.sub|commerce_storefront_grants/);
});

function deferred() {
  let settle;
  const promise = new Promise((resolve, reject) => { settle = {resolve, reject}; });
  return {promise, ...settle};
}

test('a slower catalog preview does not render after a newer storefront or page', async () => {
  const guard = createPreviewRequestGuard();
  const catholic = deferred();
  const pageOne = deferred();
  const first = guard.start('catholic-christian', 1);
  const hebrewRequest = guard.start('hebrew-jewish', 1);
  const lateStorefront = resolveStorefrontPreview(first, catholic.promise);
  const currentStorefront = await resolveStorefrontPreview(hebrewRequest, Promise.resolve({
    storefront_slug: 'hebrew-jewish', total: 0, items: [], page: 1, pages: 1
  }));
  catholic.resolve({storefront_slug: 'catholic-christian', total: 9, items: [{public_title: 'Late Catholic'}], page: 1, pages: 1});
  assert.equal(currentStorefront.state, 'ready');
  assert.equal(currentStorefront.payload.storefront_slug, 'hebrew-jewish');
  assert.equal((await lateStorefront).state, 'stale');

  const pageRequest = guard.start('catholic-christian', 1);
  const nextPage = guard.start('catholic-christian', 2);
  const latePage = resolveStorefrontPreview(pageRequest, pageOne.promise);
  const currentPage = await resolveStorefrontPreview(nextPage, Promise.resolve({
    storefront_slug: 'catholic-christian', total: 1, items: [], page: 2, pages: 2
  }));
  const failure = deferred();
  const failedRequest = guard.start('catholic-christian', 1);
  const supersededFailure = resolveStorefrontPreview(failedRequest, failure.promise);
  guard.start('hebrew-jewish', 1);
  failure.reject(new Error('Catholic failed'));
  pageOne.resolve({storefront_slug: 'catholic-christian', total: 9, items: [{public_title: 'Late page'}], page: 1, pages: 1});
  assert.equal(currentPage.state, 'ready');
  assert.equal(currentPage.payload.page, 2);
  assert.equal((await latePage).state, 'stale');
  assert.equal((await supersededFailure).state, 'stale');
  assert.equal(first.signal.aborted, true);
  assert.equal(first.current(), false);
  assert.equal(nextPage.signal.aborted, true);

  const current = guard.start('catholic-christian', 1);
  let rejectCurrent;
  const pending = new Promise((_, reject) => { rejectCurrent = reject; });
  const reported = resolveStorefrontPreview(current, pending);
  rejectCurrent(new Error('server detail with membership and hash'));
  const error = await reported;
  assert.equal(error.state, 'error');
  assert.equal(error.message, 'Catalog preview unavailable.');
  assert.equal(current.current(), true);
});

function previewTab(slug, selected) {
  const attrs = {'aria-selected': selected ? 'true' : 'false'};
  return {
    dataset: {storefrontSlug: slug},
    tabIndex: selected ? 0 : -1,
    focused: false,
    getAttribute(name) { return attrs[name] ?? null; },
    setAttribute(name, value) { attrs[name] = value; },
    focus() { this.focused = true; }
  };
}

test('storefront preview tabs use a roving tabindex and activate on arrow, home, and end', () => {
  const tabs = [previewTab('catholic-christian', true), previewTab('hebrew-jewish', false)];
  const hebrew = activateStorefrontTabKey(tabs, 'ArrowRight');
  assert.equal(hebrew.dataset.storefrontSlug, 'hebrew-jewish');
  assert.equal(hebrew.focused, true);
  assert.equal(hebrew.tabIndex, 0);
  assert.equal(hebrew.getAttribute('aria-selected'), 'true');
  assert.equal(tabs[0].tabIndex, -1);
  assert.equal(tabs[0].getAttribute('aria-selected'), 'false');
  const catholic = activateStorefrontTabKey(tabs, 'ArrowLeft');
  assert.equal(catholic.dataset.storefrontSlug, 'catholic-christian');
  assert.equal(catholic.focused, true);
  const end = activateStorefrontTabKey(tabs, 'End');
  assert.equal(end.dataset.storefrontSlug, 'hebrew-jewish');
  const home = activateStorefrontTabKey(tabs, 'Home');
  assert.equal(home.dataset.storefrontSlug, 'catholic-christian');
  const wrapped = activateStorefrontTabKey(tabs, 'ArrowLeft');
  assert.equal(wrapped.dataset.storefrontSlug, 'hebrew-jewish');
  assert.equal(activateStorefrontTabKey(tabs, 'Enter'), null);
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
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
    this.id = '';
    this.tabIndex = 0;
    this.type = '';
    this.disabled = false;
    this.required = false;
    this.value = '';
    this.checked = false;
    this.attributes = new Map();
    this.listeners = new Map();
    this.focused = false;
    this._text = '';
  }
  set textContent(value) {
    this._text = value == null ? '' : String(value);
    this.children = [];
  }
  get textContent() {
    return this.children.length ? this.children.map((child) => child.textContent).join('') : this._text;
  }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(name, value) {
    const stringValue = String(value);
    this.attributes.set(name, stringValue);
    this[name] = stringValue;
  }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) || [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }
  dispatchEvent(event) {
    event.target ||= this;
    event.currentTarget = this;
    for (const listener of this.listeners.get(event.type) || []) listener(event);
  }
  click() { this.dispatchEvent({type: 'click'}); }
  focus() { this.focused = true; }
}

function previewNodes(node, list = []) {
  list.push(node);
  for (const child of node.children || []) previewNodes(child, list);
  return list;
}

function previewSurface(node) {
  return previewNodes(node).map((item) => JSON.stringify({
    text: item.textContent,
    className: item.className,
    dataset: item.dataset,
    dir: item.dir,
    lang: item.lang,
    id: item.id,
    alt: item.alt,
    attributes: Object.fromEntries(item.attributes || [])
  })).join('\n');
}

test('catalog preview applies a safe direction to content and keeps operational text isolated', () => {
  const previous = globalThis.document;
  globalThis.document = {createElement: (tag) => new PreviewNode(tag)};
  try {
    const images = [];
    const commands = [];
    const container = new PreviewNode('div');
    renderStorefrontPreview(container, {
      storefront_slug: 'hebrew-jewish',
      owner_workflow_controls: true,
      items: [{
        public_title: 'כותרת <b>not html</b>',
        public_description: 'תיאור',
        taxonomy_label: 'קטגוריה',
        locale: 'he',
        direction: 'rtl',
        stable_id: 'rtl-art-001',
        storefront_slug: 'rtl-slug',
        publication_state: 'DRAFT',
        offered_for_sale: false,
        content_version: 2,
        approval_present: false,
        approval_ref: 'rtl-approval',
        command_context: {
          membership_id: 'rtl-member-001',
          expected_state: 'DRAFT',
          expected_content_version: 2,
          expected_content_hash: 'a'.repeat(64),
          expected_seo_version: 1,
          expected_seo_hash: 'e'.repeat(64),
          artwork_revision_id: 'rtl-revision-001',
          artwork_revision_hash: 'b'.repeat(64)
        },
        media: [{
          alt: 'כיתוב',
          locale: 'he',
          direction: 'auto',
          approval_present: true,
          content_version: 3,
          display_url: '/api/admin/media/rtlmedia0001/display'
        }]
      }, {
        public_title: 'Unsafe direction',
        public_description: 'Plain',
        taxonomy_label: 'Plain taxonomy',
        locale: 'he"><img',
        direction: 'rtl\u202e',
        stable_id: 'bad-art',
        storefront_slug: 'bad-slug',
        publication_state: 'DRAFT',
        offered_for_sale: false,
        content_version: 1,
        approval_present: false,
        media: [{
          alt: 'Bad caption',
          locale: 'en\n',
          direction: 'sideways',
          display_url: '/api/admin/media/badmedia0001/display'
        }]
      }]
    }, {loadImage: (image, path) => images.push(path), onCommand: (command) => commands.push(command)});
    const all = previewNodes(container);
    const content = all.find((node) => node.lang === 'he' && node.dir === 'rtl' && node.tagName === 'DIV');
    assert.ok(content);
    assert.match(content.textContent, /כותרת <b>not html<\/b>/);
    assert.match(content.textContent, /תיאור/);
    assert.match(content.textContent, /קטגוריה/);
    assert.equal(content.textContent.includes('rtl-art-001'), false);
    const facts = all.find((node) => node.className === 'storefront-preview-facts');
    assert.ok(facts);
    assert.equal(facts.dir, 'ltr');
    assert.equal(facts.lang, '');
    assert.equal(/[\u202a-\u202e\u2066-\u2069]/.test(facts.textContent), false);
    const operations = all.find((node) => node.className === 'storefront-workflow-actions');
    assert.ok(operations);
    assert.equal(operations.dir, 'ltr');
    const submit = previewNodes(operations).find((node) => node.tagName === 'BUTTON' && node.textContent === 'Submit for review');
    assert.ok(submit);
    submit.click();
    assert.equal(commands.length, 1);
    assert.equal(commands[0].commandContext.membership_id, 'rtl-member-001');
    const figure = all.find((node) => node.tagName === 'FIGURE' && node.lang === 'he');
    assert.equal(figure.dir, 'auto');
    assert.match(figure.textContent, /כיתוב/);
    const captionFacts = previewNodes(figure).find((node) => node.dir === 'ltr' && node.textContent.includes('Version 3'));
    assert.ok(captionFacts);
    const unsafe = all.find((node) => node.textContent.includes('Unsafe direction') && node.tagName === 'DIV');
    assert.equal(unsafe.lang, '');
    assert.equal(unsafe.dir, '');
    assert.equal(all.some((node) => node.lang === 'he"><img' || node.dir.includes('\u202e') || node.dir === 'sideways'), false);
    assert.equal(previewSurface(container).includes('rtl-approval'), false);
    assert.equal(previewSurface(container).includes('rtl-member-001'), false);
    assert.equal(previewSurface(container).includes('a'.repeat(64)), false);
    assert.deepEqual(images, ['/api/admin/media/rtlmedia0001/display', '/api/admin/media/badmedia0001/display']);
  } finally {
    globalThis.document = previous;
  }
});

function commandContext(state = 'DRAFT', version = 3) {
  return {
    membership_id: 'member:123456',
    expected_state: state,
    expected_content_version: version,
    expected_content_hash: 'c'.repeat(64),
    expected_seo_version: 5,
    expected_seo_hash: 'e'.repeat(64),
    artwork_revision_id: 'revision:123456',
    artwork_revision_hash: 'd'.repeat(64)
  };
}

function commandItem(state = 'DRAFT', version = 3, context = commandContext(state, version)) {
  return {publication_state: state, content_version: version, command_context: context};
}

const ownerPayload = Object.freeze({owner_workflow_controls: true, storefront_slug: 'catholic-christian'});

function authoringContext(version = 3) {
  return {
    membership_id: 'member:authoring-123',
    expected_content_version: version,
    expected_content_hash: 'e'.repeat(64)
  };
}

function authoringItem(state = 'DRAFT', version = 3, context = authoringContext(version)) {
  return {publication_state: state, content_version: version, authoring_context: context};
}

test('membership authoring helpers fail closed for CREATE eligibility, owner route, state, and exact CAS shape', () => {
  const published = {
    id: 'artwork:authoring-123', state: 'published', dirty: false, saveState: 'saved',
    draft: {photos: [{asset_id: 'media:authoring-123', is_main: true}]}
  };
  assert.equal(artworkCanCreateMembershipDraft(published), true);
  for (const invalid of [
    {...published, id: null},
    {...published, state: 'draft'},
    {...published, state: 'PUBLISHED'},
    {...published, dirty: true},
    {...published, saveState: 'saving'},
    {...published, draft: {photos: []}},
    {...published, draft: {photos: [{asset_id: 'media:authoring-123', is_main: false}]}}
  ]) assert.equal(artworkCanCreateMembershipDraft(invalid), false);

  const valid = authoringContext();
  assert.deepEqual(membershipAuthoringContext(authoringItem(), ownerPayload), valid);
  for (const [item, payload = ownerPayload] of [
    [authoringItem('CONTENT_REVIEW')],
    [authoringItem('DRAFT', 3, null)],
    [authoringItem('DRAFT', 3, {...valid, expected_content_version: 4})],
    [authoringItem('DRAFT', 3, {...valid, expected_content_hash: 'E'.repeat(64)})],
    [authoringItem('DRAFT', 3, {...valid, unexpected: true})],
    [authoringItem(), {...ownerPayload, owner_workflow_controls: false}],
    [authoringItem(), {...ownerPayload, storefront_slug: 'constructor'}]
  ]) assert.equal(membershipAuthoringContext(item, payload), null);
});

test('membership authoring uses fixed authority, exact frozen retries, bounded responses, and explicit stale media', async () => {
  const rawDraft = {
    storefront_slug: 'owner-authoring', public_title: 'Owner title', public_description: '',
    taxonomy_label: null, offered_for_sale: false, locale: 'en', direction: 'ltr',
    media: [{asset_id: 'media:authoring-123', alt: '', locale: 'en', direction: 'ltr', position: 0, is_primary: true}]
  };
  const path = membershipAuthoringPath('catholic-christian', 'CREATE');
  const body = createMembershipAuthoringBody('CREATE', {artwork_id: 'artwork:authoring-123'}, 'request:authoring-123', rawDraft);
  assert.equal(path, '/api/admin/storefronts/catholic-christian/catalog-memberships');
  assert.deepEqual(Object.keys(body).sort(), [
    'artwork_id', 'direction', 'locale', 'media', 'offered_for_sale', 'public_description',
    'public_title', 'request_id', 'storefront_slug', 'taxonomy_label'
  ]);
  const calls = [];
  const manager = createMembershipAuthoringAttemptManager(async (requestPath, method, requestBody) => {
    calls.push({requestPath, method, requestBody});
    if (calls.length === 1) throw new Error('network result unknown');
  });
  assert.deepEqual(await manager.submit({path, method: 'POST', body}), {kind: 'ambiguous', status: 0});
  assert.deepEqual(await manager.submit(), {kind: 'success'});
  assert.equal(calls[0].requestPath, calls[1].requestPath);
  assert.equal(calls[0].method, calls[1].method);
  assert.strictEqual(calls[0].requestBody, calls[1].requestBody);
  assert.equal(membershipAuthoringResultDisposition('unauthorized').close, true);
  for (const kind of ['conflict', 'unready']) {
    assert.equal(membershipAuthoringResultDisposition(kind).refresh, true);
    assert.equal(membershipAuthoringResultDisposition(kind).no_override, true);
  }

  const options = membershipAuthoringMediaOptions({
    draft: {...rawDraft, media: [...rawDraft.media, {asset_id: 'media:stale-999', alt: 'Stale', locale: 'en', direction: 'ltr', position: 1, is_primary: false}]},
    availableMedia: [{asset_id: 'media:authoring-123', alt: '', locale: 'en', direction: 'ltr', position: 0, is_primary: true}]
  });
  const stale = options.find((option) => option.asset_id === 'media:stale-999');
  assert.equal(stale.available, false);
  assert.equal(stale.selected, false);
  assert.equal(stale.was_selected, true);
});

test('publication state mapping is exact and all other states remain actionless', () => {
  const expected = new Map([
    ['DRAFT', ['SUBMIT_REVIEW']],
    ['CHANGES_REQUIRED', ['SUBMIT_REVIEW']],
    ['CONTENT_REVIEW', ['APPROVE', 'CHANGES_REQUIRED', 'REJECT']],
    ['APPROVED', ['CATALOG_APPROVE']],
    ['CATALOG_APPROVED', ['PUBLISH']],
    ['PUBLISHED', ['UNPUBLISH']],
    ['REJECTED', []],
    ['UNPUBLISHED', ['REPUBLISH']],
    ['ARCHIVED', []],
    ['UNKNOWN', []],
    ['constructor', []],
    ['toString', []],
    ['__proto__', []]
  ]);
  for (const [state, actions] of expected) assert.deepEqual(publicationActionsFor(commandItem(state), ownerPayload), actions, state);
});

test('publication controls fail closed for missing, malformed, extra, or inconsistent context', () => {
  const valid = commandContext();
  assert.deepEqual(publicationActionsFor(commandItem(), {...ownerPayload, owner_workflow_controls: false}), []);
  assert.deepEqual(publicationActionsFor(commandItem(), {...ownerPayload, storefront_slug: 'other'}), []);
  assert.deepEqual(publicationActionsFor(commandItem(), {...ownerPayload, storefront_slug: 'toString'}), []);
  assert.deepEqual(publicationActionsFor(commandItem('DRAFT', 3, null), ownerPayload), []);
  assert.deepEqual(publicationActionsFor(commandItem('DRAFT', 3, {...valid, expected_state: 'CONTENT_REVIEW'}), ownerPayload), []);
  assert.deepEqual(publicationActionsFor(commandItem('DRAFT', 3, {...valid, expected_content_version: 4}), ownerPayload), []);
  assert.deepEqual(publicationActionsFor(commandItem('DRAFT', 3, {...valid, unexpected_authority: true}), ownerPayload), []);
  assert.deepEqual(publicationActionsFor(commandItem('DRAFT', 3, {...valid, membership_id: 'short'}), ownerPayload), []);
  assert.deepEqual(publicationActionsFor(commandItem('DRAFT', 3, {...valid, expected_content_hash: 'x'.repeat(63)}), ownerPayload), []);
  assert.deepEqual(publicationActionsFor(commandItem('DRAFT', 3, {...valid, artwork_revision_hash: 'bad hash value'}), ownerPayload), []);
});

test('inherited object names remain actionless and use bounded operational labels', () => {
  const previous = globalThis.document;
  globalThis.document = {createElement: (tag) => new PreviewNode(tag)};
  try {
    for (const state of ['constructor', 'toString', '__proto__']) {
      const container = new PreviewNode('div');
      renderStorefrontPreview(container, {
        ...ownerPayload,
        items: [{
          public_title: 'Prototype edge', publication_state: state, content_version: 3,
          command_context: commandContext(state), media: []
        }]
      }, {loadImage: () => {}, onCommand: () => assert.fail('must remain actionless')});
      assert.equal(container.textContent.includes(state), false);
      assert.equal(container.textContent.includes('Unknown state'), true);
      assert.equal(container.textContent.includes('[native code]'), false);
      assert.equal(previewNodes(container).some((node) => node.className === 'storefront-workflow-actions'), false);
    }
  } finally {
    globalThis.document = previous;
  }
});

test('renderer callback retains opaque context identity without placing context or approval values in the DOM', () => {
  const previous = globalThis.document;
  globalThis.document = {createElement: (tag) => new PreviewNode(tag)};
  try {
    const context = commandContext('CONTENT_REVIEW', 7);
    const commands = [];
    const container = new PreviewNode('div');
    renderStorefrontPreview(container, {
      ...ownerPayload,
      items: [{
        public_title: 'שלום', public_description: 'תיאור', taxonomy_label: 'אמנות',
        locale: 'he', direction: 'rtl', publication_state: 'CONTENT_REVIEW',
        content_version: 7, offered_for_sale: false, approval_present: true,
        approval_ref: 'approval-secret-value', stable_id: 'stable-secret-value',
        command_context: context, media: []
      }]
    }, {loadImage: () => {}, onCommand: (command, button) => commands.push({command, button})});
    const approve = previewNodes(container).find((node) => node.tagName === 'BUTTON' && node.textContent === 'Approve content');
    assert.ok(approve);
    approve.click();
    assert.equal(commands.length, 1);
    assert.equal(commands[0].command.commandContext, context);
    assert.equal(commands[0].button, approve);
    const surface = previewSurface(container);
    for (const secret of [
      context.membership_id, context.expected_content_hash,
      context.artwork_revision_id, context.artwork_revision_hash,
      'approval-secret-value', 'stable-secret-value'
    ]) assert.equal(surface.includes(secret), false, secret);
    const operations = previewNodes(container).find((node) => node.className === 'storefront-workflow-actions');
    assert.equal(operations.dir, 'ltr');
    const localized = previewNodes(container).find((node) => node.tagName === 'DIV' && node.lang === 'he');
    assert.equal(localized.dir, 'rtl');
  } finally {
    globalThis.document = previous;
  }
});

test('renderer exposes editable SEO summary without placing hashes or binding authority in the DOM', () => {
  const previous = globalThis.document;
  globalThis.document = {createElement: (tag) => new PreviewNode(tag)};
  try {
    const edits = [];
    const container = new PreviewNode('div');
    const contentHash = '7'.repeat(64);
    const seoHash = '8'.repeat(64);
    renderStorefrontPreview(container, {
      ...ownerPayload,
      items: [{
        public_title: 'כותרת חברות', public_description: 'תיאור חברות', taxonomy_label: 'אמנות',
        locale: 'he', direction: 'rtl', publication_state: 'DRAFT', content_version: 3,
        storefront_slug: 'exact-membership', offered_for_sale: false, approval_present: false, media: [],
        seo_context: {
          membership_id: 'membership:seo:0001', expected_membership_content_version: 3,
          expected_membership_content_hash: contentHash, expected_seo_version: 2, expected_seo_hash: seoHash
        },
        seo_snapshot: {
          membership_content_version: 3, membership_content_hash: contentHash,
          seo_version: 2, seo_hash: seoHash, seo_title: 'חיפוש מדויק', meta_description: 'תיאור חיפוש מדויק'
        },
        seo_binding: null,
        seo_readiness: {editable: true, ready: false},
        canonical_url: 'https://nyahsark.com/catholic/artwork.html?id=exact-membership'
      }]
    }, {loadImage: () => {}, onSeo: (command, button) => edits.push({command, button})});
    const section = previewNodes(container).find((node) => node.className === 'storefront-seo-actions');
    assert.ok(section);
    assert.equal(section.dir, 'ltr');
    const searchPreview = previewNodes(section).find((node) => node.className === 'storefront-seo-search-preview');
    assert.equal(searchPreview.lang, 'he');
    assert.equal(searchPreview.dir, 'rtl');
    const edit = previewNodes(section).find((node) => node.tagName === 'BUTTON' && node.textContent === 'Edit SEO metadata');
    assert.ok(edit);
    edit.click();
    assert.equal(edits.length, 1);
    assert.equal(edits[0].button, edit);
    assert.equal(edits[0].command.context.expected_seo_version, 2);
    const surface = previewSurface(container);
    for (const secret of [contentHash, seoHash, 'membership:seo:0001']) assert.equal(surface.includes(secret), false, secret);
    assert.match(surface, /SEO version 2/);
    assert.match(surface, /Canonical URL: https:\/\/nyahsark\.com\/catholic\/artwork\.html\?id=exact-membership/);
  } finally {
    globalThis.document = previous;
  }
});

test('publication paths use a fixed two-route allowlist and bodies contain only exact snake-case authority', () => {
  const context = commandContext('CONTENT_REVIEW', 7);
  const catholic = publicationCommandPath('catholic-christian', context.membership_id);
  const hebrew = publicationCommandPath('hebrew-jewish', context.membership_id);
  assert.equal(catholic, '/api/admin/storefronts/catholic-christian/memberships/member%3A123456/publication-commands');
  assert.equal(hebrew, '/api/admin/storefronts/hebrew-jewish/memberships/member%3A123456/publication-commands');
  assert.equal(publicationCommandPath('catholic', context.membership_id), '');
  for (const inherited of ['constructor', 'toString', '__proto__']) assert.equal(publicationCommandPath(inherited, context.membership_id), '');
  assert.equal(publicationCommandPath('catholic-christian', 'bad/id/value'), '');
  const requestId = '00000000-0000-4000-8000-000000000000';
  const body = createPublicationCommandBody('APPROVE', context, requestId, {
    note: '  Owner reviewed this exact content.  ',
    approval_ref: '  owner-approval-2026  '
  });
  assert.deepEqual(body, {
    request_id: requestId,
    action: 'APPROVE',
    expected_state: 'CONTENT_REVIEW',
    expected_content_version: 7,
    expected_content_hash: context.expected_content_hash,
    expected_seo_version: context.expected_seo_version,
    expected_seo_hash: context.expected_seo_hash,
    artwork_revision_id: context.artwork_revision_id,
    artwork_revision_hash: context.artwork_revision_hash,
    note: 'Owner reviewed this exact content.',
    approval_ref: 'owner-approval-2026'
  });
  for (const forbidden of ['storefront', 'storefront_key', 'membership_id', 'target', 'target_state', 'request_hash']) {
    assert.equal(forbidden in body, false, forbidden);
  }
  const draftContext = commandContext('DRAFT', 2);
  const optional = createPublicationCommandBody('SUBMIT_REVIEW', draftContext, requestId, {note: 'must be omitted', approval_ref: 'must be omitted'});
  assert.deepEqual(Object.keys(optional), [
    'request_id', 'action', 'expected_state', 'expected_content_version',
    'expected_content_hash', 'artwork_revision_id', 'artwork_revision_hash',
    'expected_seo_version', 'expected_seo_hash'
  ]);
  assert.equal(createPublicationCommandBody('PUBLISH', draftContext, requestId), null);
  const republishContext = commandContext('UNPUBLISHED', 8);
  const republish = createPublicationCommandBody('REPUBLISH', republishContext, requestId);
  assert.deepEqual(republish, {
    request_id: requestId,
    action: 'REPUBLISH',
    expected_state: 'UNPUBLISHED',
    expected_content_version: 8,
    expected_content_hash: republishContext.expected_content_hash,
    artwork_revision_id: republishContext.artwork_revision_id,
    artwork_revision_hash: republishContext.artwork_revision_hash,
    expected_seo_version: republishContext.expected_seo_version,
    expected_seo_hash: republishContext.expected_seo_hash
  });
  for (const forbidden of ['storefront', 'storefront_key', 'membership_id', 'target_state', 'binding_id']) {
    assert.equal(Object.hasOwn(republish, forbidden), false, forbidden);
  }
  for (const inherited of ['constructor', 'toString', '__proto__']) assert.equal(createPublicationCommandBody(inherited, context, requestId), null);
});

test('publication confirmation field rules and validation match each action', () => {
  for (const action of ['SUBMIT_REVIEW', 'CATALOG_APPROVE', 'PUBLISH', 'REPUBLISH', 'UNPUBLISH']) {
    const rules = publicationFieldRules(action);
    assert.equal(rules.confirmation_required, true);
    assert.equal(rules.note, false);
    assert.equal(rules.approval, false);
  }
  for (const action of ['CHANGES_REQUIRED', 'REJECT']) {
    const rules = publicationFieldRules(action);
    assert.equal(rules.note_required, true);
    assert.equal(rules.note_min, 8);
    assert.equal(rules.note_max, 2000);
    assert.equal(rules.approval, false);
  }
  const approve = publicationFieldRules('APPROVE');
  assert.equal(approve.note_required, true);
  assert.equal(approve.approval_required, true);
  assert.equal(approve.approval_min, 8);
  assert.equal(approve.approval_max, 160);
  for (const inherited of ['constructor', 'toString', '__proto__']) assert.equal(publicationFieldRules(inherited).confirmation_required, false);
  assert.equal(validatePublicationFields('PUBLISH', {confirmed: false}).field, 'confirmation');
  assert.equal(validatePublicationFields('REJECT', {confirmed: true, note: 'short'}).field, 'note');
  assert.equal(validatePublicationFields('APPROVE', {confirmed: true, note: 'Long enough note', approval_ref: 'line\nbreak'}).field, 'approval_ref');
  assert.deepEqual(validatePublicationFields('APPROVE', {
    confirmed: true, note: '  Complete owner review.  ', approval_ref: '  approval-123  '
  }), {valid: true, note: 'Complete owner review.', approval_ref: 'approval-123'});
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  assert.match(html, /id="storefront-command-approval"[^>]*dir="ltr"[^>]*autocomplete="off"[^>]*spellcheck="false"/);
  assert.match(html, /id="storefront-command-note"[^>]*minlength="8"[^>]*maxlength="2000"[^>]*disabled/);
});

test('a busy publication attempt suppresses double submit', async () => {
  const pending = deferred();
  const calls = [];
  const manager = createPublicationAttemptManager(async (...args) => {
    calls.push(args);
    return pending.promise;
  });
  const attempt = {path: '/fixed', body: {request_id: 'request-one'}};
  const first = manager.submit(attempt);
  const second = await manager.submit({path: '/different', body: {request_id: 'request-two'}});
  assert.equal(second.kind, 'busy');
  assert.equal(calls.length, 1);
  pending.resolve({ok: true});
  assert.equal((await first).kind, 'success');
  assert.equal(manager.attempt, null);
});

test('ambiguous publication retry preserves the exact frozen path and body', async () => {
  const calls = [];
  const manager = createPublicationAttemptManager(async (...args) => {
    calls.push(args);
    if (calls.length === 1) throw new Error('secret network diagnostics');
    return {ok: true};
  });
  const sourceBody = {request_id: 'request-frozen', action: 'PUBLISH'};
  const first = await manager.submit({path: '/fixed/path', body: sourceBody});
  assert.deepEqual(first, {kind: 'ambiguous', status: 0});
  assert.equal(manager.ambiguous, true);
  assert.ok(Object.isFrozen(manager.attempt));
  assert.ok(Object.isFrozen(manager.attempt.body));
  sourceBody.request_id = 'mutated-outside';
  const retry = await manager.submit({path: '/attacker/path', body: {request_id: 'attacker'}});
  assert.equal(retry.kind, 'success');
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], '/fixed/path');
  assert.equal(calls[1][0], '/fixed/path');
  assert.equal(calls[0][2], calls[1][2]);
  assert.equal(calls[1][2].request_id, 'request-frozen');
});

test('a 5xx retry also reuses the exact frozen request', async () => {
  const calls = [];
  const manager = createPublicationAttemptManager(async (...args) => {
    calls.push(args);
    if (calls.length === 1) {
      const error = new Error('unsafe upstream body');
      error.status = 503;
      error.details = {request_id: 'must-not-render'};
      throw error;
    }
    return {ok: true};
  });
  assert.equal((await manager.submit({path: '/frozen/5xx', body: {request_id: 'request-503'}})).kind, 'ambiguous');
  assert.equal((await manager.submit()).kind, 'success');
  assert.equal(calls[0][0], calls[1][0]);
  assert.equal(calls[0][2], calls[1][2]);
  assert.equal(calls[1][2].request_id, 'request-503');
});

test('publication attempt status branches are bounded and never return server detail', async () => {
  const cases = [
    [400, 'correction', false], [401, 'unauthorized', false], [403, 'unauthorized', false],
    [409, 'conflict', false], [422, 'unready', false], [500, 'ambiguous', true], [503, 'ambiguous', true]
  ];
  for (const [status, kind, retained] of cases) {
    const manager = createPublicationAttemptManager(async () => {
      const error = new Error(`server secret ${status}`);
      error.status = status;
      error.details = {hash: 'never expose this hash'};
      throw error;
    });
    const result = await manager.submit({path: '/fixed', body: {request_id: `request-${status}`}});
    assert.deepEqual(result, {kind, status});
    assert.equal(Boolean(manager.attempt), retained, String(status));
    assert.equal(JSON.stringify(result).includes('server secret'), false);
    assert.equal(JSON.stringify(result).includes('never expose'), false);
  }
});

test('publication controller dispositions enforce close, refresh, correction, and ambiguous locks', () => {
  assert.deepEqual(publicationResultDisposition('success'), {
    mode: 'complete', close: true, refresh: true, lock_fields: false, prevent_navigation: false
  });
  assert.deepEqual(publicationResultDisposition('correction'), {
    mode: 'correction', close: false, refresh: false, lock_fields: false,
    prevent_navigation: false, new_request: true
  });
  const ambiguous = publicationResultDisposition('ambiguous');
  assert.deepEqual(ambiguous, {
    mode: 'ambiguous', close: false, refresh: false, lock_fields: true,
    prevent_navigation: true, retry_same_request: true, abandon: true
  });
  for (const kind of ['conflict', 'unready', 'failed']) {
    const disposition = publicationResultDisposition(kind);
    assert.equal(disposition.mode, 'refresh');
    assert.equal(disposition.close, true);
    assert.equal(disposition.refresh, true);
    assert.equal(disposition.no_override, true);
  }
  const unauthorized = publicationResultDisposition('unauthorized');
  assert.equal(unauthorized.mode, 'unauthorized');
  assert.equal(unauthorized.close, true);
  assert.equal(unauthorized.refresh, false);
  for (const inherited of ['constructor', 'toString', '__proto__']) {
    assert.equal(publicationResultDisposition(inherited).mode, 'refresh');
  }
});

test('a definitive 400 permits correction only through a newly frozen request', async () => {
  const sent = [];
  const manager = createPublicationAttemptManager(async (...args) => {
    sent.push(args);
    const error = new Error('invalid');
    error.status = 400;
    throw error;
  });
  assert.equal((await manager.submit({path: '/fixed', body: {request_id: 'request-old'}})).kind, 'correction');
  assert.equal(manager.attempt, null);
  assert.equal((await manager.submit({path: '/fixed', body: {request_id: 'request-new'}})).kind, 'correction');
  assert.equal(sent[0][2].request_id, 'request-old');
  assert.equal(sent[1][2].request_id, 'request-new');
  assert.notEqual(sent[0][2], sent[1][2]);
});

test('owner publication UI does not add reviewer identities, grants, or auth controls', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('./storefront-preview.js', import.meta.url), 'utf8');
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const workflow = `${html}\n${preview}\n${admin.slice(admin.indexOf('const storefrontPreview'), admin.indexOf("$('#catalog-controls')"))}`;
  assert.doesNotMatch(workflow, /commerce_storefront_grants|SARAH_AUTH_SUB|claims\.sub|reviewer[_-](?:signin|login|email|subject)|grant[_-]reviewer/i);
  assert.doesNotMatch(html, /name=["'](?:role|reviewer|permission|subject)["']/i);
  assert.match(admin, /hasDirtyCards\(\) \|\| publicationNavigationBlocked\(\)/);
  assert.match(admin, /event\.target !== \$\('#storefront-command-dialog'\)/);
  assert.match(admin, /publicationAttempts\.busy \|\| !publicationAttempts\.ambiguous/);
});

