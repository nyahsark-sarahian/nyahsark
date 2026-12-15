import {privateFetch} from './session.js';

export const PAGE_SIZE = 10;
export const MAX_PHOTOS = 4;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_ADMIN_JSON_BYTES = 2 * 1024 * 1024;
export const SUPPORTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);

export function uploadMimeType(file) {
  const declared = String(file?.type || '').toLowerCase().split(';')[0].trim();
  if (SUPPORTED_IMAGE_TYPES.has(declared)) return declared;
  if (!declared || declared === 'application/octet-stream') {
    const name = String(file?.name || '');
    if (/\.heic$/i.test(name)) return 'image/heic';
    if (/\.heif$/i.test(name)) return 'image/heif';
  }
  return declared;
}

export function el(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = String(text);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (name === 'class') node.className = value;
    else if (name === 'dataset') Object.assign(node.dataset, value);
    else if (name in node && name !== 'form') node[name] = value;
    else node.setAttribute(name, value === true ? '' : String(value));
  }
  return node;
}

export function replace(node, ...children) {
  node.replaceChildren(...children.filter(Boolean));
  return node;
}

export function announce(text, error = false) {
  const node = document.getElementById('message');
  if (!node) return;
  node.textContent = text;
  node.className = error ? 'message error' : 'message notice';
}

export function money(cents) {
  if (!Number.isSafeInteger(cents) || cents < 0) return 'Price not set';
  return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(cents / 100);
}

export function parsePriceCents(value, {allowBlank = true, positive = false} = {}) {
  const source = String(value ?? '').trim();
  if (!source) {
    if (allowBlank) return null;
    throw new Error('Enter a price.');
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(source)) throw new Error('Use USD with no more than two decimal places.');
  const [whole, fraction = ''] = source.split('.');
  const cents = Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
  if (!Number.isSafeInteger(cents) || cents < 0 || cents > 100000000) throw new Error('Price is out of range.');
  if (positive && cents <= 0) throw new Error('Price must be greater than zero.');
  return cents;
}

export function formatPriceInput(cents) {
  return Number.isSafeInteger(cents) && cents >= 0 ? (cents / 100).toFixed(2) : '';
}

function eighthsFromFraction(whole, numerator, denominator) {
  const w = Number(whole || 0), n = Number(numerator || 0), d = Number(denominator || 1);
  if (![w, n, d].every(Number.isSafeInteger) || w < 0 || n < 0 || d < 1 || 8 % d !== 0 || n >= d) {
    throw new Error('Use a whole number and a fraction in eighths, quarters, or halves.');
  }
  return w * 8 + n * (8 / d);
}

export function parseEighths(value, {allowBlank = true} = {}) {
  const source = String(value ?? '').trim().replace(/\s+in(?:ches)?\.?$/i, '');
  if (!source) {
    if (allowBlank) return null;
    throw new Error('Enter a measurement.');
  }
  let eighths;
  let match = /^(\d+)\s+(\d+)\/(\d+)$/.exec(source);
  if (match) eighths = eighthsFromFraction(match[1], match[2], match[3]);
  else if ((match = /^(\d+)\/(\d+)$/.exec(source))) eighths = eighthsFromFraction(0, match[1], match[2]);
  else {
    if (!/^\d+(?:\.\d+)?$/.test(source)) throw new Error('Use a value such as 12 3/8 or 12.375.');
    const scaled = Number(source) * 8;
    if (!Number.isFinite(scaled) || Math.abs(scaled - Math.round(scaled)) > 1e-9) {
      throw new Error('Measurements must be in exact one-eighth-inch steps.');
    }
    eighths = Math.round(scaled);
  }
  if (!Number.isSafeInteger(eighths) || eighths <= 0 || eighths > 80000) throw new Error('Measurement must be positive and within range.');
  return eighths;
}

export function formatEighths(eighths) {
  if (!Number.isSafeInteger(eighths) || eighths <= 0) return '';
  const whole = Math.floor(eighths / 8), remainder = eighths % 8;
  if (!remainder) return `${whole} in`;
  const divisor = remainder % 4 === 0 ? 4 : remainder % 2 === 0 ? 2 : 1;
  const fraction = `${remainder / divisor}/${8 / divisor}`;
  return `${whole ? `${whole} ` : ''}${fraction} in`;
}

export function stepEighths(current, direction) {
  if (![1, -1].includes(direction)) throw new Error('Invalid measurement step.');
  if (current === null || current === undefined || current === '') return direction > 0 ? 1 : null;
  const value = Number(current) + direction;
  return Number.isSafeInteger(value) && value > 0 ? value : Number(current);
}

export function parseWhole(value, {allowBlank = true, min = 0, max = 1000000, label = 'Value'} = {}) {
  const source = String(value ?? '').trim();
  if (!source) {
    if (allowBlank) return null;
    throw new Error(`${label} is required.`);
  }
  const number = Number(source);
  if (!Number.isSafeInteger(number) || number < min || number > max) throw new Error(`${label} must be a whole number from ${min} to ${max}.`);
  return number;
}

async function cancelAdminBody(body) {
  try { await body?.cancel?.(); } catch { /* Rejected responses already own cleanup. */ }
}

function adminJsonMediaType(value) {
  const mediaType = String(value || '').split(';', 1)[0].trim().toLowerCase();
  return mediaType === 'application/json'
    || /^application\/[a-z0-9!#$&^_.+-]+\+json$/.test(mediaType);
}

function adminAbortError(signal) {
  if (signal?.reason instanceof Error) return signal.reason;
  const error = new Error('Administrator request was cancelled.');
  error.name = 'AbortError';
  return error;
}

function readAdminChunk(reader, signal) {
  if (!signal) return reader.read();
  if (signal.aborted) return Promise.reject(adminAbortError(signal));
  return new Promise((resolve, reject) => {
    const aborted = () => {
      void reader.cancel().catch(() => {});
      reject(adminAbortError(signal));
    };
    signal.addEventListener('abort', aborted, {once: true});
    reader.read().then(
      (result) => {
        signal.removeEventListener('abort', aborted);
        resolve(result);
      },
      (error) => {
        signal.removeEventListener('abort', aborted);
        reject(error);
      }
    );
  });
}

function growAdminBuffer(current, required, maximumBytes) {
  if (current.byteLength >= required) return current;
  let capacity = Math.max(1, current.byteLength);
  while (capacity < required) capacity = Math.min(maximumBytes, Math.max(required, capacity * 2));
  const next = new Uint8Array(capacity);
  next.set(current);
  return next;
}

export async function readAdminJsonResponse(response, {maximumBytes = MAX_ADMIN_JSON_BYTES, signal} = {}) {
  if (!Number.isSafeInteger(maximumBytes) || maximumBytes < 1 || maximumBytes > MAX_ADMIN_JSON_BYTES) {
    throw new TypeError('Administrator response limit is invalid.');
  }
  if (!adminJsonMediaType(response?.headers?.get?.('content-type'))) {
    await cancelAdminBody(response?.body);
    throw new Error('The administrator API returned an unexpected response.');
  }
  const declaredText = response.headers.get('content-length');
  if (declaredText !== null) {
    if (!/^\d+$/.test(declaredText) || !Number.isSafeInteger(Number(declaredText)) || Number(declaredText) > maximumBytes) {
      await cancelAdminBody(response.body);
      throw new Error('The administrator API returned an unexpected response.');
    }
  }
  if (!response.body || typeof response.body.getReader !== 'function') {
    throw new Error('The administrator API returned an unexpected response.');
  }

  const reader = response.body.getReader();
  let bytes = new Uint8Array(Math.min(maximumBytes, 16 * 1024));
  let size = 0;
  try {
    while (true) {
      const {done, value} = await readAdminChunk(reader, signal);
      if (done) break;
      if (!(value instanceof Uint8Array)) throw new Error('Invalid administrator response body.');
      const nextSize = size + value.byteLength;
      if (!Number.isSafeInteger(nextSize) || nextSize > maximumBytes) throw new Error('Administrator response is too large.');
      bytes = growAdminBuffer(bytes, nextSize, maximumBytes);
      bytes.set(value, size);
      size = nextSize;
    }
  } catch (error) {
    try { await reader.cancel(); } catch { /* The stream may already be closed. */ }
    throw error;
  } finally {
    try { reader.releaseLock(); } catch { /* The stream may already be released. */ }
  }
  if (signal?.aborted) throw adminAbortError(signal);

  try {
    const text = new TextDecoder('utf-8', {fatal: true}).decode(bytes.subarray(0, size));
    return JSON.parse(text);
  } catch {
    throw new Error('The administrator API returned an unexpected response.');
  }
}

function adminTimeoutError() {
  const error = new Error('Administrator request timed out. No changes were confirmed.');
  error.name = 'TimeoutError';
  return error;
}

function adminDeadline(callerSignal) {
  const controller = new AbortController();
  const forward = () => controller.abort(callerSignal?.reason);
  if (callerSignal?.aborted) forward();
  else callerSignal?.addEventListener('abort', forward, {once: true});
  const timer = setTimeout(() => controller.abort(adminTimeoutError()), 15_000);
  return {
    signal: controller.signal,
    dispose() {
      clearTimeout(timer);
      callerSignal?.removeEventListener('abort', forward);
    }
  };
}

const UNSAFE_ADMIN_ERROR_TEXT = /[\p{Cf}\p{Cs}]|[\u0000-\u001f\u007f-\u009f]/u;

function adminErrorMessage(value, status) {
  if (typeof value === 'string') {
    const normalized = value.normalize('NFKC').trim();
    if (normalized && normalized.length <= 240 && !UNSAFE_ADMIN_ERROR_TEXT.test(normalized)) return normalized;
  }
  return `Request failed (${status}). No changes were confirmed.`;
}

function adminResponseError(response, data = null) {
  const details = data && typeof data === 'object' && !Array.isArray(data) ? data : null;
  const error = new Error(adminErrorMessage(details?.error, response.status));
  error.status = response.status;
  error.fieldErrors = details?.field_errors && typeof details.field_errors === 'object' && !Array.isArray(details.field_errors)
    ? details.field_errors
    : null;
  error.details = details;
  return error;
}

export async function api(path, options = {}) {
  const deadline = adminDeadline(options.signal);
  try {
    const response = await privateFetch(path, {...options, signal: deadline.signal});
    let data;
    try {
      data = await readAdminJsonResponse(response, {signal: deadline.signal});
    } catch (error) {
      if (error?.name === 'AbortError' || error?.name === 'TimeoutError') throw error;
      if (!response.ok) throw adminResponseError(response);
      throw new Error('The administrator API returned an unexpected response.');
    }
    if (!response.ok) throw adminResponseError(response, data);
    if (data === null) throw new Error('The administrator API returned an unexpected response.');
    return data;
  } catch (error) {
    if (Number.isInteger(error?.status) || error?.name === 'AbortError') throw error;
    if (error?.name === 'TimeoutError') throw adminTimeoutError();
    throw new Error('Administrator request could not be completed. No changes were confirmed.');
  } finally {
    deadline.dispose();
  }
}

export function sendJSON(path, method, body) {
  return api(path, {method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
}

export function uuid() {
  return crypto.randomUUID();
}

export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function safeAdminMedia(value) {
  if (typeof value !== 'string') return null;
  return /^\/api\/admin\/media\/[A-Za-z0-9_-]{1,100}\/(?:master|display|thumb)$/.test(value) ? value : null;
}

export function statusLabel(state) {
  return ({
    draft: 'Draft',
    published: 'Published',
    published_changes: 'Published with unpublished changes',
    archived: 'Archived',
  })[state] || 'Draft';
}

const ORDER_REVIEW_INTENT_TYPES = new Set(['return_review', 'correction_review', 'refund_review']);
const ORDER_REVIEW_EXCEPTION_TYPES = new Set(['return', 'correction', 'refund', 'review']);
const ORDER_REVIEW_CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

const ORDER_REVIEW_FIXTURES = Object.freeze([
  Object.freeze({
    id: 'fixture-order-1001',
    order_number: 'DEMO-1001',
    payment_status: 'Sandbox example · not an actual charge',
    fulfillment_status: 'Awaiting fulfillment',
    total_cents: 12500,
    lines: Object.freeze([
      Object.freeze({title: 'Devotional print', configuration_label: 'Framed', quantity: 1}),
    ]),
    delivery: Object.freeze({service_reference: 'Configured method only'}),
    service_exception: Object.freeze({
      kind: 'return',
      reason: 'Customer service inquiry',
      requested_action: 'Return review',
      amount_cents: null,
      evidence: 'Synthetic package-condition note for interface testing.',
      approval: 'Authorized review required',
    }),
    ui_fixture: true,
  }),
  Object.freeze({
    id: 'fixture-order-1002',
    order_number: 'DEMO-1002',
    payment_status: 'Sandbox example · not an actual charge',
    fulfillment_status: 'Shipment review',
    total_cents: 8600,
    lines: Object.freeze([
      Object.freeze({title: 'Peaceful garden', configuration_label: 'Unframed', quantity: 1}),
    ]),
    delivery: Object.freeze({service_reference: 'Configured method only'}),
    service_exception: Object.freeze({
      kind: 'correction',
      reason: 'Shipping detail needs authorized review',
      requested_action: 'Correction review',
      amount_cents: null,
      evidence: 'Synthetic correction note; no customer data is included.',
      approval: 'Authorized review required',
    }),
    ui_fixture: true,
  }),
  Object.freeze({
    id: 'fixture-order-1003',
    order_number: 'DEMO-1003',
    payment_status: 'Sandbox example · not an actual charge',
    fulfillment_status: 'Customer service inquiry',
    total_cents: 19900,
    lines: Object.freeze([
      Object.freeze({title: 'Family blessing', configuration_label: 'Large print', quantity: 1}),
    ]),
    delivery: Object.freeze({service_reference: 'Configured method only'}),
    service_exception: Object.freeze({
      kind: 'refund',
      reason: 'Partial refund question',
      requested_action: 'Refund review only',
      amount_cents: 4500,
      evidence: 'Synthetic service note for review-state testing.',
      approval: 'Separate authorized execution required',
    }),
    ui_fixture: true,
  }),
]);

function orderReviewRecord(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function orderReviewText(value, fallback = '', maximum = 240) {
  const normalized = typeof value === 'string' || typeof value === 'number'
    ? String(value).normalize('NFKC').replace(ORDER_REVIEW_CONTROL_CHARACTERS, '').trim()
    : '';
  return (normalized || fallback).slice(0, maximum);
}

function orderReviewCents(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function orderReviewQuantity(value) {
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function normalizeOrderException(raw, fixture) {
  const source = orderReviewRecord(raw);
  const hasRecord = Object.keys(source).length > 0;
  const requestedKind = orderReviewText(source.kind || source.type || source.request_type).toLowerCase();
  const kind = ORDER_REVIEW_EXCEPTION_TYPES.has(requestedKind) ? requestedKind : hasRecord ? 'review' : 'none';
  return Object.freeze({
    source: hasRecord ? (fixture ? 'fixture' : 'recorded') : 'none',
    kind,
    reason: orderReviewText(source.reason, hasRecord ? 'Reason not recorded' : 'No connected exception record', 500),
    requestedAction: orderReviewText(source.requested_action || source.requestedAction, hasRecord ? 'Review requested' : 'No action requested', 500),
    amountCents: orderReviewCents(source.amount_cents ?? source.amountCents),
    evidence: orderReviewText(source.evidence || source.notes, hasRecord ? 'No evidence note recorded' : 'No evidence note is connected to this order', 2000),
    approval: orderReviewText(source.approval || source.approval_state, hasRecord ? 'Authorized review required' : 'No approval state recorded', 500),
  });
}

export function deterministicOrderReviewFixtures() {
  return ORDER_REVIEW_FIXTURES.map((order) => ({
    ...order,
    lines: order.lines.map((line) => ({...line})),
    delivery: {...order.delivery},
    service_exception: {...order.service_exception},
  }));
}

export function normalizeOrderReview(raw = {}) {
  const order = orderReviewRecord(raw);
  const number = orderReviewText(order.order_number || order.reference || order.id, 'Order reference unavailable', 160);
  const delivery = orderReviewRecord(order.delivery);
  const address = orderReviewRecord(delivery.address || delivery);
  const destination = [address.city, address.region, address.country_code].map((value) => orderReviewText(value, '', 120)).filter(Boolean).join(', ');
  const service = orderReviewText(delivery.service_reference || order.shipping_service, '', 160);
  const lines = (Array.isArray(order.lines) ? order.lines : []).slice(0, 100).map((rawLine) => {
    const line = orderReviewRecord(rawLine);
    return Object.freeze({
      title: orderReviewText(line.title || line.product_title, 'Item title unavailable', 240),
      configuration: orderReviewText(line.configuration_label || line.label, 'Configuration not recorded', 240),
      quantity: orderReviewQuantity(line.quantity),
    });
  });
  const exception = order.service_exception || order.review_exception || order.exception;
  return Object.freeze({
    id: orderReviewText(order.id || order.order_id || number, number, 200),
    orderNumber: number,
    paymentStatus: orderReviewText(order.payment_status, 'Not started', 240),
    fulfillmentStatus: orderReviewText(order.fulfillment_status, 'Not started', 240),
    totalCents: orderReviewCents(order.total_cents),
    customerSummary: 'Masked in this review',
    shippingSummary: service || (destination ? `Configured destination · ${destination}` : 'Shipping method not recorded'),
    trackingReference: orderReviewText(order.tracking || order.tracking_reference, '', 500),
    lines: Object.freeze(lines),
    exception: normalizeOrderException(exception, order.ui_fixture === true),
    fixture: order.ui_fixture === true,
  });
}

export function localIntentKindForException(kind) {
  if (kind === 'return') return 'return_review';
  if (kind === 'refund') return 'refund_review';
  return 'correction_review';
}

export function createLocalReviewIntent({orderNumber, kind, note, confirmed} = {}) {
  const normalizedKind = orderReviewText(kind).toLowerCase();
  if (!ORDER_REVIEW_INTENT_TYPES.has(normalizedKind)) {
    return Object.freeze({valid: false, field: 'intent_type', message: 'Choose a return, correction, or refund review intent.'});
  }
  const normalizedNote = orderReviewText(note, '', 2001);
  if (normalizedNote.length < 8 || normalizedNote.length > 2000) {
    return Object.freeze({valid: false, field: 'intent_note', message: 'Enter an audit note from 8 to 2000 characters.'});
  }
  if (confirmed !== true) {
    return Object.freeze({valid: false, field: 'intent_confirm', message: 'Confirm that this is a local review intent and does not execute an order action.'});
  }
  return Object.freeze({
    valid: true,
    intent: Object.freeze({
      orderNumber: orderReviewText(orderNumber, 'Order reference unavailable', 160),
      kind: normalizedKind,
      note: normalizedNote,
      mode: 'local_review_only',
      persisted: false,
      executesExternalAction: false,
    }),
  });
}

const STORE_ORDER_SCOPE = 'legacy_artwork_store_order';
const STORE_ORDER_PAGE_SIZE = 10;
const STORE_ORDER_MAX_PAGES = 100;
const STORE_ORDER_MAX_ITEMS = STORE_ORDER_PAGE_SIZE * STORE_ORDER_MAX_PAGES;
const STORE_ORDER_ID = /^[A-Za-z0-9][A-Za-z0-9:_-]{0,199}$/;
const STORE_ORDER_UNSAFE_TEXT = /[\u0000-\u001f\u007f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u;

function storeOrderRecord(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
    ? value
    : null;
}

function storeOrderOwn(record, key) {
  return record && Object.hasOwn(record, key) ? record[key] : undefined;
}

function storeOrderText(value, fallback) {
  if (typeof value !== 'string') return fallback;
  let normalized;
  try { normalized = value.normalize('NFKC').trim(); } catch { return fallback; }
  return normalized && !STORE_ORDER_UNSAFE_TEXT.test(normalized) && Array.from(normalized).length <= 160
    ? normalized
    : fallback;
}

function storeOrderTitle(raw, stableId) {
  for (const key of ['draft', 'snapshot', 'working_revision']) {
    const container = storeOrderRecord(storeOrderOwn(raw, key));
    const title = storeOrderText(storeOrderOwn(container, 'title'), '');
    if (title) return title;
  }
  return storeOrderText(storeOrderOwn(raw, 'title'), stableId || 'Untitled artwork');
}

function normalizeStoreOrderCapability(raw) {
  const capability = storeOrderRecord(storeOrderOwn(raw, 'store_order_capability'));
  return Boolean(
    capability
    && storeOrderOwn(capability, 'scope') === STORE_ORDER_SCOPE
    && storeOrderOwn(capability, 'can_save') === true
    && storeOrderOwn(capability, 'source') === 'server'
  );
}

/**
 * Validate one unfiltered admin catalog page for legacy global-order review.
 * A page can be reviewed without save authority; authority is an explicit,
 * narrow server capability and therefore fails closed when omitted.
 */
export function normalizeStoreOrderManifestPage(raw, expectedPage, expectedVersion = null) {
  const source = storeOrderRecord(raw);
  if (!source || !Number.isSafeInteger(expectedPage) || expectedPage < 1) return null;
  const pagination = storeOrderRecord(storeOrderOwn(source, 'pagination')) || source;
  const page = storeOrderOwn(pagination, 'page');
  const pageSize = storeOrderOwn(pagination, 'page_size');
  const total = storeOrderOwn(pagination, 'total');
  const pages = storeOrderOwn(pagination, 'total_pages') ?? storeOrderOwn(source, 'pages');
  const orderVersion = storeOrderOwn(source, 'order_version');
  const items = storeOrderOwn(source, 'items');
  if (
    page !== expectedPage
    || pageSize !== STORE_ORDER_PAGE_SIZE
    || !Number.isSafeInteger(total) || total < 0 || total > STORE_ORDER_MAX_ITEMS
    || !Number.isSafeInteger(pages) || pages < 1 || pages > STORE_ORDER_MAX_PAGES
    || pages !== Math.max(1, Math.ceil(total / pageSize))
    || !Number.isSafeInteger(orderVersion) || orderVersion < 0
    || (expectedVersion !== null && orderVersion !== expectedVersion)
    || !Array.isArray(items)
  ) return null;
  const expectedLength = total === 0 ? 0 : Math.min(pageSize, total - ((page - 1) * pageSize));
  if (expectedLength < 0 || items.length !== expectedLength) return null;

  const normalized = [];
  const pageIds = new Set();
  for (const candidate of items) {
    const item = storeOrderRecord(candidate);
    if (!item) return null;
    const id = storeOrderOwn(item, 'id') ?? storeOrderOwn(item, 'artwork_id');
    if (typeof id !== 'string' || !STORE_ORDER_ID.test(id) || pageIds.has(id)) return null;
    pageIds.add(id);
    const stableId = storeOrderText(storeOrderOwn(item, 'stable_id'), id);
    const position = storeOrderOwn(item, 'store_position');
    if (position !== null && position !== undefined && (!Number.isSafeInteger(position) || position < 1 || position > STORE_ORDER_MAX_ITEMS)) return null;
    const rawState = storeOrderOwn(item, 'state');
    const state = ['draft', 'published', 'published_changes', 'archived'].includes(rawState) ? rawState : 'unknown';
    normalized.push(Object.freeze({
      id,
      stableId,
      title: storeOrderTitle(item, stableId),
      state,
      position: position ?? null,
    }));
  }
  return Object.freeze({
    page,
    pageSize,
    total,
    pages,
    orderVersion,
    canSave: normalizeStoreOrderCapability(source),
    items: Object.freeze(normalized),
  });
}

/** Combine every page into one complete, globally ranked manifest. */
export function mergeStoreOrderManifestPages(input) {
  if (!Array.isArray(input) || input.length < 1) return null;
  const pages = [...input].sort((left, right) => left?.page - right?.page);
  const first = pages[0];
  if (!first || pages.length !== first.pages) return null;
  const all = [];
  const ids = new Set();
  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    if (
      !page || page.page !== index + 1
      || page.pages !== first.pages || page.total !== first.total
      || page.pageSize !== first.pageSize || page.orderVersion !== first.orderVersion
      || !Array.isArray(page.items)
    ) return null;
    for (const item of page.items) {
      if (!item || ids.has(item.id)) return null;
      ids.add(item.id);
      all.push(item);
    }
  }
  if (all.length !== first.total) return null;
  const ranked = all.filter((item) => item.position !== null).sort((left, right) => left.position - right.position);
  if (ranked.some((item, index) => item.position !== index + 1)) return null;
  return Object.freeze({
    scope: STORE_ORDER_SCOPE,
    orderVersion: first.orderVersion,
    totalRecords: first.total,
    unpositionedCount: all.length - ranked.length,
    canSave: pages.every((page) => page.canSave === true),
    synthetic: false,
    items: Object.freeze(ranked),
  });
}

/** Apply the exact sequential move semantics used by the existing endpoint. */
export function applyStoreOrderMoves(manifest, moves) {
  const source = storeOrderRecord(manifest);
  const items = storeOrderOwn(source, 'items');
  if (!source || !Array.isArray(items) || !Array.isArray(moves)) return null;
  const ordered = items.map((item) => ({...item, originalPosition: item.position}));
  const seen = new Set();
  for (const candidate of moves) {
    const move = storeOrderRecord(candidate);
    const artworkId = storeOrderOwn(move, 'artwork_id');
    const toPosition = storeOrderOwn(move, 'to_position');
    if (
      typeof artworkId !== 'string' || seen.has(artworkId)
      || !Number.isSafeInteger(toPosition) || toPosition < 1 || toPosition > ordered.length
    ) return null;
    const fromIndex = ordered.findIndex((item) => item.id === artworkId);
    if (fromIndex < 0) return null;
    seen.add(artworkId);
    const [item] = ordered.splice(fromIndex, 1);
    ordered.splice(toPosition - 1, 0, item);
  }
  return Object.freeze(ordered.map((item, index) => Object.freeze({
    ...item,
    position: index + 1,
    moved: item.originalPosition !== index + 1,
  })));
}

export function deterministicStoreOrderReviewFixture() {
  const items = [
    ['fixture-madonna-child', 'Madonna and Child'],
    ['fixture-peaceful-garden', 'Peaceful garden'],
    ['fixture-family-blessing', 'Family blessing'],
    ['fixture-quiet-morning', 'A quiet morning'],
  ].map(([id, title], index) => Object.freeze({
    id, stableId: id, title, state: 'published', position: index + 1,
  }));
  const manifest = Object.freeze({
    scope: STORE_ORDER_SCOPE,
    orderVersion: 37,
    totalRecords: 4,
    unpositionedCount: 0,
    canSave: false,
    synthetic: true,
    items: Object.freeze(items),
  });
  const moves = Object.freeze([Object.freeze({
    artwork_id: 'fixture-peaceful-garden',
    from_position: 2,
    to_position: 1,
    expected_version: 37,
    title: 'Peaceful garden',
  })]);
  return Object.freeze({manifest, moves});
}

export function createStoreOrderSaveReview({manifest, moves, confirmed} = {}) {
  const source = storeOrderRecord(manifest);
  const items = storeOrderOwn(source, 'items');
  const orderVersion = storeOrderOwn(source, 'orderVersion');
  if (
    !source || storeOrderOwn(source, 'scope') !== STORE_ORDER_SCOPE
    || storeOrderOwn(source, 'synthetic') === true || storeOrderOwn(source, 'canSave') !== true
    || !Array.isArray(items)
  ) {
    return Object.freeze({valid: false, reason: 'authority', message: 'Saving is unavailable without explicit server-granted legacy order authority.'});
  }
  if (confirmed !== true) {
    return Object.freeze({valid: false, reason: 'confirmation', message: 'Confirm the complete staged order before saving.'});
  }
  if (!Array.isArray(moves) || moves.length < 1 || !Number.isSafeInteger(orderVersion) || orderVersion < 0) {
    return Object.freeze({valid: false, reason: 'moves', message: 'No valid staged order change is ready to save.'});
  }
  const normalized = [];
  const ids = new Set();
  for (const candidate of moves) {
    const move = storeOrderRecord(candidate);
    const artworkId = storeOrderOwn(move, 'artwork_id');
    const toPosition = storeOrderOwn(move, 'to_position');
    const expectedVersion = storeOrderOwn(move, 'expected_version');
    if (
      typeof artworkId !== 'string' || !STORE_ORDER_ID.test(artworkId) || ids.has(artworkId)
      || !Number.isSafeInteger(toPosition) || toPosition < 1 || toPosition > items.length
    ) return Object.freeze({valid: false, reason: 'moves', message: 'The staged order contains an invalid move.'});
    if (expectedVersion !== orderVersion) {
      return Object.freeze({valid: false, reason: 'conflict', message: 'The staged moves were created from a different order version.'});
    }
    ids.add(artworkId);
    normalized.push(Object.freeze({artwork_id: artworkId, to_position: toPosition}));
  }
  const preview = applyStoreOrderMoves(source, moves);
  if (!preview || !preview.some((item) => item.moved)) {
    return Object.freeze({valid: false, reason: 'moves', message: 'The staged order does not change the complete manifest.'});
  }
  const body = Object.freeze({expected_version: orderVersion, moves: Object.freeze(normalized)});
  return Object.freeze({valid: true, body});
}

export function storeOrderResultDisposition(status) {
  if (status === 401 || status === 403) return Object.freeze({mode: 'unauthorized', close: true, retainMoves: false});
  if (status === 409) return Object.freeze({mode: 'conflict', rebase: true, retainMoves: true});
  if (status === 400 || status === 413 || status === 422) return Object.freeze({mode: 'rejected', correct: true, retainMoves: true});
  if (status === 200 || status === 201) return Object.freeze({mode: 'complete', close: true, retainMoves: false});
  return Object.freeze({mode: 'ambiguous', lock: true, retainMoves: true, retry: false});
}

