import {HttpError} from './http.js';
import {CATHOLIC_STOREFRONT_ID} from './storefront.js';

export const CATHOLIC_COMMERCE_STOREFRONT_KEY = 'CATHOLIC_CHRISTIAN';
export const HEBREW_COMMERCE_STOREFRONT_KEY = 'HEBREW_JEWISH';

export function exactExecutableCommerceStorefront(storefrontKey) {
  if (storefrontKey === CATHOLIC_COMMERCE_STOREFRONT_KEY) return CATHOLIC_STOREFRONT_ID;
  if (storefrontKey === HEBREW_COMMERCE_STOREFRONT_KEY) {
    throw new HttpError(503, 'Storefront commerce is not available', {code: 'STOREFRONT_COMMERCE_UNAVAILABLE'});
  }
  throw new HttpError(404, 'Storefront not found');
}
