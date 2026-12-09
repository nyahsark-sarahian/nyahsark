import assert from 'node:assert/strict';
import test from 'node:test';
import {readLimitedBody} from '../src/body.js';
import {acceptEvent, createLocalOrder, makerSaleEligible} from '../src/engine.js';
import {
  buildCheckoutContract,
  createReviewedCheckoutContractPolicy,
  LOCAL_CHECKOUT_CONTRACT_POLICY
} from '../src/stripe-contract.js';
import {BODY_LIMIT, signWebhook, verifyAndAccept} from '../src/webhooks.js';
import {SEED_NOW} from '../src/seed.js';
import {context} from './helpers.mjs';

const OMIT = Symbol('omit');

function completeRequirements(overrides = {}) {
  return {
    currently_due: [],
    past_due: [],
    pending_verification: [],
    eventually_due: [],
    disabled_reason: null,
    current_deadline: null,
    ...overrides
  };
}

function connectEvent({
  id,
  created,
  requirements = completeRequirements(),
  capabilities = {card_payments: 'active', transfers: 'active'},
  chargesEnabled = true,
  payoutsEnabled = true
}) {
  const object = {
    id: 'fixture_olive_connect',
    livemode: false,
    charges_enabled: chargesEnabled,
    payouts_enabled: payoutsEnabled,
    metadata: {maker_id: 'mk_olive'}
  };
  if (requirements !== OMIT) object.requirements = requirements;
  if (capabilities !== OMIT) object.capabilities = capabilities;
  return {id, type: 'account.updated', livemode: false, created, data: {object}};
}

function checkoutEvent({eventId, orderId, totalCents, created, objectOverrides = {}}) {
  const object = {
    id: `cs_fixture_${orderId}`,
    payment_intent: `pi_fixture_${orderId}`,
    charge: `ch_fixture_${orderId}`,
    livemode: false,
    payment_status: 'paid',
    currency: 'usd',
    amount_total: totalCents,
    metadata: {order_id: orderId, mode: 'sandbox', transfer_group: `tg_${orderId}`}
  };
  const merged = {
    ...object,
    ...objectOverrides,
    metadata: {...object.metadata, ...(objectOverrides.metadata || {})}
  };
  return {id: eventId, type: 'checkout.session.completed', livemode: false, created, data: {object: merged}};
}

function createPendingOrder(ctx, orderId, lines = [{listingId: 'lst_icon', quantity: 1}]) {
  const created = createLocalOrder(ctx.sqlite, {
    id: orderId,
    buyerId: 'usr_buyer',
    lines,
    state: 'CA',
    releaseAt: ctx.now() - 1,
    now: ctx.now()
  });
  const suborders = ctx.sqlite.prepare('SELECT * FROM suborders WHERE order_id=? ORDER BY maker_id').all(orderId);
  return {...created, suborders};
}

function confirmOrder(ctx, orderId, lines) {
  const created = createPendingOrder(ctx, orderId, lines);
  const event = checkoutEvent({
    eventId: `evt_paid_${orderId}`,
    orderId,
    totalCents: created.quote.totalCents,
    created: ctx.now()
  });
  const accepted = acceptEvent(ctx.sqlite, event, ctx.now());
  return {...created, event, accepted};
}

function transferObject(ctx, orderId, transferId) {
  const expected = ctx.sqlite.prepare(`SELECT t.*, s.order_id FROM transfer_ledger t
    JOIN suborders s ON s.id=t.suborder_id WHERE s.order_id=? ORDER BY s.id LIMIT 1`).get(orderId);
  assert.ok(expected, `expected transfer ledger for ${orderId}`);
  return {
    expected,
    object: {
      id: transferId,
      livemode: false,
      amount: expected.amount_cents,
      currency: 'usd',
      destination: expected.expected_destination,
      source_transaction: expected.expected_source_charge,
      transfer_group: expected.expected_transfer_group,
      metadata: {order_id: orderId, suborder_id: expected.suborder_id}
    }
  };
}

function streamRequest(chunks, headers = {}) {
  const state = {cancelled: null, pulls: 0};
  let index = 0;
  const stream = new ReadableStream({
    pull(controller) {
      state.pulls += 1;
      if (index >= chunks.length) {
        controller.close();
        return;
      }
      controller.enqueue(chunks[index]);
      index += 1;
    },
    cancel(reason) {
      state.cancelled = reason;
    }
  });
  const request = new Request('http://127.0.0.1:8791/stream', {
    method: 'POST',
    headers,
    body: stream,
    duplex: 'half'
  });
  return {request, state};
}

test('Connect requirement collections and missing evidence remain fail closed', () => {
  const cases = [
    ['currently_due', completeRequirements({currently_due: ['external_account']})],
    ['past_due', completeRequirements({past_due: ['tos_acceptance.date']})],
    ['pending_verification', completeRequirements({pending_verification: ['individual.verification.document']})],
    ['eventually_due', completeRequirements({eventually_due: ['company.owners_provided']})],
    ['missing requirements', OMIT]
  ];
  for (const [label, requirements] of cases) {
    const ctx = context();
    const result = acceptEvent(ctx.sqlite, connectEvent({
      id: `evt_connect_block_${label.replaceAll(' ', '_')}`,
      created: SEED_NOW + 100,
      requirements
    }), ctx.now());
    assert.equal(result.status, 'capability_reduced', label);
    assert.equal(makerSaleEligible(ctx.sqlite, 'mk_olive'), false, label);
    const snapshot = ctx.sqlite.prepare(`SELECT * FROM maker_capability_snapshots
      WHERE provider_event_id=?`).get(`evt_connect_block_${label.replaceAll(' ', '_')}`);
    assert.equal(snapshot.requirements_block, 1, label);
    assert.equal(snapshot.application_status, 'applied', label);
  }

  const capabilityCases = [
    ['missing capabilities', OMIT],
    ['missing transfers capability', {card_payments: 'active'}],
    ['inactive card capability', {card_payments: 'inactive', transfers: 'active'}]
  ];
  for (const [label, capabilities] of capabilityCases) {
    const ctx = context();
    const eventId = `evt_connect_block_${label.replaceAll(' ', '_')}`;
    const result = acceptEvent(ctx.sqlite, connectEvent({
      id: eventId,
      created: SEED_NOW + 101,
      capabilities
    }), ctx.now());
    assert.equal(result.status, 'capability_reduced', label);
    assert.equal(makerSaleEligible(ctx.sqlite, 'mk_olive'), false, label);
    assert.equal(ctx.sqlite.prepare('SELECT requirements_block FROM maker_capability_snapshots WHERE provider_event_id=?').get(eventId).requirements_block, 1, label);
  }
});

test('Connect ordering is monotonic across stale and same-second delivery, with strictly newer recovery', () => {
  const ctx = context();
  const time = SEED_NOW + 200;
  assert.equal(acceptEvent(ctx.sqlite, connectEvent({
    id: 'evt_connect_newer_block',
    created: time,
    requirements: completeRequirements({currently_due: ['external_account']})
  }), ctx.now()).status, 'capability_reduced');
  assert.equal(makerSaleEligible(ctx.sqlite, 'mk_olive'), false);

  assert.equal(acceptEvent(ctx.sqlite, connectEvent({
    id: 'evt_connect_older_enable',
    created: time - 1
  }), ctx.now()).status, 'stale_ignored');
  assert.equal(makerSaleEligible(ctx.sqlite, 'mk_olive'), false);

  assert.equal(acceptEvent(ctx.sqlite, connectEvent({
    id: 'evt_connect_equal_enable',
    created: time
  }), ctx.now()).status, 'stale_ignored');
  assert.equal(makerSaleEligible(ctx.sqlite, 'mk_olive'), false);

  const recovery = acceptEvent(ctx.sqlite, connectEvent({
    id: 'evt_connect_strictly_newer_enable',
    created: time + 1
  }), ctx.now());
  assert.equal(recovery.status, 'capability_enabled');
  assert.equal(makerSaleEligible(ctx.sqlite, 'mk_olive'), true);
  assert.equal(ctx.sqlite.prepare(`SELECT application_status FROM maker_capability_snapshots
    WHERE provider_event_id='evt_connect_older_enable'`).get().application_status, 'stale_ignored');
});

test('same-second reductions win and cannot be undone by an equal-time enabling event', () => {
  const ctx = context();
  const time = SEED_NOW + 300;
  assert.equal(acceptEvent(ctx.sqlite, connectEvent({id: 'evt_connect_same_enable_first', created: time}), ctx.now()).status, 'capability_enabled');
  assert.equal(acceptEvent(ctx.sqlite, connectEvent({
    id: 'evt_connect_same_block',
    created: time,
    requirements: completeRequirements({pending_verification: ['person.verification.document']})
  }), ctx.now()).status, 'capability_reduced');
  assert.equal(ctx.sqlite.prepare(`SELECT application_status FROM maker_capability_snapshots
    WHERE provider_event_id='evt_connect_same_block'`).get().application_status, 'equal_time_blocked');
  assert.equal(acceptEvent(ctx.sqlite, connectEvent({id: 'evt_connect_same_enable_again', created: time}), ctx.now()).status, 'stale_ignored');
  assert.equal(makerSaleEligible(ctx.sqlite, 'mk_olive'), false);
});

test('checkout confirmation binds fixture provider IDs, amount, currency, and transfer group', () => {
  const ctx = context();
  const orderId = 'ord_provider_binding';
  const created = createPendingOrder(ctx, orderId);
  const event = checkoutEvent({
    eventId: 'evt_provider_binding_paid', orderId, totalCents: created.quote.totalCents, created: ctx.now()
  });
  assert.equal(acceptEvent(ctx.sqlite, event, ctx.now()).status, 'confirmed');
  const binding = ctx.sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(orderId);
  assert.deepEqual({
    checkout: binding.checkout_session_id,
    intent: binding.payment_intent_id,
    charge: binding.charge_id,
    amount: binding.amount_cents,
    currency: binding.currency,
    group: binding.transfer_group
  }, {
    checkout: `cs_fixture_${orderId}`,
    intent: `pi_fixture_${orderId}`,
    charge: `ch_fixture_${orderId}`,
    amount: created.quote.totalCents,
    currency: 'USD',
    group: `tg_${orderId}`
  });
  assert.equal(ctx.sqlite.prepare(`SELECT state FROM provider_reconciliations
    WHERE object_type='checkout_session' AND provider_object_id=?`).get(binding.checkout_session_id).state, 'matched');
});

test('checkout provider binding rejects bad IDs/group and amount or currency mismatches', () => {
  const bindingCases = [
    ['session id', {id: 'cs_live_forbidden'}],
    ['payment intent id', {payment_intent: 'pi_live_forbidden'}],
    ['charge id', {charge: 'ch_live_forbidden'}],
    ['transfer group', {metadata: {transfer_group: 'tg_wrong_group'}}]
  ];
  for (const [label, objectOverrides] of bindingCases) {
    const ctx = context();
    const orderId = `ord_bad_${label.replaceAll(' ', '_')}`;
    const created = createPendingOrder(ctx, orderId);
    const result = acceptEvent(ctx.sqlite, checkoutEvent({
      eventId: `evt_bad_${label.replaceAll(' ', '_')}`,
      orderId,
      totalCents: created.quote.totalCents,
      created: ctx.now(),
      objectOverrides
    }), ctx.now());
    assert.equal(result.status, 'manual_review', label);
    assert.equal(ctx.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(orderId).payment_status, 'manual_review', label);
    assert.equal(ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM provider_order_bindings WHERE order_id=?').get(orderId).n, 0, label);
  }

  for (const [label, objectOverrides] of [['amount', {amount_total: 1}], ['currency', {currency: 'eur'}]]) {
    const ctx = context();
    const orderId = `ord_event_mismatch_${label}`;
    const created = createPendingOrder(ctx, orderId);
    const result = acceptEvent(ctx.sqlite, checkoutEvent({
      eventId: `evt_event_mismatch_${label}`,
      orderId,
      totalCents: created.quote.totalCents,
      created: ctx.now(),
      objectOverrides
    }), ctx.now());
    assert.equal(result.status, 'manual_review', label);
    assert.equal(ctx.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(orderId).payment_status, 'manual_review', label);
    assert.equal(ctx.sqlite.prepare(`SELECT reason FROM provider_reconciliations
      WHERE order_id=? AND state='manual_review' ORDER BY created_at, id LIMIT 1`).get(orderId).reason,
    'checkout_amount_currency_metadata_mismatch', label);
  }
});

test('transfer reconciliation binds ID, amount, currency, destination, source charge, and group', () => {
  const ctx = context();
  const orderId = 'ord_transfer_binding';
  confirmOrder(ctx, orderId);
  const {expected, object} = transferObject(ctx, orderId, 'tr_fixture_transfer_binding');
  const event = {id: 'evt_transfer_binding', type: 'transfer.created', livemode: false, created: ctx.now(), data: {object}};
  assert.equal(acceptEvent(ctx.sqlite, event, ctx.now()).status, 'transfer_matched');
  const row = ctx.sqlite.prepare(`SELECT * FROM provider_reconciliations
    WHERE object_type='transfer' AND provider_object_id=? AND state='matched'`).get(object.id);
  assert.equal(row.order_id, orderId);
  assert.equal(row.suborder_id, expected.suborder_id);
  assert.equal(row.amount_cents, expected.amount_cents);
  assert.equal(row.currency, 'USD');
  assert.equal(row.destination, expected.expected_destination);
  assert.equal(row.source_charge, expected.expected_source_charge);
  assert.equal(row.transfer_group, expected.expected_transfer_group);
});

test('every transfer binding mismatch enters manual review and exact duplicates are idempotent', () => {
  const mutations = [
    ['id', (object) => ({...object, id: 'tr_live_forbidden'})],
    ['amount', (object) => ({...object, amount: object.amount + 1})],
    ['currency', (object) => ({...object, currency: 'eur'})],
    ['destination', (object) => ({...object, destination: 'fixture_wrong_connect'})],
    ['source', (object) => ({...object, source_transaction: 'ch_fixture_wrong_source'})],
    ['group', (object) => ({...object, transfer_group: 'tg_wrong_group'})]
  ];
  for (const [label, mutate] of mutations) {
    const ctx = context();
    const orderId = `ord_transfer_bad_${label}`;
    confirmOrder(ctx, orderId);
    const {object} = transferObject(ctx, orderId, `tr_fixture_bad_${label}`);
    const result = acceptEvent(ctx.sqlite, {
      id: `evt_transfer_bad_${label}`, type: 'transfer.created', livemode: false, created: ctx.now(), data: {object: mutate(object)}
    }, ctx.now());
    assert.equal(result.status, 'manual_review', label);
  }

  const ctx = context();
  const orderId = 'ord_transfer_duplicate';
  confirmOrder(ctx, orderId);
  const {object} = transferObject(ctx, orderId, 'tr_fixture_duplicate');
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_transfer_duplicate_first', type: 'transfer.created', livemode: false, created: ctx.now(), data: {object}
  }, ctx.now()).status, 'transfer_matched');
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_transfer_duplicate_second', type: 'transfer.created', livemode: false, created: ctx.now() + 1, data: {object}
  }, ctx.now()).status, 'duplicate_provider_object');
  assert.equal(ctx.sqlite.prepare(`SELECT COUNT(*) AS n FROM provider_reconciliations
    WHERE object_type='transfer' AND provider_object_id=? AND state='matched'`).get(object.id).n, 1);
});

test('an out-of-order transfer is durably held and reconciled after payment creates its expectation', () => {
  const ctx = context();
  const orderId = 'ord_transfer_out_of_order';
  const created = createPendingOrder(ctx, orderId);
  const sub = created.suborders[0];
  const maker = ctx.sqlite.prepare('SELECT connect_account_ref FROM maker_profiles WHERE id=?').get(sub.maker_id);
  const object = {
    id: 'tr_fixture_out_of_order',
    livemode: false,
    amount: sub.transfer_cents,
    currency: 'usd',
    destination: maker.connect_account_ref,
    source_transaction: `ch_fixture_${orderId}`,
    transfer_group: `tg_${orderId}`,
    metadata: {order_id: orderId, suborder_id: sub.id}
  };
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_transfer_out_of_order', type: 'transfer.created', livemode: false, created: ctx.now(), data: {object}
  }, ctx.now()).status, 'held_out_of_order');
  assert.equal(ctx.sqlite.prepare(`SELECT state FROM provider_reconciliations
    WHERE provider_object_id=? ORDER BY created_at, id LIMIT 1`).get(object.id).state, 'out_of_order');

  const paid = checkoutEvent({
    eventId: 'evt_transfer_out_of_order_paid', orderId, totalCents: created.quote.totalCents, created: ctx.now() + 1
  });
  assert.equal(acceptEvent(ctx.sqlite, paid, ctx.now()).status, 'confirmed');
  assert.equal(ctx.sqlite.prepare(`SELECT COUNT(*) AS n FROM provider_reconciliations
    WHERE object_type='transfer' AND provider_object_id=? AND state='matched'`).get(object.id).n, 1);
});

test('transfer reversals accumulate, deduplicate, and send an over-reversal to manual review', () => {
  const ctx = context();
  const orderId = 'ord_transfer_reversal';
  confirmOrder(ctx, orderId);
  const {expected, object: transfer} = transferObject(ctx, orderId, 'tr_fixture_reversal_base');
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_transfer_reversal_base', type: 'transfer.created', livemode: false, created: ctx.now(), data: {object: transfer}
  }, ctx.now()).status, 'transfer_matched');

  const firstAmount = Math.max(1, Math.floor(expected.amount_cents / 2));
  const secondAmount = expected.amount_cents - firstAmount;
  const reversal = (id, amount) => ({
    id,
    livemode: false,
    transfer: transfer.id,
    amount,
    currency: 'usd',
    metadata: {order_id: orderId, suborder_id: expected.suborder_id}
  });
  const first = reversal('trr_fixture_reversal_part_one', firstAmount);
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_reversal_part_one', type: 'transfer.reversed', livemode: false, created: ctx.now() + 1, data: {object: first}
  }, ctx.now()).status, 'transfer_reversal_matched');
  assert.equal(ctx.sqlite.prepare('SELECT transfer_status FROM suborders WHERE id=?').get(expected.suborder_id).transfer_status, 'partially_reversed');

  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_reversal_part_one_duplicate', type: 'transfer.reversed', livemode: false, created: ctx.now() + 2, data: {object: first}
  }, ctx.now()).status, 'duplicate_provider_object');

  const second = reversal('trr_fixture_reversal_part_two', secondAmount);
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_reversal_part_two', type: 'transfer.reversed', livemode: false, created: ctx.now() + 3, data: {object: second}
  }, ctx.now()).status, 'transfer_reversal_matched');
  assert.equal(ctx.sqlite.prepare('SELECT transfer_status FROM suborders WHERE id=?').get(expected.suborder_id).transfer_status, 'reversed');
  const cumulative = ctx.sqlite.prepare(`SELECT MAX(cumulative_amount_cents) AS n FROM provider_reconciliations
    WHERE object_type='transfer_reversal' AND related_provider_id=? AND state='matched'`).get(transfer.id).n;
  assert.equal(cumulative, expected.amount_cents);

  const over = reversal('trr_fixture_reversal_over', 1);
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_reversal_over', type: 'transfer.reversed', livemode: false, created: ctx.now() + 4, data: {object: over}
  }, ctx.now()).status, 'manual_review');
  assert.equal(ctx.sqlite.prepare(`SELECT state FROM provider_reconciliations
    WHERE object_type='transfer_reversal' AND provider_object_id=?`).get(over.id).state, 'manual_review');
});

test('reused provider reversal and refund identifiers reject altered immutable fields', () => {
  const reversalContext = context();
  const reversalOrderId = 'ord_reused_reversal_id';
  confirmOrder(reversalContext, reversalOrderId);
  const {expected, object: transfer} = transferObject(reversalContext, reversalOrderId, 'tr_fixture_reused_reversal');
  assert.equal(acceptEvent(reversalContext.sqlite, {
    id: 'evt_reused_reversal_transfer', type: 'transfer.created', livemode: false,
    created: reversalContext.now(), data: {object: transfer}
  }, reversalContext.now()).status, 'transfer_matched');
  const reversal = {
    id: 'trr_fixture_reused_reversal', livemode: false, transfer: transfer.id,
    amount: Math.max(1, Math.floor(expected.amount_cents / 2)), currency: 'usd',
    metadata: {order_id: reversalOrderId, suborder_id: expected.suborder_id}
  };
  assert.equal(acceptEvent(reversalContext.sqlite, {
    id: 'evt_reused_reversal_original', type: 'transfer.reversed', livemode: false,
    created: reversalContext.now() + 1, data: {object: reversal}
  }, reversalContext.now()).status, 'transfer_reversal_matched');
  assert.equal(acceptEvent(reversalContext.sqlite, {
    id: 'evt_reused_reversal_altered', type: 'transfer.reversed', livemode: false,
    created: reversalContext.now() + 2, data: {object: {...reversal, amount: reversal.amount + 1}}
  }, reversalContext.now()).status, 'manual_review');
  assert.equal(reversalContext.sqlite.prepare(`SELECT COUNT(*) AS n FROM provider_reconciliations
    WHERE object_type='transfer_reversal' AND provider_object_id=? AND state='manual_review'
      AND reason='provider_object_rebound'`).get(reversal.id).n, 1);

  const refundContext = context();
  const refundOrderId = 'ord_reused_refund_id';
  confirmOrder(refundContext, refundOrderId);
  const binding = refundContext.sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(refundOrderId);
  const sub = refundContext.sqlite.prepare('SELECT * FROM suborders WHERE order_id=?').get(refundOrderId);
  const refund = {
    id: 're_fixture_reused_refund', amount: 1000, currency: 'usd',
    metadata: {suborder_id: sub.id, merchandise_cents: 1000, shipping_cents: 0, tax_cents: 0}
  };
  const charge = (item) => ({
    id: binding.charge_id, payment_intent: binding.payment_intent_id, livemode: false,
    currency: 'usd', amount_refunded: item.amount, metadata: {order_id: refundOrderId},
    refunds: {data: [item]}
  });
  assert.equal(acceptEvent(refundContext.sqlite, {
    id: 'evt_reused_refund_original', type: 'charge.refunded', livemode: false,
    created: refundContext.now() + 1, data: {object: charge(refund)}
  }, refundContext.now()).status, 'reversal_planned');
  const alteredRefund = {
    ...refund,
    amount: 1001,
    metadata: {...refund.metadata, merchandise_cents: 1001}
  };
  assert.equal(acceptEvent(refundContext.sqlite, {
    id: 'evt_reused_refund_altered', type: 'charge.refunded', livemode: false,
    created: refundContext.now() + 2, data: {object: charge(alteredRefund)}
  }, refundContext.now()).status, 'manual_review');
  assert.equal(refundContext.sqlite.prepare(`SELECT COUNT(*) AS n FROM provider_reconciliations
    WHERE object_type='refund' AND provider_object_id=? AND state='manual_review'
      AND reason='provider_object_rebound'`).get(refund.id).n, 1);
});

test('failure, dispute, and payout events cannot mutate orders from metadata alone', () => {
  const failureContext = context();
  const failureOrderId = 'ord_bound_failure';
  confirmOrder(failureContext, failureOrderId);
  const failureOrder = failureContext.sqlite.prepare('SELECT * FROM orders WHERE id=?').get(failureOrderId);
  assert.equal(acceptEvent(failureContext.sqlite, {
    id: 'evt_unbound_payment_failure', type: 'payment_intent.payment_failed', livemode: false,
    created: failureContext.now() + 1,
    data: {object: {
      id: 'pi_fixture_wrong_failure', livemode: false, amount: failureOrder.total_cents, currency: 'usd',
      metadata: {order_id: failureOrderId, transfer_group: failureOrder.transfer_group}
    }}
  }, failureContext.now()).status, 'manual_review');
  assert.equal(failureContext.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(failureOrderId).payment_status, 'confirmed');
  const failureReview = failureContext.sqlite.prepare(`SELECT * FROM provider_reconciliations
    WHERE provider_object_id='pi_fixture_wrong_failure'`).get();
  assert.equal(failureReview.order_id, null);
  assert.equal(failureReview.reason, 'payment_failure_unbound');
  const failureBinding = failureContext.sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(failureOrderId);
  const unrelatedFailureBefore = failureContext.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status;
  assert.equal(acceptEvent(failureContext.sqlite, {
    id: 'evt_bound_failure_conflicting_metadata', type: 'payment_intent.payment_failed', livemode: false,
    created: failureContext.now() + 2,
    data: {object: {
      id: failureBinding.payment_intent_id, livemode: false, amount: failureBinding.amount_cents, currency: 'usd',
      metadata: {order_id: 'ord_multi', transfer_group: failureBinding.transfer_group}
    }}
  }, failureContext.now()).status, 'manual_review');
  assert.equal(failureContext.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(failureOrderId).payment_status, 'manual_review');
  assert.equal(failureContext.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status, unrelatedFailureBefore);

  const disputeContext = context();
  const disputeOrderId = 'ord_bound_dispute';
  confirmOrder(disputeContext, disputeOrderId);
  const disputeOrder = disputeContext.sqlite.prepare('SELECT * FROM orders WHERE id=?').get(disputeOrderId);
  assert.equal(acceptEvent(disputeContext.sqlite, {
    id: 'evt_unbound_dispute', type: 'charge.dispute.created', livemode: false,
    created: disputeContext.now() + 1,
    data: {object: {
      id: 'dp_fixture_wrong_charge', livemode: false, charge: 'ch_fixture_not_the_bound_charge',
      amount: disputeOrder.total_cents, currency: 'usd', metadata: {order_id: disputeOrderId}
    }}
  }, disputeContext.now()).status, 'manual_review');
  assert.equal(disputeContext.sqlite.prepare('SELECT COUNT(*) AS n FROM dispute_ledger WHERE order_id=?').get(disputeOrderId).n, 0);
  assert.equal(disputeContext.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(disputeOrderId).payment_status, 'confirmed');
  const disputeReview = disputeContext.sqlite.prepare(`SELECT * FROM provider_reconciliations
    WHERE provider_object_id='dp_fixture_wrong_charge'`).get();
  assert.equal(disputeReview.order_id, null);
  assert.equal(disputeReview.reason, 'dispute_unbound');
  const disputeBinding = disputeContext.sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(disputeOrderId);
  const unrelatedDisputeBefore = disputeContext.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status;
  assert.equal(acceptEvent(disputeContext.sqlite, {
    id: 'evt_bound_dispute_conflicting_metadata', type: 'charge.dispute.created', livemode: false,
    created: disputeContext.now() + 2,
    data: {object: {
      id: 'dp_fixture_bound_wrong_metadata', livemode: false, charge: disputeBinding.charge_id,
      amount: disputeOrder.total_cents, currency: 'usd', metadata: {order_id: 'ord_multi'}
    }}
  }, disputeContext.now()).status, 'manual_review');
  assert.equal(disputeContext.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(disputeOrderId).payment_status, 'manual_review');
  assert.equal(disputeContext.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status, unrelatedDisputeBefore);

  const payoutContext = context();
  const before = payoutContext.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status;
  assert.equal(acceptEvent(payoutContext.sqlite, {
    id: 'evt_unbound_payout', type: 'payout.failed', livemode: false, created: payoutContext.now(),
    data: {object: {
      id: 'po_fixture_failed_payout', livemode: false, amount: 500, currency: 'usd',
      destination: 'fixture_olive_connect', metadata: {order_id: 'ord_multi'}
    }}
  }, payoutContext.now()).status, 'manual_review');
  assert.equal(payoutContext.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status, before);
  const payoutReview = payoutContext.sqlite.prepare(`SELECT * FROM provider_reconciliations
    WHERE provider_object_id='po_fixture_failed_payout'`).get();
  assert.equal(payoutReview.order_id, null);
  assert.equal(payoutReview.reason, 'payout_not_bound_to_order');
});

test('refund reconciliation binds charge, PaymentIntent, refund IDs, amount, currency, and cumulative partials', () => {
  const ctx = context();
  const orderId = 'ord_refund_binding';
  confirmOrder(ctx, orderId);
  const binding = ctx.sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(orderId);
  const sub = ctx.sqlite.prepare('SELECT * FROM suborders WHERE order_id=?').get(orderId);
  const refund = (id) => ({
    id,
    amount: 1000,
    currency: 'usd',
    metadata: {suborder_id: sub.id, merchandise_cents: 1000, shipping_cents: 0, tax_cents: 0}
  });
  const first = refund('re_fixture_partial_one');
  const charge = (refunds) => ({
    id: binding.charge_id,
    payment_intent: binding.payment_intent_id,
    livemode: false,
    currency: 'usd',
    amount_refunded: refunds.reduce((sum, item) => sum + item.amount, 0),
    metadata: {order_id: orderId},
    refunds: {data: refunds}
  });
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_refund_partial_one', type: 'charge.refunded', livemode: false, created: ctx.now() + 1, data: {object: charge([first])}
  }, ctx.now()).status, 'reversal_planned');

  const second = refund('re_fixture_partial_two');
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_refund_partial_two', type: 'charge.refunded', livemode: false, created: ctx.now() + 2, data: {object: charge([first, second])}
  }, ctx.now()).status, 'reversal_planned');
  const persisted = ctx.sqlite.prepare(`SELECT COUNT(*) AS count, SUM(merchandise_cents + shipping_cents + tax_cents) AS amount
    FROM refund_ledger WHERE provider_refund_id IS NOT NULL AND suborder_id=?`).get(sub.id);
  assert.equal(persisted.count, 2);
  assert.equal(persisted.amount, 2000);
  assert.equal(ctx.sqlite.prepare(`SELECT COUNT(*) AS n FROM provider_reconciliations
    WHERE object_type='refund' AND state='matched' AND related_provider_id=?`).get(binding.charge_id).n, 2);
});

test('refund provider binding mismatches and ambiguous multi-maker allocations enter manual review', () => {
  const mismatches = [
    ['charge', (object) => ({...object, id: 'ch_fixture_wrong_charge'})],
    ['payment intent', (object) => ({...object, payment_intent: 'pi_fixture_wrong_intent'})],
    ['currency', (object) => ({...object, currency: 'eur'})],
    ['amount', (object) => ({...object, amount_refunded: object.amount_refunded + 1})]
  ];
  for (const [label, mutate] of mismatches) {
    const ctx = context();
    const orderId = `ord_refund_bad_${label.replaceAll(' ', '_')}`;
    confirmOrder(ctx, orderId);
    const binding = ctx.sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(orderId);
    const sub = ctx.sqlite.prepare('SELECT * FROM suborders WHERE order_id=?').get(orderId);
    const object = {
      id: binding.charge_id,
      payment_intent: binding.payment_intent_id,
      livemode: false,
      currency: 'usd',
      amount_refunded: 100,
      metadata: {order_id: orderId},
      refunds: {data: [{
        id: `re_fixture_bad_${label.replaceAll(' ', '_')}`,
        amount: 100,
        currency: 'usd',
        metadata: {suborder_id: sub.id, merchandise_cents: 100, shipping_cents: 0, tax_cents: 0}
      }]}
    };
    assert.equal(acceptEvent(ctx.sqlite, {
      id: `evt_refund_bad_${label.replaceAll(' ', '_')}`,
      type: 'charge.refunded', livemode: false, created: ctx.now(), data: {object: mutate(object)}
    }, ctx.now()).status, 'manual_review', label);
  }

  const ctx = context();
  const binding = ctx.sqlite.prepare("SELECT * FROM provider_order_bindings WHERE order_id='ord_multi'").get();
  const ambiguous = {
    id: binding.charge_id,
    payment_intent: binding.payment_intent_id,
    livemode: false,
    currency: 'usd',
    amount_refunded: 500,
    metadata: {order_id: 'ord_multi'},
    refunds: {data: [{id: 're_fixture_ambiguous_multi', amount: 500, currency: 'usd', metadata: {}}]}
  };
  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_refund_ambiguous_multi', type: 'charge.refunded', livemode: false, created: ctx.now(), data: {object: ambiguous}
  }, ctx.now()).status, 'manual_review');
  const review = ctx.sqlite.prepare(`SELECT * FROM provider_reconciliations
    WHERE object_type='refund' AND provider_object_id='re_fixture_ambiguous_multi'`).get();
  assert.equal(review.state, 'manual_review');
  assert.equal(review.reason, 'refund_allocation_ambiguous');
});

test('tax-liability-self stays off by default and false, and requires a branded reviewed policy', () => {
  const input = {
    mode: 'test',
    currency: 'USD',
    amountCents: 100,
    transferGroup: 'tg_policy_test',
    idempotencyKey: 'checkout:policy-test',
    orderId: 'ord_policy_test',
    lines: [{amountCents: 100, quantity: 1}]
  };
  const defaultContract = buildCheckoutContract(input);
  assert.equal(defaultContract.form['automatic_tax[liability][type]'], undefined);
  const explicitFalse = buildCheckoutContract({...input, automaticTaxLiabilitySelf: false}, LOCAL_CHECKOUT_CONTRACT_POLICY);
  assert.equal(explicitFalse.form['automatic_tax[liability][type]'], undefined);
  assert.throws(() => buildCheckoutContract({...input, automaticTaxLiabilitySelf: true}), /liability_gate_disabled/);

  const approved = createReviewedCheckoutContractPolicy('review_counsel_tax_2026_11_26_001');
  assert.equal(Object.isFrozen(approved), true);
  const approvedContract = buildCheckoutContract({...input, automaticTaxLiabilitySelf: true}, approved);
  assert.equal(approvedContract.form['automatic_tax[liability][type]'], 'self');

  assert.throws(() => createReviewedCheckoutContractPolicy('review_pending'), /liability_review_required/);
  assert.throws(() => createReviewedCheckoutContractPolicy('review_x'), /liability_review_required/);
  assert.throws(() => buildCheckoutContract({
    ...input,
    automaticTaxLiabilitySelf: true,
    contractPolicy: {automaticTaxLiabilitySelfApproved: true, taxLiabilitySelfReviewId: 'review_forged_12345678'}
  }), /liability_gate_disabled/);
  assert.throws(() => buildCheckoutContract(
    {...input, automaticTaxLiabilitySelf: true},
    Object.freeze({automaticTaxLiabilitySelfApproved: true, taxLiabilitySelfReviewId: 'review_forged_12345678'})
  ), /invalid_contract_policy/);
});

test('bounded streaming accepts the exact limit and cancels before retaining limit plus one', async () => {
  const exact = streamRequest([
    Uint8Array.from([1, 2]),
    Uint8Array.from([3, 4, 5])
  ]);
  assert.deepEqual([...await readLimitedBody(exact.request, 5)], [1, 2, 3, 4, 5]);
  assert.equal(exact.state.cancelled, null);

  const oversized = streamRequest([
    Uint8Array.from([1, 2, 3]),
    Uint8Array.from([4, 5, 6]),
    Uint8Array.from([7, 8, 9])
  ]);
  await assert.rejects(() => readLimitedBody(oversized.request, 5), (error) => {
    assert.equal(error.code, 'body_too_large');
    assert.equal(error.status, 413);
    return true;
  });
  assert.equal(oversized.state.cancelled, 'body_too_large');
  assert.ok(oversized.state.pulls <= 2, `read ${oversized.state.pulls} chunks after the cap was crossed`);
});

test('a legal multi-chunk webhook verifies against the exact streamed bytes', async () => {
  const ctx = context();
  const event = {
    id: 'evt_streamed_webhook_legal',
    type: 'invoice.paid',
    livemode: false,
    created: ctx.now(),
    data: {object: {livemode: false, metadata: {fixture: 'streamed'}}}
  };
  const body = JSON.stringify(event);
  const bytes = new TextEncoder().encode(body);
  assert.ok(bytes.byteLength < BODY_LIMIT);
  const signature = await signWebhook(ctx.env.WEBHOOK_SECRET, body, ctx.now());
  const streamed = streamRequest([
    bytes.slice(0, 7),
    bytes.slice(7, 31),
    bytes.slice(31)
  ], {'content-type': 'application/json', 'stripe-signature': signature});
  const accepted = await verifyAndAccept(ctx.sqlite, ctx.env, streamed.request, ctx.now());
  assert.deepEqual(accepted, {duplicate: false, status: 'ignored'});
  assert.equal(streamed.state.cancelled, null);
});

test('a local provider expectation lets a matching pre-payment failure fail only that pending order', () => {
  const ctx = context();
  const orderId = 'ord_early_failure';
  const created = createPendingOrder(ctx, orderId);
  const expectation = ctx.sqlite.prepare('SELECT * FROM provider_expectations WHERE order_id=?').get(orderId);
  assert.equal(expectation.adapter, 'local_mock');
  assert.equal(expectation.executed, 0);
  assert.equal(expectation.checkout_session_id, `cs_fixture_${orderId}`);
  assert.equal(expectation.payment_intent_id, `pi_fixture_${orderId}`);
  assert.equal(expectation.expected_charge_id, `ch_fixture_${orderId}`);
  assert.equal(expectation.amount_cents, created.quote.totalCents);
  assert.equal(ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM provider_order_bindings WHERE order_id=?').get(orderId).n, 0);
  const unrelatedBefore = ctx.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status;

  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_early_failure_unbound', type: 'payment_intent.payment_failed', livemode: false, created: ctx.now() + 1,
    data: {object: {
      id: 'pi_fixture_not_this_order', livemode: false, amount: created.quote.totalCents, currency: 'usd',
      metadata: {order_id: orderId, transfer_group: created.transferGroup}
    }}
  }, ctx.now()).status, 'manual_review');
  assert.equal(ctx.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(orderId).payment_status, 'pending');
  assert.equal(ctx.sqlite.prepare("SELECT order_id FROM provider_reconciliations WHERE provider_object_id='pi_fixture_not_this_order'").get().order_id, null);

  assert.equal(acceptEvent(ctx.sqlite, {
    id: 'evt_early_failure_match', type: 'payment_intent.payment_failed', livemode: false, created: ctx.now() + 2,
    data: {object: {
      id: expectation.payment_intent_id, livemode: false, amount: expectation.amount_cents, currency: 'usd',
      metadata: {order_id: orderId, transfer_group: expectation.transfer_group}
    }}
  }, ctx.now()).status, 'failed');
  assert.equal(ctx.sqlite.prepare('SELECT payment_status, checkout_activated FROM orders WHERE id=?').get(orderId).payment_status, 'failed');
  assert.equal(ctx.sqlite.prepare('SELECT checkout_activated FROM orders WHERE id=?').get(orderId).checkout_activated, 0);
  assert.equal(ctx.sqlite.prepare(`SELECT COUNT(*) AS n FROM transfer_ledger t JOIN suborders s ON s.id=t.suborder_id WHERE s.order_id=?`).get(orderId).n, 0);
  assert.equal(ctx.sqlite.prepare(`SELECT reason FROM provider_reconciliations WHERE provider_event_id='evt_early_failure_match'`).get().reason, 'payment_failure_expectation_matched');
  assert.equal(ctx.sqlite.prepare("SELECT payment_status FROM orders WHERE id='ord_multi'").get().payment_status, unrelatedBefore);

  assert.equal(acceptEvent(ctx.sqlite, checkoutEvent({
    eventId: 'evt_early_failure_late_paid', orderId, totalCents: created.quote.totalCents, created: ctx.now() + 3
  }), ctx.now()).status, 'ignored_terminal');
  assert.equal(ctx.sqlite.prepare('SELECT payment_status FROM orders WHERE id=?').get(orderId).payment_status, 'failed');
  assert.equal(ctx.sqlite.prepare(`SELECT COUNT(*) AS n FROM transfer_ledger t JOIN suborders s ON s.id=t.suborder_id WHERE s.order_id=?`).get(orderId).n, 0);
  assert.equal(ctx.sqlite.prepare('SELECT COUNT(*) AS n FROM payment_ledger WHERE order_id=?').get(orderId).n, 0);
});
