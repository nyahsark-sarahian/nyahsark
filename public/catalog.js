const LEGACY_CART_KEY = 'nyahsark.cart.v1';
const MAX_CART_LINES = 50;
const MAX_LINE_QUANTITY = 99;
const CART_STOREFRONTS = Object.freeze({
  'catholic-christian': 'nyahsark.cart.v1.catholic-christian',
  'hebrew-jewish': 'nyahsark.cart.v1.hebrew-jewish'
});
const PUBLICATION_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,79}$/;
const MEMBERSHIP_HASH = /^[a-f0-9]{64}$/;
const REVISION_HASH = /^[A-Za-z0-9._:-]{16,128}$/;
const BIDI_CONTROLS = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const CATALOG_SORTS = Object.freeze({store: 'store', price_asc: 'price_asc', price_desc: 'price_desc'});
const CATALOG_AVAILABILITY = Object.freeze({
  all: 'all',
  available: 'in_stock',
  in_stock: 'in_stock',
  display: 'display_only',
  display_only: 'display_only',
  sold_out: 'sold_out'
});
const LEGACY_PUBLIC_PHOTO = /^\/art-00[1-9]-[1-4]\.jpg$/;
const PUBLIC_CANONICAL_ORIGIN = 'https://nyahsark.com';

const STOREFRONT_CATALOGS = Object.freeze({
  'catholic-christian': Object.freeze({
    slug: 'catholic-christian',
    scopeKey: 'CATHOLIC_CHRISTIAN',
    apiBase: '/api/storefronts/catholic-christian/catalog',
    detailPath: '/catholic/artwork.html',
    allowCart: true,
    emptyMessage: 'No published artwork matches these filters.'
  }),
  'hebrew-jewish': Object.freeze({
    slug: 'hebrew-jewish',
    scopeKey: 'HEBREW_JEWISH',
    apiBase: '/api/storefronts/hebrew-jewish/catalog',
    detailPath: '/jewish/artwork.html',
    allowCart: false,
    emptyMessage: 'No approved merchandise is published in this storefront.'
  })
});

const LEGACY_CATHOLIC_ARTWORK = Object.freeze({
  slug: 'catholic-christian',
  scopeKey: 'CATHOLIC_CHRISTIAN',
  apiBase: '/api/catalog',
  detailPath: '/artwork.html',
  allowCart: true,
  legacy: true,
  emptyMessage: 'Artwork not found.'
});

const integer = (value, min = 0) => Number.isSafeInteger(value) && value >= min;
const text = value => typeof value === 'string' ? value : '';

function ownValue(record, key) {
  return typeof key === 'string' && Object.hasOwn(record, key) ? record[key] : undefined;
}

function contentText(value) {
  return text(value).replace(BIDI_CONTROLS, '');
}

function exactSeoText(value, maximum, maximumBytes, required = false) {
  if (typeof value !== 'string' || value.normalize('NFKC') !== value) return null;
  let count = 0;
  for (const character of value) {
    const point = character.codePointAt(0);
    count += 1;
    if ((point >= 0 && point <= 0x1f) || (point >= 0x7f && point <= 0x9f)
      || point === 0x061c || point === 0x200e || point === 0x200f
      || (point >= 0x202a && point <= 0x202e)
      || (point >= 0x2066 && point <= 0x2069)
      || (point >= 0xd800 && point <= 0xdfff)) return null;
  }
  if (count > maximum || (required && (!count || !value.trim()))
    || new TextEncoder().encode(value).byteLength > maximumBytes) return null;
  return value;
}

export function normalizeSeoProjection(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (!keys.includes('title') || !keys.every(key => key === 'title' || key === 'meta_description')) return null;
  const title = exactSeoText(value.title, 160, 512, true);
  const metaDescription = exactSeoText(value.meta_description ?? '', 320, 2048);
  return title == null || metaDescription == null ? null : {title, meta_description: metaDescription};
}

function safePublicMediaPath(value) {
  const path = text(value);
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\') || /[\u0000-\u001F\u007F]/.test(path)) return '';
  if (/(?:^|\/)\.\.?(?:\/|$)/.test(path)) return '';
  try {
    const url = new URL(path, 'https://catalog.invalid');
    if (url.origin !== 'https://catalog.invalid' || `${url.pathname}${url.search}${url.hash}` !== path) return '';
  } catch { return ''; }
  return path;
}

function safeScopedLegacyPhotoPath(value) {
  const path = safePublicMediaPath(value);
  return LEGACY_PUBLIC_PHOTO.test(path) ? path : '';
}

export function safeCatalogLanguage(value) {
  const language = text(value).trim();
  return language.length >= 2 && language.length <= 16 && /^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/.test(language)
    ? language
    : '';
}

export function safeCatalogDirection(value) {
  return value === 'ltr' || value === 'rtl' || value === 'auto' ? value : '';
}

export function storefrontCatalogContext(page, storefront) {
  if (page !== 'catalog' && page !== 'artwork') return null;
  return ownValue(STOREFRONT_CATALOGS, storefront) || null;
}

export function storefrontCatalogListAllowed(page, storefront) {
  return page === 'catalog' && Boolean(storefrontCatalogContext(page, storefront));
}

export function catholicCatalogListAllowed(page, storefront) {
  return page === 'catalog' && storefront === 'catholic-christian';
}

export function storefrontCatalogApiPath(storefront, id = '') {
  const context = ownValue(STOREFRONT_CATALOGS, storefront);
  if (!context) return null;
  return id ? `${context.apiBase}/${encodeURIComponent(id)}` : context.apiBase;
}

export function catalogAvailabilityQueryValue(value) {
  return ownValue(CATALOG_AVAILABILITY, value) || 'all';
}

export function catalogPriceQueryCents(value) {
  const text = String(value ?? '').trim();
  if (!text) return '';
  if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(cents) || cents > 100_000_000) return null;
  return String(cents);
}

export function catalogSortQueryValue(value) {
  return ownValue(CATALOG_SORTS, value) || 'store';
}

export function catalogSearchQueryValue(value) {
  return contentText(value).trim().slice(0, 160);
}

export function artworkCatalogContext(storefront, catalogMode) {
  const scoped = storefrontCatalogContext('artwork', storefront);
  if (scoped) return scoped;
  return !storefront && catalogMode === 'legacy-catholic' ? LEGACY_CATHOLIC_ARTWORK : null;
}

export function artworkCanonicalUrl(storefront, catalogMode, id) {
  const context = artworkCatalogContext(storefront, catalogMode);
  if (!context || typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) return '';
  const path = context.slug === 'hebrew-jewish' ? '/jewish/artwork.html' : '/catholic/artwork.html';
  const canonical = new URL(path, PUBLIC_CANONICAL_ORIGIN);
  canonical.searchParams.set('id', id);
  return canonical.href;
}

function contentAttributes(artwork) {
  const attributes = {};
  if (artwork.locale) attributes.lang = artwork.locale;
  if (artwork.direction) attributes.dir = artwork.direction;
  return attributes;
}

export function money(cents) {
  if (!integer(cents)) return null;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export function formatEighths(value) {
  if (!integer(value, 1)) return null;
  const whole = Math.floor(value / 8);
  const remainder = value % 8;
  if (!remainder) return `${whole} in`;
  const divisors = [[4, 2, 4], [2, 1, 4], [6, 3, 4]];
  const match = divisors.find(([numerator]) => numerator === remainder);
  const fraction = match ? `${match[1]}/${match[2]}` : `${remainder}/8`;
  return `${whole ? whole + ' ' : ''}${fraction} in`;
}

export function sanitizeCart(value) {
  if (!Array.isArray(value)) return [];
  const results = [];
  const seen = new Set();
  for (const item of value) {
    const artworkId = text(item?.artwork_id);
    const configurationId = text(item?.configuration_id);
    const quantity = Number(item?.quantity);
    const key = artworkId + '\n' + configurationId;
    if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(artworkId) || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/.test(configurationId) || !integer(quantity, 1) || quantity > MAX_LINE_QUANTITY || seen.has(key)) continue;
    seen.add(key);
    results.push({ artwork_id: artworkId, configuration_id: configurationId, quantity });
    if (results.length === MAX_CART_LINES) break;
  }
  return results;
}

function normalizedPhotos(snapshot, raw, scope) {
  const scoped = Boolean(scope);
  const source = scoped
    ? (Array.isArray(raw.photos) ? raw.photos : [])
    : Array.isArray(raw.photos) ? raw.photos : Array.isArray(raw.images) ? raw.images : Array.isArray(snapshot.photos) ? snapshot.photos : [];
  const hasExplicitMain = source.some(photo => photo?.is_main === true || photo?.main === true);
  return source.map((photo, index) => {
    if (!photo || typeof photo !== 'object' || Array.isArray(photo)) return null;
    const candidateId = text(photo.asset_id || photo.id || photo.object_key);
    const assetId = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,159}$/.test(candidateId) ? candidateId : '';
    const fallback = scoped
      ? `/catalog-media/${scope.slug}/${encodeURIComponent(assetId)}/display`
      : `/catalog-media/${encodeURIComponent(assetId)}/display`;
    let url = '';
    if (scoped && photo.source_kind === 'managed') {
      url = assetId ? fallback : '';
    } else if (scoped && photo.source_kind === 'legacy_public') {
      url = safeScopedLegacyPhotoPath(photo.url || photo.path);
    } else if (scoped) {
      url = assetId ? fallback : '';
    } else {
      url = safePublicMediaPath(photo.url || photo.path) || (assetId ? fallback : '');
    }
    return { asset_id: assetId, url, alt: contentText(photo.alt || photo.alt_text), position: integer(photo.position) ? photo.position : integer(photo.sort_order) ? photo.sort_order : index, is_main: photo.is_main === true || photo.main === true || (!hasExplicitMain && index === 0) };
  }).filter(photo => photo?.url).sort((a, b) => a.position - b.position);
}

function normalizedConfigurations(snapshot, raw, basePrice, scoped) {
  const source = scoped
    ? (Array.isArray(raw.configurations) ? raw.configurations : [])
    : Array.isArray(raw.configurations) ? raw.configurations : Array.isArray(raw.variants) ? raw.variants : Array.isArray(snapshot.configurations) ? snapshot.configurations : [];
  return source.map((configuration, index) => {
    if (!configuration || typeof configuration !== 'object' || Array.isArray(configuration)) return null;
    const fullPrice = integer(configuration.price_cents) ? configuration.price_cents : null;
    const addOn = integer(configuration.price_add_on_cents) ? configuration.price_add_on_cents : fullPrice !== null && basePrice !== null ? Math.max(0, fullPrice - basePrice) : null;
    return {
      id: text(configuration.id || configuration.configuration_id),
      label: contentText(configuration.label) || `Option ${index + 1}`,
      enabled: configuration.enabled !== false,
      price_add_on_cents: addOn,
      full_price_cents: fullPrice,
      packing_profile_id: text(configuration.packing_profile_id) || null
    };
  }).filter(configuration => configuration && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(configuration.id));
}

export function normalizeArtwork(raw, storefront = '') {
  if (!raw || typeof raw !== 'object') return null;
  const scope = ownValue(STOREFRONT_CATALOGS, storefront);
  if (storefront && !scope) return null;
  const scoped = Boolean(scope);
  const revision = !scoped && Object.hasOwn(raw, 'published_revision') && raw.published_revision && typeof raw.published_revision === 'object'
    ? raw.published_revision
    : !scoped && Object.hasOwn(raw, 'revision') && raw.revision && typeof raw.revision === 'object'
      ? raw.revision
      : raw;
  const snapshot = revision.snapshot && typeof revision.snapshot === 'object' ? revision.snapshot : revision;
  const id = text(raw.stable_id || raw.artwork_id || raw.id);
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) return null;
  const storefrontSlug = /^[a-z0-9][a-z0-9-]{0,79}$/.test(text(raw.storefront_slug)) ? raw.storefront_slug : '';
  if (scoped && !storefrontSlug) return null;
  const basePriceValue = scoped
    ? raw.base_price_cents
    : Object.hasOwn(raw, 'base_price_cents') ? raw.base_price_cents : snapshot.base_price_cents;
  const basePrice = integer(basePriceValue) ? basePriceValue : null;
  const inventory = raw.inventory && typeof raw.inventory === 'object' ? raw.inventory : {};
  const available = scoped
    ? integer(raw.available_quantity) ? raw.available_quantity : null
    : integer(raw.available_quantity) ? raw.available_quantity : integer(inventory.available_quantity) ? inventory.available_quantity : integer(inventory.available) ? inventory.available : integer(raw.stock) ? raw.stock : null;
  const photos = normalizedPhotos(snapshot, raw, scope);
  const configurations = normalizedConfigurations(snapshot, raw, basePrice, scoped);
  const commerceAllowed = !scope || scope.allowCart;
  const offered = commerceAllowed && (scoped
    ? Object.hasOwn(raw, 'offered_for_sale') && raw.offered_for_sale === true
    : Object.hasOwn(raw, 'offered_for_sale') ? raw.offered_for_sale === true : snapshot.offered_for_sale === true);
  const enabled = configurations.filter(configuration => configuration.enabled);
  const saleReady = offered && integer(basePrice, 1) && integer(available, 1) && enabled.some(configuration => configuration.packing_profile_id && (integer(configuration.price_add_on_cents) || integer(configuration.full_price_cents, 1)));
  return {
    id,
    public_slug: storefrontSlug,
    title: contentText(scoped ? raw.title : raw.title || snapshot.title) || 'Untitled artwork',
    description: contentText(scoped ? raw.description : Object.hasOwn(raw, 'description') ? raw.description : snapshot.description),
    category: contentText(scoped ? raw.category : Object.hasOwn(raw, 'category') ? raw.category : snapshot.category) || null,
    locale: safeCatalogLanguage(raw.locale),
    direction: safeCatalogDirection(raw.direction),
    base_price_cents: basePrice,
    width_eighths: integer(scoped ? raw.width_eighths : snapshot.width_eighths, 1) ? (scoped ? raw.width_eighths : snapshot.width_eighths) : null,
    height_eighths: integer(scoped ? raw.height_eighths : snapshot.height_eighths, 1) ? (scoped ? raw.height_eighths : snapshot.height_eighths) : null,
    offered_for_sale: offered,
    sale_ready: saleReady,
    available_quantity: available,
    photos,
    configurations: enabled,
    store_position: integer(raw.store_position) ? raw.store_position : null,
    seo: normalizeSeoProjection(raw.seo),
    artwork_id: PUBLICATION_ID.test(text(raw.artwork_id)) ? raw.artwork_id : null,
    membership_id: PUBLICATION_ID.test(text(raw.membership_id)) ? raw.membership_id : null,
    membership_content_version: integer(raw.membership_content_version, 1) ? raw.membership_content_version : null,
    membership_content_hash: MEMBERSHIP_HASH.test(text(raw.membership_content_hash)) ? raw.membership_content_hash : null,
    artwork_revision_id: PUBLICATION_ID.test(text(raw.revision_id || raw.artwork_revision_id)) ? (raw.revision_id || raw.artwork_revision_id) : null,
    artwork_revision_hash: REVISION_HASH.test(text(raw.artwork_revision_hash)) ? raw.artwork_revision_hash : null
  };
}

export function cartOfferFromArtwork(artwork) {
  if (!artwork || artwork.offered_for_sale !== true || artwork.sale_ready !== true) return null;
  if (!PUBLICATION_ID.test(text(artwork.artwork_id))) return null;
  if (!PUBLICATION_ID.test(text(artwork.membership_id))) return null;
  if (!integer(artwork.membership_content_version, 1)) return null;
  if (!MEMBERSHIP_HASH.test(text(artwork.membership_content_hash))) return null;
  if (!PUBLICATION_ID.test(text(artwork.artwork_revision_id || artwork.revision_id))) return null;
  if (!REVISION_HASH.test(text(artwork.artwork_revision_hash))) return null;
  return {
    artwork_id: artwork.artwork_id,
    membership_id: artwork.membership_id,
    membership_content_version: artwork.membership_content_version,
    membership_content_hash: artwork.membership_content_hash,
    artwork_revision_id: artwork.artwork_revision_id || artwork.revision_id,
    artwork_revision_hash: artwork.artwork_revision_hash
  };
}

export function cartCapabilityStorageKey(storefrontSlug) {
  return Object.hasOwn(CART_STOREFRONTS, storefrontSlug)
    ? `nyahsark.cart.capability.v1.${storefrontSlug}`
    : '';
}

export function cartSessionStorageKey(storefrontSlug) {
  return Object.hasOwn(CART_STOREFRONTS, storefrontSlug)
    ? `nyahsark.cart.session.v1.${storefrontSlug}`
    : '';
}

export function encodeGuestCartCapability(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length !== 32) return '';
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function serverCartPath(storefrontSlug, cartId = '', action = '', lineId = '') {
  if (!Object.hasOwn(CART_STOREFRONTS, storefrontSlug)) return '';
  const base = `/api/storefronts/${storefrontSlug}/cart`;
  if (!cartId) return base;
  const encoded = encodeURIComponent(cartId);
  if (action === 'quote') return `${base}/${encoded}/quote`;
  if (action === 'lines' && !lineId) return `${base}/${encoded}/lines`;
  if (lineId && (action === 'quantity' || action === 'remove')) {
    return `${base}/${encoded}/lines/${encodeURIComponent(lineId)}/${action}`;
  }
  return `${base}/${encoded}`;
}

export function configurationPrice(artwork, configuration) {
  if (integer(configuration?.full_price_cents)) return configuration.full_price_cents;
  if (!integer(artwork?.base_price_cents) || !integer(configuration?.price_add_on_cents)) return null;
  const total = artwork.base_price_cents + configuration.price_add_on_cents;
  return Number.isSafeInteger(total) ? total : null;
}

function element(tag, value, attributes = {}) {
  const node = document.createElement(tag);
  if (value !== undefined && value !== null) node.textContent = value;
  for (const [name, attribute] of Object.entries(attributes)) {
    if (attribute === null || attribute === undefined || attribute === false) continue;
    if (name === 'className') node.className = attribute;
    else if (name === 'disabled') node.disabled = Boolean(attribute);
    else node.setAttribute(name, String(attribute));
  }
  return node;
}

async function api(path, init) {
  const response = await fetch(path, { ...init, credentials: 'same-origin', redirect: 'error', headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers } });
  let payload = null;
  try { payload = await response.json(); } catch { /* handled below */ }
  if (!response.ok) {
    const error = new Error(response.status === 404 ? 'Artwork not found.' : 'The store could not complete this request.');
    error.status = response.status;
    throw error;
  }
  if (!payload || typeof payload !== 'object') throw new Error('The store returned an unexpected response.');
  return payload;
}

export function cartStorageKey(storefrontSlug) {
  return Object.hasOwn(CART_STOREFRONTS, storefrontSlug)
    ? CART_STOREFRONTS[storefrontSlug]
    : CART_STOREFRONTS['catholic-christian'];
}

function readCartSession(storefrontSlug) {
  const key = cartSessionStorageKey(storefrontSlug);
  if (!key) return null;
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    if (!raw || typeof raw !== 'object') return null;
    if (!PUBLICATION_ID.test(text(raw.cart_id))) return null;
    const version = Number(raw.version);
    return {
      cart_id: raw.cart_id,
      version: integer(version, 1) ? version : 1
    };
  } catch {
    return null;
  }
}

function writeCartSession(storefrontSlug, session) {
  const key = cartSessionStorageKey(storefrontSlug);
  if (!key || !session?.cart_id) return;
  try {
    localStorage.setItem(key, JSON.stringify({
      cart_id: session.cart_id,
      version: integer(session.version, 1) ? session.version : 1
    }));
  } catch { /* storage can be unavailable */ }
}

function guestCartCapability(storefrontSlug) {
  const key = cartCapabilityStorageKey(storefrontSlug);
  if (!key) return '';
  try {
    const existing = localStorage.getItem(key);
    if (typeof existing === 'string' && /^[A-Za-z0-9_-]{43}$/.test(existing)) return existing;
    const bytes = new Uint8Array(32);
    if (!globalThis.crypto?.getRandomValues) return '';
    globalThis.crypto.getRandomValues(bytes);
    const encoded = encodeGuestCartCapability(bytes);
    if (!encoded) return '';
    localStorage.setItem(key, encoded);
    return encoded;
  } catch {
    return '';
  }
}

function serverCartHeaders(storefrontSlug) {
  const capability = guestCartCapability(storefrontSlug);
  return capability ? { 'X-Nyahsark-Cart-Capability': capability } : {};
}

function activeCartStorefront() {
  const page = document.body?.dataset.page;
  const storefront = document.body?.dataset.storefront;
  if (page === 'cart') return storefront || 'catholic-christian';
  const context = storefrontCatalogContext(page, storefront);
  if (context?.slug) return context.slug;
  const artworkContext = page === 'artwork' ? artworkCatalogContext(storefront, document.body?.dataset.catalogMode) : null;
  return artworkContext?.slug || 'catholic-christian';
}

function readCart(storefrontSlug = activeCartStorefront()) {
  const key = cartStorageKey(storefrontSlug);
  try {
    const current = localStorage.getItem(key);
    if (current != null) return sanitizeCart(JSON.parse(current || '[]'));
    if (storefrontSlug === 'catholic-christian') {
      const legacy = localStorage.getItem(LEGACY_CART_KEY);
      if (legacy != null) {
        const migrated = sanitizeCart(JSON.parse(legacy || '[]'));
        localStorage.setItem(key, JSON.stringify(migrated));
        localStorage.removeItem(LEGACY_CART_KEY);
        return migrated;
      }
    }
    return [];
  } catch {
    return [];
  }
}

function writeCart(cart, storefrontSlug = activeCartStorefront()) {
  const clean = sanitizeCart(cart);
  try { localStorage.setItem(cartStorageKey(storefrontSlug), JSON.stringify(clean)); } catch { /* storage can be unavailable */ }
  updateCartCount(clean, storefrontSlug);
  return clean;
}

function updateCartCount(cart, storefrontSlug = activeCartStorefront()) {
  const items = cart == null ? readCart(storefrontSlug) : cart;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll('.cart-count').forEach(node => { node.textContent = String(count); node.setAttribute('aria-label', `${count} item${count === 1 ? '' : 's'} in cart`); });
}

function addToCart(artwork, configurationId, storefrontSlug = activeCartStorefront()) {
  const artworkId = typeof artwork === 'string' ? artwork : artwork?.id;
  const cart = readCart(storefrontSlug);
  const existing = cart.find(item => item.artwork_id === artworkId && item.configuration_id === configurationId);
  const hadLine = Boolean(existing);
  if (existing) existing.quantity = Math.min(MAX_LINE_QUANTITY, existing.quantity + 1);
  else cart.push({ artwork_id: artworkId, configuration_id: configurationId, quantity: 1 });
  writeCart(cart, storefrontSlug);
  if (storefrontSlug === 'catholic-christian' && artwork && typeof artwork === 'object') {
    const line = cart.find(item => item.artwork_id === artworkId && item.configuration_id === configurationId);
    if (hadLine) syncCatholicServerCartQuantity(artwork, configurationId, line?.quantity || 1).catch(() => {});
    else syncCatholicServerCartLine(artwork, configurationId).catch(() => {});
  }
}

async function ensureCatholicServerCart() {
  const slug = 'catholic-christian';
  const existing = readCartSession(slug);
  if (existing) return existing;
  const opened = await api(serverCartPath(slug), {
    method: 'POST',
    headers: serverCartHeaders(slug),
    body: JSON.stringify({ idempotency_key: `open-${slug}` })
  });
  const session = {
    cart_id: opened.cart_id,
    version: integer(opened.version, 1) ? opened.version : 1
  };
  writeCartSession(slug, session);
  return session;
}

async function syncCatholicServerCartQuantity(artwork, configurationId, quantity) {
  const offer = cartOfferFromArtwork(artwork);
  if (!offer || !PUBLICATION_ID.test(text(configurationId)) || !integer(quantity, 1) || quantity > MAX_LINE_QUANTITY) {
    return null;
  }
  const session = await ensureCatholicServerCart();
  const lineId = `line-${artwork.id}-${configurationId}`.replace(/[^A-Za-z0-9._:-]/g, '-').slice(0, 80);
  if (!PUBLICATION_ID.test(lineId)) return null;
  const result = await api(serverCartPath('catholic-christian', session.cart_id, 'quantity', lineId), {
    method: 'POST',
    headers: serverCartHeaders('catholic-christian'),
    body: JSON.stringify({
      idempotency_key: `qty-${lineId}-${quantity}`,
      expected_version: session.version,
      line_id: lineId,
      quantity
    })
  });
  writeCartSession('catholic-christian', {
    cart_id: result.cart_id || session.cart_id,
    version: integer(result.version, 1) ? result.version : session.version
  });
  return result;
}

async function syncCatholicServerCartLine(artwork, configurationId) {
  const offer = cartOfferFromArtwork(artwork);
  if (!offer || !PUBLICATION_ID.test(text(configurationId))) return null;
  const session = await ensureCatholicServerCart();
  const lineId = `line-${artwork.id}-${configurationId}`.replace(/[^A-Za-z0-9._:-]/g, '-').slice(0, 80);
  if (!PUBLICATION_ID.test(lineId)) return null;
  const result = await api(serverCartPath('catholic-christian', session.cart_id, 'lines'), {
    method: 'POST',
    headers: serverCartHeaders('catholic-christian'),
    body: JSON.stringify({
      idempotency_key: `add-${lineId}`,
      expected_version: session.version,
      line_id: lineId,
      artwork_id: offer.artwork_id,
      membership_id: offer.membership_id,
      membership_content_version: offer.membership_content_version,
      membership_content_hash: offer.membership_content_hash,
      artwork_revision_id: offer.artwork_revision_id,
      artwork_revision_hash: offer.artwork_revision_hash,
      configuration_id: configurationId,
      quantity: 1
    })
  });
  writeCartSession('catholic-christian', {
    cart_id: result.cart_id || session.cart_id,
    version: integer(result.version, 1) ? result.version : session.version
  });
  return result;
}

function mainPhoto(artwork) {
  return artwork.photos.find(photo => photo.is_main) || artwork.photos[0] || null;
}

function dimensions(artwork) {
  const width = formatEighths(artwork.width_eighths);
  const height = formatEighths(artwork.height_eighths);
  return width && height ? `${width} × ${height}` : 'Dimensions not yet recorded';
}

function framingOptions(artwork) {
  return (artwork.configurations || []).filter((configuration) => (
    configuration.packing_profile_id && configurationPrice(artwork, configuration) !== null
  ));
}

function availability(artwork) {
  if (!artwork.offered_for_sale) return 'Display only';
  if (!integer(artwork.available_quantity)) return 'Availability not yet confirmed';
  if (artwork.available_quantity === 0) return 'Sold out';
  if (!artwork.sale_ready) return 'Purchase details incomplete';
  return artwork.available_quantity === 1 ? 'One available' : `${artwork.available_quantity} available`;
}

function purchaseControls(artwork, context = LEGACY_CATHOLIC_ARTWORK) {
  const container = element('div', null, { className: 'purchase-controls', dir: 'ltr' });
  const configurations = framingOptions(artwork);
  const measured = dimensions(artwork);
  if (!context.allowCart) {
    const message = artwork.offered_for_sale && artwork.sale_ready && integer(artwork.available_quantity, 1)
      ? 'Purchase is not available from this storefront yet.'
      : availability(artwork);
    container.append(element('p', message, { className: 'availability', dir: 'ltr' }));
    return container;
  }
  if (!artwork.offered_for_sale || !artwork.sale_ready || !integer(artwork.available_quantity, 1) || !configurations.length) {
    container.append(element('p', availability(artwork), { className: 'availability', dir: 'ltr' }));
    return container;
  }
  container.append(element('p', `Artwork dimensions: ${measured}`, {
    className: 'selected-dimensions',
    dir: 'ltr'
  }));
  const label = element('label', 'Choose framing option');
  const select = element('select', null, { 'aria-label': `Framing option for ${artwork.title}` });
  for (const configuration of configurations) {
    const price = money(configurationPrice(artwork, configuration));
    select.append(element('option', `${configuration.label}${price ? ` — ${price}` : ''}`, { value: configuration.id }));
  }
  const priceLine = element('p', '', { className: 'selected-price', 'aria-live': 'polite', dir: 'ltr' });
  const updatePrice = () => {
    const configuration = configurations.find(option => option.id === select.value);
    priceLine.textContent = money(configurationPrice(artwork, configuration)) || 'Price unavailable';
  };
  select.addEventListener('change', updatePrice);
  label.append(select); container.append(label, priceLine);
  const add = element('button', 'Add to cart', { type: 'button', className: 'button' });
  add.addEventListener('click', () => { addToCart(artwork, select.value, context.slug); add.textContent = 'Added'; setTimeout(() => { add.textContent = 'Add to cart'; }, 1200); });
  container.append(add); updatePrice();
  return container;
}

function galleryCard(artwork, context) {
  const card = element('article', null, { className: 'gallery-card', id: artwork.id });
  const href = `${context.detailPath}?id=${encodeURIComponent(artwork.public_slug || artwork.id)}`;
  const content = contentAttributes(artwork);
  const photo = mainPhoto(artwork);
  if (photo) {
    const link = element('a', null, { className: 'gallery-image', href, 'aria-label': `View ${artwork.title}`, ...content });
    link.append(element('img', null, { src: photo.url, alt: photo.alt || artwork.title, loading: 'lazy', decoding: 'async' })); card.append(link);
  }
  const copy = element('div', null, { className: 'gallery-copy', ...content });
  copy.append(element('span', artwork.category || 'Artwork', { className: 'number', ...content }));
  const heading = element('h3', null, content); heading.append(element('a', artwork.title, { href, ...content })); copy.append(heading);
  copy.append(element('p', artwork.description, content));
  copy.append(element('p', dimensions(artwork), { className: 'gallery-coming', dir: 'ltr' }));
  const base = money(artwork.base_price_cents);
  copy.append(element('p', base && artwork.offered_for_sale ? `Base artwork price ${base}` : availability(artwork), { className: 'gallery-coming', dir: 'ltr' }));
  copy.append(purchaseControls(artwork, context)); card.append(copy);
  return card;
}

export function payloadItems(payload, context) {
  if (!context?.scopeKey || !context?.slug) return [];
  const source = Array.isArray(payload.items) ? payload.items : Array.isArray(payload.artworks) ? payload.artworks : Array.isArray(payload.products) ? payload.products : [];
  return source
    .filter((item) => item && typeof item === 'object' && item.storefront_key === context.scopeKey)
    .map((item) => normalizeArtwork(item, context.slug))
    .filter(Boolean);
}

const catalogState = { page: 1, pages: 1 };

function fillSubjectOptions(payload) {
  const select = document.querySelector('#subject-filter');
  if (!select) return;
  const selected = select.value;
  const subjects = (payload.subjects || []).map(item => contentText(typeof item === 'string' ? item : item?.label || '')).filter(value => value.trim()).sort();
  select.replaceChildren(element('option', 'All subjects', { value: '' }));
  for (const subject of [...new Set(subjects)]) select.append(element('option', subject, { value: subject }));
  if ([...select.options].some(option => option.value === selected)) select.value = selected;
}

function fillCategoryOptions(payload) {
  const select = document.querySelector('#category-filter');
  if (!select) return;
  const selected = select.value;
  const source = payload.facets?.categories || payload.categories || [];
  const categories = source.map(item => contentText(typeof item === 'string' ? item : item?.value || item?.category)).filter(value => value.trim()).sort();
  if (!categories.length) return;
  select.replaceChildren(element('option', 'All categories', { value: '' }));
  for (const category of [...new Set(categories)]) select.append(element('option', category, { value: category }));
  if ([...select.options].some(option => option.value === selected)) select.value = selected;
}

async function loadCatalog(page = 1) {
  const form = document.querySelector('#catalog-controls');
  const grid = document.querySelector('#gallery-grid');
  const status = document.querySelector('#catalog-status');
  const context = storefrontCatalogContext(document.body?.dataset.page, document.body?.dataset.storefront);
  if (!context || !form || !grid || !status) {
    if (status) status.textContent = 'No published artwork matches these filters.';
    if (grid) grid.replaceChildren();
    return;
  }
  status.setAttribute('dir', 'ltr');
  const values = new FormData(form);
  const query = new URLSearchParams({
    page: String(page),
    page_size: '24',
    sort: catalogSortQueryValue(values.get('sort')),
    availability: catalogAvailabilityQueryValue(values.get('availability'))
  });
  const search = catalogSearchQueryValue(values.get('q'));
  if (search) query.set('q', search);
  const category = contentText(values.get('category')).trim().slice(0, 100);
  if (category) query.set('category', category);
  const subject = contentText(values.get('subject')).trim().replace(/\s+/g, ' ').slice(0, 80);
  if (subject) query.set('subject', subject);
  const priceMin = catalogPriceQueryCents(values.get('price_min'));
  const priceMax = catalogPriceQueryCents(values.get('price_max'));
  if (priceMin == null || priceMax == null || (priceMin && priceMax && Number(priceMin) > Number(priceMax))) {
    status.textContent = 'Enter a valid price range in US dollars.';
    return;
  }
  if (priceMin) query.set('price_min', priceMin);
  if (priceMax) query.set('price_max', priceMax);
  status.textContent = 'Loading the collection…'; grid.replaceChildren();
  try {
    const payload = await api(`${context.apiBase}?${query}`);
    const items = payloadItems(payload, context);
    fillCategoryOptions(payload);
    fillSubjectOptions(payload);
    for (const artwork of items) grid.append(galleryCard(artwork, context));
    const pagination = payload.pagination || {};
    catalogState.page = integer(pagination.page, 1) ? pagination.page : page;
    catalogState.pages = integer(pagination.pages, 1) ? pagination.pages : integer(payload.total_pages, 1) ? payload.total_pages : 1;
    const total = integer(pagination.total) ? pagination.total : integer(payload.total) ? payload.total : items.length;
    const first = integer(pagination.from, 1) ? pagination.from : items.length ? (catalogState.page - 1) * 24 + 1 : 0;
    const last = integer(pagination.to) ? pagination.to : first + Math.max(0, items.length - 1);
    status.textContent = items.length ? `Showing ${first}–${last} of ${total} artworks.` : context.emptyMessage;
    const nav = document.querySelector('#catalog-pagination');
    nav.setAttribute('dir', 'ltr');
    nav.hidden = catalogState.pages <= 1;
    document.querySelector('#catalog-page-summary').textContent = `Page ${catalogState.page} of ${catalogState.pages}`;
    nav.querySelector('[data-page-action="previous"]').disabled = catalogState.page <= 1;
    nav.querySelector('[data-page-action="next"]').disabled = catalogState.page >= catalogState.pages;
  } catch {
    status.textContent = 'The store could not complete this request. Please contact us if you need information about a piece.';
  }
}

function artworkSpecifications(artwork) {
  const list = element('dl', null, { className: 'item-specs', dir: 'ltr' });
  const rows = [
    ['Dimensions', dimensions(artwork)],
    ['Availability', availability(artwork)],
    ['Base price', artwork.offered_for_sale && money(artwork.base_price_cents) ? money(artwork.base_price_cents) : 'Not offered for sale'],
    ['Framing options', artwork.configurations?.length
      ? artwork.configurations.map((configuration) => configuration.label).filter(Boolean).join(', ')
      : 'No framing options published']
  ];
  for (const [label, value] of rows) {
    const row = element('div', null, { className: 'item-spec-row' });
    row.append(element('dt', label), element('dd', value));
    list.append(row);
  }
  return list;
}

function renderItem(artwork, context) {
  const detail = document.querySelector('#item-detail');
  detail.replaceChildren();
  const layout = document.createElement('div');
  layout.className = 'item-layout';
  const media = document.createElement('div');
  media.className = 'item-media';
  const photos = Array.isArray(artwork.photos) ? artwork.photos.filter((photo) => text(photo?.url)) : [];
  const primary = photos.find((photo) => photo.is_main) || photos[0] || null;
  if (!primary) {
    media.append(element('p', 'Photographs are not yet available for this artwork.', { className: 'item-fact', dir: 'ltr' }));
  } else {
    const mainImage = element('img', null, {
      className: 'item-primary-image',
      src: primary.url,
      alt: primary.alt || artwork.title,
      tabindex: '0',
      role: 'img'
    });
    const showPhoto = (photo) => {
      if (!photo?.url) return;
      mainImage.src = photo.url;
      mainImage.alt = photo.alt || artwork.title;
    };
    const openZoom = () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'item-zoom';
      dialog.setAttribute('aria-label', `Enlarged view of ${artwork.title}`);
      const zoomImage = element('img', null, { src: mainImage.src, alt: mainImage.alt });
      const close = element('button', 'Close', { type: 'button', className: 'button light' });
      close.addEventListener('click', () => dialog.close());
      dialog.addEventListener('close', () => dialog.remove());
      dialog.append(zoomImage, close);
      document.body.append(dialog);
      dialog.showModal();
    };
    mainImage.addEventListener('click', openZoom);
    mainImage.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openZoom();
      }
    });
    media.append(mainImage);
    if (photos.length > 1) {
      const views = element('div', null, { className: 'item-views', 'aria-label': 'Additional views' });
      let index = Math.max(0, photos.findIndex((photo) => photo.url === primary.url));
      for (const [photoIndex, photo] of photos.entries()) {
        const button = element('button', null, { type: 'button', 'aria-label': `Show ${photo.alt || artwork.title}` });
        button.append(element('img', null, { src: photo.url, alt: '' }));
        button.addEventListener('click', () => { index = photoIndex; showPhoto(photo); });
        views.append(button);
      }
      views.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        index = event.key === 'ArrowRight' ? (index + 1) % photos.length : (index - 1 + photos.length) % photos.length;
        showPhoto(photos[index]);
        views.querySelectorAll('button')[index]?.focus();
      });
      media.append(views);
    }
  }
  const content = contentAttributes(artwork);
  const copy = element('div', null, { className: 'item-copy', ...content });
  copy.append(
    element('p', artwork.category || 'Artwork', { className: 'eyebrow', ...content }),
    element('h1', artwork.title, content),
    element('p', artwork.description, content),
    artworkSpecifications(artwork),
    purchaseControls(artwork, context)
  );
  layout.append(media, copy); detail.append(layout); detail.hidden = false;
}

function metaNode(documentRef, selector, attributes) {
  let node = documentRef?.querySelector?.(selector);
  if (!node && documentRef?.createElement && documentRef?.head?.append) {
    node = documentRef.createElement('meta');
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    documentRef.head.append(node);
  }
  return node;
}

function setMetaContent(documentRef, selector, attributes, value) {
  const node = metaNode(documentRef, selector, attributes);
  if (node?.setAttribute) node.setAttribute('content', value);
}

export function applyArtworkSeoMetadata(documentRef, artwork, canonical) {
  const seo = artwork?.seo;
  if (!documentRef || !seo || !canonical) return false;
  const title = seo.title;
  const description = seo.meta_description;
  documentRef.title = `${title} | Nyah's Ark`;
  setMetaContent(documentRef, 'meta[name="description"]', {name: 'description'}, description);
  setMetaContent(documentRef, 'meta[name="robots"]', {name: 'robots'}, 'index,follow');
  setMetaContent(documentRef, 'meta[property="og:type"]', {property: 'og:type'}, 'product');
  setMetaContent(documentRef, 'meta[property="og:title"]', {property: 'og:title'}, title);
  setMetaContent(documentRef, 'meta[property="og:description"]', {property: 'og:description'}, description);
  setMetaContent(documentRef, 'meta[property="og:url"]', {property: 'og:url'}, canonical);
  setMetaContent(documentRef, 'meta[name="twitter:title"]', {name: 'twitter:title'}, title);
  setMetaContent(documentRef, 'meta[name="twitter:description"]', {name: 'twitter:description'}, description);
  const primary = Array.isArray(artwork.photos) ? artwork.photos.find(photo => photo?.is_main === true) : null;
  let image = '';
  if (primary?.url) {
    try {
      const resolved = new URL(primary.url, PUBLIC_CANONICAL_ORIGIN);
      if (resolved.origin === PUBLIC_CANONICAL_ORIGIN) image = resolved.href;
    } catch {}
  }
  setMetaContent(documentRef, 'meta[name="twitter:card"]', {name: 'twitter:card'}, image ? 'summary_large_image' : 'summary');
  if (image) {
    setMetaContent(documentRef, 'meta[property="og:image"]', {property: 'og:image'}, image);
    setMetaContent(documentRef, 'meta[name="twitter:image"]', {name: 'twitter:image'}, image);
  }
  if (artwork.locale) documentRef.documentElement?.setAttribute?.('lang', artwork.locale);
  if (artwork.direction === 'ltr' || artwork.direction === 'rtl') documentRef.documentElement?.setAttribute?.('dir', artwork.direction);
  return true;
}

export async function loadItemController({
  documentRef = globalThis.document,
  locationRef = globalThis.location,
  request = api,
  render = renderItem
} = {}) {
  const id = new URLSearchParams(locationRef?.search || '').get('id') || '';
  const status = documentRef?.querySelector?.('#item-status');
  const storefront = documentRef?.body?.dataset?.storefront;
  const catalogMode = documentRef?.body?.dataset?.catalogMode;
  const context = artworkCatalogContext(storefront, catalogMode);
  if (status) status.setAttribute('dir', 'ltr');
  if (!status) return;
  if (!context) { status.textContent = 'Artwork not found.'; return; }
  if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) { status.textContent = 'Artwork not found.'; return; }
  try {
    const payload = await request(`${context.apiBase}/${encodeURIComponent(id)}`);
    const source = payload.item || payload.artwork || payload.product || payload;
    if (!source || typeof source !== 'object' || source.storefront_key !== context.scopeKey) throw new Error('Artwork not found.');
    const artwork = normalizeArtwork(source, context.legacy ? '' : context.slug);
    if (!artwork) throw new Error('Artwork not found.');
    if (id !== artwork.id && id !== artwork.public_slug) throw new Error('Artwork not found.');
    const canonical = artworkCanonicalUrl(storefront, catalogMode, artwork.public_slug || artwork.id);
    const canonicalLink = documentRef?.querySelector?.('link[rel="canonical"]');
    if (canonical && canonicalLink?.setAttribute) canonicalLink.setAttribute('href', canonical);
    if (!applyArtworkSeoMetadata(documentRef, artwork, canonical)) documentRef.title = `${artwork.title} | Nyah's Ark`;
    render(artwork, context); status.textContent = '';
  } catch { status.textContent = 'Artwork not found.'; }
}

let currentQuote = null;
const checkoutAttempt = {quoteId: null, key: null};

export function idempotencyKeyForQuote(quoteId, state = checkoutAttempt, create = () => crypto.randomUUID()) {
  if (typeof quoteId !== 'string' || !quoteId) throw new Error('Quote identifier is required.');
  if (state.quoteId !== quoteId || typeof state.key !== 'string' || !state.key) {
    state.quoteId = quoteId;
    state.key = create();
  }
  return state.key;
}

function cartPayload() {
  return readCart().map(({ artwork_id, configuration_id, quantity }) => ({ artwork_id, configuration_id, quantity }));
}

function setAmount(id, cents, missing) {
  const node = document.querySelector(id);
  if (node) node.textContent = money(cents) || missing;
}

function updateCartLine(artworkId, configurationId, quantity) {
  let cart = readCart();
  if (quantity <= 0) cart = cart.filter(item => item.artwork_id !== artworkId || item.configuration_id !== configurationId);
  else cart = cart.map(item => item.artwork_id === artworkId && item.configuration_id === configurationId ? { ...item, quantity: Math.min(MAX_LINE_QUANTITY, quantity) } : item);
  writeCart(cart); loadCart();
}

function renderQuote(payload) {
  currentQuote = payload;
  const lines = Array.isArray(payload.lines) ? payload.lines : [];
  const container = document.querySelector('#cart-lines'); container.replaceChildren();
  for (const line of lines) {
    const artworkId = text(line.artwork_id || line.product_id);
    const configurationId = text(line.configuration_id || line.variant_id);
    const row = element('article', null, { className: 'cart-line' });
    const details = element('div'); details.append(element('h2', text(line.title) || artworkId), element('p', text(line.configuration_label || line.label) || configurationId), element('p', money(line.line_total_cents) || 'Price unavailable'));
    const controls = element('div', null, { className: 'cart-line-controls' });
    const quantity = element('input', null, { type: 'number', min: '1', max: String(MAX_LINE_QUANTITY), step: '1', value: integer(line.quantity, 1) ? line.quantity : 1, 'aria-label': `Quantity for ${text(line.title) || artworkId}` });
    quantity.value = String(integer(line.quantity, 1) ? line.quantity : 1);
    quantity.addEventListener('change', () => { const value = Number(quantity.value); if (integer(value, 1) && value <= MAX_LINE_QUANTITY) updateCartLine(artworkId, configurationId, value); });
    const remove = element('button', 'Remove', { type: 'button' }); remove.addEventListener('click', () => updateCartLine(artworkId, configurationId, 0)); controls.append(quantity, remove); row.append(details, controls); container.append(row);
  }
  setAmount('#subtotal', payload.merchandise_subtotal_cents ?? payload.subtotal_cents, '—');
  setAmount('#shipping', payload.shipping_cents, 'Shipping quote required');
  setAmount('#handling', payload.handling_cents, 'Calculated after delivery address');
  setAmount('#tax', payload.tax_cents, 'Calculated after delivery address');
  setAmount('#total', payload.grand_total_cents ?? payload.total_cents, 'Shipping quote required');
  const serviceSelect = document.querySelector('#shipping-service');
  const selectedService = serviceSelect.value;
  const services = Array.isArray(payload.shipping_services) ? payload.shipping_services : [];
  serviceSelect.replaceChildren(element('option', services.length ? 'Choose a shipping service' : 'No shipping quote available', { value: '' }));
  for (const service of services) serviceSelect.append(element('option', `${text(service.label) || text(service.id)}${money(service.amount_cents) ? ` — ${money(service.amount_cents)}` : ''}`, { value: text(service.id) }));
  if ([...serviceSelect.options].some(option => option.value === selectedService)) serviceSelect.value = selectedService;
  const checkout = document.querySelector('#checkout');
  const ready = payload.checkout_enabled === true && text(payload.quote_id);
  checkout.disabled = !ready; checkout.textContent = ready ? 'Continue to secure checkout' : 'Checkout not yet available';
  const reasons = Array.isArray(payload.missing_setup) ? payload.missing_setup : Array.isArray(payload.errors) ? payload.errors : [];
  document.querySelector('#checkout-status').textContent = ready ? 'Your verified total is ready for secure hosted checkout.' : reasons.length ? reasons.map(reason => typeof reason === 'string' ? reason : reason.message).filter(Boolean).join(' ') : 'Checkout not yet available';
}

async function requestQuote(address = null, serviceId = null) {
  const slug = activeCartStorefront();
  if (slug === 'catholic-christian') {
    const session = readCartSession(slug);
    if (session) {
      return api(serverCartPath(slug, session.cart_id, 'quote'), {
        method: 'POST',
        headers: serverCartHeaders(slug),
        body: JSON.stringify({
          idempotency_key: `quote-${session.cart_id}`,
          expected_version: session.version,
          delivery_address: address,
          shipping_service_id: serviceId || null
        })
      });
    }
  }
  const items = cartPayload();
  if (!items.length) return null;
  return api('/api/cart/quote', { method: 'POST', body: JSON.stringify({ items, delivery_address: address, shipping_service_id: serviceId || null }) });
}

async function loadCart() {
  const cart = readCart(); updateCartCount(cart);
  const status = document.querySelector('#cart-status');
  if (!cart.length) {
    document.querySelector('#cart-lines').replaceChildren(element('p', 'Your cart is empty.')); status.textContent = '';
    document.querySelector('#quote-form').querySelector('button').disabled = true; return;
  }
  status.textContent = 'Checking current prices and availability…';
  try { renderQuote(await requestQuote()); status.textContent = 'Current merchandise prices and availability checked.'; }
  catch (error) {
    status.textContent = error.message;
    const container = document.querySelector('#cart-lines'); container.replaceChildren();
    for (const item of cart) container.append(element('p', `Saved selection: ${item.artwork_id}, configuration ${item.configuration_id}, quantity ${item.quantity}. Price requires a server check.`));
  }
}

function addressFromForm(form) {
  const values = new FormData(form);
  return { line1: text(values.get('line1')).trim(), line2: text(values.get('line2')).trim() || null, city: text(values.get('city')).trim(), region: text(values.get('region')).trim(), postal_code: text(values.get('postal_code')).trim(), country: text(values.get('country')).trim().toUpperCase() };
}

async function initCart() {
  await loadCart();
  document.querySelector('#quote-form').addEventListener('submit', async event => {
    event.preventDefault(); const button = event.currentTarget.querySelector('button'); button.disabled = true;
    try { renderQuote(await requestQuote(addressFromForm(event.currentTarget), text(new FormData(event.currentTarget).get('service_id')))); document.querySelector('#cart-status').textContent = 'Delivery quote refreshed. Review any changed total before checkout.'; }
    catch (error) { document.querySelector('#cart-status').textContent = error.message; }
    finally { button.disabled = false; }
  });
  document.querySelector('#checkout').addEventListener('click', async () => {
    const button = document.querySelector('#checkout');
    if (button.disabled || !text(currentQuote?.quote_id)) return;
    button.disabled = true;
    try {
      const result = await api('/api/checkout', { method: 'POST', body: JSON.stringify({ quote_id: currentQuote.quote_id, idempotency_key: idempotencyKeyForQuote(currentQuote.quote_id) }) });
      const destination = new URL(result.checkout_url);
      if (destination.protocol !== 'https:') throw new Error('Secure checkout URL unavailable.');
      location.assign(destination.href);
    } catch (error) { document.querySelector('#cart-status').textContent = error.message; button.disabled = false; }
  });
}

async function init() {
  const page = document.body.dataset.page;
  const storefront = document.body.dataset.storefront;
  const context = storefrontCatalogContext(page, storefront);
  const artworkContext = page === 'artwork' ? artworkCatalogContext(storefront, document.body.dataset.catalogMode) : null;
  if (page === 'cart' || context?.allowCart || artworkContext?.allowCart) updateCartCount();
  if (page === 'catalog') {
    const form = document.querySelector('#catalog-controls');
    form.addEventListener('submit', event => { event.preventDefault(); loadCatalog(1); });
    form.addEventListener('reset', () => { setTimeout(() => loadCatalog(1), 0); });
    document.querySelector('#catalog-pagination').addEventListener('click', event => { const action = event.target.closest('button')?.dataset.pageAction; if (action === 'previous' && catalogState.page > 1) loadCatalog(catalogState.page - 1); if (action === 'next' && catalogState.page < catalogState.pages) loadCatalog(catalogState.page + 1); });
    await loadCatalog();
  } else if (page === 'artwork') await loadItemController();
  else if (page === 'cart') await initCart();
}

if (typeof document !== 'undefined') init().catch(() => { const status = document.querySelector('[role="status"]'); if (status) status.textContent = 'The store could not finish loading.'; });

