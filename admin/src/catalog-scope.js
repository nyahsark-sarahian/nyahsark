import {CATHOLIC_STOREFRONT_ID, HEBREW_STOREFRONT_ID} from './storefront.js';

export const CATHOLIC_PUBLIC_SCOPE = 'CATHOLIC_CHRISTIAN';
export const HEBREW_PUBLIC_SCOPE = 'HEBREW_JEWISH';

const PUBLIC_CATALOG_SCOPES = Object.freeze({
  'catholic-christian': Object.freeze({
    slug: 'catholic-christian',
    storefront_key: CATHOLIC_PUBLIC_SCOPE,
    storefront_id: CATHOLIC_STOREFRONT_ID
  }),
  'hebrew-jewish': Object.freeze({
    slug: 'hebrew-jewish',
    storefront_key: HEBREW_PUBLIC_SCOPE,
    storefront_id: HEBREW_STOREFRONT_ID
  })
});

const SCOPE_NAMES = ['storefront', 'storefront_key'];
const ALLOWED_SCOPE_VALUES = new Set(['CATHOLIC_CHRISTIAN', 'catholic-christian']);
const IGNORED_QUERY_NAMES = ['faith', 'religion'];
const SCOPED_QUERY_NAMES = new Set(['page', 'page_size', 'q', 'category', 'availability', 'sort', 'order_version', 'price_min', 'price_max', 'subject', ...IGNORED_QUERY_NAMES]);
const SCOPED_SORTS = new Set(['store', 'price_asc', 'price_desc']);
const SCOPED_AVAILABILITY = new Set(['all', 'in_stock', 'display_only', 'sold_out']);

function validScopedQueryValue(name, value) {
  if (name === 'page') return /^\d{1,7}$/.test(value) && Number(value) >= 1 && Number(value) <= 1_000_000;
  if (name === 'page_size') return /^\d{1,2}$/.test(value) && Number(value) >= 1 && Number(value) <= 48;
  if (name === 'order_version') return /^\d{1,16}$/.test(value) && Number.isSafeInteger(Number(value));
  if (name === 'q') return value.length <= 160;
  if (name === 'category') return value.length <= 100;
  if (name === 'sort') return SCOPED_SORTS.has(value);
  if (name === 'availability') return SCOPED_AVAILABILITY.has(value);
  if (name === 'price_min' || name === 'price_max') return validPriceCents(value);
  if (name === 'subject') return validSubject(value);
  return value.length <= 160;
}

function validSubject(value) {
  return value.length >= 1 && value.length <= 80 && !/[\u0000-\u001f\u007f]/.test(value);
}

function validPriceCents(value) {
  return /^\d{1,9}$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) <= 100_000_000;
}

export function publicCatalogScope(slug) {
  return typeof slug === 'string' && Object.hasOwn(PUBLIC_CATALOG_SCOPES, slug)
    ? PUBLIC_CATALOG_SCOPES[slug]
    : null;
}

export function storefrontCatalogSearch(url) {
  const params = new URLSearchParams(url.search);
  for (const name of params.keys()) {
    const values = params.getAll(name);
    if (SCOPE_NAMES.includes(name) || !SCOPED_QUERY_NAMES.has(name) || values.length !== 1 || !validScopedQueryValue(name, values[0])) return null;
  }
  for (const name of IGNORED_QUERY_NAMES) params.delete(name);
  if (params.has('price_min') && params.has('price_max') && Number(params.get('price_min')) > Number(params.get('price_max'))) return null;
  const search = params.toString();
  return search ? `?${search}` : '';
}

export function catholicCatalogSearch(url) {
  const params = new URLSearchParams(url.search);
  for (const name of IGNORED_QUERY_NAMES) params.delete(name);
  for (const name of SCOPE_NAMES) {
    for (const value of params.getAll(name)) {
      if (!ALLOWED_SCOPE_VALUES.has(value)) return null;
    }
    params.delete(name);
  }
  const search = params.toString();
  return search ? `?${search}` : '';
}
