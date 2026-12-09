import {el, replace, safeAdminMedia} from './common.js';
import {privateImage} from './session.js';

const PUBLICATION_LABELS = Object.freeze({
  DRAFT: 'Draft', CONTENT_REVIEW: 'Content review', APPROVED: 'Approved',
  CHANGES_REQUIRED: 'Changes required', REJECTED: 'Rejected',
  CATALOG_APPROVED: 'Catalog approved', PUBLISHED: 'Published',
  UNPUBLISHED: 'Unpublished', ARCHIVED: 'Archived'
});

const ACTIONS_BY_STATE = Object.freeze({
  DRAFT: Object.freeze(['SUBMIT_REVIEW']),
  CHANGES_REQUIRED: Object.freeze(['SUBMIT_REVIEW']),
  CONTENT_REVIEW: Object.freeze(['APPROVE', 'CHANGES_REQUIRED', 'REJECT']),
  APPROVED: Object.freeze(['CATALOG_APPROVE']),
  CATALOG_APPROVED: Object.freeze(['PUBLISH']),
  PUBLISHED: Object.freeze(['UNPUBLISH']),
  UNPUBLISHED: Object.freeze(['REPUBLISH'])
});

const MEMBERSHIP_LIFECYCLE_ACTION_BY_STATE = Object.freeze({
  DRAFT: 'ARCHIVE', CONTENT_REVIEW: 'ARCHIVE', APPROVED: 'ARCHIVE',
  CHANGES_REQUIRED: 'ARCHIVE', REJECTED: 'ARCHIVE',
  CATALOG_APPROVED: 'ARCHIVE', PUBLISHED: 'ARCHIVE',
  UNPUBLISHED: 'ARCHIVE', ARCHIVED: 'RESTORE'
});

export const PUBLICATION_ACTION_DEFINITIONS = Object.freeze({
  SUBMIT_REVIEW: Object.freeze({label: 'Submit for review', heading: 'Confirm submission for review', consequence: 'Move this exact storefront membership into content review.'}),
  APPROVE: Object.freeze({label: 'Approve content', heading: 'Confirm content approval', consequence: 'Approve this exact reviewed content for catalog review.'}),
  CHANGES_REQUIRED: Object.freeze({label: 'Require changes', heading: 'Confirm required changes', consequence: 'Return this exact storefront membership for required content changes.'}),
  REJECT: Object.freeze({label: 'Reject review', heading: 'Confirm review rejection', consequence: 'Reject this exact content-review submission.'}),
  CATALOG_APPROVE: Object.freeze({label: 'Approve catalog readiness', heading: 'Confirm catalog approval', consequence: 'Confirm catalog review for this exact storefront membership before publication.'}),
  PUBLISH: Object.freeze({label: 'Publish', heading: 'Confirm publication', consequence: 'Make this exact approved storefront membership publicly available.'}),
  REPUBLISH: Object.freeze({label: 'Republish', heading: 'Confirm republication', consequence: 'Restore this exact previously approved storefront membership to public availability after every current binding and readiness check passes.'}),
  UNPUBLISH: Object.freeze({label: 'Unpublish', heading: 'Confirm unpublication', consequence: 'Remove this storefront membership from public availability.'})
});

export const MEMBERSHIP_LIFECYCLE_ACTION_DEFINITIONS = Object.freeze({
  ARCHIVE: Object.freeze({label: 'Archive membership', heading: 'Confirm membership archive'}),
  RESTORE: Object.freeze({label: 'Restore membership', heading: 'Confirm membership restore'})
});

const COMMAND_CONTEXT_KEYS = Object.freeze([
  'artwork_revision_hash', 'artwork_revision_id', 'expected_content_hash',
  'expected_content_version', 'expected_seo_hash', 'expected_seo_version',
  'expected_state', 'membership_id'
]);
const LEGACY_COMMAND_CONTEXT_KEYS = Object.freeze([
  'artwork_revision_hash', 'artwork_revision_id', 'expected_content_hash',
  'expected_content_version', 'expected_state', 'membership_id'
]);
const SEO_CONTEXT_KEYS = Object.freeze([
  'expected_membership_content_hash', 'expected_membership_content_version',
  'expected_seo_hash', 'expected_seo_version', 'membership_id'
]);
const SEO_SNAPSHOT_KEYS = Object.freeze([
  'membership_content_hash', 'membership_content_version', 'meta_description',
  'seo_hash', 'seo_title', 'seo_version'
]);
const OPAQUE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const HASH_VALUE = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;
const PUBLICATION_ROUTE_BASES = Object.freeze({
  'catholic-christian': '/api/admin/storefronts/catholic-christian/memberships/',
  'hebrew-jewish': '/api/admin/storefronts/hebrew-jewish/memberships/'
});
const AUTHORING_CONTEXT_KEYS = Object.freeze([
  'expected_content_hash', 'expected_content_version', 'membership_id'
]);
const LIFECYCLE_CONTEXT_KEYS = Object.freeze([
  'expected_content_hash', 'expected_content_version', 'expected_state', 'membership_id'
]);
const AUTHORING_ROUTE_BASES = Object.freeze({
  'catholic-christian': '/api/admin/storefronts/catholic-christian/catalog-memberships',
  'hebrew-jewish': '/api/admin/storefronts/hebrew-jewish/catalog-memberships'
});
const SEO_ROUTE_BASES = Object.freeze({
  'catholic-christian': '/api/admin/storefronts/catholic-christian/catalog-memberships/',
  'hebrew-jewish': '/api/admin/storefronts/hebrew-jewish/catalog-memberships/'
});
const MEMBERSHIP_ORDER_ROUTES = Object.freeze({
  'catholic-christian': Object.freeze({
    storefront_key: 'CATHOLIC_CHRISTIAN',
    manifest: '/api/admin/storefronts/catholic-christian/membership-order',
    command: '/api/admin/storefronts/catholic-christian/membership-order-commands'
  }),
  'hebrew-jewish': Object.freeze({
    storefront_key: 'HEBREW_JEWISH',
    manifest: '/api/admin/storefronts/hebrew-jewish/membership-order',
    command: '/api/admin/storefronts/hebrew-jewish/membership-order-commands'
  })
});
const CONTENT_HASH = /^[a-f0-9]{64}$/;
const PUBLIC_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UNSAFE_AUTHORING_TEXT = /[\p{Cc}\p{Cs}]|[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;
const UNSAFE_AUDIT_TEXT = /[\p{Cf}\p{Cs}]|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u;
const UNSAFE_SEO_TEXT = /[\p{Cc}\p{Cs}]|[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;
const POSITIVE_PUBLICATION_ACTIONS = new Set(['SUBMIT_REVIEW', 'APPROVE', 'CATALOG_APPROVE', 'PUBLISH', 'REPUBLISH']);
const MEMBERSHIP_ORDER_PAGE_SIZE = 100;
const MAX_MEMBERSHIP_ORDER_ITEMS = 5000;
const MAX_MEMBERSHIP_ORDER_PAGES = 50;

function ownValue(record, key) {
  return record != null && (typeof record === 'object' || typeof record === 'function')
    && typeof key === 'string' && Object.hasOwn(record, key) ? record[key] : undefined;
}

function label(value, labels) {
  return ownValue(labels, value) || 'Unknown state';
}

function safeLang(value) {
  if (typeof value !== 'string') return '';
  const lang = value.trim();
  if (lang.length < 2 || lang.length > 16) return '';
  if (!/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(lang)) return '';
  return lang;
}

function safeDir(value) {
  return value === 'ltr' || value === 'rtl' || value === 'auto' ? value : '';
}

function contentAttrs(locale, direction, fallbackLocale = '', fallbackDirection = '') {
  const lang = safeLang(locale) || safeLang(fallbackLocale);
  const dir = safeDir(direction) || safeDir(fallbackDirection);
  const attrs = {};
  if (lang) attrs.lang = lang;
  if (dir) attrs.dir = dir;
  return attrs;
}

export function safePreviewContentAttributes(locale, direction) {
  return contentAttrs(locale, direction);
}

export function storefrontMembershipOrderPaths(storefrontSlug) {
  const route = ownValue(MEMBERSHIP_ORDER_ROUTES, storefrontSlug);
  return route ? Object.freeze({manifest: route.manifest, command: route.command}) : null;
}

export function validateStorefrontMembershipOrderPage(payload, storefrontSlug, expectedPage, expectedVersion = null) {
  const route = ownValue(MEMBERSHIP_ORDER_ROUTES, storefrontSlug);
  if (!route || !payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const payloadSlug = ownValue(payload, 'storefront_slug');
  const payloadKey = ownValue(payload, 'storefront_key');
  const orderVersion = ownValue(payload, 'order_version');
  const page = ownValue(payload, 'page');
  const pageSize = ownValue(payload, 'page_size');
  const total = ownValue(payload, 'total');
  const pages = ownValue(payload, 'pages');
  const rawItems = ownValue(payload, 'items');
  if (payloadSlug !== storefrontSlug || payloadKey !== route.storefront_key) return null;
  if (!Number.isSafeInteger(orderVersion) || orderVersion < 0) return null;
  if (expectedVersion != null && orderVersion !== expectedVersion) return null;
  if (!Number.isSafeInteger(page) || page !== expectedPage || page < 1) return null;
  if (pageSize !== MEMBERSHIP_ORDER_PAGE_SIZE) return null;
  if (!Number.isSafeInteger(total) || total < 0 || total > MAX_MEMBERSHIP_ORDER_ITEMS) return null;
  const expectedPages = Math.max(1, Math.ceil(total / MEMBERSHIP_ORDER_PAGE_SIZE));
  if (!Number.isSafeInteger(pages) || pages !== expectedPages || pages > MAX_MEMBERSHIP_ORDER_PAGES || page > pages) return null;
  const expectedItemCount = page < pages
    ? MEMBERSHIP_ORDER_PAGE_SIZE
    : total - ((page - 1) * MEMBERSHIP_ORDER_PAGE_SIZE);
  if (!Array.isArray(rawItems) || rawItems.length !== expectedItemCount) return null;
  const items = [];
  let expectedPosition = ((page - 1) * MEMBERSHIP_ORDER_PAGE_SIZE) + 1;
  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const membershipId = ownValue(raw, 'membership_id');
    const storePosition = ownValue(raw, 'store_position');
    const publicTitle = ownValue(raw, 'public_title');
    const membershipSlug = ownValue(raw, 'storefront_slug');
    const publicationState = ownValue(raw, 'publication_state');
    const rawLocale = ownValue(raw, 'locale');
    const rawDirection = ownValue(raw, 'direction');
    if (typeof membershipId !== 'string' || !OPAQUE_ID.test(membershipId)) return null;
    if (!Number.isSafeInteger(storePosition) || storePosition !== expectedPosition || storePosition > total) return null;
    if (typeof publicTitle !== 'string' || Array.from(publicTitle).length > 1000 || UNSAFE_AUDIT_TEXT.test(publicTitle)) return null;
    if (typeof membershipSlug !== 'string' || !PUBLIC_SLUG.test(membershipSlug) || membershipSlug.length > 80) return null;
    if (!ownValue(PUBLICATION_LABELS, publicationState)) return null;
    const locale = rawLocale == null ? '' : safeLang(rawLocale);
    const direction = rawDirection == null ? '' : safeDir(rawDirection);
    if ((rawLocale != null && !locale) || (rawDirection != null && !direction)) return null;
    expectedPosition += 1;
    items.push(Object.freeze({
      membership_id: membershipId,
      store_position: storePosition,
      storefront_slug: membershipSlug,
      public_title: publicTitle,
      publication_state: publicationState,
      locale,
      direction
    }));
  }
  return Object.freeze({
    storefront_slug: storefrontSlug,
    storefront_key: route.storefront_key,
    order_version: orderVersion,
    page,
    page_size: pageSize,
    total,
    pages,
    items: Object.freeze(items)
  });
}

export function moveStorefrontMembershipOrder(items, fromIndex, toIndex) {
  if (!Array.isArray(items) || !Number.isSafeInteger(fromIndex) || !Number.isSafeInteger(toIndex)
    || fromIndex < 0 || fromIndex >= items.length || toIndex < 0 || toIndex >= items.length) return null;
  const moved = [...items];
  const [item] = moved.splice(fromIndex, 1);
  moved.splice(toIndex, 0, item);
  return moved;
}

export function validateStorefrontMembershipOrderingFields(values = {}) {
  if (ownValue(values, 'confirmed') !== true) {
    return {valid: false, field: 'confirmation', message: 'Confirm the complete storefront membership reorder before saving.'};
  }
  const rawNote = ownValue(values, 'note');
  const note = typeof rawNote === 'string' ? rawNote.normalize('NFKC').trim() : '';
  const length = Array.from(note).length;
  if (length < 8 || length > 2000 || UNSAFE_AUDIT_TEXT.test(note)) {
    return {valid: false, field: 'note', message: 'Enter an audit note from 8 to 2000 Unicode characters.'};
  }
  return {valid: true, note};
}

export function createStorefrontMembershipOrderBody(expectedVersion, orderedMembershipIds, requestId, values = {}) {
  const validation = validateStorefrontMembershipOrderingFields({confirmed: true, note: ownValue(values, 'note')});
  if (!validation.valid || !Number.isSafeInteger(expectedVersion) || expectedVersion < 0
    || typeof requestId !== 'string' || !OPAQUE_ID.test(requestId)
    || !Array.isArray(orderedMembershipIds) || orderedMembershipIds.length > MAX_MEMBERSHIP_ORDER_ITEMS) return null;
  const ids = [];
  const seen = new Set();
  for (const id of orderedMembershipIds) {
    if (typeof id !== 'string' || !OPAQUE_ID.test(id) || seen.has(id)) return null;
    seen.add(id);
    ids.push(id);
  }
  return {
    request_id: requestId,
    expected_version: expectedVersion,
    ordered_membership_ids: ids,
    note: validation.note
  };
}

export function createStorefrontMembershipOrderingAttemptManager(send) {
  let frozen = null;
  let busy = false;
  let ambiguous = false;
  return {
    get busy() { return busy; },
    get ambiguous() { return ambiguous; },
    get attempt() { return frozen; },
    freeze(path, body) {
      if (frozen) return frozen;
      if (typeof path !== 'string' || !path || !body || typeof body !== 'object' || Array.isArray(body)
        || !Array.isArray(body.ordered_membership_ids)) return null;
      const orderedMembershipIds = Object.freeze([...body.ordered_membership_ids]);
      frozen = Object.freeze({path, body: Object.freeze({...body, ordered_membership_ids: orderedMembershipIds})});
      return frozen;
    },
    async submit(attempt = null) {
      if (busy) return {kind: 'busy'};
      if (!frozen && attempt) this.freeze(attempt.path, attempt.body);
      if (!frozen) return {kind: 'invalid'};
      busy = true;
      try {
        await send(frozen.path, 'POST', frozen.body);
        frozen = null;
        ambiguous = false;
        return {kind: 'success'};
      } catch (error) {
        const kind = resultKind(error);
        ambiguous = kind === 'ambiguous';
        if (!ambiguous) frozen = null;
        return {kind, status: Number.isInteger(error?.status) ? error.status : 0};
      } finally {
        busy = false;
      }
    },
    abandon() {
      if (busy) return false;
      frozen = null;
      ambiguous = false;
      return true;
    }
  };
}

export function storefrontMembershipOrderingResultDisposition(kind) {
  return publicationResultDisposition(kind);
}

function validHash(value, minimum, maximum = minimum) {
  return typeof value === 'string' && value.length >= minimum && value.length <= maximum && HASH_VALUE.test(value);
}

function validCommandContext(item) {
  const context = item?.command_context;
  if (!context || typeof context !== 'object' || Array.isArray(context)) return null;
  const keys = Object.keys(context).sort();
  const completeSeoContext = keys.length === COMMAND_CONTEXT_KEYS.length && !keys.some((key, index) => key !== COMMAND_CONTEXT_KEYS[index]);
  const legacyContext = keys.length === LEGACY_COMMAND_CONTEXT_KEYS.length && !keys.some((key, index) => key !== LEGACY_COMMAND_CONTEXT_KEYS[index]);
  if (!completeSeoContext && !legacyContext) return null;
  if (!OPAQUE_ID.test(context.membership_id || '') || !OPAQUE_ID.test(context.artwork_revision_id || '')) return null;
  if (!validHash(context.expected_content_hash, 64) || !validHash(context.artwork_revision_hash, 16, 128)) return null;
  if (!Number.isSafeInteger(context.expected_content_version) || context.expected_content_version < 1) return null;
  if (completeSeoContext) {
    const emptySeoContext = context.expected_seo_version === null && context.expected_seo_hash === null;
    const exactSeoContext = Number.isSafeInteger(context.expected_seo_version) && context.expected_seo_version >= 1 && CONTENT_HASH.test(context.expected_seo_hash || '');
    if (!emptySeoContext && !exactSeoContext) return null;
  }
  if (context.expected_state !== item.publication_state || context.expected_content_version !== item.content_version) return null;
  return context;
}

function seoContextValue(context) {
  if (!context || typeof context !== 'object' || Array.isArray(context)) return null;
  const keys = Object.keys(context).sort();
  if (keys.length !== SEO_CONTEXT_KEYS.length || keys.some((key, index) => key !== SEO_CONTEXT_KEYS[index])) return null;
  if (!OPAQUE_ID.test(context.membership_id || '') || !CONTENT_HASH.test(context.expected_membership_content_hash || '')) return null;
  if (!Number.isSafeInteger(context.expected_membership_content_version) || context.expected_membership_content_version < 1) return null;
  const emptyHead = context.expected_seo_version === null && context.expected_seo_hash === null;
  const exactHead = Number.isSafeInteger(context.expected_seo_version) && context.expected_seo_version >= 1 && CONTENT_HASH.test(context.expected_seo_hash || '');
  return emptyHead || exactHead ? context : null;
}

function normalizedSeoText(value, maximumCodePoints, maximumBytes, {required = false} = {}) {
  if (typeof value !== 'string') return undefined;
  const normalized = value.normalize('NFKC').trim();
  const codePoints = Array.from(normalized).length;
  const bytes = new TextEncoder().encode(normalized).byteLength;
  if ((required && !normalized) || codePoints > maximumCodePoints || bytes > maximumBytes || UNSAFE_SEO_TEXT.test(normalized)) return undefined;
  return normalized;
}

function seoSnapshotValue(snapshot, context) {
  if (snapshot === null && context.expected_seo_version === null && context.expected_seo_hash === null) return null;
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return undefined;
  const keys = Object.keys(snapshot).sort();
  if (keys.length !== SEO_SNAPSHOT_KEYS.length || keys.some((key, index) => key !== SEO_SNAPSHOT_KEYS[index])) return undefined;
  if (!Number.isSafeInteger(snapshot.seo_version) || snapshot.seo_version < 1 || !CONTENT_HASH.test(snapshot.seo_hash || '')) return undefined;
  if (!Number.isSafeInteger(snapshot.membership_content_version) || snapshot.membership_content_version < 1 || !CONTENT_HASH.test(snapshot.membership_content_hash || '')) return undefined;
  const title = normalizedSeoText(snapshot.seo_title, 160, 512, {required: true});
  const description = normalizedSeoText(snapshot.meta_description, 320, 2048);
  if (title === undefined || description === undefined || title !== snapshot.seo_title || description !== snapshot.meta_description) return undefined;
  if (snapshot.membership_content_version !== context.expected_membership_content_version || snapshot.membership_content_hash !== context.expected_membership_content_hash) return undefined;
  if (snapshot.seo_version !== context.expected_seo_version || snapshot.seo_hash !== context.expected_seo_hash) return undefined;
  return Object.freeze({...snapshot});
}

function derivedMembershipCanonicalUrl(storefrontSlug, membershipSlug) {
  if (!ownValue(SEO_ROUTE_BASES, storefrontSlug) || typeof membershipSlug !== 'string' || !PUBLIC_SLUG.test(membershipSlug)) return '';
  const path = storefrontSlug === 'hebrew-jewish' ? '/jewish/artwork.html' : '/catholic/artwork.html';
  const url = new URL(path, 'https://nyahsark.com');
  url.searchParams.set('id', membershipSlug);
  return url.href;
}

export function membershipSeoContext(item, payload = {}) {
  if (payload.owner_workflow_controls !== true || !ownValue(SEO_ROUTE_BASES, payload.storefront_slug)) return null;
  if (!['DRAFT', 'CHANGES_REQUIRED'].includes(item?.publication_state) || item?.seo_binding !== null) return null;
  if (ownValue(item?.seo_readiness, 'editable') !== true) return null;
  const context = seoContextValue(item?.seo_context);
  if (!context || context.expected_membership_content_version !== item.content_version) return null;
  const snapshot = seoSnapshotValue(item?.seo_snapshot, context);
  if (snapshot === undefined) return null;
  const canonicalUrl = derivedMembershipCanonicalUrl(payload.storefront_slug, item.storefront_slug);
  if (!canonicalUrl || item.canonical_url !== canonicalUrl) return null;
  return Object.freeze({context: Object.freeze({...context}), snapshot, canonical_url: canonicalUrl});
}

export function membershipSeoPath(storefrontSlug, membershipId) {
  const base = ownValue(SEO_ROUTE_BASES, storefrontSlug);
  if (!base || !OPAQUE_ID.test(membershipId || '')) return '';
  return `${base}${encodeURIComponent(membershipId)}/seo`;
}

export function validateMembershipSeoFields(values = {}) {
  if (ownValue(values, 'confirmed') !== true) return {valid: false, field: 'confirmation', message: 'Confirm that you reviewed this exact SEO version before saving.'};
  const seoTitle = normalizedSeoText(ownValue(values, 'seo_title'), 160, 512, {required: true});
  if (seoTitle === undefined) return {valid: false, field: 'seo_title', message: 'Enter an SEO title from 1 to 160 Unicode characters without control characters.'};
  const metaDescription = normalizedSeoText(ownValue(values, 'meta_description'), 320, 2048);
  if (metaDescription === undefined) return {valid: false, field: 'meta_description', message: 'Enter no more than 320 Unicode characters without control characters.'};
  const noteSource = ownValue(values, 'note');
  if (typeof noteSource !== 'string') return {valid: false, field: 'note', message: 'Enter an optional audit note using safe text.'};
  const note = noteSource.normalize('NFKC').trim();
  if (Array.from(note).length > 2000 || new TextEncoder().encode(note).byteLength > 8192 || UNSAFE_AUDIT_TEXT.test(note)) {
    return {valid: false, field: 'note', message: 'Enter an audit note no longer than 2000 Unicode characters without control characters.'};
  }
  return {valid: true, value: Object.freeze({seo_title: seoTitle, meta_description: metaDescription, note})};
}

export function createMembershipSeoBody(context, requestId, values = {}) {
  const normalizedContext = seoContextValue(context);
  const validation = validateMembershipSeoFields({...values, confirmed: true});
  if (!normalizedContext || !OPAQUE_ID.test(requestId || '') || !validation.valid) return null;
  return {
    request_id: requestId,
    expected_membership_content_version: normalizedContext.expected_membership_content_version,
    expected_membership_content_hash: normalizedContext.expected_membership_content_hash,
    expected_seo_version: normalizedContext.expected_seo_version,
    expected_seo_hash: normalizedContext.expected_seo_hash,
    seo_title: validation.value.seo_title,
    meta_description: validation.value.meta_description,
    note: validation.value.note
  };
}

function safeFieldErrors(error) {
  const raw = error?.fieldErrors;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const safe = {};
  for (const field of ['seo_title', 'meta_description', 'note', 'confirmation']) {
    const value = ownValue(raw, field);
    if (typeof value === 'string' && value.length <= 240) safe[field] = value;
  }
  return Object.keys(safe).length ? Object.freeze(safe) : null;
}

export function createMembershipSeoAttemptManager(send) {
  let frozen = null;
  let busy = false;
  let ambiguous = false;
  return {
    get busy() { return busy; },
    get ambiguous() { return ambiguous; },
    get attempt() { return frozen; },
    async submit(attempt = null) {
      if (busy) return {kind: 'busy'};
      if (!frozen && attempt) {
        if (!attempt || typeof attempt !== 'object' || attempt.method !== 'PUT' || typeof attempt.path !== 'string' || !attempt.path || !attempt.body || typeof attempt.body !== 'object' || Array.isArray(attempt.body)) return {kind: 'invalid'};
        frozen = Object.freeze({method: 'PUT', path: attempt.path, body: Object.freeze({...attempt.body})});
      }
      if (!frozen) return {kind: 'invalid'};
      busy = true;
      try {
        await send(frozen.path, frozen.method, frozen.body);
        frozen = null;
        ambiguous = false;
        return {kind: 'success'};
      } catch (error) {
        const kind = resultKind(error);
        ambiguous = kind === 'ambiguous';
        if (!ambiguous) frozen = null;
        return {kind, status: Number.isInteger(error?.status) ? error.status : 0, field_errors: safeFieldErrors(error)};
      } finally {
        busy = false;
      }
    },
    abandon() {
      if (busy) return false;
      frozen = null;
      ambiguous = false;
      return true;
    }
  };
}

export function membershipSeoResultDisposition(kind) {
  return publicationResultDisposition(kind);
}

function validAuthoringContext(item) {
  const context = item?.authoring_context;
  if (!context || typeof context !== 'object' || Array.isArray(context)) return null;
  const keys = Object.keys(context).sort();
  if (keys.length !== AUTHORING_CONTEXT_KEYS.length || keys.some((key, index) => key !== AUTHORING_CONTEXT_KEYS[index])) return null;
  if (!OPAQUE_ID.test(context.membership_id || '') || !CONTENT_HASH.test(context.expected_content_hash || '')) return null;
  if (!Number.isSafeInteger(context.expected_content_version) || context.expected_content_version < 1) return null;
  if (!['DRAFT', 'CHANGES_REQUIRED'].includes(item.publication_state)) return null;
  if (context.expected_content_version !== item.content_version) return null;
  return context;
}

function validLifecycleContext(item) {
  const context = item?.lifecycle_context;
  if (!context || typeof context !== 'object' || Array.isArray(context)) return null;
  const keys = Object.keys(context).sort();
  if (keys.length !== LIFECYCLE_CONTEXT_KEYS.length || keys.some((key, index) => key !== LIFECYCLE_CONTEXT_KEYS[index])) return null;
  if (!OPAQUE_ID.test(context.membership_id || '') || !CONTENT_HASH.test(context.expected_content_hash || '')) return null;
  if (!Number.isSafeInteger(context.expected_content_version) || context.expected_content_version < 1) return null;
  if (!ownValue(MEMBERSHIP_LIFECYCLE_ACTION_BY_STATE, context.expected_state)) return null;
  if (context.expected_state !== item.publication_state || context.expected_content_version !== item.content_version) return null;
  return context;
}

function lifecycleRestoreDestination(item) {
  if (item?.publication_state !== 'ARCHIVED') return '';
  return item.restore_destination === 'DRAFT' || item.restore_destination === 'UNPUBLISHED'
    ? item.restore_destination
    : '';
}

export function membershipAuthoringContext(item, payload = {}) {
  if (payload.owner_workflow_controls !== true || !ownValue(AUTHORING_ROUTE_BASES, payload.storefront_slug)) return null;
  const context = validAuthoringContext(item);
  return context ? Object.freeze({...context}) : null;
}

function normalizedAuthoringText(value, maximum, {blank = false, nullable = false} = {}) {
  if (nullable && value === null) return null;
  if (typeof value !== 'string') return undefined;
  const normalized = value.normalize('NFKC').trim();
  if (normalized.length > maximum || UNSAFE_AUTHORING_TEXT.test(normalized) || (!blank && !normalized)) return undefined;
  return normalized;
}

function canonicalAuthoringLocale(value) {
  const locale = safeLang(value);
  if (!locale) return '';
  try {
    const [canonical] = Intl.getCanonicalLocales(locale);
    return safeLang(canonical) ? canonical : '';
  } catch {
    return '';
  }
}

function authoringMediaValue(raw, index, fallbackLocale, fallbackDirection) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const assetId = raw.asset_id;
  const alt = normalizedAuthoringText(raw.alt ?? '', 500, {blank: true});
  const locale = canonicalAuthoringLocale(raw.locale || fallbackLocale);
  const direction = ['ltr', 'rtl'].includes(raw.direction) ? raw.direction : fallbackDirection;
  const position = Number.isSafeInteger(raw.position) ? raw.position : index;
  if (!OPAQUE_ID.test(assetId || '') || alt === undefined || !locale || !['ltr', 'rtl'].includes(direction)) return null;
  return {
    asset_id: assetId,
    alt,
    locale,
    direction,
    position,
    is_primary: raw.is_primary === true
  };
}

export function artworkCanCreateMembershipDraft(card) {
  const photos = Array.isArray(card?.draft?.photos) ? card.draft.photos : [];
  return Boolean(
    OPAQUE_ID.test(card?.id || '') && card.state === 'published' && card.dirty === false && card.saveState === 'saved' &&
    photos.length >= 1 && photos.length <= 4 &&
    photos.every((photo) => photo && typeof photo === 'object' && !Array.isArray(photo) && OPAQUE_ID.test(photo.asset_id || '')) &&
    photos.filter((photo) => photo.is_main === true).length === 1
  );
}

export function membershipAuthoringMediaOptions(command) {
  const draft = command?.draft && typeof command.draft === 'object' && !Array.isArray(command.draft) ? command.draft : {};
  const available = Array.isArray(command?.availableMedia) ? command.availableMedia : [];
  const selected = Array.isArray(draft.media) ? draft.media : [];
  const fallbackLocale = canonicalAuthoringLocale(draft.locale) || 'en';
  const fallbackDirection = ['ltr', 'rtl'].includes(draft.direction) ? draft.direction : 'ltr';
  const selectedById = new Map();
  for (const raw of selected) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !OPAQUE_ID.test(raw.asset_id || '') || selectedById.has(raw.asset_id)) continue;
    selectedById.set(raw.asset_id, raw);
  }
  const byId = new Map();
  for (const [index, raw] of available.entries()) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !OPAQUE_ID.test(raw.asset_id || '') || byId.has(raw.asset_id)) continue;
    const prior = selectedById.get(raw.asset_id);
    byId.set(raw.asset_id, {
      asset_id: raw.asset_id,
      alt: String(prior?.alt ?? raw.alt ?? ''),
      locale: canonicalAuthoringLocale(prior?.locale) || canonicalAuthoringLocale(raw.locale) || fallbackLocale,
      direction: ['ltr', 'rtl'].includes(prior?.direction) ? prior.direction : ['ltr', 'rtl'].includes(raw.direction) ? raw.direction : fallbackDirection,
      position: Number.isSafeInteger(prior?.position) && prior.position >= 0 ? prior.position : index,
      source_position: Number.isSafeInteger(raw.position) && raw.position >= 0 ? raw.position : index,
      is_primary: prior?.is_primary === true,
      selected: Boolean(prior),
      available: true,
      was_selected: Boolean(prior),
      display_url: safeAdminMedia(raw.display_url || prior?.display_url)
    });
  }
  for (const [index, raw] of selected.entries()) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !OPAQUE_ID.test(raw.asset_id || '') || byId.has(raw.asset_id)) continue;
    byId.set(raw.asset_id, {
      asset_id: raw.asset_id,
      alt: String(raw.alt || ''),
      locale: canonicalAuthoringLocale(raw.locale) || fallbackLocale,
      direction: ['ltr', 'rtl'].includes(raw.direction) ? raw.direction : fallbackDirection,
      position: index,
      source_position: index,
      is_primary: false,
      selected: false,
      available: false,
      was_selected: true,
      display_url: safeAdminMedia(raw.display_url)
    });
  }
  return [...byId.values()];
}

export function validateMembershipAuthoringDraft(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {valid: false, field: 'form', message: 'The membership draft is invalid.'};
  }
  const storefrontSlug = typeof raw.storefront_slug === 'string' ? raw.storefront_slug.trim() : '';
  if (!PUBLIC_SLUG.test(storefrontSlug) || storefrontSlug.length > 80) {
    return {valid: false, field: 'storefront_slug', message: 'Use a lowercase storefront slug with words separated by hyphens.'};
  }
  const publicTitle = normalizedAuthoringText(raw.public_title, 160);
  if (publicTitle === undefined) return {valid: false, field: 'public_title', message: 'Enter a visible public title of 160 characters or fewer.'};
  const publicDescription = normalizedAuthoringText(raw.public_description, 10000, {blank: true});
  if (publicDescription === undefined) return {valid: false, field: 'public_description', message: 'Enter visible description text of 10,000 characters or fewer.'};
  let taxonomyLabel = null;
  if (raw.taxonomy_label !== null && raw.taxonomy_label !== undefined && String(raw.taxonomy_label).trim()) {
    taxonomyLabel = normalizedAuthoringText(raw.taxonomy_label, 100);
    if (taxonomyLabel === undefined) return {valid: false, field: 'taxonomy_label', message: 'Enter a visible taxonomy label of 100 characters or fewer.'};
  }
  if (typeof raw.offered_for_sale !== 'boolean') return {valid: false, field: 'offered_for_sale', message: 'Choose whether this membership is offered for sale.'};
  const locale = canonicalAuthoringLocale(raw.locale);
  if (!locale) return {valid: false, field: 'locale', message: 'Enter a valid language tag, such as en, he, or yi.'};
  if (!['ltr', 'rtl'].includes(raw.direction)) return {valid: false, field: 'direction', message: 'Choose left-to-right or right-to-left direction.'};
  if (!Array.isArray(raw.media) || Object.getPrototypeOf(raw.media) !== Array.prototype || raw.media.length < 1 || raw.media.length > 4) {
    return {valid: false, field: 'media', message: 'Choose from one to four current published images.'};
  }
  for (let index = 0; index < raw.media.length; index += 1) {
    if (!Object.hasOwn(raw.media, index)) return {valid: false, field: 'media', message: 'Correct the selected image details.'};
  }
  const media = raw.media.map((item, index) => authoringMediaValue(item, index, locale, raw.direction));
  if (media.some((item) => item === null)) return {valid: false, field: 'media', message: 'Correct the selected image details.'};
  media.sort((left, right) => left.position - right.position);
  if (new Set(media.map((item) => item.asset_id)).size !== media.length) return {valid: false, field: 'media', message: 'Choose each image only once.'};
  if (media.filter((item) => item.is_primary).length !== 1) return {valid: false, field: 'media', message: 'Choose exactly one primary image.'};
  if (media.some((item, index) => item.position !== index)) return {valid: false, field: 'media', message: 'Keep selected images in a continuous order.'};
  return {
    valid: true,
    value: {
      storefront_slug: storefrontSlug,
      public_title: publicTitle,
      public_description: publicDescription,
      taxonomy_label: taxonomyLabel,
      offered_for_sale: raw.offered_for_sale,
      locale,
      direction: raw.direction,
      media
    }
  };
}

export function membershipAuthoringPath(storefrontSlug, action, membershipId = null) {
  const base = ownValue(AUTHORING_ROUTE_BASES, storefrontSlug);
  if (!base || !['CREATE', 'UPDATE'].includes(action)) return '';
  if (action === 'CREATE') return membershipId == null ? base : '';
  return typeof membershipId === 'string' && OPAQUE_ID.test(membershipId)
    ? `${base}/${encodeURIComponent(membershipId)}`
    : '';
}

export function createMembershipAuthoringBody(action, context, requestId, rawDraft) {
  if (!['CREATE', 'UPDATE'].includes(action) || typeof requestId !== 'string' || !OPAQUE_ID.test(requestId)) return null;
  const validation = validateMembershipAuthoringDraft(rawDraft);
  if (!validation.valid) return null;
  const value = validation.value;
  const body = {
    request_id: requestId,
    storefront_slug: value.storefront_slug,
    public_title: value.public_title,
    public_description: value.public_description,
    taxonomy_label: value.taxonomy_label,
    offered_for_sale: value.offered_for_sale,
    locale: value.locale,
    direction: value.direction,
    media: value.media.map((item) => ({
      media_asset_id: item.asset_id,
      alt_text: item.alt,
      locale: item.locale,
      direction: item.direction,
      sort_order: item.position,
      is_primary: item.is_primary
    }))
  };
  if (action === 'CREATE') {
    if (!context || Object.keys(context).sort().join(',') !== 'artwork_id' || !OPAQUE_ID.test(context.artwork_id || '')) return null;
    body.artwork_id = context.artwork_id;
    return body;
  }
  if (!context || typeof context !== 'object' || Array.isArray(context)) return null;
  const contextKeys = Object.keys(context).sort();
  if (contextKeys.length !== AUTHORING_CONTEXT_KEYS.length || contextKeys.some((key, index) => key !== AUTHORING_CONTEXT_KEYS[index])) return null;
  if (!OPAQUE_ID.test(context.membership_id || '') || !CONTENT_HASH.test(context.expected_content_hash || '')) return null;
  if (!Number.isSafeInteger(context.expected_content_version) || context.expected_content_version < 1) return null;
  body.expected_content_version = context.expected_content_version;
  body.expected_content_hash = context.expected_content_hash;
  return body;
}

function frozenAuthoringBody(body) {
  const media = Object.freeze(body.media.map((item) => Object.freeze({...item})));
  return Object.freeze({...body, media});
}

export function createMembershipAuthoringAttemptManager(send) {
  let frozen = null;
  let busy = false;
  let ambiguous = false;
  return {
    get busy() { return busy; },
    get ambiguous() { return ambiguous; },
    get attempt() { return frozen; },
    freeze(path, method, body) {
      if (frozen) return frozen;
      if (typeof path !== 'string' || !path || !['POST', 'PUT'].includes(method) || !body || typeof body !== 'object' || Array.isArray(body) || !Array.isArray(body.media)) return null;
      frozen = Object.freeze({path, method, body: frozenAuthoringBody(body)});
      return frozen;
    },
    async submit(attempt = null) {
      if (busy) return {kind: 'busy'};
      if (!frozen && attempt) this.freeze(attempt.path, attempt.method, attempt.body);
      if (!frozen) return {kind: 'invalid'};
      busy = true;
      try {
        await send(frozen.path, frozen.method, frozen.body);
        frozen = null;
        ambiguous = false;
        return {kind: 'success'};
      } catch (error) {
        const kind = resultKind(error);
        ambiguous = kind === 'ambiguous';
        if (!ambiguous) frozen = null;
        return {kind, status: Number.isInteger(error?.status) ? error.status : 0};
      } finally {
        busy = false;
      }
    },
    abandon() {
      if (busy) return false;
      frozen = null;
      ambiguous = false;
      return true;
    }
  };
}

export function membershipAuthoringResultDisposition(kind) {
  return publicationResultDisposition(kind);
}

export function membershipLifecycleActionsFor(item, payload = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)
    || payload.owner_workflow_controls !== true || !ownValue(PUBLICATION_ROUTE_BASES, payload.storefront_slug)) return [];
  const context = validLifecycleContext(item);
  if (!context) return [];
  const action = ownValue(MEMBERSHIP_LIFECYCLE_ACTION_BY_STATE, item.publication_state);
  if (!action || (action === 'RESTORE' && !lifecycleRestoreDestination(item))) return [];
  return [action];
}

export function membershipLifecycleActionDefinition(action) {
  return ownValue(MEMBERSHIP_LIFECYCLE_ACTION_DEFINITIONS, action) || null;
}

export function membershipLifecycleConsequence(action, restoreDestination = '') {
  if (action === 'ARCHIVE') {
    return 'Remove only this storefront membership from public availability while preserving its slug, content, media, approvals, bindings, and order history.';
  }
  if (action === 'RESTORE' && restoreDestination === 'DRAFT') {
    return 'Restore this membership as a private Draft. It will not be published.';
  }
  if (action === 'RESTORE' && restoreDestination === 'UNPUBLISHED') {
    return 'Restore this membership as private Unpublished content. It will not be republished.';
  }
  return '';
}

export function membershipLifecyclePath(storefrontSlug, membershipId) {
  const base = ownValue(PUBLICATION_ROUTE_BASES, storefrontSlug);
  if (!base || typeof membershipId !== 'string' || !OPAQUE_ID.test(membershipId)) return '';
  return `${base}${encodeURIComponent(membershipId)}/lifecycle-commands`;
}

export function validateMembershipLifecycleFields(action, values = {}) {
  if (!membershipLifecycleActionDefinition(action)) {
    return {valid: false, field: 'action', message: 'This membership lifecycle action is unavailable.'};
  }
  if (values.confirmed !== true) {
    return {valid: false, field: 'confirmation', message: 'Confirm that you understand this action before continuing.'};
  }
  const note = typeof values.note === 'string' ? values.note.normalize('NFKC').trim() : '';
  const noteLength = Array.from(note).length;
  if (noteLength < 8 || noteLength > 2000) {
    return {valid: false, field: 'note', message: 'Enter an audit note from 8 to 2000 characters.'};
  }
  return {valid: true, note};
}

export function createMembershipLifecycleBody(action, context, requestId, values = {}) {
  const expectedAction = ownValue(MEMBERSHIP_LIFECYCLE_ACTION_BY_STATE, context?.expected_state);
  const validatedContext = validLifecycleContext({
    publication_state: context?.expected_state,
    content_version: context?.expected_content_version,
    lifecycle_context: context
  });
  const validation = validateMembershipLifecycleFields(action, {confirmed: true, note: values.note});
  if (!validatedContext || expectedAction !== action || !validation.valid
    || typeof requestId !== 'string' || !OPAQUE_ID.test(requestId)) return null;
  return {
    request_id: requestId,
    action,
    expected_state: context.expected_state,
    expected_content_version: context.expected_content_version,
    expected_content_hash: context.expected_content_hash,
    note: validation.note
  };
}

export function createMembershipLifecycleAttemptManager(send) {
  return createPublicationAttemptManager(send);
}

export function membershipLifecycleResultDisposition(kind) {
  return publicationResultDisposition(kind);
}

export function publicationActionsFor(item, payload = {}) {
  if (payload.owner_workflow_controls !== true || !ownValue(PUBLICATION_ROUTE_BASES, payload.storefront_slug)) return [];
  const context = validCommandContext(item);
  if (!context) return [];
  const hasSeoContext = Number.isSafeInteger(context.expected_seo_version) && context.expected_seo_version >= 1 && CONTENT_HASH.test(context.expected_seo_hash || '');
  return (ownValue(ACTIONS_BY_STATE, item.publication_state) || []).filter((action) => !POSITIVE_PUBLICATION_ACTIONS.has(action) || hasSeoContext);
}

export function publicationActionDefinition(action) {
  return ownValue(PUBLICATION_ACTION_DEFINITIONS, action) || null;
}

export function publicationFieldRules(action) {
  const note = action === 'APPROVE' || action === 'CHANGES_REQUIRED' || action === 'REJECT';
  const approval = action === 'APPROVE';
  return Object.freeze({
    confirmation_required: Boolean(publicationActionDefinition(action)),
    note, note_required: note, note_min: 8, note_max: 2000,
    approval, approval_required: approval, approval_min: 8, approval_max: 160
  });
}

export function validatePublicationFields(action, values = {}) {
  const rules = publicationFieldRules(action);
  if (!rules.confirmation_required) return {valid: false, field: 'action', message: 'This workflow action is unavailable.'};
  if (values.confirmed !== true) return {valid: false, field: 'confirmation', message: 'Confirm that you understand this action before continuing.'};
  const note = typeof values.note === 'string' ? values.note.trim() : '';
  if (rules.note_required && (note.length < rules.note_min || note.length > rules.note_max)) {
    return {valid: false, field: 'note', message: 'Enter a review note from 8 to 2000 characters.'};
  }
  const approvalRef = typeof values.approval_ref === 'string' ? values.approval_ref.trim() : '';
  if (rules.approval_required && (approvalRef.length < rules.approval_min || approvalRef.length > rules.approval_max || /[\t\r\n]/.test(approvalRef))) {
    return {valid: false, field: 'approval_ref', message: 'Enter a single-line approval reference from 8 to 160 characters.'};
  }
  return {valid: true, note, approval_ref: approvalRef};
}

export function publicationCommandPath(storefrontSlug, membershipId) {
  const base = ownValue(PUBLICATION_ROUTE_BASES, storefrontSlug);
  if (!base || typeof membershipId !== 'string' || !OPAQUE_ID.test(membershipId)) return '';
  return `${base}${encodeURIComponent(membershipId)}/publication-commands`;
}

export function createPublicationCommandBody(action, context, requestId, values = {}) {
  if (!publicationActionDefinition(action) || !ownValue(ACTIONS_BY_STATE, context?.expected_state)?.includes(action) || !validCommandContext({
    publication_state: context?.expected_state,
    content_version: context?.expected_content_version,
    command_context: context
  }) || typeof requestId !== 'string' || !OPAQUE_ID.test(requestId)) return null;
  const rules = publicationFieldRules(action);
  const hasSeoContext = Number.isSafeInteger(context.expected_seo_version) && context.expected_seo_version >= 1 && CONTENT_HASH.test(context.expected_seo_hash || '');
  if (POSITIVE_PUBLICATION_ACTIONS.has(action) && !hasSeoContext) return null;
  const body = {
    request_id: requestId,
    action,
    expected_state: context.expected_state,
    expected_content_version: context.expected_content_version,
    expected_content_hash: context.expected_content_hash,
    artwork_revision_id: context.artwork_revision_id,
    artwork_revision_hash: context.artwork_revision_hash
  };
  if (hasSeoContext) {
    body.expected_seo_version = context.expected_seo_version;
    body.expected_seo_hash = context.expected_seo_hash;
  }
  if (rules.note) body.note = typeof values.note === 'string' ? values.note.trim() : '';
  if (rules.approval) body.approval_ref = typeof values.approval_ref === 'string' ? values.approval_ref.trim() : '';
  return body;
}

function resultKind(error) {
  const status = Number.isInteger(error?.status) ? error.status : 0;
  if (!status || status >= 500) return 'ambiguous';
  if (status === 400) return 'correction';
  if (status === 401 || status === 403) return 'unauthorized';
  if (status === 409) return 'conflict';
  if (status === 422) return 'unready';
  return 'failed';
}

export function createPublicationAttemptManager(send) {
  let frozen = null;
  let busy = false;
  let ambiguous = false;
  return {
    get busy() { return busy; },
    get ambiguous() { return ambiguous; },
    get attempt() { return frozen; },
    freeze(path, body) {
      if (frozen) return frozen;
      if (typeof path !== 'string' || !path || !body || typeof body !== 'object' || Array.isArray(body)) return null;
      frozen = Object.freeze({path, body: Object.freeze({...body})});
      return frozen;
    },
    async submit(attempt = null) {
      if (busy) return {kind: 'busy'};
      if (!frozen && attempt) this.freeze(attempt.path, attempt.body);
      if (!frozen) return {kind: 'invalid'};
      busy = true;
      try {
        await send(frozen.path, 'POST', frozen.body);
        frozen = null;
        ambiguous = false;
        return {kind: 'success'};
      } catch (error) {
        const kind = resultKind(error);
        ambiguous = kind === 'ambiguous';
        if (!ambiguous) frozen = null;
        return {kind, status: Number.isInteger(error?.status) ? error.status : 0};
      } finally {
        busy = false;
      }
    },
    abandon() {
      if (busy) return false;
      frozen = null;
      ambiguous = false;
      return true;
    }
  };
}

const PUBLICATION_RESULT_DISPOSITIONS = Object.freeze({
  success: Object.freeze({mode: 'complete', close: true, refresh: true, lock_fields: false, prevent_navigation: false}),
  ambiguous: Object.freeze({mode: 'ambiguous', close: false, refresh: false, lock_fields: true, prevent_navigation: true, retry_same_request: true, abandon: true}),
  correction: Object.freeze({mode: 'correction', close: false, refresh: false, lock_fields: false, prevent_navigation: false, new_request: true}),
  conflict: Object.freeze({mode: 'refresh', close: true, refresh: true, lock_fields: false, prevent_navigation: false, no_override: true}),
  unready: Object.freeze({mode: 'refresh', close: true, refresh: true, lock_fields: false, prevent_navigation: false, no_override: true}),
  unauthorized: Object.freeze({mode: 'unauthorized', close: true, refresh: false, lock_fields: false, prevent_navigation: false}),
  failed: Object.freeze({mode: 'refresh', close: true, refresh: true, lock_fields: false, prevent_navigation: false, no_override: true}),
  busy: Object.freeze({mode: 'busy', close: false, refresh: false, lock_fields: true, prevent_navigation: true})
});

export function publicationResultDisposition(kind) {
  return ownValue(PUBLICATION_RESULT_DISPOSITIONS, kind) || PUBLICATION_RESULT_DISPOSITIONS.failed;
}

export function createPreviewRequestGuard() {
  let generation = 0;
  let controller = null;
  return {
    start(slug, page) {
      generation += 1;
      controller?.abort();
      controller = new AbortController();
      const currentGeneration = generation;
      const signal = controller.signal;
      return {slug, page, signal, current() { return currentGeneration === generation; }};
    }
  };
}

export async function resolveStorefrontPreview(request, payloadPromise) {
  try {
    const payload = await payloadPromise;
    if (!request.current()) return {state: 'stale'};
    if (payload?.storefront_slug !== request.slug) return {state: 'error', message: 'Storefront preview did not match the selected storefront.'};
    return {state: 'ready', payload};
  } catch (error) {
    if (error?.name === 'AbortError' || !request.current()) return {state: 'stale'};
    return {state: 'error', message: 'Catalog preview unavailable.'};
  }
}

function nextStorefrontTabIndex(length, selectedIndex, key) {
  if (!length) return -1;
  const index = selectedIndex >= 0 && selectedIndex < length ? selectedIndex : 0;
  if (key === 'ArrowRight') return (index + 1) % length;
  if (key === 'ArrowLeft') return (index - 1 + length) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return -1;
}

export function activateStorefrontTabKey(tabs, key) {
  const nextIndex = nextStorefrontTabIndex(tabs.length, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'), key);
  if (nextIndex < 0) return null;
  const next = tabs[nextIndex];
  for (const [index, tab] of tabs.entries()) {
    const selected = index === nextIndex;
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    tab.tabIndex = selected ? 0 : -1;
  }
  if (typeof next.focus === 'function') next.focus();
  return next;
}

function workflowControls(item, payload, onCommand) {
  const actions = publicationActionsFor(item, payload);
  if (!actions.length || typeof onCommand !== 'function') return null;
  const context = item.command_context;
  const wrapper = el('section', null, {class: 'storefront-workflow-actions', dir: 'ltr'});
  wrapper.append(
    el('h4', 'Owner workflow actions'),
    el('p', 'Only actions valid for the recorded state are shown. The server independently verifies authority and readiness.')
  );
  const buttons = el('div', null, {class: 'storefront-workflow-buttons'});
  for (const action of actions) {
    const definition = publicationActionDefinition(action);
    const button = el('button', definition.label, {type: 'button', class: action === 'REJECT' || action === 'UNPUBLISH' ? 'danger' : 'secondary'});
    button.addEventListener('click', () => onCommand({
      action,
      commandContext: context,
      storefrontSlug: payload.storefront_slug,
      title: item.public_title || 'Untitled membership',
      locale: safeLang(item.locale),
      direction: safeDir(item.direction)
    }, button));
    buttons.append(button);
  }
  wrapper.append(buttons);
  return wrapper;
}

function lifecycleControls(item, payload, onLifecycle) {
  const actions = membershipLifecycleActionsFor(item, payload);
  if (!actions.length || typeof onLifecycle !== 'function') return null;
  const context = item.lifecycle_context;
  const restoreDestination = lifecycleRestoreDestination(item);
  const wrapper = el('section', null, {class: 'storefront-lifecycle-actions', dir: 'ltr'});
  wrapper.append(
    el('h4', 'Membership lifecycle'),
    el('p', 'Archive or privately restore only this storefront membership. Content, media, bindings, slugs, and order history are preserved.')
  );
  const buttons = el('div', null, {class: 'storefront-lifecycle-buttons'});
  for (const action of actions) {
    const definition = membershipLifecycleActionDefinition(action);
    const button = el('button', definition.label, {type: 'button', class: action === 'ARCHIVE' ? 'danger' : 'secondary'});
    button.addEventListener('click', () => onLifecycle({
      action,
      lifecycleContext: context,
      storefrontSlug: payload.storefront_slug,
      title: item.public_title || 'Untitled membership',
      membershipSlug: item.storefront_slug || '',
      currentState: item.publication_state,
      restoreDestination,
      locale: safeLang(item.locale),
      direction: safeDir(item.direction)
    }, button));
    buttons.append(button);
  }
  wrapper.append(buttons);
  return wrapper;
}

function callbackMedia(raw, fallbackLocale, fallbackDirection) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, index) => {
    const normalized = authoringMediaValue(item, index, fallbackLocale, fallbackDirection);
    if (!normalized) return null;
    return {
      ...normalized,
      display_url: safeAdminMedia(item.display_url)
    };
  }).filter(Boolean);
}

function authoringControls(item, payload, onAuthor) {
  const context = membershipAuthoringContext(item, payload);
  if (!context || typeof onAuthor !== 'function') return null;
  const locale = canonicalAuthoringLocale(item.locale);
  const direction = ['ltr', 'rtl'].includes(item.direction) ? item.direction : 'ltr';
  if (!locale) return null;
  const wrapper = el('section', null, {class: 'storefront-authoring-actions', dir: 'ltr'});
  wrapper.append(
    el('h4', 'Draft membership authoring'),
    el('p', 'Edit only this unbound storefront draft. The server independently verifies the exact version and current published artwork media.')
  );
  const button = el('button', 'Edit draft membership', {type: 'button', class: 'secondary'});
  button.addEventListener('click', () => onAuthor({
    action: 'UPDATE',
    storefrontSlug: payload.storefront_slug,
    context,
    draft: {
      storefront_slug: item.storefront_slug || '',
      public_title: item.public_title || '',
      public_description: item.public_description || '',
      taxonomy_label: item.taxonomy_label ?? null,
      offered_for_sale: item.offered_for_sale === true,
      locale,
      direction,
      media: callbackMedia(item.media, locale, direction)
    },
    availableMedia: callbackMedia(item.available_media, locale, direction)
  }, button));
  wrapper.append(button);
  return wrapper;
}

function safeSeoDisplaySnapshot(item) {
  const snapshot = item?.seo_snapshot;
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return null;
  const title = normalizedSeoText(ownValue(snapshot, 'seo_title'), 160, 512, {required: true});
  const description = normalizedSeoText(ownValue(snapshot, 'meta_description'), 320, 2048);
  const version = ownValue(snapshot, 'seo_version');
  if (title === undefined || description === undefined || !Number.isSafeInteger(version) || version < 1) return null;
  return Object.freeze({seo_title: title, meta_description: description, seo_version: version});
}

function seoControls(item, payload, onSeo) {
  const editor = membershipSeoContext(item, payload);
  const snapshot = safeSeoDisplaySnapshot(item);
  const canonicalUrl = derivedMembershipCanonicalUrl(payload?.storefront_slug, item?.storefront_slug);
  if (!snapshot && !editor && !canonicalUrl) return null;
  const wrapper = el('section', null, {class: 'storefront-seo-actions', dir: 'ltr'});
  wrapper.append(el('h4', 'Search metadata'));
  const bindingRecorded = item?.seo_binding !== null && item?.seo_binding !== undefined;
  const readiness = ownValue(item?.seo_readiness, 'ready') === true ? 'Ready for exact publication review' : editor ? 'Draft metadata is editable' : 'Metadata is not editable in this state';
  wrapper.append(el('p', `${snapshot ? `SEO version ${snapshot.seo_version}` : 'No SEO version saved'} · ${bindingRecorded ? 'Publication binding recorded' : 'No publication binding'} · ${readiness}`));
  if (canonicalUrl) wrapper.append(el('p', `Canonical URL: ${canonicalUrl}`, {class: 'storefront-seo-canonical'}));
  if (snapshot) {
    const searchPreview = el('div', null, {class: 'storefront-seo-search-preview', ...contentAttrs(item.locale, item.direction)});
    searchPreview.append(el('strong', snapshot.seo_title), el('p', snapshot.meta_description || 'No meta description recorded.'));
    wrapper.append(searchPreview);
  }
  if (editor && typeof onSeo === 'function') {
    const button = el('button', 'Edit SEO metadata', {type: 'button', class: 'secondary'});
    button.addEventListener('click', () => onSeo({
      storefrontSlug: payload.storefront_slug,
      context: editor.context,
      snapshot: editor.snapshot,
      canonicalUrl: editor.canonical_url,
      seoTitle: editor.snapshot?.seo_title || item.public_title || '',
      metaDescription: editor.snapshot?.meta_description || item.public_description || '',
      membershipTitle: item.public_title || 'Untitled membership',
      locale: safeLang(item.locale),
      direction: safeDir(item.direction)
    }, button));
    wrapper.append(button);
  }
  return wrapper;
}

export function renderStorefrontPreview(container, payload, {
  loadImage = privateImage, onCommand = null, onAuthor = null, onSeo = null, onLifecycle = null
} = {}) {
  const items = Array.isArray(payload?.items) ? payload.items : [];
  if (!items.length) {
    replace(container, el('p', payload?.empty_state || 'No catalog memberships are recorded for this storefront.'));
    return;
  }
  replace(container, ...items.map((item) => {
    const article = el('article', null, {class: 'panel'});
    const content = el('div', null, contentAttrs(item.locale, item.direction));
    content.append(el('h3', item.public_title || 'Untitled membership'), el('p', item.public_description || ''), el('p', `Taxonomy: ${item.taxonomy_label || 'None recorded'}`));
    const facts = el('div', null, {class: 'storefront-preview-facts', dir: 'ltr'});
    const storePosition = Number.isSafeInteger(item.store_position) && item.store_position > 0
      ? `Storefront position ${item.store_position}${Number.isSafeInteger(payload?.total) && payload.total > 0 ? ` of ${payload.total}` : ''}`
      : 'Storefront position unavailable';
    facts.append(
      el('p', `${label(item.publication_state, PUBLICATION_LABELS)} · ${item.offered_for_sale ? 'Offered for sale' : 'Not offered for sale'}`),
      el('p', `${storePosition} · Order version ${Number.isSafeInteger(payload?.order_version) ? payload.order_version : 'unavailable'}`),
      el('p', `Locale ${safeLang(item.locale) || 'Not recorded'} · Direction ${safeDir(item.direction) || 'Not recorded'} · Version ${item.content_version ?? ''}`),
      el('p', item.approval_present ? 'Approval reference recorded' : 'Approval reference missing')
    );
    article.append(content, facts);
    const media = Array.isArray(item.media) ? item.media : [];
    if (!media.length) facts.append(el('p', 'No membership media recorded.'));
    for (const photo of media) {
      const figure = el('figure', null, contentAttrs(photo.locale, photo.direction, item.locale, item.direction));
      const image = el('img', null, {alt: photo.alt || item.public_title || 'Membership media'});
      const path = safeAdminMedia(photo.display_url);
      if (path) void loadImage(image, path);
      else image.hidden = true;
      const caption = el('figcaption');
      caption.append(el('span', photo.alt || 'Membership media'), el('span', ` · ${photo.approval_present ? 'Approval present' : 'Approval missing'} · Version ${photo.content_version ?? ''}`, {dir: 'ltr'}));
      figure.append(image, caption);
      article.append(figure);
    }
    const authoring = authoringControls(item, payload, onAuthor);
    if (authoring) article.append(authoring);
    const seo = seoControls(item, payload, onSeo);
    if (seo) article.append(seo);
    const controls = workflowControls(item, payload, onCommand);
    if (controls) article.append(controls);
    const lifecycle = lifecycleControls(item, payload, onLifecycle);
    if (lifecycle) article.append(lifecycle);
    return article;
  }));
}
