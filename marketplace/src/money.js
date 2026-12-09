import {FEE_POLICY, MAX_MONEY_CENTS} from './constants.js';

export function assertCents(value, label, {allowZero = false} = {}) {
  const minimum = allowZero ? 0 : 1;
  if (!Number.isSafeInteger(value) || value < minimum || value > MAX_MONEY_CENTS) {
    throw Object.assign(new Error('invalid_money'), {code: 'invalid_money', status: 400, label});
  }
  return value;
}

export function roundHalfUpDiv(numerator, denominator) {
  if (!Number.isSafeInteger(numerator) || numerator < 0 || !Number.isSafeInteger(denominator) || denominator <= 0) {
    throw Object.assign(new Error('invalid_money'), {code: 'invalid_money', status: 400});
  }
  return Math.floor((numerator + Math.floor(denominator / 2)) / denominator);
}

export function commissionBaseCents({
  merchandiseCents,
  shippingCents = 0,
  calculationBase = FEE_POLICY.calculationBase
}) {
  assertCents(merchandiseCents, 'merchandise', {allowZero: true});
  assertCents(shippingCents, 'shipping', {allowZero: true});
  if (calculationBase === 'merchandise_only') return merchandiseCents;
  if (calculationBase === 'merchandise_plus_shipping') {
    const base = merchandiseCents + shippingCents;
    if (!Number.isSafeInteger(base) || base > MAX_MONEY_CENTS) {
      throw Object.assign(new Error('invalid_money'), {code: 'invalid_money', status: 400, label: 'commission_base'});
    }
    return base;
  }
  throw Object.assign(new Error('invalid_commission'), {code: 'invalid_commission', status: 400, label: 'calculation_base'});
}

export function commissionCents({
  merchandiseCents,
  shippingCents = 0,
  basisPoints,
  flatCents = 0,
  capCents = null,
  calculationBase = FEE_POLICY.calculationBase,
  rounding = FEE_POLICY.rounding
}) {
  const baseCents = commissionBaseCents({merchandiseCents, shippingCents, calculationBase});
  if (!Number.isSafeInteger(basisPoints) || basisPoints < 0 || basisPoints > 10000) {
    throw Object.assign(new Error('invalid_commission'), {code: 'invalid_commission', status: 400});
  }
  if (rounding !== 'half_up') {
    throw Object.assign(new Error('invalid_commission'), {code: 'invalid_commission', status: 400, label: 'rounding'});
  }
  assertCents(flatCents, 'flat', {allowZero: true});
  let fee = roundHalfUpDiv(baseCents * basisPoints, 10000) + flatCents;
  if (capCents !== null) fee = Math.min(fee, assertCents(capCents, 'cap', {allowZero: true}));
  return Math.min(fee, baseCents);
}

export function transferCents({merchandiseCents, shippingCents, commission}) {
  assertCents(merchandiseCents, 'merchandise', {allowZero: true});
  assertCents(shippingCents, 'shipping', {allowZero: true});
  assertCents(commission, 'commission', {allowZero: true});
  const transfer = merchandiseCents + shippingCents - commission;
  if (transfer < 0) throw Object.assign(new Error('invalid_transfer'), {code: 'invalid_transfer', status: 400});
  return transfer;
}

export function estimateProcessingCents(totalCents) {
  assertCents(totalCents, 'total', {allowZero: true});
  return roundHalfUpDiv(totalCents * 290, 10000) + (totalCents === 0 ? 0 : 30);
}

export function policyView() {
  return {
    ...FEE_POLICY,
    commissionBase: FEE_POLICY.calculationBase,
    allocation: 'per_suborder_then_cap_at_calculation_base'
  };
}
