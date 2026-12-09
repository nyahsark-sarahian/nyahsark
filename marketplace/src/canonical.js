import {createHash} from 'node:crypto';
import {US_JURISDICTIONS} from './constants.js';

function fail(code, status = 400) {
  return Object.assign(new Error(code), {code, status});
}

function canonicalValue(value) {
  if (Array.isArray(value)) return value.map(canonicalValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalValue(value[key])]));
  }
  return value;
}

export function canonicalJson(value) {
  return JSON.stringify(canonicalValue(value));
}

export function canonicalHash(value) {
  return createHash('sha256').update(canonicalJson(value)).digest('hex');
}

export function canonicalLines(lines) {
  if (!Array.isArray(lines) || lines.length < 1) throw fail('empty_cart');
  if (lines.length > 50) throw fail('too_many_lines', 413);
  const seen = new Set();
  const normalized = lines.map((line) => {
    const listingId = typeof line?.listingId === 'string' ? line.listingId.trim() : '';
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(listingId)) throw fail('invalid_listing');
    if (seen.has(listingId)) throw fail('duplicate_listing', 409);
    seen.add(listingId);
    if (!Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) throw fail('invalid_quantity');
    return {listingId, quantity: line.quantity};
  });
  return normalized.sort((left, right) => left.listingId.localeCompare(right.listingId));
}

export function normalizeJurisdiction(value) {
  const state = typeof value === 'string' ? value.trim().toUpperCase() : '';
  if (!US_JURISDICTIONS.includes(state)) throw fail('invalid_us_jurisdiction');
  return state;
}

function field(value, code, maximum, {optional = false} = {}) {
  if (optional && (value === undefined || value === null || value === '')) return '';
  if (typeof value !== 'string') throw fail(code);
  const normalized = value.trim().replace(/\s+/g, ' ');
  if (!normalized || normalized.length > maximum || /[\u0000-\u001f\u007f]/.test(normalized)) throw fail(code);
  return normalized;
}

export function normalizeSyntheticUsAddress(address) {
  if (!address || typeof address !== 'object' || Array.isArray(address)) throw fail('address_required');
  if (address.synthetic !== true) throw fail('real_pii_disabled', 409);
  const country = typeof address.country === 'string' ? address.country.trim().toUpperCase() : '';
  if (country !== 'US') throw fail('us_address_required');
  const postalCode = field(address.postalCode, 'invalid_postal_code', 10);
  if (!/^\d{5}(?:-\d{4})?$/.test(postalCode)) throw fail('invalid_postal_code');
  return Object.freeze({
    synthetic: true,
    line1: field(address.line1, 'invalid_address', 120),
    line2: field(address.line2, 'invalid_address', 120, {optional: true}),
    city: field(address.city, 'invalid_city', 80),
    state: normalizeJurisdiction(address.state),
    postalCode,
    country: 'US'
  });
}
