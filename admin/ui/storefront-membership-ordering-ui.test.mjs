import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  createStorefrontMembershipOrderBody,
  createStorefrontMembershipOrderingAttemptManager,
  moveStorefrontMembershipOrder,
  storefrontMembershipOrderPaths,
  storefrontMembershipOrderingResultDisposition,
  validateStorefrontMembershipOrderPage,
  validateStorefrontMembershipOrderingFields
} from './storefront-preview.js';

const REQUEST_ID = '00000000-0000-4000-8000-000000000011';

function manifestItem(position, overrides = {}) {
  return {
    membership_id: `membership:ordering:${String(position).padStart(4, '0')}`,
    store_position: position,
    storefront_slug: `membership-${position}`,
    public_title: `Membership ${position}`,
    publication_state: 'PUBLISHED',
    locale: 'en',
    direction: 'ltr',
    ...overrides
  };
}

function manifest(overrides = {}) {
  return {
    storefront_slug: 'catholic-christian',
    storefront_key: 'CATHOLIC_CHRISTIAN',
    order_version: 12,
    page: 1,
    page_size: 100,
    total: 2,
    pages: 1,
    items: [
      {
        membership_id: 'membership:ordering:0001', store_position: 1,
        storefront_slug: 'first-membership', public_title: 'First membership',
        publication_state: 'PUBLISHED', locale: 'en', direction: 'ltr'
      },
      {
        membership_id: 'membership:ordering:0002', store_position: 2,
        storefront_slug: 'second-membership', public_title: 'חברות שנייה',
        publication_state: 'ARCHIVED', locale: 'he', direction: 'rtl'
      }
    ],
    ...overrides
  };
}

test('membership ordering uses only the two fixed manifest and command route pairs', () => {
  assert.deepEqual(storefrontMembershipOrderPaths('catholic-christian'), {
    manifest: '/api/admin/storefronts/catholic-christian/membership-order',
    command: '/api/admin/storefronts/catholic-christian/membership-order-commands'
  });
  assert.deepEqual(storefrontMembershipOrderPaths('hebrew-jewish'), {
    manifest: '/api/admin/storefronts/hebrew-jewish/membership-order',
    command: '/api/admin/storefronts/hebrew-jewish/membership-order-commands'
  });
  for (const slug of ['catholic', 'CATHOLIC_CHRISTIAN', 'constructor', 'toString', '__proto__', '']) {
    assert.equal(storefrontMembershipOrderPaths(slug), null, slug);
  }
});

test('version-pinned manifest pages validate exact route scope, rank, state, and bidi metadata', () => {
  const page = validateStorefrontMembershipOrderPage(manifest(), 'catholic-christian', 1, 12);
  assert.ok(page);
  assert.equal(page.order_version, 12);
  assert.equal(page.items[1].store_position, 2);
  assert.equal(page.items[1].locale, 'he');
  assert.equal(page.items[1].direction, 'rtl');
  assert.equal(Object.isFrozen(page.items), true);
  assert.equal(Object.isFrozen(page.items[0]), true);
  assert.equal(validateStorefrontMembershipOrderPage(manifest(), 'hebrew-jewish', 1, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest(), 'catholic-christian', 2, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest(), 'catholic-christian', 1, 13), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({storefront_key: 'HEBREW_JEWISH'}), 'catholic-christian', 1, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({items: [manifest().items[1], manifest().items[0]]}), 'catholic-christian', 1, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({items: [{...manifest().items[0], direction: 'sideways'}, manifest().items[1]]}), 'catholic-christian', 1, 12), null);
  const inherited = Object.create(manifest());
  assert.equal(validateStorefrontMembershipOrderPage(inherited, 'catholic-christian', 1, 12), null);
});

test('manifest metadata is finite, exact, and complete before the loader can expand pagination', () => {
  assert.equal(validateStorefrontMembershipOrderPage(manifest({page_size: 99}), 'catholic-christian', 1, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({pages: 2}), 'catholic-christian', 1, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({total: 0, pages: 1, items: []}), 'catholic-christian', 1, 12)?.items.length, 0);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({total: 0, pages: 2, items: []}), 'catholic-christian', 1, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({total: 0, pages: 1, items: [manifestItem(1)]}), 'catholic-christian', 1, 12), null);

  const firstHundred = Array.from({length: 100}, (_, index) => manifestItem(index + 1));
  const shortIntermediate = firstHundred.slice(0, 99);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({total: 150, pages: 2, items: shortIntermediate}), 'catholic-christian', 1, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({total: 150, pages: 2, items: firstHundred}), 'catholic-christian', 1, 12)?.items.length, 100);

  const finalFifty = Array.from({length: 50}, (_, index) => manifestItem(index + 101));
  assert.equal(validateStorefrontMembershipOrderPage(manifest({page: 2, total: 150, pages: 2, items: finalFifty}), 'catholic-christian', 2, 12)?.items.length, 50);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({page: 2, total: 150, pages: 2, items: finalFifty.slice(0, 49)}), 'catholic-christian', 2, 12), null);
  assert.equal(validateStorefrontMembershipOrderPage(manifest({total: 5001, pages: 51, items: firstHundred}), 'catholic-christian', 1, 12), null);
});

test('cross-page staging retains every membership and creates one complete exact permutation', () => {
  const items = Array.from({length: 12}, (_, index) => Object.freeze({membership_id: `membership:ordering:${String(index + 1).padStart(4, '0')}`}));
  const moved = moveStorefrontMembershipOrder(items, 11, 0);
  assert.equal(moved.length, 12);
  assert.equal(moved[0].membership_id, 'membership:ordering:0012');
  assert.equal(new Set(moved.map((item) => item.membership_id)).size, 12);
  assert.deepEqual(moved.slice(1).map((item) => item.membership_id), items.slice(0, 11).map((item) => item.membership_id));
  assert.equal(moveStorefrontMembershipOrder(items, 12, 0), null);
  assert.equal(moveStorefrontMembershipOrder(items, 0, -1), null);
});

test('ordering body contains only exact CAS, complete IDs, request identity, and normalized note', () => {
  const ids = ['membership:ordering:0002', 'membership:ordering:0001'];
  const body = createStorefrontMembershipOrderBody(12, ids, REQUEST_ID, {note: '  Owner complete reorder.  '});
  assert.deepEqual(body, {
    request_id: REQUEST_ID,
    expected_version: 12,
    ordered_membership_ids: ids,
    note: 'Owner complete reorder.'
  });
  assert.deepEqual(Object.keys(body).sort(), ['expected_version', 'note', 'ordered_membership_ids', 'request_id']);
  for (const forbidden of ['storefront', 'storefront_id', 'storefront_key', 'moves', 'actor', 'approval_ref']) {
    assert.equal(Object.hasOwn(body, forbidden), false, forbidden);
  }
  assert.equal(createStorefrontMembershipOrderBody(12, [ids[0], ids[0]], REQUEST_ID, {note: 'Long enough note'}), null);
  assert.equal(createStorefrontMembershipOrderBody(12, Array.from({length: 5001}, (_, index) => `membership:ordering:${String(index).padStart(4, '0')}`), REQUEST_ID, {note: 'Long enough note'}), null);
  assert.equal(createStorefrontMembershipOrderBody(-1, ids, REQUEST_ID, {note: 'Long enough note'}), null);
  assert.equal(createStorefrontMembershipOrderBody(12, ids, 'bad/id', {note: 'Long enough note'}), null);
});

test('ordering audit note confirmation and Unicode code-point bounds fail closed', () => {
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: false, note: 'Long enough note'}).field, 'confirmation');
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: true, note: 'short'}).field, 'note');
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: true, note: '😀'.repeat(4)}).field, 'note');
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: true, note: '😀'.repeat(8)}).valid, true);
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: true, note: '😀'.repeat(2000)}).valid, true);
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: true, note: '😀'.repeat(2001)}).field, 'note');
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: true, note: 'valid note\u202e'}).field, 'note');
  const inherited = Object.create({confirmed: true, note: 'Long enough note'});
  assert.equal(validateStorefrontMembershipOrderingFields(inherited).field, 'confirmation');
});

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return {promise, resolve};
}

test('busy reorder suppression and ambiguous retry preserve the same deeply frozen complete request', async () => {
  const ids = ['membership:ordering:0002', 'membership:ordering:0001'];
  const body = createStorefrontMembershipOrderBody(12, ids, REQUEST_ID, {note: 'Owner complete reorder.'});
  const path = storefrontMembershipOrderPaths('catholic-christian').command;
  const pending = deferred();
  const busyCalls = [];
  const busyManager = createStorefrontMembershipOrderingAttemptManager(async (...args) => {
    busyCalls.push(args);
    await pending.promise;
  });
  const first = busyManager.submit({path, body});
  assert.equal((await busyManager.submit({path, body})).kind, 'busy');
  assert.equal(busyCalls.length, 1);
  pending.resolve();
  assert.equal((await first).kind, 'success');

  const calls = [];
  const manager = createStorefrontMembershipOrderingAttemptManager(async (...args) => {
    calls.push(args);
    if (calls.length === 1) throw new Error('private network detail');
  });
  assert.equal((await manager.submit({path, body})).kind, 'ambiguous');
  assert.equal(Object.isFrozen(manager.attempt), true);
  assert.equal(Object.isFrozen(manager.attempt.body), true);
  assert.equal(Object.isFrozen(manager.attempt.body.ordered_membership_ids), true);
  assert.equal((await manager.submit()).kind, 'success');
  assert.equal(calls[0][0], calls[1][0]);
  assert.equal(calls[0][2], calls[1][2]);
  assert.equal(calls[1][2].request_id, REQUEST_ID);
});

test('ordering result dispositions lock ambiguity, refresh conflicts, and close authorization denial', () => {
  assert.equal(storefrontMembershipOrderingResultDisposition('ambiguous').prevent_navigation, true);
  assert.equal(storefrontMembershipOrderingResultDisposition('ambiguous').retry_same_request, true);
  assert.equal(storefrontMembershipOrderingResultDisposition('conflict').no_override, true);
  assert.equal(storefrontMembershipOrderingResultDisposition('unauthorized').close, true);
});

test('owner ordering dialog loads all pinned pages and remains separate from legacy artwork order', () => {
  const html = readFileSync(new URL('./admin.html', import.meta.url), 'utf8');
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('./storefront-preview.js', import.meta.url), 'utf8');
  const dialog = html.slice(html.indexOf('<dialog id="storefront-ordering-dialog"'), html.indexOf('<datalist id="category-options"'));
  const controller = admin.slice(admin.indexOf('const STOREFRONT_ORDER_MANIFEST_PAGE_SIZE'), admin.indexOf('async function loadStorefrontPreview'));
  assert.match(html, /id="order-heading">Legacy artwork order</);
  assert.match(html, /Save Legacy Artwork Order/);
  assert.match(dialog, /aria-labelledby="storefront-ordering-heading"/);
  assert.match(dialog, /aria-describedby="storefront-ordering-help"/);
  assert.match(dialog, /complete version-pinned membership manifest loads before editing/i);
  assert.match(dialog, /Draft, unpublished, and archived memberships retain positions/);
  assert.match(dialog, /id="storefront-ordering-note"[^>]*minlength="8"[^>]*maxlength="4000"[^>]*required/);
  assert.match(dialog, /8–2000 Unicode characters/);
  assert.match(dialog, /id="storefront-ordering-confirm"[^>]*required/);
  assert.match(dialog, /id="storefront-ordering-status"[^>]*aria-live="assertive"/);
  assert.match(dialog, /id="storefront-ordering-reload"[^>]*hidden/);
  assert.match(controller, /for \(let page = 1; page <= pages; page \+= 1\)/);
  assert.match(controller, /normalized\.page_size !== STOREFRONT_ORDER_MANIFEST_PAGE_SIZE/);
  assert.match(controller, /normalized\.pages > 50/);
  assert.match(controller, /order_version=/);
  assert.match(controller, /item\.store_position !== items\.length \+ 1/);
  assert.match(controller, /createStorefrontMembershipOrderBody/);
  assert.match(controller, /Retrying the exact same complete reorder request/);
  assert.match(controller, /result\.status === 413/);
  assert.match(controller, /total > 5000/);
  assert.match(controller, /Nothing was truncated or saved/);
  assert.match(controller, /error\?\.status === 409/);
  assert.match(controller, /event\.altKey/);
  assert.match(controller, /ArrowUp: index - 1, ArrowDown: index \+ 1, Home: 0, End: length - 1/);
  assert.doesNotMatch(`${dialog}\n${controller}\n${preview}`, /innerHTML|insertAdjacentHTML/);
  assert.doesNotMatch(dialog, /storefront[_-](?:id|key)|actor|approval[_-]ref|password/i);
});

test('post-save refresh failures remain truthful and locked until a complete manifest succeeds', () => {
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const controller = admin.slice(admin.indexOf('const STOREFRONT_ORDER_MANIFEST_PAGE_SIZE'), admin.indexOf('async function loadStorefrontPreview'));
  const successBranch = controller.slice(controller.indexOf("if (disposition.mode === 'complete')"), controller.indexOf("if (disposition.mode === 'ambiguous')"));
  assert.match(successBranch, /reloadStorefrontOrdering\(\{saved: true\}\)/);
  assert.doesNotMatch(successBranch, /nothing (?:was )?saved/i);
  assert.match(controller, /const verifyingSavedOrder = saved \|\| state\.savedUnverified === true/);
  assert.match(controller, /The membership order was saved, but the complete current manifest could not be verified/);
  assert.match(controller, /Editing remains disabled until a fresh complete manifest succeeds/);
  assert.match(controller, /showStorefrontOrderingMode\('unverified'\)/);
  assert.match(controller, /state\.savedUnverified = true/);
  assert.ok(controller.indexOf('if (verifyingSavedOrder)') < controller.indexOf("if (error?.status === 401 || error?.status === 403)"));
  assert.match(admin, /storefront-ordering-reload[^\n]*addEventListener[\s\S]*reloadStorefrontOrdering\(\{saved: true\}\)/);
});

test('every effective move and every correction requires a fresh confirmation', () => {
  const admin = readFileSync(new URL('./admin.js', import.meta.url), 'utf8');
  const moveController = admin.slice(admin.indexOf('function orderingMove'), admin.indexOf('function renderStorefrontOrderingList'));
  const correctionController = admin.slice(admin.indexOf("if (disposition.mode === 'correction')", admin.indexOf('async function sendStorefrontOrdering')), admin.indexOf("if (disposition.mode === 'refresh')", admin.indexOf('async function sendStorefrontOrdering')));
  assert.match(moveController, /destination === index/);
  assert.match(moveController, /storefront-ordering-confirm'\)\.checked = false/);
  assert.match(correctionController, /storefront-ordering-confirm'\)\.checked = false/);
  assert.equal(validateStorefrontMembershipOrderingFields({confirmed: false, note: 'Owner complete reorder.'}).field, 'confirmation');
});
