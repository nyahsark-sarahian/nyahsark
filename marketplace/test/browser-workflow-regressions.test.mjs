import assert from 'node:assert/strict';
import {createHash, randomBytes} from 'node:crypto';
import test from 'node:test';

import {issueSession} from '../src/auth.js';
import {taxCsv} from '../src/csv.js';
import {migrate, openDatabase} from '../src/db.js';
import {createApp} from '../src/server.js';
import {context} from './helpers.mjs';

const ORIGIN = 'http://127.0.0.1:8791';

async function browserCall(ctx, path, {method = 'GET', cookies = {}, form = null, headers = {}} = {}) {
  const requestHeaders = new Headers(headers);
  requestHeaders.set('origin', ctx.env.MARKETPLACE_ORIGIN);
  requestHeaders.set('x-local-client', 'browser-workflow-regression');
  const cookie = Object.entries(cookies).map(([name, value]) => `${name}=${value}`).join('; ');
  if (cookie) requestHeaders.set('cookie', cookie);
  let body;
  if (form) {
    requestHeaders.set('content-type', 'application/x-www-form-urlencoded');
    body = new URLSearchParams(form).toString();
  }
  const response = await ctx.app.fetch(new Request(`${ORIGIN}${path}`, {method, headers: requestHeaders, body}));
  return {
    status: response.status,
    headers: response.headers,
    text: await response.text()
  };
}

function setCookieValue(headers, name) {
  const raw = headers.get('set-cookie') || '';
  const match = raw.match(new RegExp(`(?:^|[,;]\\s*)${name}=([^;,"]+)`));
  return match?.[1] || null;
}

function assertNoScript(response) {
  assert.match(response.headers.get('content-security-policy') || '', /script-src 'none'/);
  assert.doesNotMatch(response.text, /<script\b|\son[a-z]+\s*=|javascript:/i);
}

function formForAction(html, action) {
  const marker = `<form method="post" action="${action}">`;
  const start = html.indexOf(marker);
  assert.notEqual(start, -1, `missing form for ${action}`);
  const end = html.indexOf('</form>', start);
  assert.notEqual(end, -1, `unterminated form for ${action}`);
  return html.slice(start, end + '</form>'.length);
}

function formFieldNames(formHtml) {
  return [...formHtml.matchAll(/<(?:input|select|textarea|button)\b[^>]*\bname="([^"]+)"/g)].map((match) => match[1]);
}

function hiddenValue(html, name) {
  const match = html.match(new RegExp(`<input\\b[^>]*name="${name}"[^>]*value="([^"]*)"`));
  assert.ok(match, `missing hidden field ${name}`);
  return match[1];
}

function count(sqlite, table) {
  return sqlite.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
}

function executionCounts(sqlite) {
  return Object.fromEntries([
    'inventory_reservations',
    'payment_ledger',
    'transfer_ledger',
    'refund_ledger',
    'provider_reconciliations',
    'webhook_events'
  ].map((table) => [table, count(sqlite, table)]));
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') quoted = false;
      else cell += character;
    } else if (character === '"') quoted = true;
    else if (character === ',') {
      row.push(cell);
      cell = '';
    } else if (character === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (character !== '\r') cell += character;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function isolatedNexusContext(now = 1000) {
  const sqlite = openDatabase();
  migrate(sqlite);
  sqlite.prepare("INSERT INTO users(id, subject, display_label, status, created_at) VALUES ('usr_nexus_admin', 'fixture:usr_nexus_admin', 'Synthetic Nexus Admin', 'synthetic', 0)").run();
  sqlite.prepare("INSERT INTO role_grants(id, user_id, role, created_at) VALUES ('rgr_nexus_admin', 'usr_nexus_admin', 'SUPERADMIN', 0)").run();
  sqlite.prepare("INSERT INTO mfa_status(user_id, totp_enrolled, updated_at) VALUES ('usr_nexus_admin', 1, 0)").run();
  const env = {
    EXECUTION_ENVIRONMENT: 'local',
    LOCAL_SYNTHETIC_DEMO: 'yes',
    MARKETPLACE_ORIGIN: ORIGIN,
    RATE_LIMIT: '500',
    SENSITIVE_DATA_KEY_ID: 'nexus-test',
    SENSITIVE_DATA_KEYS_JSON: JSON.stringify({'nexus-test': randomBytes(32).toString('base64')}),
    WEBHOOK_SECRET: `whsec_${randomBytes(18).toString('hex')}`
  };
  const app = createApp(sqlite, env, {now: () => now});
  const session = issueSession(sqlite, {userId: 'usr_nexus_admin', assurance: 'aal2', now});
  return {sqlite, env, app, session};
}

test('no-script two-maker cart persists canonical server lines through update, removal, re-add, and blocked checkout', async () => {
  const ctx = context();
  const originalInventory = ctx.sqlite.prepare("SELECT id, quantity_available FROM listings WHERE id IN ('lst_icon','lst_rosary') ORDER BY id").all();

  const oliveArtwork = await browserCall(ctx, '/artwork/fixture-icon');
  assert.equal(oliveArtwork.status, 200);
  assertNoScript(oliveArtwork);
  assert.match(oliveArtwork.text, /name="listing" value="lst_icon"/);

  const firstAdd = await browserCall(ctx, '/cart', {method: 'POST', form: {listing: 'lst_icon', quantity: '1'}});
  assert.equal(firstAdd.status, 200);
  assertNoScript(firstAdd);
  const cartId = setCookieValue(firstAdd.headers, 'mp_cart');
  assert.match(cartId || '', /^crt_[a-f0-9]{16}$/);
  const cookies = {mp_cart: cartId};

  const navigatedCart = await browserCall(ctx, '/cart', {cookies});
  assert.equal(navigatedCart.status, 200);
  assert.match(navigatedCart.text, /data-maker-id="mk_olive"/);
  assert.match(navigatedCart.text, /Fixture Icon/);

  const willowArtwork = await browserCall(ctx, '/artwork/fixture-rosary', {cookies});
  assert.equal(willowArtwork.status, 200);
  assertNoScript(willowArtwork);
  assert.match(willowArtwork.text, /name="listing" value="lst_rosary"/);

  const secondAdd = await browserCall(ctx, '/cart', {method: 'POST', cookies, form: {listing: 'lst_rosary', quantity: '1'}});
  assert.equal(secondAdd.status, 200);
  assertNoScript(secondAdd);
  assert.match(secondAdd.text, /data-maker-id="mk_olive"/);
  assert.match(secondAdd.text, /data-maker-id="mk_willow"/);
  assert.equal(ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM cart_lines WHERE cart_id=?').get(cartId).n, 2);

  const updated = await browserCall(ctx, '/cart', {
    method: 'POST', cookies, form: {cartAction: 'update', listing: 'lst_icon', quantity: '2'}
  });
  assert.equal(updated.status, 200);
  assert.equal(ctx.sqlite.prepare("SELECT quantity FROM cart_lines WHERE cart_id=? AND listing_id='lst_icon'").get(cartId).quantity, 2);

  const removed = await browserCall(ctx, '/cart', {
    method: 'POST', cookies, form: {cartAction: 'remove', listing: 'lst_rosary'}
  });
  assert.equal(removed.status, 200);
  assert.doesNotMatch(removed.text, /data-maker-id="mk_willow"/);
  assert.equal(ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM cart_lines WHERE cart_id=?').get(cartId).n, 1);

  const readded = await browserCall(ctx, '/cart', {
    method: 'POST', cookies, form: {listing: 'lst_rosary', quantity: '1'}
  });
  assert.equal(readded.status, 200);
  assert.match(readded.text, /data-maker-id="mk_olive"/);
  assert.match(readded.text, /data-maker-id="mk_willow"/);
  assert.match(readded.text, /name="cartAction" value="clear"/);

  const checkoutForm = formForAction(readded.text, '/checkout');
  assert.deepEqual(formFieldNames(checkoutForm), ['idempotency']);
  assert.doesNotMatch(checkoutForm, /name="(?:listing|quantity|maker|price|total)"/);
  const idempotency = hiddenValue(checkoutForm, 'idempotency');
  assert.match(idempotency, /^checkout_[a-f0-9]{16}$/);

  const beforeExecution = executionCounts(ctx.sqlite);
  const buyer = ctx.login('usr_buyer');
  const checkout = await browserCall(ctx, '/checkout', {
    method: 'POST',
    cookies: {...cookies, mp_session: buyer.token},
    form: {idempotency}
  });
  assert.equal(checkout.status, 409);
  assertNoScript(checkout);
  assert.match(checkout.text, /Checkout is not activated/);

  const attempt = ctx.sqlite.prepare('SELECT * FROM checkout_attempts WHERE idempotency_key=?').get(idempotency);
  assert.equal(attempt.status, 'blocked_checkout_gate');
  assert.equal(attempt.buyer_user_id, 'usr_buyer');
  const quote = JSON.parse(ctx.sqlite.prepare('SELECT payload_json FROM quotes WHERE id=?').get(attempt.quote_id).payload_json);
  assert.deepEqual(quote.canonicalLines, [
    {listingId: 'lst_icon', quantity: 2},
    {listingId: 'lst_rosary', quantity: 1}
  ]);
  assert.deepEqual(quote.makers.map((maker) => maker.makerId).sort(), ['mk_olive', 'mk_willow']);
  assert.equal(quote.makers.length, 2);

  const contract = JSON.parse(attempt.contract_json);
  assert.equal(contract.adapter, 'local_contract_only');
  assert.equal(contract.executed, false);
  assert.equal(contract.form['transfer_data[destination]'], undefined);
  assert.equal(Object.keys(contract.form).filter((key) => /line_items\[\d+\]\[quantity\]/.test(key)).length, 2);
  assert.deepEqual(executionCounts(ctx.sqlite), beforeExecution);
  assert.deepEqual(ctx.sqlite.prepare("SELECT id, quantity_available FROM listings WHERE id IN ('lst_icon','lst_rosary') ORDER BY id").all(), originalInventory);
  assert.equal(ctx.sqlite.prepare('SELECT status FROM carts WHERE id=?').get(cartId).status, 'checkout_blocked');
});

test('grouped nexus CSV reports exact state totals and unresolved rules while formula-like values stay inert', async () => {
  const ctx = isolatedNexusContext();
  const insertOrder = ctx.sqlite.prepare(`INSERT INTO orders(
    id, buyer_user_id, currency, merchandise_cents, shipping_cents, tax_cents, commission_cents,
    total_cents, payment_status, transfer_group, release_at, checkout_activated, created_at
  ) VALUES (?, 'usr_nexus_admin', 'USD', ?, ?, ?, 0, ?, 'pending', ?, 0, 0, -1)`);
  const insertFact = ctx.sqlite.prepare(`INSERT INTO tax_facts(
    id, order_id, state, label, taxable_cents, shipping_cents, tax_cents,
    rule_version, rule_effective_at, registration_status, currency, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 'fixture_unresolved', 'USD', -1)`);
  const add = ({id, state, merchandise, shipping, taxable, tax, label = 'synthetic'}) => {
    insertOrder.run(id, merchandise, shipping, tax, merchandise + shipping + tax, `tg_${id}`, );
    insertFact.run(`tax_${id}`, id, state, label, taxable, shipping, tax);
  };
  add({id: 'ord_nexus_ak_1', state: 'AK', merchandise: 10000, shipping: 800, taxable: 9000, tax: 720, label: '=FORMULA_FIXTURE'});
  add({id: 'ord_nexus_ak_2', state: 'AK', merchandise: 5000, shipping: 500, taxable: 4500, tax: 360});
  add({id: 'ord_nexus_al_1', state: 'AL', merchandise: 7000, shipping: 700, taxable: 6500, tax: 520});
  insertFact.run('tax_ord_nexus_ak_1_repeat', 'ord_nexus_ak_1', 'AK', 'synthetic_repeat', 9000, 800, 720);

  const response = await browserCall(ctx, '/dashboard/admin/tax.csv', {cookies: {mp_session: ctx.session.token}});
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') || '', /^text\/csv/);
  const parsed = parseCsv(response.text);
  assert.deepEqual(parsed[0], [
    'state',
    'gross_sales_cents',
    'transaction_count',
    'taxable_sales_cents',
    'shipping_cents',
    'collected_tax_cents',
    'rule_version_effective_date',
    'registration_state',
    'thresholds',
    'result',
    'disclaimer'
  ]);
  assert.equal(parsed.length, 3);
  const byState = Object.fromEntries(parsed.slice(1).map((row) => [row[0], row]));
  assert.deepEqual(byState.AK.slice(0, 6), ['AK', '16300', '2', '13500', '1300', '1080']);
  assert.deepEqual(byState.AL.slice(0, 6), ['AL', '7700', '1', '6500', '700', '520']);
  for (const state of ['AK', 'AL']) {
    assert.equal(byState[state][6], 'version=unresolved; effective_date=unresolved');
    assert.equal(byState[state][7], 'unresolved');
    assert.equal(byState[state][8], 'sales_cents=unresolved; transactions=unresolved');
    assert.equal(byState[state][9], 'unresolved');
    assert.match(byState[state][10], /^Monitoring aid only\./);
  }

  const formulaCsv = parseCsv(taxCsv([{
    state: 'CA',
    grossSalesCents: 1,
    transactionCount: 1,
    taxableSalesCents: 1,
    shippingCents: 0,
    collectedTaxCents: 0,
    result: '=1+1'
  }]));
  const resultIndex = formulaCsv[0].indexOf('result');
  assert.equal(formulaCsv[1][resultIndex], "'=1+1");
  for (const cell of formulaCsv[1]) assert.doesNotMatch(cell, /^[=+\-@\t\r]/);
});

test('synthetic maker and admin HTML workflows keep IDs actionable and consume hashed mock Connect flows without capability changes', async () => {
  const ctx = context();
  const makerSession = ctx.login('usr_olive', 'aal2');
  const makerCookies = {mp_session: makerSession.token};
  const studio = await browserCall(ctx, '/dashboard/maker', {cookies: makerCookies});
  assert.equal(studio.status, 200);
  assertNoScript(studio);
  assert.match(studio.text, /Stable listing ID: <code>lst_icon<\/code>/);
  assert.match(studio.text, /action="\/dashboard\/maker\/listings\/create"/);
  assert.match(studio.text, /name="listingState" value="draft"/);
  assert.match(studio.text, /action="\/dashboard\/maker\/fulfillments"/);
  assert.match(studio.text, /action="\/dashboard\/maker\/policy"/);
  assert.match(studio.text, /action="\/dashboard\/maker\/connect"/);

  const created = await browserCall(ctx, '/dashboard/maker/listings/create', {
    method: 'POST', cookies: makerCookies, form: {
      listingState: 'draft',
      title: 'Synthetic Regression Draft',
      slug: 'synthetic-regression-draft',
      description: 'Local regression description.',
      notes: 'Local regression notes.',
      category: 'icon',
      priceCents: '2500',
      shippingCents: '300',
      weightGrams: '200',
      lengthMm: '100',
      widthMm: '80',
      heightMm: '20',
      quantity: '0',
      rank: '999'
    }
  });
  assert.equal(created.status, 201);
  assertNoScript(created);
  const draft = ctx.sqlite.prepare("SELECT * FROM listings WHERE slug='synthetic-regression-draft'").get();
  assert.match(draft.id, /^lst_[a-f0-9]{16}$/);
  assert.equal(draft.maker_id, 'mk_olive');
  assert.equal(draft.publication_state, 'draft');
  assert.equal(draft.sale_state, 'display_only');
  assert.equal(draft.catalog_exported, 0);

  const displayOnly = await browserCall(ctx, '/dashboard/maker/listings/update', {
    method: 'POST', cookies: makerCookies, form: {listing: 'lst_icon', listingState: 'display_only'}
  });
  assert.equal(displayOnly.status, 200);
  assert.deepEqual({...ctx.sqlite.prepare("SELECT publication_state, sale_state FROM listings WHERE id='lst_icon'").get()}, {
    publication_state: 'published', sale_state: 'display_only'
  });
  const backToDraft = await browserCall(ctx, '/dashboard/maker/listings/update', {
    method: 'POST', cookies: makerCookies, form: {listing: 'lst_icon', listingState: 'draft'}
  });
  assert.equal(backToDraft.status, 200);
  assert.deepEqual({...ctx.sqlite.prepare("SELECT publication_state, sale_state FROM listings WHERE id='lst_icon'").get()}, {
    publication_state: 'draft', sale_state: 'display_only'
  });

  const suborder = ctx.sqlite.prepare("SELECT id FROM suborders WHERE maker_id='mk_olive' ORDER BY id LIMIT 1").get();
  const fulfillmentCount = count(ctx.sqlite, 'fulfillments');
  const tracking = await browserCall(ctx, '/dashboard/maker/fulfillments', {
    method: 'POST', cookies: makerCookies, form: {
      suborderId: suborder.id,
      trackingUrl: 'https://tracking.example.test/fixture/regression'
    }
  });
  assert.equal(tracking.status, 201);
  assert.equal(count(ctx.sqlite, 'fulfillments'), fulfillmentCount + 1);
  assert.ok(ctx.sqlite.prepare("SELECT id FROM fulfillments WHERE suborder_id=? AND tracking_url='https://tracking.example.test/fixture/regression'").get(suborder.id));

  const capabilityBefore = ctx.sqlite.prepare(`SELECT charges_enabled, payouts_enabled, requirements_block, provider_event_id
    FROM maker_capability_snapshots WHERE maker_id='mk_olive'
    ORDER BY provider_event_created DESC, provider_event_id DESC LIMIT 1`).get();
  const capabilityCount = ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM maker_capability_snapshots WHERE maker_id='mk_olive'").get().n;
  const started = await browserCall(ctx, '/dashboard/maker/connect', {
    method: 'POST', cookies: makerCookies, form: {adapter: 'local_mock'}
  });
  assert.equal(started.status, 303);
  const location = started.headers.get('location');
  assert.match(location || '', /^\/local\/mock-connect\?flow=[a-f0-9]{64}$/);
  const flow = new URL(location, ORIGIN).searchParams.get('flow');
  const tokenRow = ctx.sqlite.prepare('SELECT * FROM connect_onboarding_tokens ORDER BY created_at DESC, id DESC LIMIT 1').get();
  assert.equal(tokenRow.token_hash, createHash('sha256').update(flow).digest('hex'));
  assert.equal(tokenRow.lifecycle_state, 'issued');
  assert.equal(JSON.stringify(tokenRow).includes(flow), false);

  const mockPage = await browserCall(ctx, location, {cookies: makerCookies});
  assert.equal(mockPage.status, 200);
  assertNoScript(mockPage);
  assert.equal(hiddenValue(mockPage.text, 'flow'), flow);
  assert.match(mockPage.text, /name="result" value="eligible"/);
  assert.match(mockPage.text, /name="result" value="blocked"/);
  assert.doesNotMatch(mockPage.text, /connect\.stripe\.com|account_link|acct_[A-Za-z0-9]{6,}/i);

  const returned = await browserCall(ctx, '/local/mock-connect', {
    method: 'POST', cookies: makerCookies, form: {flow, result: 'eligible'}
  });
  assert.equal(returned.status, 200);
  assertNoScript(returned);
  assert.match(returned.text, /returned_without_capability_change/);
  assert.equal(ctx.sqlite.prepare('SELECT lifecycle_state FROM connect_onboarding_tokens WHERE id=?').get(tokenRow.id).lifecycle_state, 'consumed');
  assert.equal(ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM maker_capability_snapshots WHERE maker_id='mk_olive'").get().n, capabilityCount);
  assert.deepEqual(ctx.sqlite.prepare(`SELECT charges_enabled, payouts_enabled, requirements_block, provider_event_id
    FROM maker_capability_snapshots WHERE maker_id='mk_olive'
    ORDER BY provider_event_created DESC, provider_event_id DESC LIMIT 1`).get(), capabilityBefore);

  const replay = await browserCall(ctx, '/local/mock-connect', {
    method: 'POST', cookies: makerCookies, form: {flow, result: 'blocked'}
  });
  assert.equal(replay.status, 409);
  assert.match(replay.text, /onboarding_token_used/);
  assert.equal(ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM maker_capability_snapshots WHERE maker_id='mk_olive'").get().n, capabilityCount);

  const reconciliationSuborder = ctx.sqlite.prepare("SELECT id, order_id FROM suborders WHERE maker_id='mk_olive' ORDER BY id LIMIT 1").get();
  ctx.sqlite.prepare(`INSERT INTO provider_reconciliations(
    id, object_type, provider_object_id, provider_event_id, provider_event_created,
    order_id, suborder_id, related_provider_id, amount_cents, currency, destination,
    source_charge, transfer_group, cumulative_amount_cents, state, reason, details_json, created_at
  ) VALUES (
    'prc_ui_redaction', 'transfer', 'tr_ui_redaction', 'evt_ui_redaction', ?,
    ?, ?, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'manual_review', 'acct_SECRET123', '{}', ?
  )`).run(ctx.now() + 100, reconciliationSuborder.order_id, reconciliationSuborder.id, ctx.now() + 100);

  const adminSession = ctx.login('usr_admin', 'aal2');
  const adminCookies = {mp_session: adminSession.token};
  const admin = await browserCall(ctx, '/dashboard/admin', {cookies: adminCookies});
  assert.equal(admin.status, 200);
  assertNoScript(admin);
  for (const makerId of ['mk_olive', 'mk_willow', 'mk_cedar', 'mk_linen']) {
    assert.match(admin.text, new RegExp(`maker record <code>${makerId}<\\/code>`));
    assert.match(admin.text, new RegExp(`name="maker" value="${makerId}"`));
  }
  assert.match(admin.text, /Provider reconciliation: manual_review/);
  assert.match(admin.text, /Redacted reason: \[redacted\]/);
  assert.doesNotMatch(admin.text, /acct_SECRET123/);
  assert.match(admin.text, /name="idempotency" value="refund_[a-f0-9]{16}"/);

  const approved = await browserCall(ctx, '/dashboard/admin/approve', {
    method: 'POST', cookies: adminCookies, form: {maker: 'mk_cedar'}
  });
  assert.equal(approved.status, 200);
  assert.equal(ctx.sqlite.prepare("SELECT approval_state FROM maker_profiles WHERE id='mk_cedar'").get().approval_state, 'approved');
});
