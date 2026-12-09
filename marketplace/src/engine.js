import {createHash, randomBytes} from 'node:crypto';
import {AGREEMENT_VERSION, FEE_POLICY, GATES, MAKER_RESPONSE_SECONDS} from './constants.js';
import {canonicalHash, canonicalLines, normalizeJurisdiction, normalizeSyntheticUsAddress} from './canonical.js';
import {transaction} from './db.js';
import {commissionCents, estimateProcessingCents, policyView, roundHalfUpDiv, transferCents} from './money.js';
import {redact} from './redact.js';
import {buildCheckoutContract, buildTransferContract} from './stripe-contract.js';
import {revokeUserSessions} from './auth.js';

function fail(code, status = 400) {
  return Object.assign(new Error(code), {code, status});
}

export function newId(prefix) {
  return `${prefix}_${randomBytes(8).toString('hex')}`;
}

export function deriveDisplay(listing) {
  if (listing.publication_state !== 'published') return 'unpublished';
  if (listing.sale_state === 'display_only') return 'display_only';
  if (listing.quantity_available <= 0 || listing.sale_state === 'sold_out') return 'sold_out';
  if (listing.sale_state === 'available_to_buy') return 'available_to_buy';
  return listing.sale_state;
}

function policyFor(sqlite, makerId, now) {
  const policy = sqlite.prepare(`SELECT * FROM commission_policies
    WHERE status IN ('effective', 'fixture_effective_not_approved') AND effective_at<=?
    ORDER BY effective_at DESC, version DESC LIMIT 1`).get(now);
  if (!policy) throw fail('commission_policy_unavailable', 503);
  const override = sqlite.prepare(`SELECT * FROM commission_overrides
    WHERE maker_id=? AND policy_version=? AND status IN ('effective', 'fixture_effective_not_approved') AND effective_at<=?
    ORDER BY effective_at DESC, created_at DESC, id DESC LIMIT 1`).get(makerId, policy.version, now);
  return override ? {
    ...policy,
    basis_points: override.basis_points,
    flat_fee_cents: override.flat_fee_cents,
    cap_cents: override.cap_cents,
    fee_bearer: override.fee_bearer,
    calculation_base: override.calculation_base,
    rounding: override.rounding,
    override_id: override.id,
    override: true
  } : {...policy, override_id: null, override: false};
}

function taxFor(sqlite, state, baseCents) {
  if (!state) return {taxCents: 0, status: 'address_required'};
  const rate = sqlite.prepare('SELECT * FROM synthetic_tax_rates WHERE state=?').get(state);
  if (!rate) return {taxCents: 0, status: 'fixture_rate_missing'};
  return {taxCents: roundHalfUpDiv(baseCents * rate.basis_points, 10000), status: rate.status};
}

export function quoteLines(sqlite, lines, {address = null, state = null, trustedFixtureJurisdiction = false, now = Number.MAX_SAFE_INTEGER} = {}) {
  const normalizedLines = canonicalLines(lines);
  let normalizedAddress = null;
  let jurisdiction = null;
  if (address) {
    normalizedAddress = normalizeSyntheticUsAddress(address);
    jurisdiction = normalizedAddress.state;
    if (state !== null && normalizeJurisdiction(state) !== jurisdiction) throw fail('address_jurisdiction_mismatch', 409);
  } else if (state !== null) {
    if (!trustedFixtureJurisdiction) throw fail('address_required');
    jurisdiction = normalizeJurisdiction(state);
  }
  const groups = new Map();
  for (const line of normalizedLines) {
    const row = sqlite.prepare(`SELECT l.*, m.slug AS maker_slug, m.shop_name, m.connect_account_ref, m.return_policy, m.us_state
      FROM listings l JOIN maker_profiles m ON m.id=l.maker_id WHERE l.id=?`).get(line.listingId);
    if (!row || row.publication_state !== 'published') throw fail('listing_unavailable', 404);
    const display = deriveDisplay(row);
    if (display !== 'available_to_buy') throw fail('not_for_sale', 409);
    if (row.quantity_available < line.quantity) throw fail('insufficient_inventory', 409);
    const merchandise = row.price_cents * line.quantity;
    const shipping = row.shipping_cents * line.quantity;
    const bucket = groups.get(row.maker_id) || {makerId: row.maker_id, shopName: row.shop_name, connectAccountRef: row.connect_account_ref, lines: [], merchandiseCents: 0, shippingCents: 0};
    bucket.lines.push({listingId: row.id, title: row.title, slug: row.slug, quantity: line.quantity, unitPriceCents: row.price_cents, shippingCents: row.shipping_cents, returnPolicy: row.return_policy});
    bucket.merchandiseCents += merchandise;
    bucket.shippingCents += shipping;
    groups.set(row.maker_id, bucket);
  }
  const makers = [];
  let merchandiseCents = 0;
  let shippingCents = 0;
  let taxCents = 0;
  let commissionTotal = 0;
  for (const bucket of groups.values()) {
    const policy = policyFor(sqlite, bucket.makerId, now);
    const commissionBaseCents = policy.calculation_base === 'merchandise_plus_shipping'
      ? bucket.merchandiseCents + bucket.shippingCents
      : bucket.merchandiseCents;
    const commission = commissionCents({
      merchandiseCents: bucket.merchandiseCents,
      shippingCents: bucket.shippingCents,
      calculationBase: policy.calculation_base,
      rounding: policy.rounding,
      basisPoints: policy.basis_points,
      flatCents: policy.flat_fee_cents,
      capCents: policy.cap_cents
    });
    const transfer = transferCents({merchandiseCents: bucket.merchandiseCents, shippingCents: bucket.shippingCents, commission});
    const tax = taxFor(sqlite, jurisdiction, bucket.merchandiseCents + bucket.shippingCents);
    const policySnapshot = Object.freeze({
      policyId: policy.id,
      version: policy.version,
      overrideId: policy.override_id,
      basisPoints: policy.basis_points,
      flatFeeCents: policy.flat_fee_cents,
      capCents: policy.cap_cents,
      feeBearer: policy.fee_bearer,
      calculationBase: policy.calculation_base,
      rounding: policy.rounding,
      commissionBaseCents,
      commissionCents: commission,
      status: policy.status
    });
    makers.push({...bucket, commissionCents: commission, transferCents: transfer, taxCents: tax.taxCents, taxStatus: tax.status, policyVersion: policy.version, policySnapshot});
    merchandiseCents += bucket.merchandiseCents;
    shippingCents += bucket.shippingCents;
    taxCents += tax.taxCents;
    commissionTotal += commission;
  }
  const totalCents = merchandiseCents + shippingCents + taxCents;
  return {
    currency: 'USD',
    country: 'US',
    state: jurisdiction,
    addressFingerprint: normalizedAddress ? canonicalHash(normalizedAddress) : null,
    canonicalLines: normalizedLines,
    makers,
    merchandiseCents,
    shippingCents,
    taxCents,
    commissionCents: commissionTotal,
    totalCents,
    checkoutEnabled: false,
    catalogExported: false,
    policy: policyView(),
    processingFeeEstimateCents: estimateProcessingCents(totalCents),
    taxDisclaimer: 'fixture_not_a_tax_determination'
  };
}

function snapshot(sqlite, orderId, suborderId, kind, payload, now) {
  sqlite.prepare('INSERT INTO order_snapshots(id, order_id, suborder_id, kind, payload_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId('snp'), orderId, suborderId, kind, JSON.stringify(redact(payload)), now);
}

export function createLocalOrder(sqlite, {id, buyerId, lines, state = null, releaseAt, now, addressEnvelope = null}) {
  const quote = quoteLines(sqlite, lines, {state, trustedFixtureJurisdiction: true, now});
  return transaction(sqlite, () => {
    const orderId = id || newId('ord');
    const transferGroup = `tg_${orderId}`;
    sqlite.prepare(`INSERT INTO orders(id, buyer_user_id, currency, merchandise_cents, shipping_cents, tax_cents, commission_cents, total_cents, payment_status, transfer_group, release_at, checkout_activated, created_at)
      VALUES (?, ?, 'USD', ?, ?, ?, ?, ?, 'pending', ?, ?, 0, ?)`).run(orderId, buyerId, quote.merchandiseCents, quote.shippingCents, quote.taxCents, quote.commissionCents, quote.totalCents, transferGroup, releaseAt, now);
    for (const maker of quote.makers) {
      const suborderId = newId('sub');
      sqlite.prepare(`INSERT INTO suborders(id, order_id, maker_id, merchandise_cents, shipping_cents, tax_cents, commission_cents, transfer_cents, currency, transfer_status, policy_version, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'USD', 'not_scheduled', ?, ?)`).run(suborderId, orderId, maker.makerId, maker.merchandiseCents, maker.shippingCents, maker.taxCents, maker.commissionCents, maker.transferCents, maker.policyVersion, now);
      snapshot(sqlite, orderId, suborderId, 'product', maker.lines, now);
      snapshot(sqlite, orderId, suborderId, 'shipping', {shippingCents: maker.shippingCents}, now);
      snapshot(sqlite, orderId, suborderId, 'tax', {taxCents: maker.taxCents, status: maker.taxStatus}, now);
      snapshot(sqlite, orderId, suborderId, 'commission', maker.policySnapshot, now);
      snapshot(sqlite, orderId, suborderId, 'policy', {commission: maker.policySnapshot, returnPolicy: maker.lines[0].returnPolicy, agreement: AGREEMENT_VERSION}, now);
      snapshot(sqlite, orderId, suborderId, 'payout_estimate', {transferCents: maker.transferCents, hold: 'transfer_delay'}, now);
    }
    if (addressEnvelope) {
      sqlite.prepare(`INSERT INTO shipping_addresses(id, order_id, buyer_user_id, checkout_attempt_id, quote_id, purpose, jurisdiction, field_name, envelope_json, lifecycle_state, deleted_at, created_at)
        VALUES (?, ?, ?, NULL, NULL, 'order_shipping', ?, 'shipping_address', ?, 'active', NULL, ?)`)
        .run(addressEnvelope.id, orderId, buyerId, quote.state, JSON.stringify(addressEnvelope.envelope), now);
      snapshot(sqlite, orderId, null, 'address', {envelopeId: addressEnvelope.id}, now);
    }
    const checkoutSessionId = `cs_fixture_${orderId}`;
    const paymentIntentId = `pi_fixture_${orderId}`;
    const expectedChargeId = `ch_fixture_${orderId}`;
    if (!fixtureProviderId(checkoutSessionId, 'cs') || !fixtureProviderId(paymentIntentId, 'pi') || !fixtureProviderId(expectedChargeId, 'ch')) {
      throw fail('invalid_order_id');
    }
    sqlite.prepare(`INSERT INTO provider_expectations(
      id, order_id, checkout_session_id, payment_intent_id, expected_charge_id,
      amount_cents, currency, transfer_group, adapter, executed, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'USD', ?, 'local_mock', 0, ?)`).run(
      newId('pex'), orderId, checkoutSessionId, paymentIntentId, expectedChargeId,
      quote.totalCents, transferGroup, now
    );
    if (state) {
      const rule = sqlite.prepare(`SELECT * FROM tax_rules
        WHERE state IN (?, 'US') AND effective_at<=? AND (expires_at IS NULL OR expires_at>?)
        ORDER BY CASE WHEN state=? THEN 0 ELSE 1 END, effective_at DESC, version DESC LIMIT 1`).get(quote.state, now, now, quote.state);
      sqlite.prepare(`INSERT INTO tax_facts(
        id, order_id, state, label, taxable_cents, shipping_cents, tax_cents,
        rule_version, rule_effective_at, registration_status, currency, created_at
      ) VALUES (?, ?, ?, 'synthetic', ?, ?, ?, ?, ?, ?, 'USD', ?)`).run(
        newId('tax'), orderId, quote.state, quote.merchandiseCents + quote.shippingCents, quote.shippingCents, quote.taxCents,
        rule?.version || 0, rule?.effective_at || 0, rule?.registration_status || 'fixture_unresolved', now
      );
    }
    return {orderId, transferGroup, quote};
  });
}

function postLedger(sqlite, batchId, entries, now, status = 'posted') {
  const debit = entries.filter((entry) => entry.direction === 'debit').reduce((sum, entry) => sum + entry.amount, 0);
  const credit = entries.filter((entry) => entry.direction === 'credit').reduce((sum, entry) => sum + entry.amount, 0);
  if (debit !== credit) throw fail('unbalanced_ledger', 500);
  for (const entry of entries) {
    sqlite.prepare(`INSERT INTO ledger_entries(id, batch_id, account, direction, amount_cents, currency, status, created_at) VALUES (?, ?, ?, ?, ?, 'USD', ?, ?)`)
      .run(newId('led'), batchId, entry.account, entry.direction, entry.amount, status, now);
  }
}

function fixtureProviderId(value, prefix) {
  return typeof value === 'string' && new RegExp(`^${prefix}_fixture_[A-Za-z0-9_]{2,80}$`).test(value);
}

function recordProviderReconciliation(sqlite, {
  objectType,
  providerObjectId,
  event,
  orderId = null,
  suborderId = null,
  relatedProviderId = null,
  amountCents = null,
  currency = null,
  destination = null,
  sourceCharge = null,
  transferGroup = null,
  cumulativeAmountCents = null,
  state,
  reason,
  details = {},
  now
}) {
  sqlite.prepare(`INSERT INTO provider_reconciliations(
    id, object_type, provider_object_id, provider_event_id, provider_event_created, order_id, suborder_id,
    related_provider_id, amount_cents, currency, destination, source_charge, transfer_group,
    cumulative_amount_cents, state, reason, details_json, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    newId('prc'), objectType, providerObjectId, event.id, Number.isSafeInteger(event.created) ? event.created : now,
    orderId, suborderId, relatedProviderId, amountCents,
    typeof currency === 'string' && currency.toUpperCase() === 'USD' ? 'USD' : null,
    destination, sourceCharge, transferGroup,
    cumulativeAmountCents, state, reason, JSON.stringify(redact(details)), now
  );
}

function bindProviderOrder(sqlite, order, event, object, now) {
  const checkoutSessionId = object.id;
  const paymentIntentId = object.payment_intent;
  const chargeId = object.charge;
  const expectation = sqlite.prepare('SELECT * FROM provider_expectations WHERE order_id=?').get(order.id);
  const expectationMatches = !expectation || (
    expectation.checkout_session_id === checkoutSessionId
    && expectation.payment_intent_id === paymentIntentId
    && expectation.expected_charge_id === chargeId
    && expectation.amount_cents === order.total_cents
    && expectation.transfer_group === order.transfer_group
  );
  const valid = expectationMatches && fixtureProviderId(checkoutSessionId, 'cs') && fixtureProviderId(paymentIntentId, 'pi') && fixtureProviderId(chargeId, 'ch')
    && object.metadata?.transfer_group === order.transfer_group;
  const existing = sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(order.id);
  const collision = valid ? sqlite.prepare(`SELECT * FROM provider_order_bindings
    WHERE checkout_session_id=? OR payment_intent_id=? OR charge_id=? LIMIT 1`).get(checkoutSessionId, paymentIntentId, chargeId) : null;
  const exact = existing && existing.checkout_session_id === checkoutSessionId && existing.payment_intent_id === paymentIntentId
    && existing.charge_id === chargeId && existing.amount_cents === order.total_cents && existing.currency === 'USD'
    && existing.transfer_group === order.transfer_group;
  if (!valid || (existing && !exact) || (collision && collision.order_id !== order.id)) {
    sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
    recordProviderReconciliation(sqlite, {
      objectType: 'checkout_session', providerObjectId: typeof checkoutSessionId === 'string' ? checkoutSessionId : `invalid_${event.id}`,
      event, orderId: order.id, relatedProviderId: typeof paymentIntentId === 'string' ? paymentIntentId : null,
      amountCents: Number.isSafeInteger(object.amount_total) ? object.amount_total : null, currency: object.currency || null,
      transferGroup: object.metadata?.transfer_group || null, state: 'manual_review', reason: expectationMatches ? 'provider_order_binding_mismatch' : 'provider_expectation_mismatch',
      details: {checkoutSessionId, paymentIntentId, chargeId}, now
    });
    return null;
  }
  if (!existing) {
    sqlite.prepare(`INSERT INTO provider_order_bindings(
      id, order_id, checkout_session_id, payment_intent_id, charge_id, amount_cents, currency, transfer_group, provider_event_id, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'USD', ?, ?, ?)`).run(
      newId('pob'), order.id, checkoutSessionId, paymentIntentId, chargeId, order.total_cents, order.transfer_group, event.id, now
    );
    recordProviderReconciliation(sqlite, {
      objectType: 'checkout_session', providerObjectId: checkoutSessionId, event, orderId: order.id,
      relatedProviderId: paymentIntentId, amountCents: order.total_cents, currency: 'usd', transferGroup: order.transfer_group,
      state: 'matched', reason: 'order_binding_matched', details: {chargeId}, now
    });
  }
  return sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(order.id);
}

function recordTransfers(sqlite, order, eventId, now) {
  const binding = sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(order.id);
  if (!binding) throw fail('provider_binding_missing', 409);
  const subs = sqlite.prepare('SELECT s.*, m.connect_account_ref FROM suborders s JOIN maker_profiles m ON m.id=s.maker_id WHERE s.order_id=?').all(order.id);
  for (const sub of subs) {
    const key = `transfer:${sub.id}`;
    const existing = sqlite.prepare('SELECT id FROM transfer_ledger WHERE idempotency_key=?').get(key);
    if (existing) continue;
    if (now < order.release_at) {
      sqlite.prepare("UPDATE suborders SET transfer_status='scheduled' WHERE id=?").run(sub.id);
      continue;
    }
    const contract = buildTransferContract({
      paymentStatus: 'confirmed',
      taxCents: sub.tax_cents,
      includeTax: false,
      destination: sub.connect_account_ref,
      amountCents: sub.transfer_cents,
      idempotencyKey: key,
      transferGroup: order.transfer_group,
      chargeId: binding.charge_id
    });
    sqlite.prepare(`INSERT INTO transfer_ledger(
      id, suborder_id, event_id, amount_cents, currency, idempotency_key, adapter, executed, status,
      expected_destination, expected_source_charge, expected_transfer_group, contract_json, created_at
    ) VALUES (?, ?, ?, ?, 'USD', ?, 'local_mock', 0, 'recorded_not_sent', ?, ?, ?, ?, ?)`).run(
      newId('tr'), sub.id, eventId, sub.transfer_cents, key, sub.connect_account_ref, binding.charge_id, order.transfer_group, JSON.stringify(contract), now
    );
    sqlite.prepare('INSERT OR IGNORE INTO maker_balances(maker_id, available_cents) VALUES (?, 0)').run(sub.maker_id);
    sqlite.prepare('UPDATE maker_balances SET available_cents=available_cents+? WHERE maker_id=?').run(sub.transfer_cents, sub.maker_id);
    sqlite.prepare("UPDATE suborders SET transfer_status='transferred' WHERE id=?").run(sub.id);
  }
  reconcilePendingProviderTransfers(sqlite, order.id, now);
}

export function releaseDueTransfers(sqlite, now) {
  const orders = sqlite.prepare("SELECT * FROM orders WHERE payment_status='confirmed' AND release_at<=?").all(now);
  return transaction(sqlite, () => {
    for (const order of orders) recordTransfers(sqlite, order, null, now);
    return orders.map((order) => order.id);
  });
}

function latestCapability(sqlite, makerId) {
  return sqlite.prepare(`SELECT * FROM maker_capability_snapshots
    WHERE maker_id=? AND application_status IN ('applied', 'equal_time_blocked')
    ORDER BY provider_event_created DESC, requirements_block DESC, charges_enabled ASC, payouts_enabled ASC, provider_event_id DESC
    LIMIT 1`).get(makerId) || null;
}

export function makerSaleEligible(sqlite, makerId) {
  const maker = sqlite.prepare('SELECT * FROM maker_profiles WHERE id=?').get(makerId);
  const agreement = sqlite.prepare('SELECT 1 AS ok FROM agreement_acceptances WHERE maker_id=? AND version=?').get(makerId, AGREEMENT_VERSION);
  const capability = latestCapability(sqlite, makerId);
  return Boolean(maker && maker.country === 'US' && maker.approval_state === 'approved' && agreement && capability
    && capability.charges_enabled === 1 && capability.payouts_enabled === 1 && capability.requirements_block === 0);
}

export function setSaleState(sqlite, {listingId, actorId, saleState, now, activationReason = null}) {
  const row = sqlite.prepare('SELECT * FROM listings WHERE id=?').get(listingId);
  if (!row) throw fail('not_found', 404);
  if (!['available_to_buy', 'display_only', 'sold_out'].includes(saleState)) throw fail('invalid_sale_state');
  if (row.sale_state !== saleState) {
    sqlite.prepare('UPDATE listings SET sale_state=? WHERE id=?').run(saleState, listingId);
    sqlite.prepare('INSERT INTO listing_state_events(id, listing_id, actor_user_id, from_state, to_state, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(newId('lse'), listingId, actorId, row.sale_state, saleState, now);
  }
  return sqlite.prepare('SELECT * FROM listings WHERE id=?').get(listingId);
}

function reconcileMaker(sqlite, makerId, now) {
  if (makerSaleEligible(sqlite, makerId)) return;
  const maker = sqlite.prepare('SELECT owner_user_id FROM maker_profiles WHERE id=?').get(makerId);
  const rows = sqlite.prepare("SELECT id FROM listings WHERE maker_id=? AND sale_state='available_to_buy'").all(makerId);
  for (const row of rows) setSaleState(sqlite, {listingId: row.id, actorId: maker.owner_user_id, saleState: 'display_only', now});
}

const REQUIREMENT_COLLECTIONS = Object.freeze(['currently_due', 'past_due', 'pending_verification', 'eventually_due']);

function capabilityEvidence(object) {
  const requirements = object.requirements;
  const complete = requirements && typeof requirements === 'object'
    && REQUIREMENT_COLLECTIONS.every((key) => Array.isArray(requirements[key]));
  const outstanding = complete && REQUIREMENT_COLLECTIONS.some((key) => requirements[key].length > 0);
  const capabilitiesComplete = object.capabilities && typeof object.capabilities === 'object'
    && ['card_payments', 'transfers'].every((key) => Object.hasOwn(object.capabilities, key));
  const capabilityInactive = !capabilitiesComplete
    || ['card_payments', 'transfers'].some((key) => object.capabilities[key] !== 'active');
  const blocked = !complete || outstanding || Boolean(requirements?.disabled_reason) || requirements?.current_deadline != null
    || object.charges_enabled !== true || object.payouts_enabled !== true || capabilityInactive;
  return {
    blocked,
    normalized: {
      complete: Boolean(complete),
      disabledReason: requirements?.disabled_reason || null,
      currentDeadline: requirements?.current_deadline ?? null,
      collections: Object.fromEntries(REQUIREMENT_COLLECTIONS.map((key) => [key, Array.isArray(requirements?.[key]) ? [...requirements[key]].sort() : null])),
      capabilities: object.capabilities && typeof object.capabilities === 'object' ? {
        cardPayments: object.capabilities.card_payments ?? null,
        transfers: object.capabilities.transfers ?? null
      } : null
    }
  };
}

function reduceCapabilityEvent(sqlite, event, object, now) {
  const makerId = object.metadata?.maker_id;
  const maker = sqlite.prepare('SELECT id, connect_account_ref FROM maker_profiles WHERE id=?').get(makerId);
  if (!maker || typeof object.id !== 'string' || object.id !== maker.connect_account_ref || !Number.isSafeInteger(event.created) || event.created < 0) {
    throw fail('invalid_event');
  }
  const evidence = capabilityEvidence(object);
  const latest = latestCapability(sqlite, makerId);
  let applicationStatus = 'applied';
  if (latest && event.created < latest.provider_event_created) applicationStatus = 'stale_ignored';
  else if (latest && event.created === latest.provider_event_created) {
    const reduction = evidence.blocked || object.charges_enabled !== true || object.payouts_enabled !== true;
    applicationStatus = reduction ? 'equal_time_blocked' : 'stale_ignored';
  }
  const effectiveBlocked = applicationStatus === 'equal_time_blocked' ? true : evidence.blocked;
  sqlite.prepare(`INSERT INTO maker_capability_snapshots(
      id, maker_id, provider_account_ref, provider_event_id, provider_event_created,
      charges_enabled, payouts_enabled, requirements_block, requirements_json, application_status, source, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified_event', ?)`).run(
    newId('cap'), makerId, object.id, event.id, event.created,
    object.charges_enabled === true && !effectiveBlocked ? 1 : 0,
    object.payouts_enabled === true && !effectiveBlocked ? 1 : 0,
    effectiveBlocked ? 1 : 0,
    JSON.stringify(redact(evidence.normalized)), applicationStatus, now
  );
  if (applicationStatus !== 'stale_ignored') reconcileMaker(sqlite, makerId, now);
  if (applicationStatus === 'stale_ignored') return 'stale_ignored';
  return effectiveBlocked ? 'capability_reduced' : 'capability_enabled';
}

function orderById(sqlite, orderId) {
  const order = sqlite.prepare('SELECT * FROM orders WHERE id=?').get(orderId);
  if (!order) throw fail('unknown_order', 404);
  return order;
}

function confirmPayment(sqlite, order, event, object, now) {
  const binding = bindProviderOrder(sqlite, order, event, object, now);
  if (!binding) return 'manual_review';
  if (order.payment_status === 'confirmed') return 'ignored_terminal';
  if (!['pending', 'delayed'].includes(order.payment_status)) return 'ignored_terminal';
  sqlite.prepare("UPDATE orders SET payment_status='confirmed' WHERE id=?").run(order.id);
  sqlite.prepare('INSERT INTO payment_ledger(id, order_id, event_id, status, amount_cents, currency, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(newId('pay'), order.id, event.id, 'confirmed', order.total_cents, 'USD', now);
  sqlite.prepare('INSERT INTO fee_estimates(id, order_id, amount_cents, bearer, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(newId('fee'), order.id, estimateProcessingCents(order.total_cents), FEE_POLICY.bearer, now);
  const subs = sqlite.prepare('SELECT transfer_cents FROM suborders WHERE order_id=?').all(order.id);
  const transferSum = subs.reduce((sum, sub) => sum + sub.transfer_cents, 0);
  postLedger(sqlite, event.id, [
    {account: 'platform_cash', direction: 'debit', amount: order.total_cents},
    {account: 'tax_liability', direction: 'credit', amount: order.tax_cents},
    {account: 'commission_revenue', direction: 'credit', amount: order.commission_cents},
    {account: 'maker_transfer_payable', direction: 'credit', amount: transferSum}
  ], now);
  recordTransfers(sqlite, {...order, payment_status: 'confirmed'}, event.id, now);
  return now < order.release_at ? 'confirmed_transfer_delayed' : 'confirmed';
}

function reconciliationDuplicate(sqlite, objectType, providerObjectId) {
  return sqlite.prepare(`SELECT * FROM provider_reconciliations
    WHERE object_type=? AND provider_object_id=? AND state='matched'
    ORDER BY created_at, id LIMIT 1`).get(objectType, providerObjectId) || null;
}

function reconcileTransferCreated(sqlite, event, object, now) {
  const orderId = object.metadata?.order_id || null;
  const suborderId = object.metadata?.suborder_id || null;
  const transferId = object.id;
  const existing = typeof transferId === 'string' ? reconciliationDuplicate(sqlite, 'transfer', transferId) : null;
  if (existing) {
    const exact = existing.order_id === orderId && existing.suborder_id === suborderId && existing.amount_cents === object.amount
      && existing.currency.toLowerCase() === object.currency && existing.destination === object.destination
      && existing.source_charge === object.source_transaction && existing.transfer_group === object.transfer_group;
    recordProviderReconciliation(sqlite, {
      objectType: 'transfer', providerObjectId: transferId, event, orderId, suborderId,
      amountCents: Number.isSafeInteger(object.amount) ? object.amount : null, currency: object.currency || null,
      destination: object.destination || null, sourceCharge: object.source_transaction || null,
      transferGroup: object.transfer_group || null, state: exact ? 'duplicate' : 'manual_review',
      reason: exact ? 'provider_object_duplicate' : 'provider_object_rebound', details: {}, now
    });
    if (!exact && orderId) sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(orderId);
    return exact ? 'duplicate_provider_object' : 'manual_review';
  }
  const expected = suborderId ? sqlite.prepare(`SELECT t.*, s.order_id FROM transfer_ledger t
    JOIN suborders s ON s.id=t.suborder_id WHERE t.suborder_id=? ORDER BY t.created_at, t.id LIMIT 1`).get(suborderId) : null;
  const syntacticallyValid = fixtureProviderId(transferId, 'tr') && Number.isSafeInteger(event.created)
    && Number.isSafeInteger(object.amount) && object.amount >= 0 && object.currency === 'usd'
    && typeof orderId === 'string' && typeof suborderId === 'string';
  if (!expected) {
    recordProviderReconciliation(sqlite, {
      objectType: 'transfer', providerObjectId: typeof transferId === 'string' ? transferId : `invalid_${event.id}`,
      event, orderId, suborderId, amountCents: Number.isSafeInteger(object.amount) ? object.amount : null,
      currency: object.currency || null, destination: object.destination || null, sourceCharge: object.source_transaction || null,
      transferGroup: object.transfer_group || null, state: syntacticallyValid ? 'out_of_order' : 'manual_review',
      reason: syntacticallyValid ? 'expected_transfer_not_recorded' : 'invalid_transfer_object', details: {object}, now
    });
    return syntacticallyValid ? 'held_out_of_order' : 'manual_review';
  }
  const matches = syntacticallyValid && expected.order_id === orderId && expected.amount_cents === object.amount
    && expected.currency.toLowerCase() === object.currency && expected.expected_destination === object.destination
    && expected.expected_source_charge === object.source_transaction && expected.expected_transfer_group === object.transfer_group;
  recordProviderReconciliation(sqlite, {
    objectType: 'transfer', providerObjectId: transferId, event, orderId, suborderId, amountCents: object.amount,
    currency: object.currency, destination: object.destination || null, sourceCharge: object.source_transaction || null,
    transferGroup: object.transfer_group || null, state: matches ? 'matched' : 'manual_review',
    reason: matches ? 'expected_transfer_matched' : 'transfer_binding_mismatch', details: {expectedId: expected.id}, now
  });
  if (!matches) {
    sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(expected.order_id);
    sqlite.prepare("UPDATE suborders SET transfer_status='manual_review' WHERE id=?").run(expected.suborder_id);
    return 'manual_review';
  }
  return 'transfer_matched';
}

function reconcilePendingProviderTransfers(sqlite, orderId, now) {
  const pending = sqlite.prepare(`SELECT * FROM provider_reconciliations p
    WHERE p.object_type='transfer' AND p.order_id=? AND p.state='out_of_order'
      AND NOT EXISTS (
        SELECT 1 FROM provider_reconciliations m
        WHERE m.object_type='transfer' AND m.provider_object_id=p.provider_object_id AND m.state='matched'
      ) ORDER BY p.created_at, p.id`).all(orderId);
  for (const row of pending) {
    let object;
    try { object = JSON.parse(row.details_json).object; } catch { object = null; }
    if (object) reconcileTransferCreated(sqlite, {id: row.provider_event_id, created: row.provider_event_created}, object, now);
  }
}

function reconcileTransferReversal(sqlite, event, object, now) {
  const reversalId = object.id;
  const transferId = object.transfer;
  const orderId = object.metadata?.order_id || null;
  const suborderId = object.metadata?.suborder_id || null;
  const prior = typeof reversalId === 'string' ? reconciliationDuplicate(sqlite, 'transfer_reversal', reversalId) : null;
  if (prior) {
    const exact = prior.order_id === orderId && prior.suborder_id === suborderId
      && prior.related_provider_id === transferId && prior.amount_cents === object.amount
      && prior.currency === (typeof object.currency === 'string' ? object.currency.toUpperCase() : null);
    recordProviderReconciliation(sqlite, {
      objectType: 'transfer_reversal', providerObjectId: reversalId, event, orderId, suborderId,
      relatedProviderId: transferId || null, amountCents: Number.isSafeInteger(object.amount) ? object.amount : null,
      currency: object.currency || null, state: exact ? 'duplicate' : 'manual_review',
      reason: exact ? 'provider_object_duplicate' : 'provider_object_rebound', details: {}, now
    });
    if (!exact) {
      if (orderId) sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(orderId);
      if (suborderId) sqlite.prepare("UPDATE suborders SET transfer_status='manual_review' WHERE id=?").run(suborderId);
    }
    return exact ? 'duplicate_provider_object' : 'manual_review';
  }
  const transfer = typeof transferId === 'string' ? reconciliationDuplicate(sqlite, 'transfer', transferId) : null;
  const expected = suborderId ? sqlite.prepare(`SELECT t.*, s.order_id FROM transfer_ledger t
    JOIN suborders s ON s.id=t.suborder_id WHERE t.suborder_id=? ORDER BY t.created_at, t.id LIMIT 1`).get(suborderId) : null;
  const priorTotal = transferId ? sqlite.prepare(`SELECT COALESCE(SUM(amount_cents),0) AS n FROM provider_reconciliations
    WHERE object_type='transfer_reversal' AND related_provider_id=? AND state='matched'`).get(transferId).n : 0;
  const valid = fixtureProviderId(reversalId, 'trr') && fixtureProviderId(transferId, 'tr') && transfer && expected
    && transfer.order_id === orderId && transfer.suborder_id === suborderId && expected.order_id === orderId
    && Number.isSafeInteger(object.amount) && object.amount > 0 && object.currency === 'usd'
    && priorTotal + object.amount <= expected.amount_cents;
  const outOfOrder = !transfer || !expected;
  recordProviderReconciliation(sqlite, {
    objectType: 'transfer_reversal', providerObjectId: typeof reversalId === 'string' ? reversalId : `invalid_${event.id}`,
    event, orderId, suborderId, relatedProviderId: typeof transferId === 'string' ? transferId : null,
    amountCents: Number.isSafeInteger(object.amount) ? object.amount : null, currency: object.currency || null,
    cumulativeAmountCents: Number.isSafeInteger(object.amount) ? priorTotal + object.amount : priorTotal,
    state: valid ? 'matched' : outOfOrder ? 'out_of_order' : 'manual_review',
    reason: valid ? 'transfer_reversal_matched' : outOfOrder ? 'transfer_binding_not_seen' : 'transfer_reversal_mismatch', details: {object}, now
  });
  if (!valid) {
    if (orderId) sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(orderId);
    if (suborderId) sqlite.prepare("UPDATE suborders SET transfer_status='manual_review' WHERE id=?").run(suborderId);
    return outOfOrder ? 'held_out_of_order' : 'manual_review';
  }
  sqlite.prepare('UPDATE suborders SET transfer_status=? WHERE id=?').run(
    priorTotal + object.amount === expected.amount_cents ? 'reversed' : 'partially_reversed', suborderId
  );
  return 'transfer_reversal_matched';
}

function reconcileChargeRefund(sqlite, event, object, now) {
  const orderId = object.metadata?.order_id || null;
  const order = orderById(sqlite, orderId);
  const binding = sqlite.prepare('SELECT * FROM provider_order_bindings WHERE order_id=?').get(order.id);
  const refunds = object.refunds?.data;
  const baseValid = binding && object.id === binding.charge_id && object.payment_intent === binding.payment_intent_id
    && object.currency === 'usd' && Number.isSafeInteger(object.amount_refunded) && object.amount_refunded >= 0
    && object.amount_refunded <= order.total_cents && Array.isArray(refunds) && refunds.length > 0 && refunds.length <= 100
    && refunds.every((refund) => Number.isSafeInteger(refund?.amount) && refund.amount > 0)
    && refunds.reduce((sum, refund) => sum + refund.amount, 0) === object.amount_refunded;
  if (!baseValid) {
    sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
    recordProviderReconciliation(sqlite, {
      objectType: 'charge', providerObjectId: typeof object.id === 'string' ? object.id : `invalid_${event.id}`,
      event, orderId: order.id, relatedProviderId: object.payment_intent || null,
      amountCents: Number.isSafeInteger(object.amount_refunded) ? object.amount_refunded : null, currency: object.currency || null,
      cumulativeAmountCents: Number.isSafeInteger(object.amount_refunded) ? object.amount_refunded : null,
      state: 'manual_review', reason: 'charge_refund_binding_mismatch', details: {object}, now
    });
    return 'manual_review';
  }
  let matched = 0;
  let duplicates = 0;
  let manual = 0;
  for (const refund of refunds) {
    const suborderId = refund.metadata?.suborder_id;
    const merchandiseCents = refund.metadata?.merchandise_cents;
    const shippingCents = refund.metadata?.shipping_cents;
    const taxCents = refund.metadata?.tax_cents;
    const existing = sqlite.prepare('SELECT * FROM refund_ledger WHERE provider_refund_id=?').get(refund.id);
    if (existing) {
      const exact = existing.suborder_id === suborderId
        && existing.merchandise_cents === merchandiseCents
        && existing.shipping_cents === shippingCents
        && existing.tax_cents === taxCents
        && existing.merchandise_cents + existing.shipping_cents + existing.tax_cents === refund.amount
        && (refund.currency || object.currency) === 'usd';
      if (exact) duplicates += 1; else manual += 1;
      recordProviderReconciliation(sqlite, {
        objectType: 'refund', providerObjectId: refund.id, event, orderId: order.id, suborderId: existing.suborder_id,
        relatedProviderId: object.id, amountCents: refund.amount, currency: refund.currency || object.currency,
        state: exact ? 'duplicate' : 'manual_review',
        reason: exact ? 'provider_object_duplicate' : 'provider_object_rebound', details: {}, now
      });
      if (!exact) sqlite.prepare("UPDATE suborders SET transfer_status='manual_review' WHERE id=?").run(existing.suborder_id);
      continue;
    }
    const sub = typeof suborderId === 'string' ? sqlite.prepare('SELECT * FROM suborders WHERE id=? AND order_id=?').get(suborderId, order.id) : null;
    const allocated = sub && fixtureProviderId(refund.id, 're') && (refund.currency || object.currency) === 'usd'
      && [merchandiseCents, shippingCents, taxCents].every((value) => Number.isSafeInteger(value) && value >= 0)
      && merchandiseCents + shippingCents + taxCents === refund.amount;
    if (!allocated) {
      manual += 1;
      recordProviderReconciliation(sqlite, {
        objectType: 'refund', providerObjectId: typeof refund.id === 'string' ? refund.id : `invalid_${event.id}_${manual}`,
        event, orderId: order.id, suborderId: typeof suborderId === 'string' ? suborderId : null,
        relatedProviderId: object.id, amountCents: refund.amount, currency: refund.currency || object.currency,
        state: 'manual_review', reason: 'refund_allocation_ambiguous', details: {refund}, now
      });
      continue;
    }
    let plan;
    try {
      plan = planRefundWithinTransaction(sqlite, {
        suborderId, merchandiseCents, shippingCents, taxCents, idempotencyKey: `provider:${refund.id}`,
        now, actorId: null, providerRefundId: refund.id, providerEventId: event.id
      });
    } catch (error) {
      manual += 1;
      recordProviderReconciliation(sqlite, {
        objectType: 'refund', providerObjectId: refund.id, event, orderId: order.id, suborderId,
        relatedProviderId: object.id, amountCents: refund.amount, currency: refund.currency || object.currency,
        state: 'manual_review', reason: error.code || 'refund_plan_failed', details: {}, now
      });
      continue;
    }
    const state = plan.status === 'planned' ? 'matched' : 'manual_review';
    if (state === 'matched') matched += 1; else manual += 1;
    recordProviderReconciliation(sqlite, {
      objectType: 'refund', providerObjectId: refund.id, event, orderId: order.id, suborderId,
      relatedProviderId: object.id, amountCents: refund.amount, currency: refund.currency || object.currency,
      cumulativeAmountCents: object.amount_refunded, state,
      reason: state === 'matched' ? 'refund_allocation_matched' : 'refund_reversal_manual_review',
      details: {refundId: plan.refundId, reversalCents: plan.reversalCents}, now
    });
  }
  const persisted = sqlite.prepare(`SELECT COALESCE(SUM(r.merchandise_cents + r.shipping_cents + r.tax_cents),0) AS n
    FROM refund_ledger r JOIN suborders s ON s.id=r.suborder_id WHERE s.order_id=? AND r.provider_refund_id IS NOT NULL`).get(order.id).n;
  if (persisted > object.amount_refunded) manual += 1;
  if (manual > 0) {
    sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
    return 'manual_review';
  }
  if (matched > 0) sqlite.prepare("UPDATE orders SET payment_status='refund_recorded' WHERE id=?").run(order.id);
  return matched > 0 ? 'reversal_planned' : duplicates > 0 ? 'duplicate_provider_object' : 'manual_review';
}

function reconcilePaymentFailure(sqlite, event, object, now) {
  const reportedOrderId = object.metadata?.order_id || null;
  const isSession = event.type === 'checkout.session.async_payment_failed';
  const objectType = isSession ? 'checkout_session' : 'payment_intent';
  const prefix = isSession ? 'cs' : 'pi';
  const providerObjectId = object.id;
  const amount = isSession ? object.amount_total : object.amount;
  const binding = typeof providerObjectId === 'string'
    ? sqlite.prepare(`SELECT * FROM provider_order_bindings WHERE ${isSession ? 'checkout_session_id' : 'payment_intent_id'}=?`).get(providerObjectId)
    : null;
  const expectation = !binding && typeof providerObjectId === 'string'
    ? sqlite.prepare(`SELECT * FROM provider_expectations WHERE ${isSession ? 'checkout_session_id' : 'payment_intent_id'}=?`).get(providerObjectId)
    : null;
  const linked = binding || expectation;
  if (!linked) {
    recordProviderReconciliation(sqlite, {
      objectType,
      providerObjectId: typeof providerObjectId === 'string' ? providerObjectId : `invalid_${event.id}`,
      event, amountCents: Number.isSafeInteger(amount) ? amount : null,
      currency: object.currency || null, transferGroup: object.metadata?.transfer_group || null,
      state: 'manual_review', reason: 'payment_failure_unbound',
      details: {reportedOrderId}, now
    });
    return 'manual_review';
  }
  const order = orderById(sqlite, linked.order_id);
  const expectedId = isSession ? linked.checkout_session_id : linked.payment_intent_id;
  const transferGroup = object.metadata?.transfer_group || null;
  const prior = typeof providerObjectId === 'string' ? reconciliationDuplicate(sqlite, objectType, providerObjectId) : null;
  if (prior) {
    const exact = reportedOrderId === order.id && prior.order_id === order.id && prior.amount_cents === amount
      && prior.currency === (typeof object.currency === 'string' ? object.currency.toUpperCase() : null)
      && prior.transfer_group === transferGroup;
    recordProviderReconciliation(sqlite, {
      objectType, providerObjectId, event, orderId: order.id,
      amountCents: Number.isSafeInteger(amount) ? amount : null, currency: object.currency || null,
      transferGroup, state: exact ? 'duplicate' : 'manual_review',
      reason: exact ? 'provider_object_duplicate' : 'provider_object_rebound', details: {}, now
    });
    if (!exact) sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
    return exact ? 'duplicate_provider_object' : 'manual_review';
  }
  const valid = fixtureProviderId(providerObjectId, prefix) && providerObjectId === expectedId
    && reportedOrderId === order.id
    && Number.isSafeInteger(amount) && amount === linked.amount_cents
    && typeof object.currency === 'string' && object.currency.toUpperCase() === linked.currency
    && transferGroup === linked.transfer_group;
  recordProviderReconciliation(sqlite, {
    objectType,
    providerObjectId: typeof providerObjectId === 'string' ? providerObjectId : `invalid_${event.id}`,
    event, orderId: order.id, amountCents: Number.isSafeInteger(amount) ? amount : null,
    currency: object.currency || null, transferGroup,
    state: valid ? 'matched' : 'manual_review',
    reason: valid ? (binding ? 'payment_failure_binding_matched' : 'payment_failure_expectation_matched') : 'payment_failure_binding_mismatch', details: {}, now
  });
  if (!valid) {
    sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
    return 'manual_review';
  }
  if (!['pending', 'delayed'].includes(order.payment_status)) return 'ignored_terminal';
  sqlite.prepare("UPDATE orders SET payment_status='failed' WHERE id=?").run(order.id);
  return 'failed';
}

function reconcileDispute(sqlite, event, object, now) {
  const reportedOrderId = object.metadata?.order_id || null;
  const disputeId = object.id;
  const binding = typeof object.charge === 'string'
    ? sqlite.prepare('SELECT * FROM provider_order_bindings WHERE charge_id=?').get(object.charge)
    : null;
  if (!binding) {
    recordProviderReconciliation(sqlite, {
      objectType: 'charge', providerObjectId: typeof disputeId === 'string' ? disputeId : `invalid_${event.id}`,
      event, relatedProviderId: object.charge || null,
      amountCents: Number.isSafeInteger(object.amount) ? object.amount : null, currency: object.currency || null,
      state: 'manual_review', reason: 'dispute_unbound', details: {reportedOrderId}, now
    });
    return 'manual_review';
  }
  const order = orderById(sqlite, binding.order_id);
  const prior = typeof disputeId === 'string' ? reconciliationDuplicate(sqlite, 'charge', disputeId) : null;
  if (prior) {
    const exact = reportedOrderId === order.id && prior.order_id === order.id && prior.related_provider_id === object.charge
      && prior.amount_cents === object.amount
      && prior.currency === (typeof object.currency === 'string' ? object.currency.toUpperCase() : null);
    recordProviderReconciliation(sqlite, {
      objectType: 'charge', providerObjectId: disputeId, event, orderId: order.id,
      relatedProviderId: object.charge || null, amountCents: Number.isSafeInteger(object.amount) ? object.amount : null,
      currency: object.currency || null, state: exact ? 'duplicate' : 'manual_review',
      reason: exact ? 'provider_object_duplicate' : 'provider_object_rebound', details: {}, now
    });
    if (!exact) sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
    return exact ? 'duplicate_provider_object' : 'manual_review';
  }
  const valid = binding && reportedOrderId === order.id && fixtureProviderId(disputeId, 'dp') && object.charge === binding.charge_id
    && Number.isSafeInteger(object.amount) && object.amount > 0 && object.amount <= order.total_cents
    && object.currency === 'usd';
  recordProviderReconciliation(sqlite, {
    objectType: 'charge', providerObjectId: typeof disputeId === 'string' ? disputeId : `invalid_${event.id}`,
    event, orderId: order.id, relatedProviderId: object.charge || null,
    amountCents: Number.isSafeInteger(object.amount) ? object.amount : null, currency: object.currency || null,
    state: valid ? 'matched' : 'manual_review',
    reason: valid ? 'dispute_binding_matched' : 'dispute_binding_mismatch', details: {}, now
  });
  if (!valid) {
    sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
    return 'manual_review';
  }
  sqlite.prepare('INSERT INTO dispute_ledger(id, order_id, amount_cents, exposure_cents, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId('dsp'), order.id, object.amount, object.amount, 'manual_review', now);
  sqlite.prepare("UPDATE orders SET payment_status='disputed' WHERE id=?").run(order.id);
  postLedger(sqlite, event.id, [
    {account: 'platform_loss_exposure', direction: 'debit', amount: object.amount},
    {account: 'dispute_reserve', direction: 'credit', amount: object.amount}
  ], now, 'memo_pending_accounting');
  return 'manual_review';
}

function reconcilePayoutFailure(sqlite, event, object, now) {
  const payoutId = object.id;
  recordProviderReconciliation(sqlite, {
    objectType: 'payout', providerObjectId: typeof payoutId === 'string' ? payoutId : `invalid_${event.id}`,
    event, amountCents: Number.isSafeInteger(object.amount) ? object.amount : null,
    currency: object.currency || null, destination: object.destination || null,
    state: 'manual_review', reason: 'payout_not_bound_to_order',
    details: {reportedOrderId: object.metadata?.order_id || null}, now
  });
  return 'manual_review';
}

export function acceptEvent(sqlite, event, now) {
  return transaction(sqlite, () => {
    if (!event || event.livemode !== false || typeof event.id !== 'string' || !/^evt_[A-Za-z0-9_]{4,80}$/.test(event.id)
      || !Number.isSafeInteger(event.created) || event.created < 0) {
      throw fail('invalid_event');
    }
    const existing = sqlite.prepare('SELECT processing_status FROM webhook_events WHERE id=?').get(event.id);
    if (existing) return {duplicate: true, status: existing.processing_status};
    const object = event.data?.object;
    if (!object || typeof object !== 'object' || (Object.hasOwn(object, 'livemode') && object.livemode !== false)) throw fail('invalid_event');
    let status = 'ignored';
    const orderId = object.metadata?.order_id || null;
    if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
      const order = orderById(sqlite, orderId);
      const checkoutMatches = object.currency === 'usd' && object.metadata?.mode === 'sandbox'
        && object.metadata?.transfer_group === order.transfer_group
        && (object.payment_status !== 'paid' || object.amount_total === order.total_cents);
      if (!checkoutMatches) {
        sqlite.prepare("UPDATE orders SET payment_status='manual_review' WHERE id=?").run(order.id);
        recordProviderReconciliation(sqlite, {
          objectType: 'checkout_session', providerObjectId: typeof object.id === 'string' ? object.id : `invalid_${event.id}`,
          event, orderId: order.id, relatedProviderId: object.payment_intent || null,
          amountCents: Number.isSafeInteger(object.amount_total) ? object.amount_total : null,
          currency: object.currency || null, transferGroup: object.metadata?.transfer_group || null,
          state: 'manual_review', reason: 'checkout_amount_currency_metadata_mismatch', details: {}, now
        });
        status = 'manual_review';
      } else status = object.payment_status === 'paid' ? confirmPayment(sqlite, order, event, object, now) : 'delayed';
      if (status === 'delayed') sqlite.prepare("UPDATE orders SET payment_status='delayed' WHERE id=? AND payment_status='pending'").run(order.id);
    } else if (event.type === 'checkout.session.async_payment_failed' || event.type === 'payment_intent.payment_failed') {
      status = reconcilePaymentFailure(sqlite, event, object, now);
    } else if (event.type === 'charge.refunded') {
      status = reconcileChargeRefund(sqlite, event, object, now);
    } else if (event.type === 'charge.dispute.created') {
      status = reconcileDispute(sqlite, event, object, now);
    } else if (event.type === 'transfer.created') {
      status = reconcileTransferCreated(sqlite, event, object, now);
    } else if (event.type === 'transfer.reversed') {
      status = reconcileTransferReversal(sqlite, event, object, now);
    } else if (event.type === 'payout.failed') {
      status = reconcilePayoutFailure(sqlite, event, object, now);
    } else if (event.type === 'account.updated') status = reduceCapabilityEvent(sqlite, event, object, now);
    sqlite.prepare(`INSERT INTO webhook_events(id, event_type, livemode, payload_hash, processing_status, summary_json, created_at)
      VALUES (?, ?, 0, ?, ?, ?, ?)`).run(event.id, event.type, createHash('sha256').update(JSON.stringify(redact(event))).digest('hex'), status, JSON.stringify({type: event.type, orderId}), now);
    return {duplicate: false, status};
  });
}

function planRefundWithinTransaction(sqlite, {
  suborderId,
  merchandiseCents,
  shippingCents,
  taxCents,
  idempotencyKey,
  now,
  actorId = null,
  providerRefundId = null,
  providerEventId = null
}) {
  if (typeof idempotencyKey !== 'string' || !/^[A-Za-z0-9:_-]{8,120}$/.test(idempotencyKey)) throw fail('invalid_idempotency_key');
  const requestHash = canonicalHash({
    scope: actorId ? `actor:${actorId}` : 'verified_provider_event',
    suborderId,
    merchandiseCents,
    shippingCents,
    taxCents,
    providerRefundId
  });
  {
    const replay = sqlite.prepare('SELECT * FROM refund_ledger WHERE idempotency_key=?').get(idempotencyKey);
    if (replay) {
      if (replay.request_hash !== requestHash || replay.actor_user_id !== actorId) throw fail('idempotency_conflict', 409);
      return {
        replay: true,
        refundId: replay.id,
        status: replay.status,
        reversalCents: replay.reversal_cents,
        commissionRefundCents: replay.commission_refund_cents,
        taxExcludedFromReversal: true,
        executed: false
      };
    }
    const sub = sqlite.prepare('SELECT * FROM suborders WHERE id=?').get(suborderId);
    if (!sub) throw fail('not_found', 404);
    const order = sqlite.prepare('SELECT * FROM orders WHERE id=?').get(sub.order_id);
    if (!['confirmed', 'refund_recorded'].includes(order.payment_status)) throw fail('payment_not_confirmed', 409);
    const allocated = sqlite.prepare(`SELECT
      COALESCE(SUM(merchandise_cents), 0) AS merchandise,
      COALESCE(SUM(shipping_cents), 0) AS shipping,
      COALESCE(SUM(tax_cents), 0) AS tax,
      COALESCE(SUM(commission_refund_cents), 0) AS commission
      FROM refund_ledger WHERE suborder_id=?`).get(sub.id);
    const remaining = {
      merchandise: sub.merchandise_cents - allocated.merchandise,
      shipping: sub.shipping_cents - allocated.shipping,
      tax: sub.tax_cents - allocated.tax
    };
    for (const [value, max] of [[merchandiseCents, remaining.merchandise], [shippingCents, remaining.shipping], [taxCents, remaining.tax]]) {
      if (!Number.isSafeInteger(value) || value < 0 || value > max) throw fail('refund_exceeds_remaining', 409);
    }
    if (merchandiseCents + shippingCents + taxCents === 0) throw fail('invalid_refund');
    const policyRow = sqlite.prepare("SELECT payload_json FROM order_snapshots WHERE suborder_id=? AND kind='commission' ORDER BY created_at, id LIMIT 1").get(sub.id);
    let calculationBase = 'merchandise_plus_shipping';
    try { calculationBase = JSON.parse(policyRow?.payload_json || '{}').calculationBase || calculationBase; } catch { /* fail closed to current fixture base */ }
    const originalCommissionBase = calculationBase === 'merchandise_only' ? sub.merchandise_cents : sub.merchandise_cents + sub.shipping_cents;
    const allocatedCommissionBase = calculationBase === 'merchandise_only' ? allocated.merchandise : allocated.merchandise + allocated.shipping;
    const requestedCommissionBase = calculationBase === 'merchandise_only' ? merchandiseCents : merchandiseCents + shippingCents;
    const cumulativeCommission = originalCommissionBase === 0 ? 0 : Math.min(
      sub.commission_cents,
      roundHalfUpDiv(sub.commission_cents * (allocatedCommissionBase + requestedCommissionBase), originalCommissionBase)
    );
    const commissionRefund = cumulativeCommission - allocated.commission;
    const reversal = merchandiseCents + shippingCents - commissionRefund;
    if (reversal < 0) throw fail('invalid_refund');
    sqlite.prepare('INSERT OR IGNORE INTO maker_balances(maker_id, available_cents) VALUES (?, 0)').run(sub.maker_id);
    const balance = sqlite.prepare('SELECT available_cents FROM maker_balances WHERE maker_id=?').get(sub.maker_id).available_cents;
    const status = balance < reversal ? 'manual_review' : 'planned';
    if (status === 'planned') {
      sqlite.prepare('UPDATE maker_balances SET available_cents=available_cents-? WHERE maker_id=?').run(reversal, sub.maker_id);
      const full = allocated.merchandise + merchandiseCents === sub.merchandise_cents
        && allocated.shipping + shippingCents === sub.shipping_cents;
      sqlite.prepare('UPDATE suborders SET transfer_status=? WHERE id=?').run(full ? 'reversed' : 'partially_reversed', sub.id);
      postLedger(sqlite, newId('rev'), [
        {account: 'maker_transfer_payable', direction: 'debit', amount: reversal},
        {account: 'platform_cash', direction: 'credit', amount: reversal},
        {account: 'tax_liability', direction: 'debit', amount: taxCents},
        {account: 'platform_cash', direction: 'credit', amount: taxCents}
      ].filter((entry) => entry.amount > 0), now);
    } else {
      sqlite.prepare("UPDATE suborders SET transfer_status='manual_review' WHERE id=?").run(sub.id);
      if (reversal > 0) {
        postLedger(sqlite, newId('rev'), [
          {account: 'platform_loss_exposure', direction: 'debit', amount: reversal},
          {account: 'manual_review_reserve', direction: 'credit', amount: reversal}
        ], now, 'memo_pending_accounting');
      }
    }
    const refundId = newId('rfd');
    sqlite.prepare(`INSERT INTO refund_ledger(
      id, suborder_id, actor_user_id, idempotency_key, request_hash, provider_refund_id, provider_event_id,
      merchandise_cents, shipping_cents, tax_cents, commission_refund_cents, reversal_cents,
      status, adapter, executed, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'local_mock', 0, ?)`).run(
      refundId, sub.id, actorId, idempotencyKey, requestHash, providerRefundId, providerEventId,
      merchandiseCents, shippingCents, taxCents, commissionRefund, reversal, status, now
    );
    sqlite.prepare('INSERT INTO audit_events(id, actor_user_id, action, subject, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(newId('aud'), actorId, 'refund_planned', sub.id, JSON.stringify(redact({status, reversal, taxCents, executed: false})), now);
    return {replay: false, refundId, status, reversalCents: reversal, commissionRefundCents: commissionRefund, taxExcludedFromReversal: true, executed: false};
  }
}

export function planRefund(sqlite, input) {
  return transaction(sqlite, () => planRefundWithinTransaction(sqlite, input));
}

export function reserveLines(sqlite, {buyerId, lines, idempotencyKey, now}) {
  if (typeof idempotencyKey !== 'string' || idempotencyKey.length < 8) throw fail('invalid_idempotency_key');
  const normalizedLines = canonicalLines(lines);
  const requestHash = canonicalHash({buyerId, lines: normalizedLines});
  return transaction(sqlite, () => {
    const existing = sqlite.prepare('SELECT * FROM inventory_reservation_requests WHERE idempotency_key=?').get(idempotencyKey);
    if (existing) {
      if (existing.buyer_user_id !== buyerId || existing.request_hash !== requestHash) throw fail('idempotency_conflict', 409);
      const count = sqlite.prepare('SELECT COUNT(*) AS n FROM inventory_reservations WHERE request_id=?').get(existing.id).n;
      return {replay: true, requestId: existing.id, count};
    }
    const requestId = newId('rsq');
    sqlite.prepare('INSERT INTO inventory_reservation_requests(id, idempotency_key, buyer_user_id, request_hash, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(requestId, idempotencyKey, buyerId, requestHash, now);
    for (const line of normalizedLines) {
      const result = sqlite.prepare('UPDATE listings SET quantity_available=quantity_available-? WHERE id=? AND quantity_available>=?').run(line.quantity, line.listingId, line.quantity);
      if (result.changes !== 1) throw fail('inventory_conflict', 409);
      sqlite.prepare('INSERT INTO inventory_reservations(id, request_id, listing_id, buyer_user_id, quantity, idempotency_key, state, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(newId('rsv'), requestId, line.listingId, buyerId, line.quantity, `${idempotencyKey}:${line.listingId}`, 'active', now);
    }
    return {replay: false, requestId, count: normalizedLines.length};
  });
}

export function storeBlockedCheckout(sqlite, {
  buyerId,
  lines,
  address = null,
  state = null,
  trustedFixtureJurisdiction = false,
  idempotencyKey,
  now,
  addressEnvelope = null,
  contractPolicy = undefined,
  automaticTaxLiabilitySelf = false
}) {
  if (GATES.checkout) throw fail('checkout_gate_corrupt', 500);
  if (typeof idempotencyKey !== 'string' || !/^[A-Za-z0-9:_-]{8,120}$/.test(idempotencyKey)) throw fail('invalid_idempotency_key');
  const normalizedLines = canonicalLines(lines);
  const quote = quoteLines(sqlite, normalizedLines, {address, state, trustedFixtureJurisdiction, now});
  const requestHash = canonicalHash({
    buyerId,
    lines: normalizedLines,
    jurisdiction: quote.state,
    addressFingerprint: quote.addressFingerprint,
    makers: quote.makers.map((maker) => ({
      makerId: maker.makerId,
      merchandiseCents: maker.merchandiseCents,
      shippingCents: maker.shippingCents,
      taxCents: maker.taxCents,
      policy: maker.policySnapshot
    }))
  });
  const existing = sqlite.prepare('SELECT * FROM checkout_attempts WHERE idempotency_key=?').get(idempotencyKey);
  if (existing) {
    if (existing.buyer_user_id !== buyerId || existing.request_hash !== requestHash) throw fail('idempotency_conflict', 409);
    return {replay: true, attemptId: existing.id, quoteId: existing.quote_id, addressId: existing.address_id, status: existing.status, checkoutEnabled: false};
  }
  const contractInput = {
    mode: 'test',
    currency: 'USD',
    amountCents: quote.totalCents,
    transferGroup: `tg_${idempotencyKey.replace(/[^a-z0-9_]/g, '').slice(0, 40)}`,
    idempotencyKey: `checkout:${idempotencyKey}`,
    orderId: `attempt_${idempotencyKey}`.slice(0, 80),
    automaticTaxLiabilitySelf,
    lines: quote.makers.flatMap((maker) => maker.lines.map((line) => ({amountCents: line.unitPriceCents, quantity: line.quantity})))
  };
  const contract = contractPolicy === undefined ? buildCheckoutContract(contractInput) : buildCheckoutContract(contractInput, contractPolicy);
  if (JSON.stringify(contract).includes('sk_') || contract.form['transfer_data[destination]']) {
    throw fail('contract_rejected', 500);
  }
  return transaction(sqlite, () => {
    const quoteId = newId('quo');
    const attemptId = newId('att');
    if (addressEnvelope) {
      sqlite.prepare(`INSERT INTO shipping_addresses(
        id, order_id, buyer_user_id, checkout_attempt_id, quote_id, purpose, jurisdiction, field_name,
        envelope_json, lifecycle_state, deleted_at, created_at
      ) VALUES (?, NULL, ?, NULL, NULL, 'checkout_shipping', ?, 'shipping_address', ?, 'active', NULL, ?)`).run(
        addressEnvelope.id, buyerId, quote.state, JSON.stringify(addressEnvelope.envelope), now
      );
    }
    const quotePayload = {...quote, addressRef: addressEnvelope?.id || null};
    sqlite.prepare(`INSERT INTO quotes(id, buyer_user_id, request_hash, jurisdiction, address_id, payload_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(quoteId, buyerId, requestHash, quote.state, addressEnvelope?.id || null, JSON.stringify(redact(quotePayload)), now);
    sqlite.prepare(`INSERT INTO checkout_attempts(
      id, idempotency_key, request_hash, buyer_user_id, quote_id, address_id, jurisdiction, status, contract_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'blocked_checkout_gate', ?, ?)`).run(
      attemptId, idempotencyKey, requestHash, buyerId, quoteId, addressEnvelope?.id || null, quote.state, JSON.stringify(contract), now
    );
    if (addressEnvelope) sqlite.prepare('UPDATE shipping_addresses SET quote_id=?, checkout_attempt_id=? WHERE id=?')
      .run(quoteId, attemptId, addressEnvelope.id);
    return {replay: false, attemptId, quoteId, addressId: addressEnvelope?.id || null, status: 'blocked_checkout_gate', checkoutEnabled: false, contract};
  });
}

export function publishToCatalog() {
  throw fail('catalog_publication_disabled', 409);
}

export function completeOnboardingFromReturnUrl() {
  throw fail('return_url_not_proof', 409);
}

export function createMockConnectOnboarding(sqlite, {ownerUserId, now}) {
  const maker = sqlite.prepare('SELECT id FROM maker_profiles WHERE owner_user_id=?').get(ownerUserId);
  if (!maker) throw fail('forbidden', 403);
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const id = newId('cot');
  sqlite.prepare(`INSERT INTO connect_onboarding_tokens(
    id, maker_id, owner_user_id, token_hash, purpose, lifecycle_state, return_path, expires_at, consumed_at, created_at
  ) VALUES (?, ?, ?, ?, 'connect_onboarding', 'issued', '/dashboard/maker/connect/return', ?, NULL, ?)`).run(
    id, maker.id, ownerUserId, tokenHash, now + 10 * 60, now
  );
  return Object.freeze({id, flow: token, path: '/local/mock-connect', expiresAt: now + 10 * 60, executed: false});
}

export function consumeMockConnectOnboarding(sqlite, {ownerUserId, token, now}) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) throw fail('invalid_onboarding_token');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const row = sqlite.prepare('SELECT * FROM connect_onboarding_tokens WHERE token_hash=?').get(tokenHash);
  if (!row || row.owner_user_id !== ownerUserId) throw fail('invalid_onboarding_token', 403);
  if (row.lifecycle_state !== 'issued') throw fail('onboarding_token_used', 409);
  if (row.expires_at <= now) {
    sqlite.prepare("UPDATE connect_onboarding_tokens SET lifecycle_state='expired' WHERE id=? AND lifecycle_state='issued'").run(row.id);
    throw fail('onboarding_token_expired', 409);
  }
  sqlite.prepare("UPDATE connect_onboarding_tokens SET lifecycle_state='consumed', consumed_at=? WHERE id=? AND lifecycle_state='issued'").run(now, row.id);
  return {makerId: row.maker_id, returned: true, capabilityChanged: false, onboardingComplete: null};
}

export function deliverOutbox() {
  throw fail('outbound_disabled', 409);
}

export function enqueueNotice(sqlite, topic, payload, now) {
  sqlite.prepare("INSERT INTO notification_outbox(id, topic, payload_json, delivery_state, created_at) VALUES (?, ?, ?, 'disabled', ?)")
    .run(newId('ntf'), topic, JSON.stringify(redact(payload)), now);
}

export function addCommissionPolicy(sqlite, {
  basisPoints,
  flatCents = 0,
  capCents = null,
  feeBearer = 'maker',
  calculationBase = 'merchandise_plus_shipping',
  now,
  actorId
}) {
  if (!Number.isSafeInteger(basisPoints) || basisPoints < 0 || basisPoints > 10000) throw fail('invalid_commission');
  if (!Number.isSafeInteger(flatCents) || flatCents < 0 || (capCents !== null && (!Number.isSafeInteger(capCents) || capCents < 0))) throw fail('invalid_commission');
  if (feeBearer !== 'maker' || calculationBase !== 'merchandise_plus_shipping') throw fail('unapproved_commission_terms', 409);
  const current = sqlite.prepare('SELECT MAX(version) AS version FROM commission_policies').get();
  const id = newId('pol');
  sqlite.prepare(`INSERT INTO commission_policies(
    id, version, basis_points, flat_fee_cents, cap_cents, fee_bearer, calculation_base, rounding, status, effective_at, created_at
  ) VALUES (?, ?, ?, ?, ?, 'maker', 'merchandise_plus_shipping', 'half_up', 'draft', NULL, ?)`).run(
    id, current.version + 1, basisPoints, flatCents, capCents, now
  );
  sqlite.prepare('INSERT INTO audit_events(id, actor_user_id, action, subject, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId('aud'), actorId, 'commission_draft_added', id, JSON.stringify({status: 'draft', feeBearer, calculationBase, effective: false}), now);
  return sqlite.prepare('SELECT * FROM commission_policies WHERE id=?').get(id);
}

export function approveMaker(sqlite, {makerId, actorId, now}) {
  const maker = sqlite.prepare('SELECT * FROM maker_profiles WHERE id=?').get(makerId);
  if (!maker) throw fail('not_found', 404);
  sqlite.prepare("UPDATE maker_profiles SET approval_state='approved' WHERE id=?").run(makerId);
  sqlite.prepare('INSERT INTO audit_events(id, actor_user_id, action, subject, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId('aud'), actorId, 'maker_approved', makerId, '{}', now);
  return sqlite.prepare('SELECT * FROM maker_profiles WHERE id=?').get(makerId);
}

export function grantRole(sqlite, {userId, actorId, role, action, now}) {
  if (!['BUYER', 'MAKER', 'ADMIN', 'SUPERADMIN'].includes(role) || !['grant', 'revoke'].includes(action)) throw fail('invalid_role');
  const user = sqlite.prepare('SELECT id FROM users WHERE id=?').get(userId);
  if (!user) throw fail('not_found', 404);
  if (action === 'grant') {
    sqlite.prepare('INSERT OR IGNORE INTO role_grants(id, user_id, role, created_at) VALUES (?, ?, ?, ?)').run(newId('rgr'), userId, role, now);
  } else {
    sqlite.prepare('DELETE FROM role_grants WHERE user_id=? AND role=?').run(userId, role);
  }
  sqlite.prepare('INSERT INTO role_change_events(id, user_id, actor_user_id, role, action, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(newId('rce'), userId, actorId, role, action, now);
  revokeUserSessions(sqlite, userId);
}

export function createListingDraft(sqlite, input, now) {
  const id = input.id || newId('lst');
  sqlite.prepare(`INSERT INTO listings(id, maker_id, title, slug, description, devotional_notes, category, publication_state, sale_state, price_cents, shipping_cents, weight_grams, length_mm, width_mm, height_mm, quantity_available, curation_rank, condition_label, shipping_strategy, catalog_exported, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', 'display_only', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'flat_synthetic', 0, ?)`).run(
    id, input.makerId, input.title, input.slug, input.description, input.notes, input.category, input.priceCents, input.shippingCents,
    input.weightGrams, input.lengthMm, input.widthMm, input.heightMm, input.quantity, input.rank, input.condition, now
  );
  return id;
}

export function updateOwnedListing(sqlite, {listingId, ownerUserId, patch, now}) {
  const row = sqlite.prepare(`SELECT l.*, m.owner_user_id FROM listings l JOIN maker_profiles m ON m.id=l.maker_id WHERE l.id=?`).get(listingId);
  if (!row || row.owner_user_id !== ownerUserId) throw fail('forbidden', 403);
  if (patch.publicationState === 'published') throw fail('inventory_publication_disabled', 409);
  if (patch.saleState === 'available_to_buy' && !GATES.inventoryPublication) throw fail('inventory_publication_disabled', 409);
  if (patch.publicationState) sqlite.prepare('UPDATE listings SET publication_state=? WHERE id=?').run(patch.publicationState, listingId);
  if (Number.isSafeInteger(patch.priceCents)) sqlite.prepare('UPDATE listings SET price_cents=? WHERE id=?').run(patch.priceCents, listingId);
  if (Number.isSafeInteger(patch.quantity)) sqlite.prepare('UPDATE listings SET quantity_available=? WHERE id=?').run(patch.quantity, listingId);
  if (patch.saleState) setSaleState(sqlite, {listingId, actorId: ownerUserId, saleState: patch.saleState, now});
  return sqlite.prepare('SELECT * FROM listings WHERE id=?').get(listingId);
}

export function validTrackingUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'tracking.example.test' && !url.username && !url.password;
  } catch { return false; }
}

export function addFulfillment(sqlite, {suborderId, ownerUserId, trackingUrl, now}) {
  if (!validTrackingUrl(trackingUrl)) throw fail('invalid_tracking_url');
  const sub = sqlite.prepare(`SELECT s.*, m.owner_user_id FROM suborders s JOIN maker_profiles m ON m.id=s.maker_id WHERE s.id=?`).get(suborderId);
  if (!sub || sub.owner_user_id !== ownerUserId) throw fail('forbidden', 403);
  const id = newId('ful');
  sqlite.prepare(`INSERT INTO fulfillments(id, suborder_id, maker_id, carrier, tracking_url, status, created_at) VALUES (?, ?, ?, 'synthetic_post', ?, 'accepted', ?)`)
    .run(id, suborderId, sub.maker_id, trackingUrl, now);
  enqueueNotice(sqlite, 'fulfillment_recorded', {fulfillmentId: id}, now);
  return id;
}

export function openReturn(sqlite, {orderId, suborderId, buyerId, reason, now}) {
  const order = sqlite.prepare('SELECT * FROM orders WHERE id=?').get(orderId);
  if (!order || order.buyer_user_id !== buyerId) throw fail('forbidden', 403);
  const sub = sqlite.prepare('SELECT id FROM suborders WHERE id=? AND order_id=?').get(suborderId, orderId);
  if (!sub) throw fail('not_found', 404);
  const id = newId('ret');
  sqlite.prepare(`INSERT INTO return_cases(id, order_id, suborder_id, buyer_user_id, reason, status, maker_deadline, escalation, resolution, created_at)
    VALUES (?, ?, ?, ?, ?, 'open', ?, 'none', NULL, ?)`).run(id, orderId, suborderId, buyerId, reason, now + MAKER_RESPONSE_SECONDS, now);
  enqueueNotice(sqlite, 'return_opened', {returnId: id}, now);
  return id;
}

export function escalateDueReturns(sqlite, now) {
  const result = sqlite.prepare("UPDATE return_cases SET status='escalated', escalation='admin' WHERE status='open' AND maker_deadline<?").run(now);
  return result.changes;
}

export function setCurationRank(sqlite, {listingId, rank, actorId, now}) {
  if (!Number.isSafeInteger(rank) || rank < 1) throw fail('invalid_rank');
  const row = sqlite.prepare('SELECT id FROM listings WHERE id=?').get(listingId);
  if (!row) throw fail('not_found', 404);
  sqlite.prepare('UPDATE listings SET curation_rank=? WHERE id=?').run(rank, listingId);
  sqlite.prepare('INSERT INTO audit_events(id, actor_user_id, action, subject, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId('aud'), actorId, 'curation_rank_changed', listingId, JSON.stringify({rank}), now);
}

export function anonymizeAddress(sqlite, addressId, actorId, now) {
  const row = sqlite.prepare('SELECT * FROM shipping_addresses WHERE id=?').get(addressId);
  if (!row) throw fail('not_found', 404);
  const privileged = sqlite.prepare("SELECT 1 AS ok FROM role_grants WHERE user_id=? AND role IN ('ADMIN','SUPERADMIN') LIMIT 1").get(actorId);
  if (row.buyer_user_id !== actorId && !privileged) throw fail('forbidden', 403);
  if (row.lifecycle_state === 'anonymized' || row.lifecycle_state === 'deleted') return {deleted: true, replay: true};
  sqlite.prepare("UPDATE shipping_addresses SET envelope_json='{}', lifecycle_state='anonymized', deleted_at=? WHERE id=? AND lifecycle_state NOT IN ('anonymized','deleted')").run(now, addressId);
  sqlite.prepare(`INSERT INTO address_lifecycle_events(id, address_id, actor_user_id, from_state, to_state, reason, created_at)
    VALUES (?, ?, ?, ?, 'anonymized', 'authorized_anonymization', ?)`).run(newId('ale'), addressId, actorId, row.lifecycle_state, now);
  sqlite.prepare('INSERT INTO audit_events(id, actor_user_id, action, subject, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId('aud'), actorId, 'address_anonymized', addressId, '{}', now);
  return {deleted: true, replay: false};
}

export {buildCheckoutContract, buildTransferContract};
