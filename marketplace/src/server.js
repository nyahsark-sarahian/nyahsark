import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {issueSession, readSession, assertPermission} from './auth.js';
import {readLimitedBody} from './body.js';
import {normalizeSyntheticUsAddress} from './canonical.js';
import {GATES} from './constants.js';
import {encryptField} from './crypto.js';
import {taxCsv} from './csv.js';
import {deriveDisplay, storeBlockedCheckout, quoteLines, updateOwnedListing, addFulfillment, openReturn, approveMaker, addCommissionPolicy, setCurationRank, planRefund, grantRole, publishToCatalog, deliverOutbox, createListingDraft, createMockConnectOnboarding, consumeMockConnectOnboarding, newId} from './engine.js';
import {verifyAndAccept} from './webhooks.js';
import {adminPage, artworkPage, cartPage, collectionPage, fixturePage, homePage, makerPage, makerStudioPage, messagePage, mockConnectPage, ordersPage} from './pages.js';
import {redact} from './redact.js';

const SECURITY_HEADERS = {
  'content-security-policy': "default-src 'self'; img-src 'self'; style-src 'self'; script-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  'referrer-policy': 'no-referrer',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'cache-control': 'no-store'
};

const logoBytes = readFileSync(fileURLToPath(new URL('../../public/nyahs-ark-logo.svg', import.meta.url)));
const cssBytes = readFileSync(fileURLToPath(new URL('../ui/market.css', import.meta.url)));
const placeholder = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="Synthetic gallery placeholder"><rect width="800" height="600" fill="#f6dbe7"/><rect x="70" y="50" width="660" height="500" fill="none" stroke="#63295f"/><text x="400" y="310" text-anchor="middle" font-family="Georgia" font-size="32" fill="#3a1d2d">Synthetic piece</text></svg>`;

function fail(code, status) {
  return Object.assign(new Error(code), {code, status});
}

function normalize(error) {
  const text = String(error?.message || '');
  if (text.includes('listing_not_eligible')) return {status: 409, code: 'listing_not_eligible'};
  if (error?.code && error?.status) return {status: error.status, code: error.code};
  return {status: 500, code: 'internal'};
}

function json(value, status = 200, extra = {}) {
  return new Response(JSON.stringify(redact(value)), {status, headers: {'content-type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...extra}});
}

function html(body, status = 200, extra = {}) {
  return new Response(body, {status, headers: {'content-type': 'text/html; charset=utf-8', ...SECURITY_HEADERS, ...extra}});
}

function wantsJson(request) {
  const type = request.headers.get('content-type') || '';
  return type.includes('application/json') || (request.headers.get('accept') || '').includes('application/json');
}

async function readLimited(request, limit) {
  return readLimitedBody(request, limit);
}

function assertOrigin(request, env) {
  const origin = request.headers.get('origin');
  if (origin === env.MARKETPLACE_ORIGIN) return;
  const loopbackForm = env.EXECUTION_ENVIRONMENT === 'local' && new URL(request.url).hostname === '127.0.0.1' && (origin === null || origin === 'null');
  if (loopbackForm && !(request.headers.get('content-type') || '').includes('application/json')) return;
  throw fail('origin_rejected', 403);
}

function assertMutation(request, env) {
  assertOrigin(request, env);
  const type = request.headers.get('content-type') || '';
  if (type.includes('application/json') && request.headers.get('x-marketplace-intent') !== 'mutate') throw fail('intent_required', 403);
}

function sessionFrom(request, sqlite, now) {
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(/(?:^|;\s*)mp_session=([a-f0-9]{64})/);
  if (!match) throw fail('unauthorized', 401);
  return readSession(sqlite, match[1], now);
}

function cookie(token, env, maxAge) {
  const secure = env.MARKETPLACE_ORIGIN.startsWith('https:') ? '; Secure' : '';
  return `mp_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`;
}

function cartCookie(cartId, env) {
  const secure = env.MARKETPLACE_ORIGIN.startsWith('https:') ? '; Secure' : '';
  return `mp_cart=${cartId}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${7 * 24 * 60 * 60}${secure}`;
}

function cookieValue(request, name, pattern) {
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match && pattern.test(match[1]) ? match[1] : null;
}

const BROWSER_FIXTURE_ADDRESS = Object.freeze({
  synthetic: true,
  line1: '1 Synthetic Preview Way',
  line2: '',
  city: 'Fixture City',
  state: 'CA',
  postalCode: '90001',
  country: 'US'
});

export function createApp(sqlite, env, {
  now = () => Math.floor(Date.now() / 1000),
  fetchImpl = null,
  checkoutContractPolicy = undefined,
  automaticTaxLiabilitySelf = false
} = {}) {
  if (fetchImpl) throw fail('vendor_calls_disabled', 500);
  const buckets = new Map();
  function rateLimit(request) {
    const limit = Number(env.RATE_LIMIT || 30);
    const key = env.EXECUTION_ENVIRONMENT === 'local' ? (request.headers.get('x-local-client') || 'local') : 'shared';
    const current = Math.floor(now() / 60);
    const bucket = buckets.get(key);
    if (!bucket || bucket.window !== current) buckets.set(key, {window: current, count: 1});
    else {
      bucket.count += 1;
      if (bucket.count > limit) throw fail('rate_limited', 429);
    }
  }

  function publishedListings() {
    return sqlite.prepare(`SELECT l.*, m.shop_name, m.slug AS maker_slug, m.us_state, m.return_policy,
      (SELECT alt_text FROM listing_media WHERE listing_id=l.id ORDER BY sort_order LIMIT 1) AS alt
      FROM listings l JOIN maker_profiles m ON m.id=l.maker_id WHERE l.publication_state='published'`).all().map((row) => ({...row, display: deriveDisplay(row)}));
  }

  return {
    async fetch(request) {
      try {
        if (env.EXECUTION_ENVIRONMENT !== 'local' || GATES.deployment) return json({error: 'local_only'}, 503);
        rateLimit(request);
        const url = new URL(request.url);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return json({error: 'invalid_request'}, 400);
        const path = url.pathname;
        if (request.method === 'GET' && path === '/market.css') return new Response(cssBytes, {headers: {'content-type': 'text/css; charset=utf-8', ...SECURITY_HEADERS}});
        if (request.method === 'GET' && path === '/nyahs-ark-logo.svg') return new Response(logoBytes, {headers: {'content-type': 'image/svg+xml', ...SECURITY_HEADERS}});
        if (request.method === 'GET' && path === '/media/synthetic/placeholder.svg') return new Response(placeholder, {headers: {'content-type': 'image/svg+xml', ...SECURITY_HEADERS}});
        if (request.method === 'GET' && path === '/') return html(homePage());
        if (request.method === 'GET' && path === '/collection') return html(collectionPage(filterListings(publishedListings(), url.searchParams), Object.fromEntries(url.searchParams)));
        if (request.method === 'GET' && path.startsWith('/artwork/')) return renderArtwork(path.slice('/artwork/'.length));
        if (request.method === 'GET' && path.startsWith('/makers/')) return renderMaker(path.slice('/makers/'.length));
        if (request.method === 'GET' && path === '/cart') return renderCart(request);
        if (request.method === 'GET' && path === '/local/fixture-session') return html(fixturePage());
        if (request.method === 'GET' && path === '/local/mock-connect') return renderMockConnect(request, url);
        if (request.method === 'GET' && path === '/account/orders') return renderOrders(request);
        if (request.method === 'GET' && path === '/dashboard/maker') return renderStudio(request);
        if (request.method === 'GET' && path === '/dashboard/admin') return renderAdmin(request);
        if (request.method === 'GET' && path === '/dashboard/admin/tax.csv') return exportTax(request);
        if (request.method === 'POST' && path === '/local/fixture-session') return await openFixture(request, url);
        if (request.method === 'POST' && path === '/local/mock-connect') return await finishMockConnect(request);
        if (request.method === 'POST' && path === '/cart') return await addCart(request);
        if (request.method === 'POST' && path === '/checkout') return await checkout(request);
        if (request.method === 'POST' && path === '/account/returns') return await createReturn(request);
        if (request.method === 'POST' && path === '/dashboard/maker/policy') return await savePolicy(request);
        if (request.method === 'POST' && path === '/dashboard/maker/listings/create') return await createMakerListing(request);
        if (request.method === 'POST' && path === '/dashboard/maker/listings/update') return await updateMakerListing(request);
        if (request.method === 'POST' && path === '/dashboard/maker/fulfillments') return await recordMakerFulfillment(request);
        if (request.method === 'POST' && path === '/dashboard/maker/connect') return await startMockConnect(request);
        if (request.method === 'POST' && path === '/dashboard/maker/connect/return') return await finishMockConnect(request);
        if (request.method === 'POST' && path === '/dashboard/admin/approve') return await approve(request);
        if (request.method === 'POST' && path === '/dashboard/admin/commission') return await commission(request);
        if (request.method === 'POST' && path === '/dashboard/admin/curation') return await curation(request);
        if (request.method === 'POST' && path === '/dashboard/admin/refund') return await refund(request);
        if (request.method === 'POST' && path === '/api/webhooks/stripe') return json({received: true, ...await verifyAndAccept(sqlite, env, request, now())});
        if (request.method === 'POST' && path === '/api/passwords') return json({error: 'password_authority_external'}, 404);
        if (request.method === 'POST' && path === '/api/quotes') return await apiQuote(request);
        if (request.method === 'POST' && path === '/api/checkout') return await apiCheckout(request);
        if (request.method === 'GET' && path.startsWith('/api/buyer/orders')) return apiOrders(request, path);
        if (request.method === 'GET' && path.startsWith('/api/maker/suborders/')) return apiSuborder(request, path.slice('/api/maker/suborders/'.length));
        if (request.method === 'POST' && path === '/api/maker/listings') return await apiCreateListing(request);
        if (request.method === 'POST' && /^\/api\/maker\/listings\/[^/]+$/.test(path)) return await apiUpdateListing(request, path.split('/')[4]);
        if (request.method === 'POST' && path === '/api/maker/fulfillments') return await apiFulfill(request);
        if (request.method === 'POST' && path === '/api/buyer/returns') return await apiReturn(request);
        if (request.method === 'POST' && /^\/api\/admin\/makers\/[^/]+\/approve$/.test(path)) return await apiApprove(request, path.split('/')[4]);
        if (request.method === 'POST' && path === '/api/admin/commission') return await apiCommission(request);
        if (request.method === 'POST' && path === '/api/admin/curation') return await apiCuration(request);
        if (request.method === 'POST' && path === '/api/admin/refunds') return await apiRefund(request);
        if (request.method === 'POST' && path === '/api/admin/roles') return await apiRoles(request);
        if (request.method === 'GET' && path === '/api/admin/tax.csv') return exportTax(request);
        if (request.method === 'POST' && path === '/api/maker/media') return await upload(request);
        if (request.method === 'POST' && path === '/api/catalog/publish') return refuseCatalog();
        if (request.method === 'POST' && path === '/api/outbox/deliver') return refuseOutbox();
        return json({error: 'not_found'}, 404);
      } catch (error) {
        const mapped = normalize(error);
        if (wantsJson(request) || new URL(request.url).pathname.startsWith('/api/')) return json({error: mapped.code}, mapped.status);
        return html(messagePage('Request stopped', mapped.code), mapped.status);
      }
    }
  };

  function filterListings(items, params) {
    const availability = params.get('availability') || 'all';
    const category = params.get('category') || '';
    const sort = params.get('sort') || 'sarah';
    let rows = items.filter((item) => !category || item.category === category);
    if (availability === 'available') rows = rows.filter((item) => item.display === 'available_to_buy');
    if (availability === 'display') rows = rows.filter((item) => item.display === 'display_only');
    if (availability === 'sold_out') rows = rows.filter((item) => item.display === 'sold_out');
    rows.sort((a, b) => sort === 'price_asc' ? a.price_cents - b.price_cents : sort === 'price_desc' ? b.price_cents - a.price_cents : a.curation_rank - b.curation_rank);
    return rows.map((item) => ({slug: item.slug, title: item.title, shopName: item.shop_name, display: item.display, priceCents: item.price_cents, alt: item.alt || item.title}));
  }

  function renderArtwork(slug) {
    const item = publishedListings().find((row) => row.slug === slug);
    if (!item) return html(messagePage('Not found', 'This piece is not in the local gallery.'), 404);
    return html(artworkPage({
      id: item.id, title: item.title, description: item.description, notes: item.devotional_notes, condition: item.condition_label,
      display: item.display, priceCents: item.price_cents, shippingCents: item.shipping_cents, quantity: item.quantity_available,
      length: item.length_mm, width: item.width_mm, height: item.height_mm, weight: item.weight_grams,
      shopName: item.shop_name, makerSlug: item.maker_slug, usState: item.us_state, returnPolicy: item.return_policy, alt: item.alt || item.title
    }));
  }

  function renderMaker(slug) {
    const maker = sqlite.prepare('SELECT * FROM maker_profiles WHERE slug=?').get(slug);
    if (!maker) return html(messagePage('Not found', 'This studio is not in the local gallery.'), 404);
    const items = publishedListings().filter((item) => item.maker_id === maker.id);
    return html(makerPage({shopName: maker.shop_name, bio: maker.bio, usState: maker.us_state, approvalState: maker.approval_state}, items.map((item) => ({slug: item.slug, title: item.title, display: item.display}))));
  }

  function requireUser(request, permission) {
    const session = sessionFrom(request, sqlite, now());
    if (permission) assertPermission(session, permission);
    return session;
  }

  function cartRecord(request) {
    const id = cookieValue(request, 'mp_cart', /^crt_[a-f0-9]{16}$/);
    return id ? sqlite.prepare("SELECT * FROM carts WHERE id=? AND status='active'").get(id) || null : null;
  }

  function ensureCart(request) {
    const existing = cartRecord(request);
    if (existing) return {cart: existing, created: false};
    const id = newId('crt');
    const timestamp = now();
    sqlite.prepare(`INSERT INTO carts(id, buyer_user_id, status, jurisdiction, address_id, request_hash, created_at, updated_at)
      VALUES (?, NULL, 'active', 'CA', NULL, NULL, ?, ?)`).run(id, timestamp, timestamp);
    return {cart: sqlite.prepare('SELECT * FROM carts WHERE id=?').get(id), created: true};
  }

  function canonicalCartLines(cartId) {
    return sqlite.prepare('SELECT listing_id AS listingId, quantity FROM cart_lines WHERE cart_id=? ORDER BY listing_id').all(cartId);
  }

  function quoteCart(cart) {
    const lines = canonicalCartLines(cart.id);
    if (!lines.length) return null;
    const quote = quoteLines(sqlite, lines, {address: BROWSER_FIXTURE_ADDRESS, now: now()});
    quote.idempotencyKey = newId('checkout');
    quote.cartId = cart.id;
    return quote;
  }

  function renderCart(request, message = null, setCookie = null) {
    const cart = cartRecord(request);
    const quote = cart ? quoteCart(cart) : null;
    return html(cartPage(quote, message), 200, setCookie ? {'set-cookie': setCookie} : {});
  }

  function renderOrders(request) {
    const session = requireUser(request, 'buyer.orders.read');
    const ownOnly = !session.roles.includes('ADMIN') && !session.roles.includes('SUPERADMIN');
    const orders = sqlite.prepare(`SELECT * FROM orders WHERE ${ownOnly ? 'buyer_user_id=?' : '1=1'} ORDER BY created_at`).all(...(ownOnly ? [session.userId] : []));
    return html(ordersPage(orders.map((order) => decorateOrder(order))));
  }

  function decorateOrder(order) {
    const subs = sqlite.prepare(`SELECT s.*, m.shop_name, f.tracking_url FROM suborders s JOIN maker_profiles m ON m.id=s.maker_id
      LEFT JOIN fulfillments f ON f.suborder_id=s.id WHERE s.order_id=?`).all(order.id);
    return {id: order.id, paymentStatus: order.payment_status, totalCents: order.total_cents, subs: subs.map((sub) => ({...sub, shopName: sub.shop_name, merchandiseCents: sub.merchandise_cents, shippingCents: sub.shipping_cents, taxCents: sub.tax_cents, tracking: sub.tracking_url}))};
  }

  function renderStudio(request) {
    const session = requireUser(request, 'maker.studio.read');
    const maker = sqlite.prepare('SELECT * FROM maker_profiles WHERE owner_user_id=?').get(session.userId);
    if (!maker) return html(messagePage('No studio', 'This session has no maker profile.'), 404);
    const cap = sqlite.prepare(`SELECT * FROM maker_capability_snapshots
      WHERE maker_id=? AND application_status IN ('applied','equal_time_blocked')
      ORDER BY provider_event_created DESC, requirements_block DESC, charges_enabled ASC, payouts_enabled ASC, provider_event_id DESC LIMIT 1`).get(maker.id);
    const listings = sqlite.prepare('SELECT * FROM listings WHERE maker_id=?').all(maker.id);
    const suborders = sqlite.prepare('SELECT * FROM suborders WHERE maker_id=?').all(maker.id);
    const capability = cap ? `charges ${cap.charges_enabled}, payouts ${cap.payouts_enabled}, requirements blocked ${cap.requirements_block}` : 'no verified capability';
    return html(makerStudioPage({
      capability, returnPolicy: maker.return_policy,
      listings: listings.map((item) => ({id: item.id, title: item.title, publicationState: item.publication_state, display: deriveDisplay(item)})),
      suborders: suborders.map((sub) => ({id: sub.id, transferCents: sub.transfer_cents, transferStatus: sub.transfer_status}))
    }));
  }

  function renderAdmin(request) {
    requireUser(request, 'admin.queue.read');
    const makers = sqlite.prepare('SELECT id, shop_name, approval_state FROM maker_profiles ORDER BY shop_name').all();
    return html(adminPage({
      refundIdempotencyKey: newId('refund'),
      makers: makers.map((maker) => {
        const reconciliation = sqlite.prepare(`SELECT p.state AS status, p.reason FROM provider_reconciliations p
          LEFT JOIN suborders s ON s.id=p.suborder_id
          WHERE s.maker_id=? ORDER BY p.created_at DESC, p.id DESC LIMIT 1`).get(maker.id) || {status: 'none', reason: 'no_provider_object_observed'};
        return {id: maker.id, shopName: maker.shop_name, approvalState: maker.approval_state, reconciliation};
      })
    }));
  }

  async function openFixture(request, url) {
    assertOrigin(request, env);
    if (env.LOCAL_SYNTHETIC_DEMO !== 'yes' || url.hostname !== '127.0.0.1') throw fail('not_found', 404);
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 4096)));
    const user = form.get('user');
    const assurance = form.get('assurance') === 'aal2' ? 'aal2' : 'aal1';
    if (!['usr_buyer', 'usr_olive', 'usr_admin', 'usr_super'].includes(user)) throw fail('forbidden', 403);
    const session = issueSession(sqlite, {userId: user, assurance, now: now()});
    const next = user === 'usr_olive' ? '/dashboard/maker' : user === 'usr_buyer' ? '/account/orders' : '/dashboard/admin';
    return new Response(null, {status: 303, headers: {location: next, 'set-cookie': cookie(session.token, env, 8 * 60 * 60), ...SECURITY_HEADERS}});
  }

  async function addCart(request) {
    assertOrigin(request, env);
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 4096)));
    const {cart, created} = ensureCart(request);
    const action = form.get('cartAction') || 'add';
    if (action === 'clear') {
      sqlite.prepare('DELETE FROM cart_lines WHERE cart_id=?').run(cart.id);
    } else {
      const listingIds = form.getAll('listing');
      const quantities = form.getAll('quantity');
      if (action === 'remove') {
        if (listingIds.length !== 1) throw fail('invalid_cart');
        sqlite.prepare('DELETE FROM cart_lines WHERE cart_id=? AND listing_id=?').run(cart.id, listingIds[0]);
      } else if (action === 'add' || action === 'update') {
        if (listingIds.length < 1 || listingIds.length !== quantities.length) throw fail('invalid_cart');
        const incoming = listingIds.map((listingId, index) => ({listingId, quantity: Number(quantities[index])}));
        const validated = quoteLines(sqlite, incoming, {address: BROWSER_FIXTURE_ADDRESS, now: now()}).canonicalLines;
        for (const line of validated) {
          const exists = sqlite.prepare('SELECT id FROM cart_lines WHERE cart_id=? AND listing_id=?').get(cart.id, line.listingId);
          if (exists) sqlite.prepare('UPDATE cart_lines SET quantity=?, updated_at=? WHERE id=?').run(line.quantity, now(), exists.id);
          else sqlite.prepare('INSERT INTO cart_lines(id, cart_id, listing_id, quantity, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(newId('ctl'), cart.id, line.listingId, line.quantity, now(), now());
        }
      } else throw fail('invalid_cart_action');
    }
    sqlite.prepare('UPDATE carts SET updated_at=? WHERE id=?').run(now(), cart.id);
    const quote = quoteCart(cart);
    return html(cartPage(quote, 'Synthetic cart updated. No inventory was reserved.'), 200, created ? {'set-cookie': cartCookie(cart.id, env)} : {});
  }

  async function checkout(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'buyer.orders.read');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 8192)));
    const cart = cartRecord(request);
    if (!cart) throw fail('empty_cart');
    if (cart.buyer_user_id && cart.buyer_user_id !== session.userId) throw fail('cart_owner_mismatch', 409);
    const lines = canonicalCartLines(cart.id);
    if (!lines.length) throw fail('empty_cart');
    const normalizedAddress = normalizeSyntheticUsAddress(BROWSER_FIXTURE_ADDRESS);
    const addressId = newId('addr');
    const addressEnvelope = {id: addressId, envelope: await encryptField(env, {
      scope: 'local:shipping_addresses', recordId: addressId, field: 'shipping_address', plaintext: JSON.stringify(normalizedAddress)
    })};
    const result = storeBlockedCheckout(sqlite, {
      buyerId: session.userId,
      lines,
      address: normalizedAddress,
      idempotencyKey: form.get('idempotency') || newId('checkout'),
      now: now(),
      addressEnvelope,
      contractPolicy: checkoutContractPolicy,
      automaticTaxLiabilitySelf
    });
    const attempt = sqlite.prepare('SELECT request_hash FROM checkout_attempts WHERE id=?').get(result.attemptId);
    sqlite.prepare("UPDATE carts SET buyer_user_id=?, status='checkout_blocked', address_id=?, request_hash=?, updated_at=? WHERE id=?")
      .run(session.userId, result.addressId, attempt.request_hash, now(), cart.id);
    return html(messagePage('Checkout is not activated', `Attempt ${result.attemptId} is ${result.status}. No charge, transfer, or catalog publication was made.`), 409);
  }

  async function createReturn(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'buyer.returns.write');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 4096)));
    const id = openReturn(sqlite, {orderId: form.get('order'), suborderId: form.get('suborder'), buyerId: session.userId, reason: form.get('reason') || 'help', now: now()});
    return html(messagePage('Help request recorded', `Case ${id} is open for a 48-hour maker window. No email or text was sent.`));
  }

  async function savePolicy(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'maker.policy.write');
    const maker = sqlite.prepare('SELECT id FROM maker_profiles WHERE owner_user_id=?').get(session.userId);
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 4096)));
    sqlite.prepare('UPDATE maker_profiles SET return_policy=? WHERE id=?').run(String(form.get('policy') || '').slice(0, 500), maker.id);
    return html(messagePage('Return policy saved', 'Existing order snapshots were not changed.'));
  }

  async function createMakerListing(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'maker.listings.write');
    const maker = sqlite.prepare('SELECT id FROM maker_profiles WHERE owner_user_id=?').get(session.userId);
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 16384)));
    if (form.get('listingState') !== 'draft') throw fail('inventory_publication_disabled', 409);
    const id = createListingDraft(sqlite, {
      makerId: maker.id,
      title: form.get('title'),
      slug: form.get('slug'),
      description: form.get('description'),
      notes: form.get('notes') || 'Synthetic draft',
      category: form.get('category'),
      priceCents: Number(form.get('priceCents')),
      shippingCents: Number(form.get('shippingCents')),
      weightGrams: Number(form.get('weightGrams')),
      lengthMm: Number(form.get('lengthMm')),
      widthMm: Number(form.get('widthMm')),
      heightMm: Number(form.get('heightMm')),
      quantity: Number(form.get('quantity')),
      rank: Number(form.get('rank')),
      condition: 'Synthetic local draft'
    }, now());
    return html(messagePage('Draft listing created', `Listing ${id} remains a local unpublished draft.`), 201);
  }

  async function updateMakerListing(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'maker.listings.write');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 4096)));
    const listingState = form.get('listingState');
    if (!['draft', 'display_only'].includes(listingState)) throw fail('inventory_publication_disabled', 409);
    const patch = listingState === 'draft'
      ? {publicationState: 'draft', saleState: 'display_only'}
      : {saleState: 'display_only'};
    const row = updateOwnedListing(sqlite, {listingId: form.get('listing'), ownerUserId: session.userId, patch, now: now()});
    return html(messagePage('Listing state saved', `Listing ${row.id} is ${row.publication_state}/${row.sale_state}. Nothing was published.`));
  }

  async function recordMakerFulfillment(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'maker.fulfillment.write');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 4096)));
    const id = addFulfillment(sqlite, {
      suborderId: form.get('suborderId'), ownerUserId: session.userId, trackingUrl: form.get('trackingUrl'), now: now()
    });
    return html(messagePage('Synthetic tracking recorded', `Fulfillment ${id} was recorded locally. No message was sent.`), 201);
  }

  async function startMockConnect(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'maker.studio.read');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 2048)));
    if (form.get('adapter') !== 'local_mock') throw fail('vendor_calls_disabled', 409);
    const contract = createMockConnectOnboarding(sqlite, {ownerUserId: session.userId, now: now()});
    return new Response(null, {status: 303, headers: {location: `/local/mock-connect?flow=${encodeURIComponent(contract.flow)}`, ...SECURITY_HEADERS}});
  }

  function renderMockConnect(request, url) {
    requireUser(request, 'maker.studio.read');
    const flow = url.searchParams.get('flow');
    if (!flow || !/^[a-f0-9]{64}$/.test(flow)) return html(messagePage('Mock Connect', 'Start this local flow from Maker Studio.'), 400);
    return html(mockConnectPage({flow, status: 'issued', reason: 'local_mock_only'}));
  }

  async function finishMockConnect(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'maker.studio.read');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 4096)));
    const result = form.get('result');
    if (!['eligible', 'blocked'].includes(result)) throw fail('invalid_mock_result');
    const consumed = consumeMockConnectOnboarding(sqlite, {ownerUserId: session.userId, token: form.get('flow'), now: now()});
    return html(mockConnectPage({
      flow: '',
      status: 'returned_without_capability_change',
      reason: `${result}_selection_is_not_provider_proof; maker=${consumed.makerId}`
    }));
  }

  async function approve(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'admin.makers.approve');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 2048)));
    approveMaker(sqlite, {makerId: form.get('maker'), actorId: session.userId, now: now()});
    return html(messagePage('Maker approved', 'Approval does not create a connected account or an onboarding-complete flag.'));
  }

  async function commission(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'admin.commission.write');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 2048)));
    const row = addCommissionPolicy(sqlite, {
      basisPoints: Number(form.get('basisPoints')),
      feeBearer: form.get('feeBearer') || 'maker',
      calculationBase: form.get('calculationBase') || 'merchandise_plus_shipping',
      now: now(), actorId: session.userId
    });
    return html(messagePage('Commission version added', `Version ${row.version} remains ${row.status}.`));
  }

  async function curation(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'admin.curation.write');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 2048)));
    setCurationRank(sqlite, {listingId: form.get('listing'), rank: Number(form.get('rank')), actorId: session.userId, now: now()});
    return html(messagePage('Curation saved', "Sarah's order was updated in the local gallery only."));
  }

  async function refund(request) {
    assertOrigin(request, env);
    const session = requireUser(request, 'admin.refund.write');
    const form = new URLSearchParams(new TextDecoder().decode(await readLimited(request, 2048)));
    const plan = planRefund(sqlite, {
      suborderId: form.get('suborder'),
      merchandiseCents: Number(form.get('merchandise')),
      shippingCents: Number(form.get('shipping')),
      taxCents: Number(form.get('tax')),
      idempotencyKey: form.get('idempotency'),
      now: now(), actorId: session.userId
    });
    return html(messagePage('Refund plan recorded', `Status ${plan.status}. Reversal ${plan.reversalCents} cents. Nothing was sent to a payment provider.`));
  }

  function exportTax(request) {
    requireUser(request, 'admin.export.tax');
    const groups = sqlite.prepare(`WITH ranked_tax_facts AS (
      SELECT tf.*,
        ROW_NUMBER() OVER (
          PARTITION BY tf.state, tf.order_id
          ORDER BY tf.created_at DESC, tf.id DESC
        ) AS recency
      FROM tax_facts tf
    )
      SELECT
      tf.state,
      SUM(o.merchandise_cents + o.shipping_cents) AS grossSalesCents,
      COUNT(*) AS transactionCount,
      SUM(tf.taxable_cents) AS taxableSalesCents,
      SUM(tf.shipping_cents) AS shippingCents,
      SUM(tf.tax_cents) AS collectedTaxCents,
      MAX(tf.created_at) AS asOf
      FROM ranked_tax_facts tf JOIN orders o ON o.id=tf.order_id
      WHERE tf.recency=1
      GROUP BY tf.state ORDER BY tf.state`).all();
    const rows = groups.map((row) => {
      const rule = sqlite.prepare(`SELECT * FROM tax_rules
        WHERE state IN (?, 'US') AND effective_at<=? AND (expires_at IS NULL OR expires_at>?)
        ORDER BY CASE WHEN state=? THEN 0 ELSE 1 END, effective_at DESC, version DESC LIMIT 1`).get(row.state, row.asOf, row.asOf, row.state);
      let result = 'unresolved';
      if (rule && (rule.threshold_cents !== null || rule.threshold_transactions !== null)) {
        const salesMet = rule.threshold_cents !== null && row.grossSalesCents >= rule.threshold_cents;
        const transactionsMet = rule.threshold_transactions !== null && row.transactionCount >= rule.threshold_transactions;
        result = salesMet || transactionsMet ? 'monitoring_threshold_met_not_legal_determination' : 'monitoring_threshold_not_met_not_legal_determination';
      }
      return {
        ...row,
        ruleVersion: rule?.version ?? null,
        ruleEffectiveDate: rule?.effective_at ?? null,
        registrationState: rule?.registration_status || 'unresolved',
        thresholdSalesCents: rule?.threshold_cents ?? null,
        thresholdTransactionCount: rule?.threshold_transactions ?? null,
        result
      };
    });
    return new Response(taxCsv(rows), {headers: {'content-type': 'text/csv; charset=utf-8', ...SECURITY_HEADERS}});
  }

  async function apiQuote(request) {
    assertMutation(request, env);
    requireUser(request, 'buyer.orders.read');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 16384)));
    const address = normalizeSyntheticUsAddress(body.address);
    return json({...quoteLines(sqlite, body.lines, {address, state: body.state ?? null, now: now()}), checkoutEnabled: false});
  }

  async function apiCheckout(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'buyer.orders.read');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 16384)));
    const address = normalizeSyntheticUsAddress(body.address);
    if (body.state !== undefined && String(body.state).toUpperCase() !== address.state) throw fail('address_jurisdiction_mismatch', 409);
    const id = newId('addr');
    const addressEnvelope = {id, envelope: await encryptField(env, {
      scope: 'local:shipping_addresses', recordId: id, field: 'shipping_address', plaintext: JSON.stringify(address)
    })};
    const result = storeBlockedCheckout(sqlite, {
      buyerId: session.userId,
      lines: body.lines,
      address,
      idempotencyKey: body.idempotencyKey,
      now: now(),
      addressEnvelope,
      contractPolicy: checkoutContractPolicy,
      automaticTaxLiabilitySelf
    });
    return json({error: 'checkout_disabled', ...result, contract: result.contract ? {executed: false, automaticTax: true, destinationCharge: false, transferGroup: result.contract.form['payment_intent_data[transfer_group]']} : undefined}, 409);
  }

  function apiOrders(request, path) {
    const session = requireUser(request, 'buyer.orders.read');
    const id = path.split('/')[4];
    if (!id) {
      const rows = sqlite.prepare('SELECT id, payment_status, total_cents, buyer_user_id FROM orders WHERE buyer_user_id=?').all(session.roles.includes('ADMIN') || session.roles.includes('SUPERADMIN') ? session.userId : session.userId);
      return json({orders: rows.filter((row) => row.buyer_user_id === session.userId || session.roles.includes('ADMIN') || session.roles.includes('SUPERADMIN'))});
    }
    const order = sqlite.prepare('SELECT * FROM orders WHERE id=?').get(id);
    if (!order) return json({error: 'not_found'}, 404);
    if (order.buyer_user_id !== session.userId && !session.roles.includes('ADMIN') && !session.roles.includes('SUPERADMIN')) return json({error: 'forbidden'}, 403);
    return json(decorateOrder(order));
  }

  function apiSuborder(request, id) {
    const session = requireUser(request, 'maker.studio.read');
    const sub = sqlite.prepare('SELECT s.*, m.owner_user_id FROM suborders s JOIN maker_profiles m ON m.id=s.maker_id WHERE s.id=?').get(id);
    if (!sub) return json({error: 'not_found'}, 404);
    if (sub.owner_user_id !== session.userId) return json({error: 'forbidden'}, 403);
    return json({id: sub.id, transferCents: sub.transfer_cents, transferStatus: sub.transfer_status});
  }

  async function apiCreateListing(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'maker.listings.write');
    const maker = sqlite.prepare('SELECT id FROM maker_profiles WHERE owner_user_id=?').get(session.userId);
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 16384)));
    if (body.publicationState === 'published' || body.saleState === 'available_to_buy') throw fail('inventory_publication_disabled', 409);
    const id = createListingDraft(sqlite, {...body, makerId: maker.id, notes: body.notes || 'Synthetic draft', condition: 'Synthetic'}, now());
    return json({id, publicationState: 'draft', catalogExported: false}, 201);
  }

  async function apiUpdateListing(request, id) {
    assertMutation(request, env);
    const session = requireUser(request, 'maker.listings.write');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 16384)));
    if (body.saleState === 'available_to_buy') assertPermission(session, 'maker.listings.activate');
    const row = updateOwnedListing(sqlite, {listingId: id, ownerUserId: session.userId, patch: body, now: now()});
    return json({id: row.id, publicationState: row.publication_state, saleState: row.sale_state, catalogExported: row.catalog_exported});
  }

  async function apiFulfill(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'maker.fulfillment.write');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 4096)));
    const id = addFulfillment(sqlite, {suborderId: body.suborderId, ownerUserId: session.userId, trackingUrl: body.trackingUrl, now: now()});
    return json({id, delivered: false}, 201);
  }

  async function apiReturn(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'buyer.returns.write');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 4096)));
    const id = openReturn(sqlite, {orderId: body.orderId, suborderId: body.suborderId, buyerId: session.userId, reason: body.reason, now: now()});
    return json({id, delivery: 'disabled'}, 201);
  }

  async function apiApprove(request, makerId) {
    assertMutation(request, env);
    const session = requireUser(request, 'admin.makers.approve');
    approveMaker(sqlite, {makerId, actorId: session.userId, now: now()});
    return json({approved: true, onboardingComplete: null});
  }

  async function apiCommission(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'admin.commission.write');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 2048)));
    const row = addCommissionPolicy(sqlite, {
      basisPoints: body.basisPoints, flatCents: body.flatCents || 0, capCents: body.capCents ?? null,
      feeBearer: body.feeBearer || 'maker', calculationBase: body.calculationBase || 'merchandise_plus_shipping',
      now: now(), actorId: session.userId
    });
    return json({version: row.version, status: row.status, feeBearer: row.fee_bearer});
  }

  async function apiCuration(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'admin.curation.write');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 2048)));
    setCurationRank(sqlite, {listingId: body.listingId, rank: body.rank, actorId: session.userId, now: now()});
    return json({saved: true, catalogExported: false});
  }

  async function apiRefund(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'admin.refund.write');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 2048)));
    return json(planRefund(sqlite, {...body, now: now(), actorId: session.userId}));
  }

  async function apiRoles(request) {
    assertMutation(request, env);
    const session = requireUser(request, 'admin.roles.write');
    const body = JSON.parse(new TextDecoder().decode(await readLimited(request, 2048)));
    grantRole(sqlite, {userId: body.userId, actorId: session.userId, role: body.role, action: body.action, now: now()});
    return json({recorded: true});
  }

  async function upload(request) {
    assertMutation(request, env);
    requireUser(request, 'maker.listings.write');
    const type = (request.headers.get('content-type') || '').split(';')[0];
    if (type !== 'image/webp' && type !== 'image/jpeg') throw fail('unsupported_media', 415);
    const bytes = await readLimited(request, 1024 * 1024);
    const webp = type === 'image/webp' && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const jpeg = type === 'image/jpeg' && bytes[0] === 0xff && bytes[1] === 0xd8;
    if (!webp && !jpeg) throw fail('unsupported_media', 415);
    return json({stored: false, error: 'media_publication_disabled'}, 409);
  }

  function refuseCatalog() {
    publishToCatalog();
  }

  function refuseOutbox() {
    deliverOutbox();
  }
}

export function workerNow() {
  return Math.floor(Date.now() / 1000);
}
