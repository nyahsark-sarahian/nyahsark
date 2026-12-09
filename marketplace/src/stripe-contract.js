import {STRIPE_ACCOUNT_MODEL, STRIPE_API_VERSION} from './constants.js';

const trustedContractPolicies = new WeakSet();
const REVIEW_ID = /^review_[A-Za-z0-9][A-Za-z0-9._:-]{7,120}$/;
const PLACEHOLDER_REVIEW = /(?:^|[._:-])(draft|pending|placeholder|tbd|todo|none|unapproved)(?:$|[._:-])/i;

function fail(code, status = 400) {
  return Object.assign(new Error(code), {code, status});
}

function freezeContractPolicy(automaticTaxLiabilitySelfApproved, taxLiabilitySelfReviewId) {
  const policy = Object.freeze({automaticTaxLiabilitySelfApproved, taxLiabilitySelfReviewId});
  trustedContractPolicies.add(policy);
  return policy;
}

export const LOCAL_CHECKOUT_CONTRACT_POLICY = freezeContractPolicy(false, null);

export function createReviewedCheckoutContractPolicy(reviewId) {
  if (typeof reviewId !== 'string' || !REVIEW_ID.test(reviewId) || PLACEHOLDER_REVIEW.test(reviewId)) {
    throw fail('liability_review_required', 409);
  }
  return freezeContractPolicy(true, reviewId);
}

export function assertStripeKey(secretKey) {
  if (secretKey === undefined || secretKey === null || secretKey === '') return;
  if (typeof secretKey !== 'string' || /^(?:sk|rk)_live_/.test(secretKey) || !/^sk_test_[A-Za-z0-9_]{8,}$/.test(secretKey)) {
    throw fail('live_or_unusable_key', 403);
  }
}

export function buildCheckoutContract(input, contractPolicy = LOCAL_CHECKOUT_CONTRACT_POLICY) {
  if (!trustedContractPolicies.has(contractPolicy)) throw fail('invalid_contract_policy', 500);
  assertStripeKey(input.secretKey);
  if (input.mode !== 'test') throw fail('test_mode_required', 409);
  if (input.currency !== 'USD') throw fail('usd_only', 409);
  if (input.destination || input.transferData || input.onBehalfOf) throw fail('destination_charge_forbidden', 409);
  if (input.automaticTaxLiabilitySelf !== undefined && typeof input.automaticTaxLiabilitySelf !== 'boolean') {
    throw fail('invalid_tax_liability_request');
  }
  if (input.automaticTaxLiabilitySelf && !contractPolicy.automaticTaxLiabilitySelfApproved) {
    throw fail('liability_gate_disabled', 409);
  }
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents < 1) throw fail('invalid_money');
  if (typeof input.transferGroup !== 'string' || !/^tg_[a-z0-9_]{4,80}$/.test(input.transferGroup)) throw fail('invalid_transfer_group');
  if (typeof input.idempotencyKey !== 'string' || !/^[A-Za-z0-9:_-]{8,120}$/.test(input.idempotencyKey)) throw fail('invalid_idempotency_key');
  const lines = Array.isArray(input.lines) ? input.lines : [];
  const form = {
    mode: 'payment',
    currency: 'usd',
    'automatic_tax[enabled]': 'true',
    'payment_intent_data[transfer_group]': input.transferGroup,
    'metadata[mode]': 'sandbox',
    'metadata[order_id]': input.orderId
  };
  if (input.automaticTaxLiabilitySelf) form['automatic_tax[liability][type]'] = 'self';
  lines.forEach((line, index) => {
    form[`line_items[${index}][price_data][currency]`] = 'usd';
    form[`line_items[${index}][price_data][unit_amount]`] = String(line.amountCents);
    form[`line_items[${index}][quantity]`] = String(line.quantity);
  });
  return {
    adapter: 'local_contract_only',
    executed: false,
    accountModel: STRIPE_ACCOUNT_MODEL,
    apiVersion: STRIPE_API_VERSION,
    method: 'POST',
    url: 'https://api.stripe.com/v1/checkout/sessions',
    idempotencyKey: input.idempotencyKey,
    form
  };
}

export function buildTransferContract(input) {
  if (input.paymentStatus !== 'confirmed') throw fail('payment_not_confirmed', 409);
  if (input.taxCents > 0 && input.includeTax) throw fail('tax_excluded_from_transfer', 409);
  if (typeof input.destination !== 'string' || !input.destination.startsWith('fixture_')) throw fail('fixture_destination_required', 409);
  if (!Number.isSafeInteger(input.amountCents) || input.amountCents < 0) throw fail('invalid_money');
  return {
    adapter: 'local_mock',
    executed: false,
    accountModel: STRIPE_ACCOUNT_MODEL,
    apiVersion: STRIPE_API_VERSION,
    method: 'POST',
    url: 'https://api.stripe.com/v1/transfers',
    idempotencyKey: input.idempotencyKey,
    form: {
      amount: String(input.amountCents),
      currency: 'usd',
      destination: input.destination,
      transfer_group: input.transferGroup,
      source_transaction: input.chargeId
    }
  };
}
