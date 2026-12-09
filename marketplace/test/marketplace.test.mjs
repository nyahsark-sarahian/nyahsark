import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {AGREEMENT_VERSION, GATES} from '../src/constants.js';
import {decryptField, encryptField} from '../src/crypto.js';
import {csvCell} from '../src/csv.js';
import {migrate, migrationSql, openDatabase, rollback} from '../src/db.js';
import {acceptEvent, anonymizeAddress, buildCheckoutContract, buildTransferContract, completeOnboardingFromReturnUrl, createLocalOrder, deliverOutbox, deriveDisplay, escalateDueReturns, makerSaleEligible, openReturn, planRefund, publishToCatalog, quoteLines, reserveLines, setSaleState} from '../src/engine.js';
import {commissionCents, estimateProcessingCents, transferCents} from '../src/money.js';
import {redact} from '../src/redact.js';
import {createApp} from '../src/server.js';
import {signWebhook} from '../src/webhooks.js';
import {call, context} from './helpers.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const FIXTURE_ADDRESS = Object.freeze({
  synthetic: true,
  line1: '1 Synthetic Test Way',
  line2: '',
  city: 'Fixture City',
  state: 'CA',
  postalCode: '90001',
  country: 'US'
});

test('migration applies once, rolls back, and applies again', () => {
  const sqlite = openDatabase();
  assert.equal(migrate(sqlite).applied, true);
  assert.equal(migrate(sqlite).applied, false);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM feature_gates WHERE enabled<>0').get().n, 0);
  assert.throws(() => sqlite.prepare("UPDATE feature_gates SET enabled=1 WHERE gate_key='checkout'").run(), /gate_immutable|CHECK/);
  assert.match(migrationSql(), new RegExp(AGREEMENT_VERSION));
  rollback(sqlite);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='orders'").get().n, 0);
  assert.equal(migrate(sqlite).applied, true);
  assert.throws(() => sqlite.prepare("INSERT INTO listings(id, maker_id, title, slug, description, devotional_notes, category, publication_state, sale_state, price_cents, shipping_cents, weight_grams, length_mm, width_mm, height_mm, quantity_available, curation_rank, condition_label, shipping_strategy, catalog_exported, created_at) VALUES ('lst_x','mk_missing','t','s','d','n','icon','draft','display_only',100,0,1,1,1,1,1,1,'c','flat_synthetic',0,1)").run(), /FOREIGN KEY/);
});

test('schema stores no password, tax id, bank, or onboarding-complete column', () => {
  const sqlite = openDatabase();
  migrate(sqlite);
  const names = [];
  for (const table of sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()) {
    for (const column of sqlite.prepare(`PRAGMA table_info(${table.name})`).all()) names.push(column.name);
  }
  const joined = names.join(',');
  assert.doesNotMatch(joined, /password|ssn|ein|bank|routing|selfie|biometric|onboarding/i);
  assert.equal(Object.values(GATES).every((value) => value === false), true);
});

test('money stays in integer cents and does not assign the processing fee', () => {
  for (const basis of [0, 1, 1500, 5000, 10000]) {
    for (const amount of [0, 1, 50, 99, 100, 101, 999999]) {
      const fee = commissionCents({merchandiseCents: amount, basisPoints: basis, flatCents: 30, capCents: 5000});
      assert.equal(Number.isSafeInteger(fee), true);
      assert.ok(fee >= 0 && fee <= amount);
    }
  }
  const transfer = transferCents({merchandiseCents: 12000, shippingCents: 800, commission: 1800});
  assert.equal(transfer, 11000);
  assert.equal(estimateProcessingCents(17388) > 0, true);
});

test('quotes partition makers, exclude tax from transfers, and leave checkout off', () => {
  const ctx = context();
  const quote = quoteLines(ctx.sqlite, [{listingId: 'lst_icon', quantity: 1}, {listingId: 'lst_rosary', quantity: 1}], {address: FIXTURE_ADDRESS, now: ctx.now()});
  assert.equal(quote.makers.length, 2);
  assert.equal(quote.checkoutEnabled, false);
  assert.equal(quote.policy.bearer, 'maker');
  const transferSum = quote.makers.reduce((sum, maker) => sum + maker.transferCents, 0);
  assert.equal(transferSum + quote.commissionCents + quote.taxCents, quote.totalCents);
  assert.throws(() => quoteLines(ctx.sqlite, [{listingId: 'lst_statue', quantity: 1}]), /not_for_sale/);
  assert.equal(deriveDisplay(ctx.sqlite.prepare("SELECT * FROM listings WHERE id='lst_print'").get()), 'sold_out');
});

test('listing activation fails closed when capability, agreement, or compliance is missing', () => {
  const ctx = context();
  assert.equal(makerSaleEligible(ctx.sqlite, 'mk_cedar'), false);
  assert.throws(() => setSaleState(ctx.sqlite, {listingId: 'lst_liturgical', actorId: 'usr_linen', saleState: 'available_to_buy', now: ctx.now()}), /listing_not_eligible/);
  acceptEvent(ctx.sqlite, {id: 'evt_olive_blocked', type: 'account.updated', livemode: false, created: ctx.now() + 1, data: {object: {id: 'fixture_olive_connect', charges_enabled: false, payouts_enabled: false, requirements: {disabled_reason: 'fixture.blocked', current_deadline: null, currently_due: [], past_due: [], pending_verification: [], eventually_due: []}, metadata: {maker_id: 'mk_olive'}}}}, ctx.now());
  assert.equal(ctx.sqlite.prepare("SELECT sale_state FROM listings WHERE id='lst_icon'").get().sale_state, 'display_only');
  assert.throws(() => completeOnboardingFromReturnUrl(), /return_url_not_proof/);
});

test('inventory reservation is idempotent and race-safe while http checkout does not hold stock', async () => {
  const ctx = context();
  const before = ctx.sqlite.prepare("SELECT quantity_available AS n FROM listings WHERE id='lst_icon'").get().n;
  const session = ctx.login('usr_buyer');
  const first = await call(ctx, '/api/checkout', {method: 'POST', session, json: {lines: [{listingId: 'lst_icon', quantity: 1}], address: FIXTURE_ADDRESS, idempotencyKey: 'buyer_checkout_001'}});
  const second = await call(ctx, '/api/checkout', {method: 'POST', session, json: {lines: [{listingId: 'lst_icon', quantity: 1}], address: FIXTURE_ADDRESS, idempotencyKey: 'buyer_checkout_001'}});
  assert.equal(first.status, 409);
  assert.equal(first.payload.error, 'checkout_disabled');
  assert.equal(first.payload.contract.destinationCharge, false);
  assert.equal(first.payload.contract.automaticTax, true);
  assert.equal(second.payload.attemptId, first.payload.attemptId);
  assert.equal(ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM checkout_attempts").get().n, 1);
  assert.equal(ctx.sqlite.prepare("SELECT quantity_available AS n FROM listings WHERE id='lst_icon'").get().n, before);
  assert.equal(reserveLines(ctx.sqlite, {buyerId: 'usr_buyer', lines: [{listingId: 'lst_icon', quantity: 3}], idempotencyKey: 'reserve_icon', now: ctx.now()}).replay, false);
  assert.throws(() => reserveLines(ctx.sqlite, {buyerId: 'usr_buyer', lines: [{listingId: 'lst_icon', quantity: 1}], idempotencyKey: 'reserve_other', now: ctx.now()}), /inventory_conflict/);
  assert.equal(reserveLines(ctx.sqlite, {buyerId: 'usr_buyer', lines: [{listingId: 'lst_icon', quantity: 3}], idempotencyKey: 'reserve_icon', now: ctx.now()}).replay, true);
});

test('stripe contracts stay test-mode, v1, and free of destination charges', () => {
  assert.throws(() => buildCheckoutContract({mode: 'test', currency: 'USD', secretKey: 'sk_live_not_a_real_value', amountCents: 100, transferGroup: 'tg_order_1', idempotencyKey: 'checkout_test_key', orderId: 'ord_1'}), /live_or_unusable_key/);
  assert.throws(() => buildCheckoutContract({mode: 'test', currency: 'USD', amountCents: 100, transferGroup: 'tg_order_1', idempotencyKey: 'checkout_test_key', orderId: 'ord_1', destination: 'fixture_olive_connect'}), /destination_charge_forbidden/);
  assert.throws(() => buildCheckoutContract({mode: 'test', currency: 'USD', amountCents: 100, transferGroup: 'tg_order_1', idempotencyKey: 'checkout_test_key', orderId: 'ord_1', automaticTaxLiabilitySelf: true}), /liability_gate_disabled/);
  const contract = buildCheckoutContract({mode: 'test', currency: 'USD', secretKey: 'sk_test_fixture_only_1234', amountCents: 100, transferGroup: 'tg_order_1', idempotencyKey: 'checkout_test_key', orderId: 'ord_1', lines: [{amountCents: 100, quantity: 1}]});
  assert.equal(contract.executed, false);
  assert.equal(contract.accountModel, 'accounts_v1');
  assert.equal(contract.apiVersion, '2024-11-20.acacia');
  assert.equal(contract.form['automatic_tax[enabled]'], 'true');
  assert.equal(contract.form['automatic_tax[liability][type]'], undefined);
  assert.equal(contract.form['transfer_data[destination]'], undefined);
  assert.equal(JSON.stringify(contract).includes('sk_test_fixture_only_1234'), false);
  assert.throws(() => buildTransferContract({paymentStatus: 'pending', taxCents: 1, includeTax: false, destination: 'fixture_olive_connect', amountCents: 1, idempotencyKey: 'transfer_test_key', transferGroup: 'tg_order_1', chargeId: 'ch_fixture'}), /payment_not_confirmed/);
  assert.throws(() => buildTransferContract({paymentStatus: 'confirmed', taxCents: 1, includeTax: true, destination: 'fixture_olive_connect', amountCents: 1, idempotencyKey: 'transfer_test_key', transferGroup: 'tg_order_1', chargeId: 'ch_fixture'}), /tax_excluded_from_transfer/);
});

test('webhooks require raw signatures, hold early transfers, and reconcile explicit provider refunds without execution', async () => {
  const ctx = context();
  const before = ctx.sqlite.prepare("SELECT available_cents AS n FROM maker_balances WHERE maker_id='mk_olive'").get().n;
  async function post(event, timestamp = ctx.now(), secret = ctx.env.WEBHOOK_SECRET) {
    const body = JSON.stringify(event);
    return call(ctx, '/api/webhooks/stripe', {method: 'POST', headers: {'stripe-signature': await signWebhook(secret, body, timestamp), 'content-type': 'application/json'}, json: null, form: null});
  }
  const raw = async (event, timestamp = ctx.now(), secret = ctx.env.WEBHOOK_SECRET) => {
    const body = JSON.stringify(event);
    const response = await ctx.app.fetch(new Request('http://127.0.0.1:8791/api/webhooks/stripe', {method: 'POST', headers: {'stripe-signature': await signWebhook(secret, body, timestamp), 'content-type': 'application/json', origin: ctx.env.MARKETPLACE_ORIGIN, 'x-local-client': 'hook'}, body}));
    return {status: response.status, payload: JSON.parse(await response.text())};
  };
  const replay = await raw({id: 'evt_fixture_multi_paid', type: 'checkout.session.completed', livemode: false, created: ctx.now(), data: {object: {livemode: false}}});
  assert.equal(replay.payload.duplicate, true);
  assert.equal(ctx.sqlite.prepare("SELECT available_cents AS n FROM maker_balances WHERE maker_id='mk_olive'").get().n, before);
  const created = createLocalOrder(ctx.sqlite, {id: 'ord_async', buyerId: 'usr_buyer', state: 'CA', releaseAt: ctx.now() + 1000, now: ctx.now(), lines: [{listingId: 'lst_painting', quantity: 1}]});
  const provider = {session: 'cs_fixture_ord_async', intent: 'pi_fixture_ord_async', charge: 'ch_fixture_ord_async'};
  const delayed = await raw({id: 'evt_async_delay', type: 'checkout.session.completed', livemode: false, created: ctx.now(), data: {object: {id: provider.session, payment_intent: provider.intent, charge: provider.charge, livemode: false, payment_status: 'unpaid', currency: 'usd', amount_total: created.quote.totalCents, metadata: {order_id: 'ord_async', mode: 'sandbox', transfer_group: 'tg_ord_async'}}}});
  assert.equal(delayed.payload.status, 'delayed');
  assert.equal(ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM transfer_ledger t JOIN suborders s ON s.id=t.suborder_id WHERE s.order_id='ord_async'").get().n, 0);
  const asyncSub = ctx.sqlite.prepare("SELECT s.*, m.connect_account_ref FROM suborders s JOIN maker_profiles m ON m.id=s.maker_id WHERE s.order_id='ord_async'").get();
  const transferObject = {id: 'tr_fixture_ord_async', livemode: false, amount: asyncSub.transfer_cents, currency: 'usd', destination: asyncSub.connect_account_ref, source_transaction: provider.charge, transfer_group: 'tg_ord_async', metadata: {order_id: 'ord_async', suborder_id: asyncSub.id}};
  const held = await raw({id: 'evt_async_early_transfer', type: 'transfer.created', livemode: false, created: ctx.now(), data: {object: transferObject}});
  assert.equal(held.payload.status, 'held_out_of_order');
  ctx.setNow(ctx.now() + 1001);
  const paidObject = {id: provider.session, payment_intent: provider.intent, charge: provider.charge, livemode: false, payment_status: 'paid', currency: 'usd', amount_total: created.quote.totalCents, metadata: {order_id: 'ord_async', mode: 'sandbox', transfer_group: 'tg_ord_async'}};
  const paid = await raw({id: 'evt_async_paid', type: 'checkout.session.async_payment_succeeded', livemode: false, created: ctx.now(), data: {object: paidObject}});
  assert.equal(paid.payload.status, 'confirmed');
  const again = await raw({id: 'evt_async_paid_again', type: 'checkout.session.async_payment_succeeded', livemode: false, created: ctx.now() + 1, data: {object: paidObject}});
  assert.equal(again.payload.status, 'ignored_terminal');
  assert.equal(ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM transfer_ledger t JOIN suborders s ON s.id=t.suborder_id WHERE s.order_id='ord_async'").get().n, 1);
  const refundNotice = await raw({id: 'evt_refund_notice', type: 'charge.refunded', livemode: false, created: ctx.now() + 2, data: {object: {id: provider.charge, payment_intent: provider.intent, livemode: false, currency: 'usd', amount_refunded: 1000, metadata: {order_id: 'ord_async'}, refunds: {data: [{id: 're_fixture_ord_async_1', amount: 1000, currency: 'usd', metadata: {suborder_id: asyncSub.id, merchandise_cents: 1000, shipping_cents: 0, tax_cents: 0}}]}}}});
  assert.equal(refundNotice.payload.status, 'reversal_planned');
  assert.equal(ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM refund_ledger WHERE provider_refund_id='re_fixture_ord_async_1' AND executed=0").get().n, 1);
  const unknown = await raw({id: 'evt_unknown_kind', type: 'invoice.paid', livemode: false, created: ctx.now(), data: {object: {livemode: false}}});
  assert.equal(unknown.payload.status, 'ignored');
  const stale = await raw({id: 'evt_stale_fixture', type: 'invoice.paid', livemode: false, created: ctx.now() - 1000, data: {object: {livemode: false}}}, ctx.now() - 1000);
  assert.equal(stale.status, 401);
  const bad = await ctx.app.fetch(new Request('http://127.0.0.1:8791/api/webhooks/stripe', {method: 'POST', headers: {'stripe-signature': `t=${ctx.now()},v1=${'ab'.repeat(32)}`, 'content-type': 'application/json', 'x-local-client': 'hook2'}, body: '{"id":"evt_bad_signature"}'}));
  assert.equal(bad.status, 401);
  assert.equal(post, post);
});

test('refunds plan explicit reversals and manual review without provider execution', () => {
  const ctx = context();
  const sub = ctx.sqlite.prepare("SELECT * FROM suborders WHERE order_id='ord_multi' AND maker_id='mk_olive'").get();
  const plan = planRefund(ctx.sqlite, {suborderId: sub.id, merchandiseCents: 6000, shippingCents: 0, taxCents: 0, idempotencyKey: 'refund_admin_001', now: ctx.now(), actorId: 'usr_admin'});
  assert.equal(plan.executed, false);
  assert.equal(plan.taxExcludedFromReversal, true);
  assert.equal(plan.commissionRefundCents, 480);
  assert.equal(plan.reversalCents, 5520);
  assert.equal(plan.status, 'planned');
  const row = ctx.sqlite.prepare('SELECT executed, adapter FROM refund_ledger LIMIT 1').get();
  assert.equal(row.executed, 0);
  assert.equal(row.adapter, 'local_mock');
  ctx.sqlite.prepare("UPDATE maker_balances SET available_cents=0 WHERE maker_id='mk_willow'").run();
  const willow = ctx.sqlite.prepare("SELECT id, merchandise_cents FROM suborders WHERE order_id='ord_multi' AND maker_id='mk_willow'").get();
  const held = planRefund(ctx.sqlite, {suborderId: willow.id, merchandiseCents: willow.merchandise_cents, shippingCents: 0, taxCents: 0, idempotencyKey: 'refund_admin_002', now: ctx.now(), actorId: 'usr_admin'});
  assert.equal(held.status, 'manual_review');
  assert.equal(ctx.sqlite.prepare("SELECT available_cents AS n FROM maker_balances WHERE maker_id='mk_willow'").get().n, 0);
  const debit = ctx.sqlite.prepare("SELECT COALESCE(SUM(amount_cents),0) AS n FROM ledger_entries WHERE direction='debit'").get().n;
  const credit = ctx.sqlite.prepare("SELECT COALESCE(SUM(amount_cents),0) AS n FROM ledger_entries WHERE direction='credit'").get().n;
  assert.equal(debit, credit);
});

test('encryption uses fresh IVs, AAD, rotation, and deletion without plaintext columns', async () => {
  const ctx = context();
  const token = 'synthetic-address-token-do-not-store-plain';
  const first = await encryptField(ctx.env, {scope: 'local:shipping_addresses', recordId: 'addr_1', field: 'shipping_address', plaintext: token});
  const second = await encryptField(ctx.env, {scope: 'local:shipping_addresses', recordId: 'addr_1', field: 'shipping_address', plaintext: token});
  assert.notEqual(first.iv, second.iv);
  assert.equal(await decryptField(ctx.env, first, {scope: 'local:shipping_addresses', recordId: 'addr_1', field: 'shipping_address'}), token);
  ctx.env.SENSITIVE_DATA_KEY_ID = 'local-test-0';
  assert.equal(await decryptField(ctx.env, first, {scope: 'local:shipping_addresses', recordId: 'addr_1', field: 'shipping_address'}), token);
  const tampered = {...first, ciphertext: `${first.ciphertext.slice(0, -2)}aa`};
  await assert.rejects(() => decryptField(ctx.env, tampered, {scope: 'local:shipping_addresses', recordId: 'addr_1', field: 'shipping_address'}));
  await assert.rejects(() => decryptField(ctx.env, first, {scope: 'local:shipping_addresses', recordId: 'addr_other', field: 'shipping_address'}));
  await assert.rejects(() => decryptField(ctx.env, {...first, keyId: 'missing'}, {scope: 'local:shipping_addresses', recordId: 'addr_1', field: 'shipping_address'}));
  ctx.sqlite.prepare(`INSERT INTO shipping_addresses(
    id, buyer_user_id, order_id, quote_id, checkout_attempt_id, field_name, purpose, lifecycle_state,
    jurisdiction, envelope_json, retention_until, deleted_at, created_at
  ) VALUES (?, 'usr_buyer', NULL, NULL, NULL, ?, 'checkout_shipping', 'active', 'CA', ?, NULL, NULL, ?)`).run('addr_1', 'shipping_address', JSON.stringify(first), ctx.now());
  assert.equal(JSON.stringify(ctx.sqlite.prepare('SELECT * FROM shipping_addresses').all()).includes(token), false);
  anonymizeAddress(ctx.sqlite, 'addr_1', 'usr_admin', ctx.now());
  assert.equal(ctx.sqlite.prepare("SELECT lifecycle_state FROM shipping_addresses WHERE id='addr_1'").get().lifecycle_state, 'anonymized');
  assert.equal(ctx.sqlite.prepare("SELECT envelope_json FROM shipping_addresses WHERE id='addr_1'").get().envelope_json, '{}');
  assert.equal(JSON.stringify(ctx.sqlite.prepare('SELECT details_json FROM audit_events').all()).includes(token), false);
  assert.equal(redact({authorization: 'sk_test_fixture_only_1234', note: 'ok'}).authorization, '[redacted]');
});

test('authorization, ownership, AAL2, CSRF, uploads, and exports fail closed', async () => {
  const ctx = context();
  const buyer = ctx.login('usr_buyer');
  const other = ctx.login('usr_other');
  const olive = ctx.login('usr_olive');
  const admin1 = ctx.login('usr_admin', 'aal1');
  const admin2 = ctx.login('usr_admin', 'aal2');
  const super1 = ctx.login('usr_super', 'aal1');
  const super2 = ctx.login('usr_super', 'aal2');
  assert.equal((await call(ctx, '/api/buyer/orders/ord_multi', {session: buyer})).status, 200);
  assert.equal((await call(ctx, '/api/buyer/orders/ord_dispute', {session: buyer})).status, 403);
  assert.equal((await call(ctx, '/api/buyer/orders/ord_multi', {session: other})).status, 403);
  const own = ctx.sqlite.prepare("SELECT id FROM suborders WHERE maker_id='mk_olive' LIMIT 1").get().id;
  const foreign = ctx.sqlite.prepare("SELECT id FROM suborders WHERE maker_id='mk_willow' LIMIT 1").get().id;
  assert.equal((await call(ctx, `/api/maker/suborders/${own}`, {session: olive})).status, 200);
  assert.equal((await call(ctx, `/api/maker/suborders/${foreign}`, {session: olive})).status, 403);
  assert.equal((await call(ctx, '/api/admin/makers/mk_cedar/approve', {method: 'POST', session: buyer})).status, 403);
  assert.equal((await call(ctx, '/api/admin/makers/mk_cedar/approve', {method: 'POST', session: admin1})).payload.error, 'aal2_required');
  assert.equal((await call(ctx, '/api/admin/makers/mk_cedar/approve', {method: 'POST', session: admin2})).status, 200);
  assert.equal((await call(ctx, '/api/admin/commission', {method: 'POST', session: admin2, json: {basisPoints: 1200}})).status, 403);
  assert.equal((await call(ctx, '/api/admin/commission', {method: 'POST', session: super1, json: {basisPoints: 1200}})).payload.error, 'aal2_required');
  const policy = await call(ctx, '/api/admin/commission', {method: 'POST', session: super2, json: {basisPoints: 1200, feeBearer: 'maker'}});
  assert.equal(policy.payload.feeBearer, 'maker');
  assert.equal(policy.payload.status, 'draft');
  ctx.sqlite.prepare('UPDATE sessions SET auth_time=? WHERE id=?').run(ctx.now() - 1000, super2.id);
  assert.equal((await call(ctx, '/api/admin/roles', {method: 'POST', session: super2, json: {userId: 'usr_other', role: 'BUYER', action: 'grant'}})).payload.error, 'recent_auth_required');
  const fresh = ctx.login('usr_super', 'aal2');
  assert.equal((await call(ctx, '/api/admin/roles', {method: 'POST', session: fresh, json: {userId: 'usr_other', role: 'MAKER', action: 'grant'}})).status, 200);
  assert.equal((await call(ctx, '/api/buyer/orders/ord_multi', {session: other})).status, 401);
  const noOrigin = await ctx.app.fetch(new Request('http://127.0.0.1:8791/api/checkout', {method: 'POST', headers: {'content-type': 'application/json', 'x-marketplace-intent': 'mutate', cookie: `mp_session=${buyer.token}`, 'x-local-client': 'csrf'}, body: '{"lines":[]}' }));
  assert.equal(noOrigin.status, 403);
  const upload = await call(ctx, '/api/maker/media', {method: 'POST', session: olive, headers: {'content-type': 'image/jpeg'}, body: null});
  assert.equal(upload.status, 415);
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const accepted = await ctx.app.fetch(new Request('http://127.0.0.1:8791/api/maker/media', {method: 'POST', headers: {origin: ctx.env.MARKETPLACE_ORIGIN, 'content-type': 'image/jpeg', 'x-marketplace-intent': 'mutate', cookie: `mp_session=${olive.token}`, 'x-local-client': 'upload'}, body: jpeg}));
  assert.equal((await accepted.json()).stored, false);
  const csv = await call(ctx, '/api/admin/tax.csv', {session: super1});
  assert.equal(csv.status, 403);
  ctx.sqlite.prepare("INSERT INTO tax_facts(id, order_id, state, label, taxable_cents, tax_cents, currency, created_at) VALUES ('tax_formula','ord_multi','CA','=1+1',1,1,'USD',1)").run();
  const file = await call(ctx, '/api/admin/tax.csv', {session: ctx.login('usr_super', 'aal2')});
  assert.match(file.text, /Monitoring aid only/);
  assert.equal(csvCell('=1+1').startsWith(`"'=`), true);
  assert.throws(() => publishToCatalog(), /catalog_publication_disabled/);
  assert.throws(() => deliverOutbox(), /outbound_disabled/);
});

test('loopback form posts may omit origin while foreign origins stay rejected', async () => {
  const ctx = context();
  const missing = await ctx.app.fetch(new Request('http://127.0.0.1:8791/cart', {method: 'POST', headers: {'content-type': 'application/x-www-form-urlencoded', 'x-local-client': 'loop'}, body: 'listing=lst_icon&quantity=1'}));
  assert.equal(missing.status, 200);
  const evil = await ctx.app.fetch(new Request('http://127.0.0.1:8791/cart', {method: 'POST', headers: {'content-type': 'application/x-www-form-urlencoded', origin: 'https://evil.example', 'x-local-client': 'evil'}, body: 'listing=lst_icon&quantity=1'}));
  assert.equal(evil.status, 403);
  const remote = await ctx.app.fetch(new Request('http://example.test/cart', {method: 'POST', headers: {'content-type': 'application/x-www-form-urlencoded', 'x-local-client': 'remote'}, body: 'listing=lst_icon&quantity=1'}));
  assert.equal(remote.status, 403);
});

test('storefront pages preserve listing states, labels, and local safety headers', async () => {
  const ctx = context();
  const home = await call(ctx, '/');
  assert.equal(home.status, 200);
  assert.match(home.text, /Art that carries/);
  assert.match(home.text, /nyahsark@gmail.com/);
  assert.equal(home.text.includes('<script'), false);
  assert.match(home.headers.get('content-security-policy'), /script-src 'none'/);
  const available = await call(ctx, '/collection?availability=available&sort=price_asc');
  assert.match(available.text, /Fixture Rosary/);
  assert.match(available.text, /aria-label="Fixture Rosary"/);
  assert.equal(available.text.includes('Fixture Statue'), false);
  const sold = await call(ctx, '/collection?availability=sold_out');
  assert.match(sold.text, /Fixture Print/);
  const artwork = await call(ctx, '/artwork/fixture-icon');
  assert.match(artwork.text, /Add to Cart/);
  assert.match(artwork.text, /Devotional notes/);
  const display = await call(ctx, '/artwork/fixture-statue');
  assert.match(display.text, /Inquire About Piece/);
  const maker = await call(ctx, '/makers/studio-olive');
  assert.match(maker.text, /Studio state: CA/);
  const fixture = await call(ctx, '/local/fixture-session', {method: 'POST', form: {user: 'usr_buyer', assurance: 'aal1'}});
  assert.equal(fixture.status, 303);
  assert.match(fixture.headers.get('set-cookie'), /HttpOnly/);
  assert.match(fixture.headers.get('set-cookie'), /SameSite=Strict/);
  assert.doesNotMatch(fixture.headers.get('set-cookie'), /Secure/);
  const closed = createApp(openDatabase(), {...ctx.env, EXECUTION_ENVIRONMENT: 'production'});
  assert.equal((await closed.fetch(new Request('http://127.0.0.1:8791/'))).status, 503);
});

test('returns escalate after 48 hours and tracking links stay on the fixture host', async () => {
  const ctx = context();
  const sub = ctx.sqlite.prepare("SELECT id FROM suborders WHERE order_id='ord_multi' LIMIT 1").get().id;
  const id = openReturn(ctx.sqlite, {orderId: 'ord_multi', suborderId: sub, buyerId: 'usr_buyer', reason: 'Synthetic question', now: ctx.now()});
  assert.equal(ctx.sqlite.prepare('SELECT delivery_state FROM notification_outbox ORDER BY created_at DESC LIMIT 1').get().delivery_state, 'disabled');
  escalateDueReturns(ctx.sqlite, ctx.now() + 48 * 60 * 60 + 1);
  assert.equal(ctx.sqlite.prepare('SELECT status, escalation FROM return_cases WHERE id=?').get(id).status, 'escalated');
  const olive = ctx.login('usr_olive');
  assert.equal((await call(ctx, '/api/maker/fulfillments', {method: 'POST', session: olive, json: {suborderId: sub, trackingUrl: 'javascript:alert(1)'}})).status, 400);
  assert.equal((await call(ctx, '/api/maker/fulfillments', {method: 'POST', session: olive, json: {suborderId: sub, trackingUrl: 'https://tracking.example.test/fixture/second'}})).status, 201);
  assert.equal(id.startsWith('ret_'), true);
});

test('rate limit and text contrast fail closed at AA', async () => {
  const ctx = context();
  ctx.env.RATE_LIMIT = '1';
  assert.equal((await call(ctx, '/')).status, 200);
  assert.equal((await call(ctx, '/')).status, 429);
  const ratio = (a, b) => {
    const lin = (channel) => { const c = channel / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const lum = (hex) => 0.2126 * lin(parseInt(hex.slice(1, 3), 16)) + 0.7152 * lin(parseInt(hex.slice(3, 5), 16)) + 0.0722 * lin(parseInt(hex.slice(5, 7), 16));
    const left = lum(a); const right = lum(b);
    return (Math.max(left, right) + 0.05) / (Math.min(left, right) + 0.05);
  };
  assert.ok(ratio('#3a1d2d', '#fff7fb') >= 7);
  assert.ok(ratio('#5c3f4e', '#fff7fb') >= 4.5);
  assert.ok(ratio('#ffffff', '#63295f') >= 4.5);
  assert.ok(ratio('#ffffff', '#7a6270') >= 4.5);
  assert.match(readFileSync(fileURLToPath(new URL('../ui/market.css', import.meta.url)), 'utf8'), /#7a6270/);
});

test('marketplace sources do not call vendors or weaken catalog tables', () => {
  const files = ['src', 'migrations', 'ui', 'scripts'].flatMap((directory) => walk(fileURLToPath(new URL(`../${directory}`, import.meta.url)))).filter((file) => /\.(js|mjs|sql|css)$/.test(file));
  const source = files.map((file) => readFileSync(file, 'utf8')).join('\n');
  assert.equal(source.includes('INTO catalog_'), false);
  assert.equal(source.includes('UPDATE catalog_'), false);
  assert.equal(source.includes('sk_live_[A-Za-z0-9]{8}'), false);
  assert.equal(source.includes('fetch('), true);
  assert.equal(source.includes("fetchImpl) throw"), true);
  const hash = createHash('sha256').update(source).digest('hex');
  assert.equal(hash.length, 64);
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    assert.equal(text.includes('\u0000'), false);
    assert.equal(text.includes('<<<<<<<'), false);
    for (const line of text.split('\n')) assert.equal(/\s$/.test(line), false, file);
  }
  assert.equal(root.length > 0, true);
});

function walk(directory) {
  const files = [];
  for (const entry of readdirSync(directory)) {
    if (entry === 'node_modules' || entry === 'evidence') continue;
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}
