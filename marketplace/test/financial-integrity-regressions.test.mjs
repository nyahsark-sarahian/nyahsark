import assert from 'node:assert/strict';
import test from 'node:test';

import {RECENT_AUTH_SECONDS} from '../src/constants.js';
import {
  addCommissionPolicy,
  anonymizeAddress,
  createLocalOrder,
  planRefund,
  quoteLines,
  reserveLines,
  setSaleState,
  storeBlockedCheckout
} from '../src/engine.js';
import {roundHalfUpDiv} from '../src/money.js';
import {call, context} from './helpers.mjs';

const FIXTURE_ADDRESS = Object.freeze({
  synthetic: true,
  line1: '1 Synthetic Test Way',
  line2: '',
  city: 'Fixture City',
  state: 'CA',
  postalCode: '90001',
  country: 'US'
});

function errorCode(code) {
  return (error) => error?.code === code;
}

function refundInput(suborderId, idempotencyKey, actorId, amounts) {
  return {
    suborderId,
    merchandiseCents: amounts.merchandise,
    shippingCents: amounts.shipping,
    taxCents: amounts.tax,
    idempotencyKey,
    actorId,
    now: 1764115300
  };
}

test('refund allocation is cumulative, replay-safe, and actor-bound', () => {
  const ctx = context();
  const olive = ctx.sqlite.prepare("SELECT * FROM suborders WHERE order_id='ord_multi' AND maker_id='mk_olive'").get();
  const firstAmounts = {
    merchandise: Math.floor(olive.merchandise_cents / 2),
    shipping: Math.floor(olive.shipping_cents / 2),
    tax: Math.floor(olive.tax_cents / 2)
  };
  const secondAmounts = {
    merchandise: olive.merchandise_cents - firstAmounts.merchandise,
    shipping: olive.shipping_cents - firstAmounts.shipping,
    tax: olive.tax_cents - firstAmounts.tax
  };
  const firstInput = refundInput(olive.id, 'refund_integrity_partial_1', 'usr_admin', firstAmounts);
  const first = planRefund(ctx.sqlite, firstInput);
  const firstRow = ctx.sqlite.prepare('SELECT * FROM refund_ledger WHERE id=?').get(first.refundId);
  const originalBase = olive.merchandise_cents + olive.shipping_cents;
  const firstBase = firstAmounts.merchandise + firstAmounts.shipping;
  const firstExpectedCommission = roundHalfUpDiv(olive.commission_cents * firstBase, originalBase);
  assert.equal(first.replay, false);
  assert.equal(first.commissionRefundCents, firstExpectedCommission);
  assert.equal(firstRow.request_hash.length, 64);

  const rowsBeforeReplay = ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM refund_ledger WHERE suborder_id=?').get(olive.id).n;
  const balanceBeforeReplay = ctx.sqlite.prepare("SELECT available_cents AS n FROM maker_balances WHERE maker_id='mk_olive'").get().n;
  const replay = planRefund(ctx.sqlite, firstInput);
  assert.equal(replay.replay, true);
  assert.equal(replay.refundId, first.refundId);
  assert.equal(ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM refund_ledger WHERE suborder_id=?').get(olive.id).n, rowsBeforeReplay);
  assert.equal(ctx.sqlite.prepare("SELECT available_cents AS n FROM maker_balances WHERE maker_id='mk_olive'").get().n, balanceBeforeReplay);

  assert.throws(() => planRefund(ctx.sqlite, {
    ...firstInput,
    merchandiseCents: firstInput.merchandiseCents - 1
  }), errorCode('idempotency_conflict'));
  assert.throws(() => planRefund(ctx.sqlite, {
    ...firstInput,
    actorId: 'usr_super'
  }), errorCode('idempotency_conflict'));

  const second = planRefund(ctx.sqlite, refundInput(olive.id, 'refund_integrity_partial_2', 'usr_admin', secondAmounts));
  assert.equal(second.commissionRefundCents, olive.commission_cents - firstExpectedCommission);
  const allocated = ctx.sqlite.prepare(`SELECT
    SUM(merchandise_cents) AS merchandise,
    SUM(shipping_cents) AS shipping,
    SUM(tax_cents) AS tax,
    SUM(commission_refund_cents) AS commission
    FROM refund_ledger WHERE suborder_id=?`).get(olive.id);
  assert.deepEqual({...allocated}, {
    merchandise: olive.merchandise_cents,
    shipping: olive.shipping_cents,
    tax: olive.tax_cents,
    commission: olive.commission_cents
  });
  assert.throws(() => planRefund(ctx.sqlite, refundInput(olive.id, 'refund_integrity_overrun', 'usr_admin', {
    merchandise: 1,
    shipping: 0,
    tax: 0
  })), errorCode('refund_exceeds_remaining'));

  const willow = ctx.sqlite.prepare("SELECT * FROM suborders WHERE order_id='ord_multi' AND maker_id='mk_willow'").get();
  const full = {
    merchandise: willow.merchandise_cents,
    shipping: willow.shipping_cents,
    tax: willow.tax_cents
  };
  const fullInput = refundInput(willow.id, 'refund_integrity_full_1', 'usr_admin', full);
  const fullResult = planRefund(ctx.sqlite, fullInput);
  assert.equal(fullResult.replay, false);
  assert.equal(planRefund(ctx.sqlite, fullInput).replay, true);
  assert.throws(() => planRefund(ctx.sqlite, refundInput(willow.id, 'refund_integrity_full_2', 'usr_admin', full)), errorCode('refund_exceeds_remaining'));
});

test('checkout and reservation idempotency bind buyer and canonical fingerprint', async () => {
  const ctx = context();
  const buyer = ctx.login('usr_buyer');
  const other = ctx.login('usr_other');
  const checkoutBody = {
    lines: [{listingId: 'lst_icon', quantity: 1}],
    address: FIXTURE_ADDRESS,
    idempotencyKey: 'checkout_integrity_key_1'
  };
  const first = await call(ctx, '/api/checkout', {method: 'POST', session: buyer, json: checkoutBody});
  assert.equal(first.status, 409);
  assert.equal(first.payload.error, 'checkout_disabled');
  const replay = await call(ctx, '/api/checkout', {method: 'POST', session: buyer, json: checkoutBody});
  assert.equal(replay.payload.attemptId, first.payload.attemptId);
  assert.equal(replay.payload.quoteId, first.payload.quoteId);

  const mismatch = await call(ctx, '/api/checkout', {
    method: 'POST',
    session: buyer,
    json: {...checkoutBody, lines: [{listingId: 'lst_icon', quantity: 2}]}
  });
  assert.equal(mismatch.status, 409);
  assert.equal(mismatch.payload.error, 'idempotency_conflict');
  const crossBuyer = await call(ctx, '/api/checkout', {method: 'POST', session: other, json: checkoutBody});
  assert.equal(crossBuyer.status, 409);
  assert.equal(crossBuyer.payload.error, 'idempotency_conflict');
  const duplicateCheckout = await call(ctx, '/api/checkout', {
    method: 'POST',
    session: buyer,
    json: {
      ...checkoutBody,
      idempotencyKey: 'checkout_integrity_duplicate',
      lines: [{listingId: 'lst_icon', quantity: 1}, {listingId: 'lst_icon', quantity: 1}]
    }
  });
  assert.equal(duplicateCheckout.status, 409);
  assert.equal(duplicateCheckout.payload.error, 'duplicate_listing');

  const reservation = reserveLines(ctx.sqlite, {
    buyerId: 'usr_buyer',
    lines: [{listingId: 'lst_icon', quantity: 1}],
    idempotencyKey: 'reserve_integrity_key_1',
    now: ctx.now()
  });
  assert.equal(reservation.replay, false);
  const reservationReplay = reserveLines(ctx.sqlite, {
    buyerId: 'usr_buyer',
    lines: [{listingId: 'lst_icon', quantity: 1}],
    idempotencyKey: 'reserve_integrity_key_1',
    now: ctx.now()
  });
  assert.equal(reservationReplay.replay, true);
  assert.equal(reservationReplay.requestId, reservation.requestId);
  assert.throws(() => reserveLines(ctx.sqlite, {
    buyerId: 'usr_buyer',
    lines: [{listingId: 'lst_icon', quantity: 2}],
    idempotencyKey: 'reserve_integrity_key_1',
    now: ctx.now()
  }), errorCode('idempotency_conflict'));
  assert.throws(() => reserveLines(ctx.sqlite, {
    buyerId: 'usr_other',
    lines: [{listingId: 'lst_icon', quantity: 1}],
    idempotencyKey: 'reserve_integrity_key_1',
    now: ctx.now()
  }), errorCode('idempotency_conflict'));
  assert.throws(() => reserveLines(ctx.sqlite, {
    buyerId: 'usr_buyer',
    lines: [{listingId: 'lst_rosary', quantity: 1}, {listingId: 'lst_rosary', quantity: 1}],
    idempotencyKey: 'reserve_integrity_duplicate',
    now: ctx.now()
  }), errorCode('duplicate_listing'));
  assert.equal(ctx.sqlite.prepare("SELECT COUNT(*) AS n FROM inventory_reservation_requests WHERE idempotency_key='reserve_integrity_duplicate'").get().n, 0);
});

test('draft commission is ignored and the selected policy is completely snapshotted', () => {
  const ctx = context();
  const draft = addCommissionPolicy(ctx.sqlite, {
    basisPoints: 975,
    flatCents: 25,
    capCents: 5000,
    feeBearer: 'maker',
    calculationBase: 'merchandise_plus_shipping',
    now: ctx.now(),
    actorId: 'usr_super'
  });
  assert.equal(draft.status, 'draft');
  const quote = quoteLines(ctx.sqlite, [{listingId: 'lst_icon', quantity: 1}], {address: FIXTURE_ADDRESS, now: ctx.now()});
  assert.equal(quote.makers[0].policySnapshot.policyId, 'pol_default');
  assert.equal(quote.makers[0].policySnapshot.version, 1);
  assert.equal(quote.makers[0].policySnapshot.basisPoints, 800);
  assert.equal(quote.makers[0].policySnapshot.status, 'fixture_effective_not_approved');

  const order = createLocalOrder(ctx.sqlite, {
    id: 'ord_policy_snapshot_regression',
    buyerId: 'usr_buyer',
    lines: [{listingId: 'lst_icon', quantity: 1}],
    state: 'CA',
    releaseAt: ctx.now() + 100,
    now: ctx.now()
  });
  const suborder = ctx.sqlite.prepare('SELECT * FROM suborders WHERE order_id=?').get(order.orderId);
  const commissionSnapshot = JSON.parse(ctx.sqlite.prepare("SELECT payload_json FROM order_snapshots WHERE suborder_id=? AND kind='commission'").get(suborder.id).payload_json);
  assert.deepEqual(Object.keys(commissionSnapshot).sort(), [
    'basisPoints',
    'calculationBase',
    'capCents',
    'commissionBaseCents',
    'commissionCents',
    'feeBearer',
    'flatFeeCents',
    'overrideId',
    'policyId',
    'rounding',
    'status',
    'version'
  ].sort());
  assert.deepEqual(commissionSnapshot, quote.makers[0].policySnapshot);
  const policySnapshot = JSON.parse(ctx.sqlite.prepare("SELECT payload_json FROM order_snapshots WHERE suborder_id=? AND kind='policy'").get(suborder.id).payload_json);
  assert.deepEqual(policySnapshot.commission, commissionSnapshot);
});

test('every append-only table rejects UPDATE and DELETE', () => {
  const ctx = context();
  const checkout = storeBlockedCheckout(ctx.sqlite, {
    buyerId: 'usr_buyer',
    lines: [{listingId: 'lst_icon', quantity: 1}],
    address: FIXTURE_ADDRESS,
    idempotencyKey: 'checkout_append_guard_1',
    now: ctx.now(),
    addressEnvelope: {id: 'addr_append_guard_0001', envelope: {version: 1, ciphertext: 'fixture'}}
  });
  anonymizeAddress(ctx.sqlite, checkout.addressId, 'usr_buyer', ctx.now() + 1);
  reserveLines(ctx.sqlite, {
    buyerId: 'usr_buyer',
    lines: [{listingId: 'lst_icon', quantity: 1}],
    idempotencyKey: 'reserve_append_guard_1',
    now: ctx.now()
  });
  const refundSuborder = ctx.sqlite.prepare("SELECT * FROM suborders WHERE order_id='ord_multi' AND maker_id='mk_olive'").get();
  planRefund(ctx.sqlite, refundInput(refundSuborder.id, 'refund_append_guard_1', 'usr_admin', {merchandise: 1, shipping: 0, tax: 0}));
  ctx.sqlite.prepare(`INSERT INTO role_change_events(id, user_id, actor_user_id, role, action, created_at)
    VALUES ('rce_append_guard', 'usr_other', 'usr_super', 'BUYER', 'grant', ?)`).run(ctx.now());
  ctx.sqlite.prepare(`INSERT INTO commission_overrides(
    id, maker_id, policy_version, basis_points, flat_fee_cents, cap_cents,
    fee_bearer, calculation_base, rounding, status, effective_at, created_at
  ) VALUES ('ovr_append_guard', 'mk_olive', 1, 800, 0, NULL,
    'maker', 'merchandise_plus_shipping', 'half_up', 'fixture_effective_not_approved', 0, ?)`).run(ctx.now());
  if (ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM provider_order_bindings').get().n === 0) {
    const order = ctx.sqlite.prepare("SELECT * FROM orders WHERE id='ord_multi'").get();
    ctx.sqlite.prepare(`INSERT INTO provider_order_bindings(
      id, order_id, checkout_session_id, payment_intent_id, charge_id,
      amount_cents, currency, transfer_group, provider_event_id, created_at
    ) VALUES ('pob_append_guard', ?, 'cs_append_guard', 'pi_append_guard', 'ch_append_guard',
      ?, 'USD', ?, 'evt_append_guard_binding', ?)`).run(order.id, order.total_cents, order.transfer_group, ctx.now());
  }
  if (ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM provider_reconciliations').get().n === 0) {
    ctx.sqlite.prepare(`INSERT INTO provider_reconciliations(
      id, object_type, provider_object_id, provider_event_id, provider_event_created,
      order_id, suborder_id, related_provider_id, amount_cents, currency, destination,
      source_charge, transfer_group, cumulative_amount_cents, state, reason, details_json, created_at
    ) VALUES (
      'prc_append_guard', 'refund', 're_append_guard', 'evt_append_guard_reconciliation', ?,
      'ord_multi', ?, NULL, 1, 'USD', NULL, NULL, 'tg_ord_multi', 1,
      'manual_review', 'fixture_guard_row', '{}', ?
    )`).run(ctx.now(), refundSuborder.id, ctx.now());
  }
  if (ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM dispute_ledger').get().n === 0) {
    ctx.sqlite.prepare(`INSERT INTO dispute_ledger(id, order_id, amount_cents, exposure_cents, status, created_at)
      VALUES ('dsp_append_guard', 'ord_multi', 1, 1, 'manual_review', ?)`).run(ctx.now());
  }

  const appendOnlyTables = [
    'feature_gates',
    'agreement_acceptances',
    'maker_capability_snapshots',
    'order_snapshots',
    'quotes',
    'checkout_attempts',
    'inventory_reservation_requests',
    'address_lifecycle_events',
    'listing_state_events',
    'listing_compliance',
    'audit_events',
    'ledger_entries',
    'webhook_events',
    'role_change_events',
    'commission_policies',
    'commission_overrides',
    'payment_ledger',
    'transfer_ledger',
    'refund_ledger',
    'dispute_ledger',
    'fee_estimates',
    'provider_order_bindings',
    'provider_expectations',
    'provider_reconciliations',
    'tax_rules',
    'synthetic_tax_rates',
    'tax_facts'
  ];
  for (const table of appendOnlyTables) {
    assert.match(table, /^[a-z_]+$/);
    assert.ok(ctx.sqlite.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n > 0, `${table} needs a representative row`);
    assert.throws(() => ctx.sqlite.prepare(`UPDATE ${table} SET rowid=rowid WHERE rowid=(SELECT MIN(rowid) FROM ${table})`).run(), /immutable/, `${table} UPDATE must fail`);
    assert.throws(() => ctx.sqlite.prepare(`DELETE FROM ${table} WHERE rowid=(SELECT MIN(rowid) FROM ${table})`).run(), /immutable/, `${table} DELETE must fail`);
  }
  assert.throws(() => ctx.sqlite.prepare('UPDATE listing_activation_authorizations SET actor_user_id=actor_user_id WHERE id=(SELECT id FROM listing_activation_authorizations LIMIT 1)').run(), /immutable/);
  assert.throws(() => ctx.sqlite.prepare('DELETE FROM listing_activation_authorizations WHERE id=(SELECT id FROM listing_activation_authorizations LIMIT 1)').run(), /immutable/);
});

test('US jurisdiction, address binding, random IDs, ownership, and anonymization fail closed', async () => {
  const ctx = context();
  assert.throws(() => ctx.sqlite.prepare("UPDATE maker_profiles SET us_state='ZZ' WHERE id='mk_olive'").run(), /CHECK/);
  assert.throws(() => quoteLines(ctx.sqlite, [{listingId: 'lst_icon', quantity: 1}], {
    address: {...FIXTURE_ADDRESS, state: 'ZZ'},
    now: ctx.now()
  }), errorCode('invalid_us_jurisdiction'));

  const buyer = ctx.login('usr_buyer');
  const mismatch = await call(ctx, '/api/checkout', {
    method: 'POST',
    session: buyer,
    json: {
      lines: [{listingId: 'lst_icon', quantity: 1}],
      address: FIXTURE_ADDRESS,
      state: 'NY',
      idempotencyKey: 'checkout_address_mismatch'
    }
  });
  assert.equal(mismatch.status, 409);
  assert.equal(mismatch.payload.error, 'address_jurisdiction_mismatch');

  const first = await call(ctx, '/api/checkout', {
    method: 'POST', session: buyer,
    json: {lines: [{listingId: 'lst_icon', quantity: 1}], address: FIXTURE_ADDRESS, idempotencyKey: 'checkout_address_owner_1'}
  });
  const second = await call(ctx, '/api/checkout', {
    method: 'POST', session: buyer,
    json: {lines: [{listingId: 'lst_rosary', quantity: 1}], address: FIXTURE_ADDRESS, idempotencyKey: 'checkout_address_owner_2'}
  });
  assert.match(first.payload.addressId, /^addr_[a-f0-9]{16}$/);
  assert.match(second.payload.addressId, /^addr_[a-f0-9]{16}$/);
  assert.notEqual(first.payload.addressId, second.payload.addressId);
  const address = ctx.sqlite.prepare('SELECT * FROM shipping_addresses WHERE id=?').get(first.payload.addressId);
  const quote = ctx.sqlite.prepare('SELECT * FROM quotes WHERE id=?').get(first.payload.quoteId);
  const attempt = ctx.sqlite.prepare('SELECT * FROM checkout_attempts WHERE id=?').get(first.payload.attemptId);
  assert.equal(address.buyer_user_id, 'usr_buyer');
  assert.equal(address.quote_id, quote.id);
  assert.equal(address.checkout_attempt_id, attempt.id);
  assert.equal(address.purpose, 'checkout_shipping');
  assert.equal(address.jurisdiction, 'CA');
  assert.equal(quote.buyer_user_id, 'usr_buyer');
  assert.equal(quote.address_id, address.id);
  assert.equal(attempt.buyer_user_id, 'usr_buyer');
  assert.equal(attempt.address_id, address.id);
  assert.equal(attempt.quote_id, quote.id);
  assert.equal(attempt.jurisdiction, 'CA');

  assert.throws(() => anonymizeAddress(ctx.sqlite, address.id, 'usr_other', ctx.now() + 1), errorCode('forbidden'));
  const deleted = anonymizeAddress(ctx.sqlite, address.id, 'usr_buyer', ctx.now() + 2);
  assert.equal(deleted.replay, false);
  assert.deepEqual({...ctx.sqlite.prepare('SELECT lifecycle_state, envelope_json, deleted_at FROM shipping_addresses WHERE id=?').get(address.id)}, {
    lifecycle_state: 'anonymized',
    envelope_json: '{}',
    deleted_at: ctx.now() + 2
  });
  const event = ctx.sqlite.prepare('SELECT * FROM address_lifecycle_events WHERE address_id=?').get(address.id);
  assert.equal(event.actor_user_id, 'usr_buyer');
  assert.equal(event.from_state, 'active');
  assert.equal(event.to_state, 'anonymized');
  assert.equal(anonymizeAddress(ctx.sqlite, address.id, 'usr_buyer', ctx.now() + 3).replay, true);
  assert.equal(ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM address_lifecycle_events WHERE address_id=?').get(address.id).n, 1);
});

test('listing activation requires recent AAL2 at HTTP and the publication gate at service and DB boundaries', async () => {
  const ctx = context();
  setSaleState(ctx.sqlite, {
    listingId: 'lst_icon',
    actorId: 'usr_olive',
    saleState: 'display_only',
    now: ctx.now()
  });

  const aal1 = ctx.login('usr_olive', 'aal1');
  const weak = await call(ctx, '/api/maker/listings/lst_icon', {
    method: 'POST',
    session: aal1,
    json: {saleState: 'available_to_buy'}
  });
  assert.equal(weak.status, 403);
  assert.equal(weak.payload.error, 'aal2_required');

  const oldAal2 = ctx.login('usr_olive', 'aal2');
  ctx.setNow(ctx.now() + RECENT_AUTH_SECONDS - 100);
  assert.equal((await call(ctx, '/dashboard/maker', {session: oldAal2})).status, 200);
  ctx.setNow(ctx.now() + 101);
  const stale = await call(ctx, '/api/maker/listings/lst_icon', {
    method: 'POST',
    session: oldAal2,
    json: {saleState: 'available_to_buy'}
  });
  assert.equal(stale.status, 403);
  assert.equal(stale.payload.error, 'recent_auth_required');

  const recentAal2 = ctx.login('usr_olive', 'aal2');
  const gated = await call(ctx, '/api/maker/listings/lst_icon', {
    method: 'POST',
    session: recentAal2,
    json: {saleState: 'available_to_buy'}
  });
  assert.equal(gated.status, 409);
  assert.equal(gated.payload.error, 'inventory_publication_disabled');
  assert.throws(() => ctx.sqlite.prepare("UPDATE listings SET sale_state='available_to_buy' WHERE id='lst_icon'").run(), /listing_activation_not_authorized/);
  assert.equal(ctx.sqlite.prepare("SELECT sale_state FROM listings WHERE id='lst_icon'").get().sale_state, 'display_only');
});
